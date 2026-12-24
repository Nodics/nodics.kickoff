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
 * @module circa.ewaste/test/circaMonetaryOutletProposal @description Pins proposed LOCAL business values with actual pure owner arithmetic and Cart model contracts; no import, native qualification, customer grants or journey proof. @layer test @owner circa.ewaste */
const { ownerArtifact } = require('nodics.foundation/modules/nTooling/test/helpers/projectConfiguration');
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const exactFixtureSource = require("../../../test/helpers/exactFixtureSource");
const path = require("node:path");
const { test } = require("node:test");
const { frameworkRoot, loadRuntime } = require("../../../test/helpers/configuration");
const proposal = require("./fixtures/circaMonetaryOutletProposal.json");
const manifest = require("../data/manifest.json");
const source = Object.values(require("./fixtures/history/circaPromotionReviewedData"));
const service = file => require(path.join(frameworkRoot, "nodics.commerce", file));
const exact = require(ownerArtifact(frameworkRoot, 'pricing', 'defaultExactAmountService'));
const selection = require(ownerArtifact(frameworkRoot, 'pricing', 'defaultPriceSelectionService'));
const decision = require(ownerArtifact(frameworkRoot, 'pricing', 'defaultPricingDecisionService'));
const benefit = require(ownerArtifact(frameworkRoot, 'promotion', 'defaultPromotionMerchantBenefitService'));
const tax = require(ownerArtifact(frameworkRoot, 'tax', 'defaultTaxDecisionEngineService'));
const cart = require(ownerArtifact(frameworkRoot, 'cart', 'defaultCartOperationService'));
const routes = require(ownerArtifact(frameworkRoot, 'cart', 'routers', 'router')).cart.customer;
const shortCode = row => row.code.replace("CIRCA_COUPON_", "").replace(/_PROMO$/, "");

test("Local inherits unselected monetary benefit transport rather than pinning a Commerce alias", () => {
  const defaults = service("modules/baseCommerce/modules/promotion/config/properties").promotion.merchantBenefits;
  const runtime = loadRuntime("commerceServer", "kickoffLocal");
  assert.deepEqual(runtime.promotion.merchantBenefits, defaults);
  assert.equal(runtime.promotion.merchantBenefits.enabled, false);
  assert.equal(runtime.promotion.merchantBenefits.pricedSource.qualified, false);
  assert.equal(runtime.digitalCore.merchantRedemption.pricedProvider.qualified, false);
});

test("unreleased proposal remains outside import packs and pins its reviewed source bytes without approval", () => {
  assert.equal(proposal.status, "PROPOSED_LOCAL_DEMO_ONLY_REQUIRES_HUMAN_REVIEW");
  assert.equal(proposal.importable, false);
  assert.equal(proposal.operationalAuthority, false);
  assert.equal(proposal.review.approved, false);
  assert.equal(proposal.review.independentOwnerGatesWaived, false);
  assert.equal(proposal.review.customerOrProductionPolicy, false);
  const bytes = exactFixtureSource(require.resolve("./fixtures/history/circaPromotionReviewedData"), proposal.sourceTerms.sha256);
  assert.equal(crypto.createHash("sha256").update(bytes).digest("hex"), proposal.sourceTerms.sha256);
  assert(!JSON.stringify(manifest).includes("circaMonetaryOutletProposal"));
  assert.equal(proposal.sourceTerms.changeExistingPackBytes, false);
  assert.equal(proposal.deferredPackLayout.newRuntimePacksWrittenByThisProposal, false);
  assert.equal(proposal.deferredPackLayout.existingStoreProfilePromotionPacksChanged, false);
  assert.equal(proposal.deferredPackLayout.existingFourPublicationPlansChanged, false);
  assert.equal(proposal.deferredPackLayout.existingSixBudgetIssuancePacksChanged, false);
});

