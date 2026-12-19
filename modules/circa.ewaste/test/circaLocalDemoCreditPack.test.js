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
 * @module circa.ewaste/test/circaLocalDemoCreditPack @description Verifies the separate reviewed credit contribution without treating source selection as installed financial acceptance. @owner circa.ewaste @layer test */
const test = require("node:test"),
  assert = require("node:assert/strict"),
  fs = require("node:fs"),
  path = require("node:path"),
  crypto = require("node:crypto");
const manifest = require("../data/manifest.json");
const { historicalSection } = require("./helpers/releasePortability");
const payload = require("../data/sample-v001/operations/loyalty-credit/records/loyaltyCredits.json");
const approvals = require("../../../test/evidence/owner-sample-replay/axis-administration/kickoffCore/data/sample-v001/loyalty/records/sampleCreditApprovals.json");
const {
  frameworkRoot,
  loadRuntime,
} = require("../../../test/helpers/configuration");
const releases = require(
  path.join(
    frameworkRoot,
    "nodics.foundation/modules/nData/nImport/import/src/service/release/defaultDataReleaseService",
  ),
);
const sourceRoot = path.resolve(__dirname, "../data");

test("credit is separate explicit portable sample data, not a rewritten wallet release", () => {
  const section = manifest.sections.circaLocalDemoCredit;
  assert.equal(section.dataType, "sample");
  assert.equal(section.sourceRoot, "sample-v001");
  assert.equal(section.version, "0.0.0");
  assert.equal(section.selectionPolicy, "EXPLICIT");
  assert.equal(section.lifecycle, "OPERATIONAL_VERSIONED");
  assert.equal(section.destinationRole, "LOYALTY");
  assert.deepEqual(section.environmentScope, ["ALL"]);
  assert.equal(section.installer, "LOYALTY_SAMPLE_CREDITS");
  assert.deepEqual(Object.keys(section.files), [
    "sample-v001/operations/loyalty-credit/records/loyaltyCredits.json",
  ]);
  const actual = releases.sourceRootFiles(sourceRoot, "sample-v001");
  for (const [file, hash] of Object.entries(section.files))
    assert.equal(actual[file], hash);
});

test("frozen pre-consolidation release evidence retains its original seal independently of the current manifest", () => {
  const originalSections = [
    "profile",
    "location",
    "waste",
    "waste-policy",
    "loyalty",
    "content",
    "commerce",
    "operations",
    "circaCommerceStaffAssignments",
    "circaMerchantOutletAccess",
    "customer-workspace",
    "sunmarke-profile",
    "sunmarke-location",
    "sunmarke-waste",
    "circaPublicationPlan",
    "store",
    "circaGreenPerksBudget",
    "circaGreenPerksIssuance",
    "circaGreenPerksPublicationPlan",
    "circaRenewWorksBudget",
    "circaRenewWorksIssuance",
    "circaRenewWorksPublicationPlan",
    "circaLoopCycleBudget",
    "circaLoopCycleIssuance",
    "circaLoopCyclePublicationPlan",
    "circaCataloguePublicationPlan",
    "circaCatalogueCurrentPublicationPlan",
    "circaAssetClassification",
    "circaAssetClassificationPublicationPlan",
    "circaDigitalOwnershipPolicies",
  ];
  const prior = Object.fromEntries(
    originalSections.map((code) => [code, historicalSection(code)]),
  );
  assert.equal(
    crypto.createHash("sha256").update(JSON.stringify(prior)).digest("hex"),
    "ae2c254d458cfa2342fee95234cd5a60a4ab6e73cbc5545292cbd5a50dd71280",
  );
});

test("instruction preserves exact original buyer counters and excludes carbon or replenishment", () => {
  assert.equal(payload.contractVersion, 1);
  assert.equal(payload.credits.length, 1);
  const row = payload.credits[0];
  const wallet = Object.values(
    require("../data/sample-v001/loyalty/records/circaLoyaltyWalletData"),
  ).find((record) => record.code === row.walletCode);
  const balance = Object.values(
    require("../data/sample-v001/loyalty/records/circaLoyaltyWalletRewardBalanceData"),
  ).find(
    (record) =>
      record.walletCode === row.walletCode &&
      record.rewardTypeCode === row.rewardTypeCode,
  );
  assert.equal(wallet.ownerType, "CUSTOMER");
  assert.equal(wallet.ownerCode, row.customerCode);
  assert.equal(row.customerCode, "circa-customer");
  assert.equal(row.programCode, "circa");
  assert.equal(row.rewardTypeCode, "points");
  assert.equal(row.amount, "7645");
  for (const key of Object.keys(row.expectedBalance))
    assert.equal(row.expectedBalance[key], balance[key]);
  assert.equal(
    Number(row.expectedBalance.available) + Number(row.amount),
    7763,
  );
  assert.deepEqual(Object.keys(payload).sort(), ["contractVersion", "credits"]);
});

