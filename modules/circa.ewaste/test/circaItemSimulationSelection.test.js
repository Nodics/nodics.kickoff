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
 * @module circa.ewaste/test/circaItemSimulationSelection @description Checks inherited standard staff-recording selection and refusal of unselected integrated delivery for 29 unchanged application bundles; not live redemption acceptance. @layer test @owner circa.ewaste */
const assert = require("node:assert/strict");
const path = require("node:path");
const { test } = require("node:test");
const { loadRuntime, frameworkRoot } = require("../../../test/helpers/configuration");
const service = file => require(path.join(frameworkRoot, file));
const itemOwner = service("nodics.commerce/modules/baseCommerce/modules/promotion/src/service/defaultPromotionItemBenefitService");
const simulator = service("nodics.commerce/modules/fulfillment/modules/fulfillmentCore/src/service/defaultFulfillmentItemSimulationService");
const boundary = service("nodics.commerce/modules/fulfillment/modules/fulfillmentCore/src/service/defaultFulfillmentItemDeliveryEvidenceService");
const campaigns = Object.values(require("../data/sample-v001/commerce/records/circaPromotionData"))
  .filter(row => row.actions?.benefitType === "ITEM");

test("Native Local inherits unselected integrated benefits and the standard merchant-screen provider", () => {
  for (const server of ["commerceServer", "commerceStagedServer"]) {
    const native = loadRuntime(server, "kickoffLocal");
    assert.equal(native.environment.class, "LOCAL");
    assert.equal(native.promotion.merchantBenefits.enabled, false);
    assert.equal(native.digitalCore.merchantRedemption.providerService, "DefaultDigitalCommerceMerchantScreenProviderService");
    assert.equal(native.promotion.merchantBenefits.itemEvidenceMode, "VERIFIED");
    assert.equal(native.promotion.merchantBenefits.itemEvidenceService, null);
    assert.equal(native.promotion.merchantBenefits.qualified, false);
    assert.deepEqual(native.fulfillmentCore.itemSimulation.environmentAllowlist, []);
    assert.equal(native.fulfillmentCore.itemSimulation.enabled, false);
  }
});

test("all 29 Circa ITEM promises remain unchanged and cannot invoke unselected integrated delivery", async t => {
  const previous = { CONFIG: global.CONFIG, SERVICE: global.SERVICE, CLASSES: global.CLASSES, NODICS: global.NODICS };
  t.after(() => Object.assign(global, previous));
  const configuration = loadRuntime("commerceServer", "kickoffLocal");
  global.CONFIG = { get: key => configuration[key] };
  global.NODICS = { getSelectedEnvironmentName: () => "kickoffLocal" };
  global.CLASSES = { NodicsError: class extends Error { constructor(code) { super(code); this.code = code; } } };
  global.SERVICE = { DefaultFulfillmentItemSimulationService: simulator,
    DefaultFulfillmentItemDeliveryEvidenceService: boundary };
  const before = structuredClone(campaigns);
  assert.equal(campaigns.length, 29);
  for (const campaign of campaigns) {
    const original = { ...campaign, revision: 1 };
    const coupon = { code: "isolated:" + campaign.code, productCode: campaign.conditions.sourceProductCode,
      promotionCode: campaign.code, soldTo: "isolated-buyer", soldAt: new Date(Date.now() - 60000).toISOString(),
      issuerEnterpriseRef: campaign.issuerEnterpriseRef };
    for (const storeCode of campaign.conditions.storeCodes) {
      const request = { tenant: campaign.tenant, enterpriseCode: "GREENPERKS_ONLINE",
        storeCode, storeRevision: 1, targetCode: "isolated-redemption",
        payload: { merchantReceiptReference: "SIM:" + campaign.code + ":" + storeCode } };
      assert.equal(itemOwner.simulationSelected(), false);
      await assert.rejects(itemOwner.validate(request, original, coupon), { code: "ERR_PROMOTION_BENEFIT_UNCONFIRMED" });

    }
  }
  assert.deepEqual(campaigns, before);
});

test("native Commerce preserves coupon and ownership admission and inherits Promotion pacing", () => {
  const operational = require("../../../envs/kickoffLocal/commerceServer/config/properties");
  assert.equal(operational.promotion?.setupPacing, undefined);
  for (const server of ["commerceServer", "commerceStagedServer"]) {
    const p = loadRuntime(server, "kickoffLocal");
    const selected = server === "commerceServer";
    assert.equal(p.promotion.sellerAuthorization.enabled, undefined);
    assert.equal(p.promotion.sellerAuthorization.qualified, undefined);
    assert.equal(p.promotion.purchasedRights.enabled, undefined);
    assert.equal(p.promotion.purchasedRights.qualified, undefined);
    assert.equal(p.digitalCore.merchantRedemption.enabled, null);
    assert.equal(p.digitalCore.merchantRedemption.storeScope.enabled, null);
    assert.equal(p.digitalCore.merchantRedemption.storeScope.qualified, null);
    assert.equal(p.apiExposure.categories.commerceSellerAuthorizationManagement.receiverSelected, selected);
    assert.equal(p.promotion.merchantBenefits.qualified, false);
    assert.equal(p.promotion.merchantBenefits.pricedSource.qualified, false);
    assert.equal(p.digitalCore.merchantRedemption.pricedProvider.qualified, false);
    assert.equal(p.pricing.merchantEvidence.qualified, undefined);
    assert.equal(p.apiExposure.categories.commerceMerchantPricing.receiverSelected, selected);
    assert.equal(p.digitalCore.digitalOwnership.enabled, null);
    assert.equal(operational.digitalCore, undefined);
    assert.equal(p.digitalCore.digitalOwnership.qualified, selected ? null : false);
    assert.deepEqual(p.promotion.setupPacing, { preflightDelayMs: 0, issuanceDelayMs: 0 });
    assert.equal(p.httpHardening.rateLimit.enabled, true);
    assert.equal(p.httpHardening.rateLimit.max, 600);
    assert.equal(p.httpHardening.rateLimit.windowMs, 60000);
  }
});
