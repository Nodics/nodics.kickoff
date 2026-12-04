/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";
// Frozen reviewed fixture, not deployed authority or configuration-derived access.
const runtimePermissions = require("./fixtures/kickoffNativeRuntimePermissions.json");

/**
 * @override Extend the owner’s test scenarios with project-specific cases and retain the existing assertions.
 * @module kickoff/test/circaMonetaryNativeAdoption @description Checks approved native admission selections, never installed financial qualification. @owner nodics.kickoff @layer test */
const test = require("node:test"), assert = require("node:assert/strict");
const { loadRuntime, reviewedReceiverApproval } = require("./helpers/configuration");
const proposal = require("../modules/circa.ewaste/test/fixtures/circaMonetaryOutletProposal.json");

test("Pricing admission retains reviewed issuer scopes without selecting integrated coupon redemption", () => {
  const p = loadRuntime("commerceServer", "kickoffLocal"), policy = p.pricing.merchantEvidence;
  assert.equal(policy.qualified, undefined);
  assert.equal(policy.businessCallers.enabled, undefined);
  assert.equal(p.runtimeRole.publication, "OPERATIONAL");
  assert.equal(policy.businessCallers.runtimeRole, undefined);
  assert.deepEqual(policy.businessCallers.callers, []);
  const entries = reviewedReceiverApproval("commerceReceiverApprovals").policies
    .find(item => item.moduleName === "pricing" && item.scopeCode === "merchantEvidence").entries;
  assert.deepEqual(entries.map(row => row.enterpriseCode), proposal.issuerPacks.map(row => row.issuerEnterpriseCode));
  for (const row of entries) assert.deepEqual(row, {
    tenant: "default", principalEnterpriseCode: "default", enterpriseCode: row.enterpriseCode,
    serviceId: "apiAdmin", projectCode: "nodics.kickoff", environmentCode: "kickoffLocal", serverCode: "commerceServer",
    instanceCode: p.runtimeIdentity.instanceCode, assignmentCode: "kickoff-local-commerce-runtime-deployment"
  });
  assert.equal(p.apiExposure.categories.commerceMerchantPricing.receiverSelected, true);
  assert.equal(p.promotion.merchantBenefits.enabled, false);
  assert.equal(p.promotion.merchantBenefits.qualified, false);
  assert.equal(p.promotion.merchantBenefits.pricedSource.qualified, false);
  assert.equal(p.promotion.merchantBenefits.pricedSource.allowInsecureLoopback, false);
  assert.equal(p.promotion.merchantBenefits.itemEvidenceMode, "VERIFIED");
  assert.equal(p.digitalCore.merchantRedemption.pricedProvider.qualified, false);
  assert.equal(p.promotion.merchantBenefits.itemEvidenceService, null);
  assert.equal(p.digitalCore.merchantRedemption.providerService, "DefaultDigitalCommerceMerchantScreenProviderService");
  assert.equal(p.database.transactions.enabled, true);
  assert.equal(p.database.transactions.failClosed, true);
});

test("monetary selection does not enable sibling owner integrations", () => {
  for (const server of ["commerceStagedServer", "platformServer", "wasteServer"]) {
    const p = loadRuntime(server, "kickoffLocal");
    assert.notEqual(p.pricing?.merchantEvidence?.businessCallers?.enabled, true);
    assert.notEqual(p.apiExposure.categories.commerceMerchantPricing?.receiverSelected, true);
    assert.notEqual(p.digitalCore?.merchantRedemption?.pricedProvider?.qualified, true);
    assert.equal(runtimePermissions[server].includes("commerce.pricing.merchant.evidence"), false);
  }
});
