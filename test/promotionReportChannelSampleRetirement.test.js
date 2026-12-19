/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @module nodics.kickoff/test/promotionReportChannelSampleRetirement
 * @description Verifies retired reporting choices against their original import and Promotion receipt identities.
 * @owner nodics.kickoff
 * @layer test
 * @override Retain both version identities, source bytes and historical receiver checks.
 */
"use strict";
const assert = require("node:assert/strict");
const { createHash } = require("node:crypto");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const { frameworkRoot } = require("./helpers/configuration");
const pins = require("./evidence/owner-sample-replay/promotionReportChannelRelease.json");
const projection = require(path.join(frameworkRoot,
  "nodics.foundation/modules/nConfig/src/service/defaultDeploymentConfigurationProjectionService"));

test("fresh Commerce omits the channel Sample and the historical versions replay only their exact catalogue", async t => {
  const projectRoot = path.resolve(__dirname, "..");
  await projection.resolve({ projectRoot, frameworkRoot, environment: "kickoffLocal", server: "commerceServer" });
  const imports = SERVICE.DefaultDataReleaseService;
  const owner = SERVICE.DefaultPromotionReportChannelContributionService;
  const { moduleName, sectionCode } = pins;
  const selector = { moduleName, sectionCode };
  const releaseCode = moduleName + ":" + sectionCode;
  assert.throws(() => imports.discoverManifestRelease(selector, "sample"));
  assert(!imports.discoverReleases("sample").some(release => release.releaseCode === releaseCode));

  const [[member, digest]] = Object.entries(pins.section.files);
  const bytes = fs.readFileSync(path.join(__dirname, "evidence/owner-sample-replay/promotionReportChannels.json"));
  assert.equal(createHash("sha256").update(bytes).digest("hex"), digest);
  assert.equal(imports.releaseFileChecksum(pins.section.files, []), pins.releaseChecksum);
  assert(!fs.existsSync(path.join(projectRoot, "modules/kickoffCore/data", member)));

  const archive = fs.mkdtempSync(path.join(os.tmpdir(), "nodics-promotion-replay-"));
  t.after(() => fs.rmSync(archive, { recursive: true, force: true }));
  const getRawModule = NODICS.getRawModule;
  const catalogueService = SERVICE.DefaultPromotionReportChannelCatalogueService;
  t.after(() => {
    NODICS.getRawModule = getRawModule;
    SERVICE.DefaultPromotionReportChannelCatalogueService = catalogueService;
  });
  const data = path.join(archive, "data");
  fs.mkdirSync(path.dirname(path.join(data, member)), { recursive: true });
  fs.writeFileSync(path.join(data, member), bytes);
  NODICS.getRawModule = function (name, ...args) {
    const raw = getRawModule.call(this, name, ...args);
    return name === moduleName ? { ...raw, path: archive } : raw;
  };
  const authData = { tenant: "default", entCode: "default", principalId: "reviewer", principalType: "human",
    tokenType: "access", userGroups: ["adminGroup"], permissions: ["import.sample.run", "commerce.promotion.manage"] };
  let retained;
  SERVICE.DefaultPromotionReportChannelCatalogueService = {
    get: async ({ tenant, query }) => {
      assert.equal(tenant, "default");
      assert.deepEqual(query, { code: "reportChannels", tenant });
      return { code: "SUC_FIND_00000", count: 1, result: [structuredClone(retained)] };
    },
    save: () => assert.fail("A historical catalogue replay attempted a write"),
    update: () => assert.fail("A historical catalogue replay attempted a write"),
  };
  const versions = [pins.installedVersion, pins.section.version];
  assert.deepEqual(versions, ["0.0.1", "0.0.0"]);
  for (const version of versions) {
    const section = { ...pins.section, version };
    fs.writeFileSync(path.join(data, "manifest.json"),
      JSON.stringify({ contractVersion: 2, module: moduleName, sections: { [sectionCode]: section } }));
    const contribution = imports.discoverManifestRelease(selector, "sample");
    assert.equal(contribution.version, version);
    assert.equal(contribution.checksum, pins.releaseChecksum);
    assert.equal(imports.validateDestination(contribution), true);
    const request = { tenant: "default", authData, contribution };
    const original = { tenant: "default", code: "reportChannels", channels: [{ code: "web", name: "Website" }],
      active: true, source: { moduleName, releaseCode, version, checksum: pins.releaseChecksum } };
    retained = structuredClone(original);
    assert.deepEqual(await owner.installContribution(request), { data: { status: "CURRENT" } });
    for (const changed of [
      { active: false },
      { channels: [{ code: "archive", name: "Archive" }] },
      { source: { ...original.source, version: versions.find(other => other !== version) } },
    ]) {
      retained = { ...original, ...changed };
      const before = structuredClone(retained);
      await assert.rejects(owner.installContribution(request), { code: "ERR_PROMOTION_SETUP_INVALID" });
      assert.deepEqual(retained, before);
    }
  }
});