test("four ordinary goods have exact issuer/outlet AED prices and isolated non-replenishing opening intentions", () => {
  const common = proposal.commonSourceValues;
  assert.equal(proposal.ownership.applicationDataModule, "circa.ewaste");
  assert.equal(common.productClass, "ORDINARY_PHYSICAL_GOOD_USING_EXISTING_DEFAULT_PATH");
  assert.equal(common.inventoryStrategy, "PHYSICAL_STOCK");
  assert.equal(common.variantLevelPricing, false);
  assert.equal(common.digitalCommerceFields, "OMIT");
  assert.equal(common.currency, "AED");
  assert.equal(common.taxRate, "0");
  assert.equal(common.openingQuantityPerSku, "100");
  assert.equal(common.replenishment, "NONE");
  assert.equal(common.migration, "NONE");
  assert.equal(common.repairOrDiagnosisServiceClaim, false);
  assert.deepEqual(proposal.outletGoods.map(row => [row.storeCode, row.issuerEnterpriseCode, row.unitAmount]), [
    ["greenperks-cafe", "GREENPERKS_RETAIL", "300.00"],
    ["greenperks-bistro", "GREENPERKS_RETAIL", "300.00"],
    ["renewworks-repair", "RENEWWORKS_REPAIR_REUSE", "100.00"],
    ["loopcycle-accessories", "LOOPCYCLE_RECYCLING", "300.00"],
  ]);
  for (const field of ["productCode", "variantCode", "sku", "priceRowCode", "warehouseCode", "openingReceiptCode"])
    assert.equal(new Set(proposal.outletGoods.map(row => row[field])).size, 4);
  for (const row of proposal.outletGoods) {
    const owner = proposal.issuerPacks.find(pack => pack.issuerEnterpriseCode === row.issuerEnterpriseCode);
    assert(owner.storeCodes.includes(row.storeCode));
    assert.deepEqual(Object.keys(row.localizedNames).sort(), ["ar", "en"]);
    assert.equal(row.localizedNames.en, row.name);
    assert.match(row.localizedNames.ar, /[\u0600-\u06ff]/);
  }
  assert.equal(proposal.issuerPacks.reduce((sum, pack) => sum + pack.uniquePublicationRoots, 0), 14);
  assert.equal(proposal.deferredPackLayout.selectionPolicy, "EXPLICIT");
  assert.equal(proposal.deferredPackLayout.version, "0.0.1");
  assert.deepEqual(proposal.deferredPackLayout.environmentScope, ["LOCAL"]);
  assert.equal(proposal.deferredPackLayout.opening.installer, "INVENTORY_OPENING_RECEIPTS");
  assert.equal(proposal.deferredPackLayout.opening.snapshotsOrBalanceResetAllowed, false);
});

