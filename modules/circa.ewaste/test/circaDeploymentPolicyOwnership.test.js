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
 * @module circa.ewaste/test/circaDeploymentPolicyOwnership @description Compares Native runtime projections with frozen deployment evidence, active owner defaults and explicit scoped Sample data. @owner circa.ewaste @layer test */
const assert = require("node:assert/strict");
const { createHash } = require("node:crypto");
const { existsSync, readFileSync } = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const { loadRuntime, applicationProfile, activeModuleNames, frameworkRoot } = require("../../../test/helpers/configuration");
const snapshots = require("./fixtures/circaResolvedDeploymentPolicyBeforeExtraction.json");
const demo = require("../config/properties");
const { reviewedRecord, reviewedHistoricalDecision } = require("./helpers/reviewedRecord");

const consolidated = {
  engagementServer: ["processServer", "engagementApi"],
  locationServer: ["wasteServer", "locationCore"],
  loyaltyServer: ["commerceServer", "loyaltyWallet"],
};
const owners = {
  bidding: "nodics.commerce/modules/bidding",
  copilotConversation: "nodics.copilot/modules/copilotConversation",
  copilotProvider: "nodics.copilot/modules/copilotProviders/modules/copilotProvider",
  digitalCore: "nodics.commerce/modules/digitalCommerce/modules/digitalCore",
  eWaste: "nodics.accelerators/modules/waste/modules/eWaste",
  fulfillmentCore: "nodics.commerce/modules/fulfillment/modules/fulfillmentCore",
  media: "nodics.wcms/modules/media",
  ollamaProvider: "nodics.copilot/modules/copilotProviders/modules/ollamaProvider",
  openAiProvider: "nodics.copilot/modules/copilotProviders/modules/openAiProvider",
  order: "nodics.commerce/modules/checkout/modules/order",
  product: "nodics.commerce/modules/baseCommerce/modules/product",
  profile: "nodics.platform/modules/profile",
  promotion: "nodics.commerce/modules/baseCommerce/modules/promotion",
  wasteCore: "nodics.waste/modules/wasteCore",
  wasteImpact: "nodics.waste/modules/wasteImpact",
  wasteSubmission: "nodics.waste/modules/wasteSubmission",
};

function value(source, selector) {
  // Applications are keyed by their registered code, which can itself contain a dot.
  const segments = selector.startsWith("profileExternalIdentity.applications.circa.ewaste.")
    ? ["profileExternalIdentity", "applications", "circa.ewaste", selector.split(".").at(-1)]
    : selector.split(".");
  return segments.reduce((result, key) => result?.[key], source) ?? null;
}

function frameworkValue(moduleName, selector) {
  return value(require(path.join(frameworkRoot, owners[moduleName], "config/properties")), selector);
}

function expectedPolicy(selector, historical, modules, server) {
  const ownerDefault = name => modules.includes(name) ? frameworkValue(name, selector) : null;
  if (selector.startsWith("copilot.providers.adapters.")) {
    if (selector.endsWith(".enabled")) return historical;
    return ownerDefault(selector.startsWith("copilot.providers.adapters.ollama.") ? "ollamaProvider" : "openAiProvider");
  }
  if (selector.startsWith("copilot.providers.profiles.customerGuidance.")) return ownerDefault("copilotConversation");
  if (selector === "copilot.providers.enabled" || selector === "copilot.providers.default.maximumRequestBytes" ||
      selector.startsWith("copilot.providers.profiles.structuredTool.")) return ownerDefault("copilotProvider");
  if (selector.startsWith("product.localization.")) return modules.includes("product") ? historical : null;
  if (selector.startsWith("wasteSubmission.metadataSuggestion.") && !selector.endsWith(".enabled")) return historical;
  if (selector.startsWith("runtimeConfigurationSchemas.telegramExternalIdentity.")) return ownerDefault("profile");
  if (selector.startsWith("profileExternalIdentity.")) return ownerDefault("profile");
  if (selector.startsWith("waste.")) return ownerDefault("wasteCore");
  const root = selector.split(".")[0];
  if (Object.hasOwn(owners, root)) return ownerDefault(root);
  return historical;
}

test("the historical Native and Docker projections retain their exact source bytes", () => {
  for (const [file, sha256] of [
    ["circaResolvedDeploymentPolicyBeforeExtraction", "29c36aab9a4073a3a5ecef951689ef6c1b656b05d15e04c83769c49a75f4ad53"],
    ["circaResolvedCompositionBeforeMetadataExtraction", "43a78f335dba27f186136eb8bc587a30afa8923695d9a35f45b291e2d0b64bdf"],
  ]) assert.equal(createHash("sha256").update(readFileSync(path.join(__dirname, "fixtures", file + ".json"))).digest("hex"), sha256, file);
});

