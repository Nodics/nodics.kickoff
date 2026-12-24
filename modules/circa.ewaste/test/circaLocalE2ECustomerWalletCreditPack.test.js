/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";

/**
 * @override Extend the owner’s test scenarios with project-specific cases and retain the existing assertions.
 * @module circa.ewaste/test/circaLocalE2ECustomerWalletCreditPack
 * @description Verifies the immutable kickoffLocal E2E customer-wallet funding successor and its exact deployment admission.
 * @owner circa.ewaste
 * @layer test
 */
const { ownerArtifact } = require('nodics.foundation/modules/nTooling/test/helpers/projectConfiguration');
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const manifest = require("../../../test/evidence/owner-sample-replay/owner-settings/circa.ewaste/data/manifest.json");
const payload = require("../../../test/evidence/owner-sample-replay/owner-settings/circa.ewaste/data/sample-v001/operations/loyalty-e2e-credit/records/loyaltyCredits.json");
const { applicationProfile, frameworkRoot, loadRuntime } = require("../../../test/helpers/configuration");
const releases = require(ownerArtifact(frameworkRoot, 'import', 'defaultDataReleaseService'));
const loyaltyDefaults = require(ownerArtifact(frameworkRoot, "loyaltyWallet", "properties", "config"));
const sourceRoot = path.resolve(__dirname, "../../../test/evidence/owner-sample-replay/owner-settings/circa.ewaste/data");
const sectionCode = "circaLocalE2ECustomerWalletCredit";

test("successor is an immutable explicit Loyalty sample release with exact source bytes", () => {
  assert.equal(require("../data/manifest.json").sections[sectionCode], undefined);
  const section = manifest.sections[sectionCode];
  assert.equal(section.dataType, "sample");
  assert.equal(section.sourceRoot, "sample-v001");
  assert.equal(section.version, "0.0.0");
  assert.equal(section.selectionPolicy, "EXPLICIT");
  assert.equal(section.lifecycle, "OPERATIONAL_VERSIONED");
  assert.equal(section.destinationRole, "LOYALTY");
  assert.deepEqual(section.environmentScope, ["ALL"]);
  assert.equal(section.versioningPolicy, "IMMUTABLE");
  assert.equal(section.installer, "LOYALTY_SAMPLE_CREDITS");
  assert.deepEqual(Object.keys(section.files), [
    "sample-v001/operations/loyalty-e2e-credit/records/loyaltyCredits.json",
  ]);
  const sourceFiles = releases.sourceRootFiles(sourceRoot, "sample-v001");
  for (const [file, checksum] of Object.entries(section.files)) {
    assert.equal(sourceFiles[file], checksum);
  }
});

test("successor guards the observed customer POINTS balance without replaying history", () => {
  assert.equal(payload.contractVersion, 1);
  assert.equal(payload.credits.length, 1);
  const instruction = payload.credits[0];
  assert.deepEqual(instruction, {
    code: "CIRCA_KICKOFF_LOCAL_E2E_CUSTOMER_POINTS_20261020",
    customerCode: "circa-customer",
    walletCode: "WALLET_ED16C8FCF19E1FE586E3DA5D",
    programCode: "circa",
    rewardTypeCode: "points",
    amount: "7645",
    approvalReference: "CIRCA_KICKOFF_LOCAL_E2E_FUNDING_20261020",
    expectedBalance: {
      available: "0.00",
      reserved: "0.00",
      earned: "7763.00",
      spent: "7763.00",
      expired: "0.00",
      reversed: "82.00",
      revision: 86,
    },
  });
  const historical = require("../data/sample-v001/operations/loyalty-credit/records/loyaltyCredits.json");
  assert.notEqual(instruction.code, historical.credits[0].code);
  assert.notEqual(instruction.approvalReference, historical.credits[0].approvalReference);
});

test("historical approval matches the archived instruction and fresh setup selects only the original demo credit", () => {
  const platform = loadRuntime("platformServer", "kickoffLocal");
  const packages = applicationProfile(platform, "circa").preparation.prerequisites;
  const credit = packages.find(row => row.code === "circa.ewaste:circaLocalDemoCredit");
  const runtime = loadRuntime(credit.targetServer, "kickoffLocal");
  assert.equal(credit.targetRuntimeRole, runtime.runtimeRole.code);
  const previous = global.CONFIG;
  try {
    global.CONFIG = { get: key => (key === "data" ? runtime.data : undefined) };
    const release = releases.inspectManifest(
      { name: "circa.ewaste", index: 1001 },
      "sample",
      path.join(sourceRoot, "manifest.json"),
      manifest.sections[sectionCode],
      sectionCode,
      true,
    );
    assert.equal(release.checksum, "639d05972d3ae328f5b0a903d7ed51b953603eb8d9fbde1ecb5ec73071bc0b90");
    const approvals = require("../../../test/evidence/owner-sample-replay/owner-settings/kickoffCore/data/sample-v001/loyalty/records/sampleCreditApprovals.json").approvals;
    assert.equal(runtime.loyalty.sampleCredits.approvedSources, undefined);
    assert.deepEqual(approvals[1], {
      environmentCode: "kickoffLocal",
      tenantCode: "default",
      enterpriseCode: "GREENPERKS_ONLINE",
      releaseCode: release.releaseCode,
      version: release.version,
      checksum: release.checksum,
      installer: "LOYALTY_SAMPLE_CREDITS",
      instructionCode: payload.credits[0].code,
      approvalReference: payload.credits[0].approvalReference,
      status: "APPROVED",
    });
  } finally {
    global.CONFIG = previous;
  }

  assert.equal(packages.filter(row => row.code === `circa.ewaste:${sectionCode}`).length, 0);
  assert.equal(packages.filter(row => row.code === "circa.ewaste:circaLocalDemoCredit").length, 1);
  assert.deepEqual(loyaltyDefaults.loyalty.sampleCredits, {
    maximumInstructions: 100,
  });
});
