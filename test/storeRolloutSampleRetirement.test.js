/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @module nodics.kickoff/test/storeRolloutSampleRetirement
 * @description Verifies historical Store draft releases through the owner reader and independent accelerator Sample sources.
 * @owner nodics.kickoff
 * @layer test
 * @override Keep predecessor paths and byte pins exact when extending historical evidence.
 */
"use strict";
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const { frameworkRoot } = require("./helpers/configuration");
const root = path.join(__dirname, "..");
const evidence = path.join(__dirname, "evidence/owner-sample-replay");
const pins = require("./evidence/owner-sample-replay/publicationDeliveryPolicyReleasePins.json");
const projection = require(path.join(frameworkRoot, "nodics.foundation/modules/nConfig/src/service/defaultDeploymentConfigurationProjectionService"));
const hash = bytes => crypto.createHash("sha256").update(bytes).digest("hex");

test("retired rollout sources reproduce original receipts and cannot replace an approval or a revoked Store on replay", async t => {
  await projection.resolve({ projectRoot: root, frameworkRoot, environment: "kickoffLocal", server: "commerceServer" });
  const imports = SERVICE.DefaultDataReleaseService, owner = SERVICE.DefaultPublicationDeliverySelectionService;
  const selector = { moduleName: pins.moduleName, sectionCode: pins.sectionCode };
  assert.throws(() => imports.discoverManifestRelease(selector, "sample"));
  assert(!imports.discoverReleases("sample").some(r => r.releaseCode === "kickoffCore:publicationDeliveryPolicyDrafts"));
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), "nodics-rollout-replay-"));
  t.after(() => fs.rmSync(scratch, { recursive: true, force: true }));
  const getRawModule = NODICS.getRawModule, repository = SERVICE.DefaultPublicationDeliveryPolicyService;
  t.after(() => { NODICS.getRawModule = getRawModule; SERVICE.DefaultPublicationDeliveryPolicyService = repository; });
  const seen = [];
  for (const pin of pins.releases) {
    const ownerRoot = path.join(scratch, pin.releaseChecksum), data = path.join(ownerRoot, "data");
    const [[member, checksum]] = Object.entries(pin.section.files);
    const bytes = fs.readFileSync(path.join(evidence, pin.evidenceFile));
    assert.equal(hash(bytes), checksum);
    assert.equal(imports.releaseFileChecksum({ [member]: checksum }, []), pin.releaseChecksum);
    fs.mkdirSync(path.dirname(path.join(data, member)), { recursive: true });
    fs.writeFileSync(path.join(data, member), bytes);
    fs.writeFileSync(path.join(data, "manifest.json"), JSON.stringify({ contractVersion: 2, module: pins.moduleName,
      sections: { [pins.sectionCode]: pin.section } }));
    NODICS.getRawModule = function(name, ...args) {
      const actual = getRawModule.call(this, name, ...args);
      return name === pins.moduleName ? { ...actual, path: ownerRoot } : actual;
    };
    const release = imports.discoverManifestRelease(selector, "sample");
    assert.equal(release.checksum, pin.releaseChecksum);
    assert.equal(release.version, pin.section.version);
    assert.equal(imports.validateDestination(release), true);
    const request = { tenant: "default", contribution: release };
    const drafts = await owner.draftRecords(request);
    seen.push([release.version, release.checksum, drafts.reduce((n, row) => n + row.stores.length, 0)]);
    // Represent an independently approved later revision, including a Store that has since been revoked.
    const retained = new Map(drafts.map(draft => {
      const stores = draft.stores.map((row, index) => index ? row : { ...row, status: "REVOKED" });
      return [draft.ownerModule, { ...draft, status: "ACTIVE", revision: 3, stores,
        approval: { actorCode: "reviewer", confirmedAt: "2026-11-22T18:00:00Z",
          digest: owner.digest(draft.tenant, draft.ownerModule, 3, stores) } }];
    }));
    const before = structuredClone(retained), read = [];
    SERVICE.DefaultPublicationDeliveryPolicyService = {
      get: async ({ tenant, query }) => {
        assert.equal(tenant, "default");
        read.push(query.ownerModule);
        return { code: "SUC_FIND_00000", count: 1, result: [structuredClone(retained.get(query.ownerModule))] };
      },
      save: () => assert.fail("Replay tried to insert a rollout"),
      update: () => assert.fail("Replay tried to replace a rollout"),
    };
    await owner.installContribution(request);
    assert.deepEqual(read, drafts.map(row => row.ownerModule));
    assert.deepEqual(retained, before);
  }
  assert.deepEqual(seen, [
    ["0.0.1", "419b6bcb583d13518eed5e518ff42f0a922719ffab40e6c7489034a194711da3", 28],
    ["0.0.0", "ba80dd4cbce262feab71b2610011d610e565b515e8697b9cc8b63273c09af400", 26],
    ["0.0.0", "5b9b6f45b1ad6bdd54292cc5c89712338f0e2dbbc0b9bd9c8106ba24f8ca5222", 26],
  ]);
  assert.equal(pins.preConsolidationPin.version, "0.0.2");
  assert.equal(pins.preConsolidationPin.checksum, seen[1][1]);
});

test("every historical current-demo root still belongs to its accelerator's shipping Sample records", () => {
  const sample = require("./evidence/owner-sample-replay/publicationDeliveryPolicies-v2.json");
  for (const moduleName of ["agora.apparel", "circa.ewaste"]) {
    const data = path.join(root, "modules", moduleName, "data");
    const samples = Object.values(require(path.join(data, "manifest.json")).sections).filter(s => s.dataType === "sample");
    const roots = new Set(), storeOwners = new Map();
    for (const s of samples) {
      for (const [member, sha] of Object.entries(s.files || {})) {
        if (/\/store\/records\/.+StoreData\.js$/.test(member)) {
          const storeFile = path.join(data, member);
          assert.equal(hash(fs.readFileSync(storeFile)), sha);
          for (const store of Object.values(require(storeFile))) {
            assert(!storeOwners.has(store.code));
            storeOwners.set(store.code, store.enterpriseRef.code);
          }
        }
        if (!/\/(?:reviewedPublicationPlan|publicationPlan|promotionSetup)\.json$/.test(member)) continue;
        const raw = fs.readFileSync(path.join(data, member));
        assert.equal(hash(raw), sha);
        const source = JSON.parse(raw);
        for (const item of source.items || []) roots.add(item.domain + ":" + item.rootCode);
        for (const campaign of source.campaigns || []) roots.add("promotion:" + campaign.rootCode);
      }
    }
    const selected = new Set(), selectedStores = new Set();
    for (const { ownerModule, stores } of sample.policies) {
      for (const store of stores.filter(s => (s.composition?.name === "agora") === (moduleName === "agora.apparel"))) {
        assert.equal(storeOwners.get(store.storeCode), store.enterpriseCode, store.storeCode);
        selectedStores.add(store.storeCode);
        for (const code of store.rootCodes) {
          const key = ownerModule + ":" + code;
          assert(roots.has(key), moduleName + "/" + key);
          selected.add(key);
        }
      }
    }
    assert.equal(selectedStores.size, moduleName === "agora.apparel" ? 1 : 5);
    assert.equal(selected.size, moduleName === "agora.apparel" ? 6 : 126);
  }
});