for (const snapshot of snapshots.filter(row => row.environment === "kickoffLocal")) {
  test(snapshot.server + " resolves its Circa policy from its deployed owners", () => {
    const successor = consolidated[snapshot.server];
    if (successor) {
      assert.equal(existsSync(path.join(__dirname, "../../../envs", snapshot.environment, snapshot.server, "package.json")), false);
      assert(activeModuleNames(loadRuntime(successor[0], snapshot.environment)).includes(successor[1]));
      return;
    }
    const runtime = loadRuntime(snapshot.server, snapshot.environment);
    const modules = activeModuleNames(runtime);
    assert.equal(modules.includes("circa.ewaste"), snapshot.selected);
    for (const [selector, historical] of Object.entries(snapshot.expected)) {
      assert.deepEqual(value(runtime, selector), expectedPolicy(selector, historical, modules, snapshot.server), selector);
    }
  });
}

test("explicit owner data retains the selected Store, bidding, marketplace and catalogue facts", () => {
  const original = snapshots.find(row => row.environment === "kickoffLocal" && row.server === "wasteServer").expected;
  const { circaMarketplace } = reviewedRecord("circa.ewaste", "marketplaceBinding", "eWaste", "WASTE");
  const { circaMarketplaceOperationPolicy } = reviewedRecord("circa.ewaste", "marketplaceOperationPolicy", "eWaste", "WASTE");
  assert.equal(circaMarketplace.active, true);
  assert.equal(circaMarketplace.code, demo.eWaste.application.code);
  assert.equal(circaMarketplace.tenant, "default");
  for (const key of ["storeCode", "programCode", "rewardTypeCode"])
    assert.equal(circaMarketplace[key], original["eWaste.marketplace." + key], key);
  assert.equal(circaMarketplaceOperationPolicy.code, circaMarketplace.code);
  assert.equal(circaMarketplaceOperationPolicy.tenant, circaMarketplace.tenant);
  assert.equal(circaMarketplaceOperationPolicy.listingHandoffEnabled, true);
  assert.deepEqual(circaMarketplaceOperationPolicy.digitalOwnership, { enabled: true, qualified: true });

  const records = reviewedRecord("circa.ewaste", "store", "store", "COMMERCE");
  const store = Object.values(records).find(row => row.code === circaMarketplace.storeCode && row.tenant === circaMarketplace.tenant);
  assert.equal(store.active, true);
  const auction = reviewedHistoricalDecision("kickoffCore", "auctionStorePolicy", "bidding", "COMMERCE");
  assert.equal(auction.tenant, circaMarketplace.tenant);
  const bidding = auction.stores.find(row => row.storeCode === store.code);
  assert.equal(bidding.enterpriseCode, store.enterpriseCode);
  assert.equal(store.enterpriseCode, "GREENPERKS_ONLINE");
  assert.equal(bidding.currency, store.defaultCurrency);
  assert.equal(bidding.currency, original["eWaste.marketplace.currency"]);
  assert.equal(store.defaultLocale, original["bidding.stores.circaMainStore.locale"]);
  for (const key of ["orderCodePrefix", "allowOwnerReference"])
    assert.equal(bidding[key], original["bidding.stores.circaMainStore." + key], key);
  const terms = reviewedHistoricalDecision("kickoffCore", "auctionNegotiationTerms", "bidding", "COMMERCE");
  assert.equal(terms.tenant, store.tenant);
  const { negotiation } = terms.stores.find(row => row.storeCode === store.code);
  for (const key of ["amountScale", "maximumAmount", "policyVersion"])
    assert.equal(negotiation[key], original["bidding." + key], key);
  const prices = reviewedRecord("circa.ewaste", "commerce", "circa.ewaste", "COMMERCE_STAGED", "circaPriceBookData.js");
  const priceBook = Object.values(prices).find(row => row.code === original["eWaste.marketplace.priceBookCode"]);
  assert.equal(priceBook.enterpriseCode, store.enterpriseCode);
  assert.equal(priceBook.currency, store.defaultCurrency);
  const products = reviewedRecord("circa.ewaste", "commerce", "circa.ewaste", "COMMERCE_STAGED", "circaProductData.js");
  assert(Object.values(products).some(product => product.tenant === store.tenant && product.enterpriseCode === store.enterpriseCode &&
    product.catalogVersion === original["eWaste.marketplace.catalogVersion"]));
});

test("Circa composition keeps reference identity, reviewed preparation and exact observation evidence", () => {
  assert.deepEqual(Object.keys(demo).sort(), ["backofficeApplicationInitialization", "eWaste", "publish"]);
  assert.deepEqual(Object.keys(demo.eWaste), ["application"]);
  assert.equal(demo.eWaste.application.enabled, undefined);
  assert.deepEqual(demo.eWaste.application.projectModuleName, { $config: "context", name: "moduleCode" });
  const selected = demo.backofficeApplicationInitialization.profiles.circa;
  assert.equal(Object.hasOwn(selected, "applicationCode"), false);
  const platform = loadRuntime("platformServer", "kickoffLocal");
  assert.equal(applicationProfile(platform, "circa").applicationCode, demo.eWaste.application.code);
  assert.equal(selected.preparationSelection, "reviewedCircaPreparation");
  const plan = demo.publish.setup.observation.plans["circa-native-reviewed"];
  assert.deepEqual(plan.moduleName, { $config: "context", name: "moduleCode" });
  const bytes = readFileSync(path.resolve(__dirname, "..", plan.path));
  assert.equal(createHash("sha256").update(bytes).digest("hex"), plan.checksum);
});