test("actual Pricing, exact-money, Tax and Promotion arithmetic covers all nine unchanged monetary terms", t => {
  const previous = { SERVICE: global.SERVICE, CLASSES: global.CLASSES };
  t.after(() => Object.assign(global, previous));
  global.SERVICE = { DefaultExactAmountService: exact };
  global.CLASSES = { NodicsError: class extends Error { constructor(code) { super(code); this.code = code; } } };
  const terms = source.filter(row => row.actions.discountType);
  assert.equal(terms.length, 9);
  assert.deepEqual(proposal.monetaryCases.map(row => row.campaign).sort(), terms.map(shortCode).sort());
  for (const row of proposal.monetaryCases) {
    const original = terms.find(item => shortCode(item) === row.campaign);
    const good = proposal.outletGoods.find(item => item.storeCode === row.storeCode);
    const owner = proposal.issuerPacks.find(item => item.issuerEnterpriseCode === good.issuerEnterpriseCode);
    assert.equal(original.enterpriseCode, good.issuerEnterpriseCode);
    assert(original.conditions.storeCodes.includes(row.storeCode));
    assert.equal(row.minimumSubtotal, original.conditions.minimumSubtotal ?? null);
    assert.equal(row.discountType, original.actions.discountType);
    assert.equal(row.declared, original.actions.discountValue);
    assert.equal(row.cap, original.actions.maximumDiscountAmount ?? null);
    assert.equal(row.budget, original.budget.limit);
    const request = { tenant: "default", enterpriseCode: good.issuerEnterpriseCode, storeCode: good.storeCode,
      currency: "AED", productCode: good.productCode, quantity: "1", now: "2026-10-09T00:00:00.000Z" };
    const book = { ...request, code: owner.priceBookCode, status: "ACTIVE" };
    const price = { ...request, code: good.priceRowCode, priceBookCode: owner.priceBookCode,
      minQuantity: "1", unitAmount: good.unitAmount };
    const selected = selection.select(request, [book], [price], exact);
    assert.equal(selected.conflicts.length, 0);
    const priced = decision.decide(request, selected.selected, exact);
    assert.equal(priced.totalAmount, row.expectedSubtotal);
    const discount = benefit.calculate(priced.totalAmount, { percent: row.discountType === "PERCENT", declared: row.declared,
      ...(row.minimumSubtotal === null ? {} : { minimum: row.minimumSubtotal }),
      ...(row.cap === null ? {} : { cap: row.cap }) });
    assert.equal(discount, row.expectedDiscount);
    const net = exact.add(priced.totalAmount, exact.multiply(discount, "-1"));
    assert.equal(net, row.expectedNet);
    assert.equal(tax.calculate({ ...request, taxableAmount: net }, { tenant: "default", status: "ACTIVE",
      jurisdiction: "CIRCA_LOCAL_DEMO", taxCode: "LOCAL_DEMO_ZERO", rate: "0", revision: 1 }, exact).taxAmount, "0");
    assert.equal(selection.select({ ...request, enterpriseCode: "FOREIGN" }, [book], [price], exact).selected, undefined);
    assert.equal(selection.select({ ...request, currency: "POINTS" }, [book], [price], exact).selected, undefined);
    if (row.minimumSubtotal !== null)
      assert.throws(() => benefit.calculate("0", { percent: row.discountType === "PERCENT", declared: row.declared,
        minimum: row.minimumSubtotal }), { code: "ERR_PROMOTION_BENEFIT_UNCONFIRMED" });
  }
});

test("proposed Cart commands use canonical routes and safe product-priced entry models without authority fields", async t => {
  const previous = { SERVICE: global.SERVICE };
  t.after(() => Object.assign(global, previous));
  global.SERVICE = {};
  const execution = proposal.cartExecutionAfterApproval;
  assert.equal(execution.importCartOrEntrySnapshots, false);
  for (const operation of ["create", "addEntry", "calculate"]) {
    const instruction = execution[operation];
    assert.equal(instruction.method, routes[operation].method);
    assert.equal(instruction.route.replace(/\{cartCode\}/g, ":cartCode"), routes[operation].key);
    for (const field of ["enterpriseCode", "tenant", "ownerId", "authData", "subtotal", "unitAmount"])
      assert.equal(Object.hasOwn(instruction.body, field), false);
  }
  const carts = new Set();
  for (const row of proposal.monetaryCases) {
    const good = proposal.outletGoods.find(item => item.storeCode === row.storeCode);
    const cartCode = execution.create.body.cartCode.replace("{campaign}", row.campaign).replace("{runId}", "run01");
    const entryCode = execution.addEntry.body.entryCode.replace("{campaign}", row.campaign).replace("{runId}", "run01");
    assert.match(cartCode, /^[A-Za-z0-9_.-]{1,114}$/);
    assert.match(entryCode, /^[A-Za-z0-9_.:@-]{1,128}$/);
    carts.add(cartCode);
    global.SERVICE.DefaultProductDiscoveryService = { activeSelection: async () => ["isolated-projection-fixture"],
      resolveVariantSku: async request => {
        assert.equal(request.productCode, good.productCode);
        assert.equal(request.variantCode, undefined);
        assert.equal(request.sku, good.sku);
        return good.sku;
      } };
    const entry = await cart.entryModel({ tenant: "default", enterpriseCode: good.issuerEnterpriseCode,
      ownerId: "isolated-model-fixture-not-a-native-buyer", cartCode,
      payload: { entryCode, productCode: good.productCode, sku: good.sku, quantity: "1" } });
    assert.equal(entry.code, entryCode);
    assert.equal(entry.sku, good.sku);
    assert.equal(entry.variantCode, undefined);
    assert.equal(entry.priceQuoteCode, undefined);
  }
  assert.equal(carts.size, 9);
});