test("native Commerce hosts the Loyalty credit installer with its exact source and atomic provider", () => {
  const native = loadRuntime("commerceServer", "kickoffLocal");
  assert.equal(native.loyalty.transactions.enabled, null);
  assert.equal(native.loyalty.sampleCredits.enabled, undefined);
  assert.equal(native.loyalty.sampleCredits.allowedEnvironments, undefined);
  const approvalManifest = require("../../../test/evidence/owner-sample-replay/axis-administration/kickoffCore/data/manifest.json").sections.loyaltyCreditSourceApprovals;
  assert.deepEqual(approvalManifest.environmentScope, [native.environment.class]);
  assert.deepEqual(manifest.sections.circaLocalDemoCredit.environmentScope, ["ALL"]);
  assert.equal(native.database.transactions.enabled, true);
  assert.equal(native.database.transactions.failClosed, true);
  assert.equal(
    native.data.dataReleases.installers.LOYALTY_SAMPLE_CREDITS,
    "DefaultLoyaltySampleCreditContributionService",
  );
  const previous = global.CONFIG;
  try {
    global.CONFIG = {
      get: (key) => (key === "data" ? native.data : undefined),
    };
    const release = releases.inspectManifest(
      { name: "circa.ewaste", index: 1001 },
      "sample",
      path.join(sourceRoot, "manifest.json"),
      manifest.sections.circaLocalDemoCredit,
      "circaLocalDemoCredit",
      true,
    );
    assert.equal(native.loyalty.sampleCredits.approvedSources, undefined);
    assert.equal(approvals.approvals.length, 1);
    assert.deepEqual(approvals.approvals[0], {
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
  for (const server of ["commerceStagedServer", "wasteServer", "platformServer"]) {
    const runtime = loadRuntime(server, "kickoffLocal");
    assert.notEqual(
      runtime.loyalty?.sampleCredits?.enabled,
      true,
      server,
    );
    assert.notEqual(
      runtime.loyalty?.transactions?.enabled,
      true,
      server,
    );
  }
});

test("Retired Retail decisions replay independently outside current Sample discovery", () => {
  const native = loadRuntime("commerceServer", "kickoffLocal");
  const [provision, fund] = [
    ["circaLocalRetailTestProvisioningApproval", "enterpriseTestProvisioning"],
    ["circaLocalRetailTestFundingApproval", "enterpriseTestFunding"],
  ].map(([code, scopeCode]) => {
    assert.equal(manifest.sections[code], undefined);
    const { section } = require("../../../test/evidence/owner-sample-replay/retiredOperatorReleases.json")[code];
    assert.equal(section.selectionPolicy, "EXPLICIT");
    assert.equal(section.installer, "RUNTIME_RECEIVER_APPROVALS");
    assert.equal(section.destinationRole, native.runtimeRole.code);
    assert.deepEqual(section.environmentScope, [native.environment.class]);
    const [[file, digest]] = Object.entries(section.files);
    const bytes = require("../../../test/helpers/exactFixtureSource")(path.join(sourceRoot, file), digest);
    assert.equal(crypto.createHash("sha256").update(bytes).digest("hex"), digest);
    const approval = JSON.parse(bytes);
    if (approval.contractVersion === 3) assert.equal(Object.hasOwn(approval, "receiver"), false);
    else {
      assert.equal(approval.contractVersion, 1);
      assert.deepEqual(approval.receiver, { project: "nodics.kickoff", environment: "kickoffLocal", server: "commerceServer" });
    }
    assert.equal(approval.tenant, "default");
    assert.equal(approval.policies.length, 1);
    const [policy] = approval.policies;
    assert.equal(policy.scopeCode, scopeCode);
    assert.equal(policy.moduleName, "loyaltyWallet");
    assert.equal(policy.action, "ADOPT");
    assert.deepEqual(policy.entries, [{ enterpriseCode: "GREENPERKS_RETAIL", programCode: "circa", rewardTypeCode: "points" }]);
    const receiver = require(path.join(frameworkRoot,
      "nodics.foundation/modules/nAuth/src/service/identity/defaultRuntimeReceiverApprovalService"));
    assert.equal(receiver.digest(policy.entries), policy.digest);
    return section;
  });
  assert.notDeepEqual(provision.files, fund.files);
});
