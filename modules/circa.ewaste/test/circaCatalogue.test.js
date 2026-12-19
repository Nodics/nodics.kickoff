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
 * @module circa.ewaste/test/circaCatalogue @description Checks reference adoption of Product browsing and eWaste Store selection, not generic catalogue algorithms. @layer test @owner circa.ewaste */
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { frameworkRoot, loadRuntime } = require("../../../test/helpers/configuration");
const marketplace = require(path.join(frameworkRoot,
  "nodics.accelerators/modules/waste/modules/eWaste/src/service/defaultEWasteMarketplaceService"));
const experienceOwner = require(path.join(frameworkRoot,
  "nodics.accelerators/modules/waste/modules/eWaste/src/service/defaultEWasteExperienceService"));
const moduleTransport = require(path.join(frameworkRoot,
  "nodics.foundation/modules/nService/src/service/module/defaultModuleService"));
const productDefaults = require(path.join(frameworkRoot,
  "nodics.commerce/modules/baseCommerce/modules/product/config/properties")).product;

test("Native Local selects Circa Store while inheriting Product browse policy and governed checkout terms", async (t) => {
  const runtime = loadRuntime("wasteServer");
  const commerce = loadRuntime("commerceServer");
  assert.equal(runtime.eWaste.catalogue, undefined);
  for (const key of ["maximumPageSize", "defaultPageSize", "allowTenantQuery", "rankingFailureBehavior"]) {
    assert.deepEqual(commerce.product.discovery[key], productDefaults.discovery[key]);
  }
  assert.equal(commerce.product.discovery.catalogue.enabled, true);
  assert.equal(commerce.product.discovery.activationService, "DefaultProductPublicationTargetService");
  const { circaMarketplace } = require("../data/sample-v001/marketplace-binding/records/circaEWasteMarketplaceBindingData");
  const { storeCode } = circaMarketplace;
  const { currency, jurisdiction } = runtime.eWaste.marketplace;
  assert.equal(runtime.eWaste.marketplace.storeCode, null);
  assert.equal(storeCode, "circaMainStore");
  assert.equal(currency, null);
  assert.equal(jurisdiction, null);
  assert.equal(commerce.bidding.stores[storeCode], undefined);
  const { tenant, stores } = require("../../../test/evidence/owner-sample-replay/axis-administration/kickoffCore/data/sample-v001/bidding/records/auctionStorePolicy.json");
  const decision = stores.find(row => row.storeCode === storeCode);
  const policies = require("../data/sample-v001/commerce/records/circaTaxPolicyData");
  const tax = Object.values(policies).find(row => row.code === decision.taxRootCode);
  const calls = [];
  const adapter = {
    ...marketplace,
    experience: () => ({
      ...experienceOwner,
      settings: () => runtime.eWaste,
      store: () => ({ context: request => ({ tenant: request.tenant }) }),
      remote: function (...args) {
        calls.push(args);
        return experienceOwner.remote.apply(this, args);
      },
    }),
  };
  const previous = global.SERVICE;
  t.after(() => {
    if (previous === undefined) delete global.SERVICE;
    else global.SERVICE = previous;
  });
  global.SERVICE = {
    DefaultModuleService: {
      isLocalModuleActive: () => false,
      invokeModule: async (call) => {
        assert.equal(call.tenant, tenant);
        assert.equal(call.header["X-Enterprise-Code"], decision.enterpriseCode);
        assert.deepEqual(call.secureTransport, { required: true });
        assert.equal(call.followRedirects, false);
        assert.equal(call.targetAuthority.publication, "OPERATIONAL");
        if (call.moduleName === "bidding") {
          assert.deepEqual(call.requestBody, { storeCode });
          return { tenant, storeCode, currency: decision.currency, jurisdiction: tax.jurisdiction };
        }
        assert.ok(call.params instanceof URLSearchParams);
        assert.equal(call.apiName, "/products/discovery");
        const uri = moduleTransport.resolveFetchUri({ ...call, method: call.methodName,
          uri: new URL(call.apiName, "https://owner.test").href });
        const query = new URL(uri).searchParams;
        assert.equal(query.get("storeCode"), "circaMainStore");
        assert.equal(query.get("locale"), runtime.eWaste.marketplace.locale);
        assert.equal(query.get("view"), "AVAILABLE_SHOP");
        assert.equal(query.has("pageSize"), false);
        return { products: [] };
      }
    },
    DefaultEWasteMarketplaceBindingService: { get: async ({ query }) => {
      assert.deepEqual(query, { tenant: circaMarketplace.tenant, code: circaMarketplace.code });
      return { code: "SUC_FIND_00000", count: 1, result: [circaMarketplace] };
    } },
  };
  const request = { tenant, authData: { tenant, entCode: decision.enterpriseCode } };
  await adapter.products(request, "/products/discovery", { view: "AVAILABLE_SHOP", storeCode: "untrusted" });
  const [forwarded, moduleName, connection, api, method] = calls[0];
  assert.equal(forwarded, request);
  assert.equal(moduleName, "product");
  assert.equal(connection, "commerce");
  assert.equal(method, "GET");
  assert.equal(api, "/products/discovery");

  const terms = await adapter.checkoutTerms(request);
  assert.equal(terms.currency, "POINTS");
  assert.equal(terms.jurisdiction, "CIRCA_SAMPLE");
  assert.deepEqual(calls[1], [request, "bidding", "commerce", "/internal/auctions/store-terms", "POST",
    { storeCode }, undefined, { secureTransport: { required: true } }]);
});
