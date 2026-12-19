/*
 *  Copyright (c) 2026 Nodics All rights reserved.
 *
 *  This source code is licensed under the license found in the
 *  LICENSE file in the root directory of this source tree.
 */

"use strict";

const assert = require("node:assert/strict");
const path = require("node:path");
const test = require("node:test");

/**
 * @override Extend the owner’s test scenarios with project-specific cases and retain the existing assertions.
 * @module kickoff/test/agoraProductSearchPublicationContract
 * @description Verifies Agora Product seed data satisfies Product bilingual publication and nSearch projection boundaries.
 * @layer test
 * @owner agora.apparel
 */

const projectRoot = path.resolve(__dirname, "..");
const { frameworkRoot, importedPriceRows } = require('./helpers/configuration');
const productRoot = path.join(
  frameworkRoot,
  "nodics.commerce/modules/baseCommerce/modules/product",
);
const agoraDataRoot = path.join(projectRoot, "modules/agora.apparel/data");
const agoraCommerceRelease = require(path.join(agoraDataRoot, "manifest.json"))
  .sections.agoraApparelCommerceCatalog;
const agoraProductRoot = path.join(
  agoraDataRoot,
  agoraCommerceRelease.sourceRoot,
  "commerce/records",
);

const localizationPolicy = require(path.join(productRoot, "src/service/defaultProductLocalizationPolicyService"));
const searchPublication = require(path.join(productRoot, "src/service/defaultProductSearchPublicationService"));
const publicationFixture = require(path.join(productRoot, "test/helpers/searchPublication"));
const products = require(
  path.join(agoraProductRoot, "agoraApparelProductData"),
);
const productLocalizations = require(
  path.join(agoraProductRoot, "agoraApparelProductLocalizationData"),
);
const categories = require(
  path.join(agoraProductRoot, "agoraApparelCategoryData"),
);
const categoryLocalizations = require(
  path.join(agoraProductRoot, "agoraApparelCategoryLocalizationData"),
);
const variants = require(
  path.join(agoraProductRoot, "agoraApparelProductVariantData"),
);
const variantLocalizations = require(
  path.join(agoraProductRoot, "agoraApparelProductVariantLocalizationData"),
);
const priceBooks = require(
  path.join(agoraProductRoot, "agoraApparelPriceBookData"),
);
const priceRows = require(
  path.join(agoraProductRoot, "agoraApparelPriceRowData"),
);
// Historical records are isolated operational doubles, never the active import
// plan. Live stock and coupon issuance require their Online owner commands.
const operationalFixtureRoot = path.join(__dirname, "fixtures/compatibility/apparelOperational");
const inventoryBalances = require(
  path.join(operationalFixtureRoot, "agoraApparelInventoryBalanceData"),
);
const promotions = require(
  path.join(agoraProductRoot, "agoraApparelPromotionData"),
);
const couponBatches = require(
  path.join(operationalFixtureRoot, "agoraApparelCouponBatchData"),
);
const coupons = require(path.join(operationalFixtureRoot, "agoraApparelCouponData"));

let indexed;
test.beforeEach(async () => {
  assert(values(priceRows).every(row => !Object.hasOwn(row, "tenant") && !Object.hasOwn(row, "enterpriseCode")));
  ({ indexed } = publicationFixture({
    priceBooks: values(priceBooks), priceRows: await importedPriceRows(values(priceBooks), values(priceRows), request.tenant),
    inventoryBalances: values(inventoryBalances), generatedSearch: true,
  }));
});

const request = {
  tenant: "default",
  correlationId: "corr-agora-product-search-1",
  authData: { groups: ["adminGroup"] },
  now: "2026-08-14T00:00:00.000Z",
};

function values(records) {
  return Object.values(records);
}

function byOwner(records, propertyName, ownerCode) {
  return values(records).filter((record) => record[propertyName] === ownerCode);
}

test("Agora Product seed satisfies the current Product required-locale policy", () => {
  for (const product of values(products)) {
    const result = localizationPolicy.completeness(
      request,
      byOwner(productLocalizations, "productCode", product.code),
      "product",
    );
    assert.equal(result.complete, true);
    assert.deepEqual(result.requiredLocales.sort(), ["ar", "en"]);
  }
  for (const category of values(categories)) {
    const result = localizationPolicy.completeness(
      request,
      byOwner(categoryLocalizations, "categoryCode", category.code),
      "category",
    );
    assert.equal(result.complete, true);
    assert.deepEqual(result.requiredLocales.sort(), ["ar", "en"]);
  }
  for (const variant of values(variants)) {
    const result = localizationPolicy.completeness(
      request,
      byOwner(variantLocalizations, "variantCode", variant.code),
      "variant",
    );
    assert.equal(result.complete, true);
    assert.deepEqual(result.requiredLocales.sort(), ["ar", "en"]);
  }
});

test("Agora Apparel seed includes coupon products for digital commerce end-to-end testing", () => {
  const couponProducts = values(products).filter(
    (product) => product.digitalDeliveryType === "COUPON_CODE",
  );

  assert.deepEqual(couponProducts.map((product) => product.code).sort(), [
    "agoraCapsuleEdit10Coupon",
    "agoraPrivateSale20Coupon",
    "agoraStylePass5Coupon",
  ]);

  for (const product of couponProducts) {
    const localizations = byOwner(
      productLocalizations,
      "productCode",
      product.code,
    );
    const productVariants = byOwner(variants, "productCode", product.code);
    const productPriceRows = byOwner(priceRows, "productCode", product.code);
    const binding = product.digitalCommerce;
    const batchCoupons = values(coupons).filter(
      (coupon) => coupon.batchCode === binding.couponBatchCode,
    );

    assert.equal(product.productType, "DIGITAL");
    assert.equal(product.fulfillmentStrategy, "DIGITAL_COMMERCE");
    assert.equal(binding.inventoryStrategy, "COUPON_CODE_POOL");
    assert.equal(binding.providerModule, "promotion");
    assert.equal(localizations.length, 2);
    assert(
      localizations.every((item) =>
        item.classificationValues.categoryCodes.includes("agoraDigitalCoupons"),
      ),
    );
    assert.equal(productVariants.length, 1);
    assert.equal(
      productVariants[0].attributes.digitalDeliveryType,
      "COUPON_CODE",
    );
    assert.equal(productPriceRows.length, 1);
    assert.equal(
      values(promotions).some(
        (promotion) =>
          promotion.code === binding.promotionCode &&
          promotion.conditions.couponRequired === true,
      ),
      true,
    );
    assert.equal(
      values(couponBatches).some(
        (batch) =>
          batch.code === binding.couponBatchCode &&
          batch.promotionCode === binding.promotionCode,
      ),
      true,
    );
    assert.equal(
      batchCoupons.length,
      values(couponBatches).find(
        (batch) => batch.code === binding.couponBatchCode,
      ).issuedCount,
    );
    assert(
      batchCoupons.every(
        (coupon) =>
          coupon.status === "ACTIVE" &&
          coupon.maxUses === 1 &&
          coupon.usedCount === 0,
      ),
    );
    assert.equal(
      values(inventoryBalances).some(
        (balance) =>
          balance.sku === productVariants[0].sku &&
          balance.inventoryStrategy === "COUPON_CODE_POOL",
      ),
      true,
    );
  }
});

test("Agora Product seed publishes customer-safe English and Arabic Product search projections", async () => {
  for (const product of values(products)) {
    const localizations = byOwner(
      productLocalizations,
      "productCode",
      product.code,
    );
    const categoryCodes = localizations.find((item) => item.locale === "en")
      .classificationValues.categoryCodes;
    const productVariants = values(variants).filter(
      (item) => item.productCode === product.code,
    );
    const variantCodes = productVariants.map((item) => item.code);

    const result = await searchPublication.publish(request, {
      product,
      localizations,
      storeCode: "agoraApparelStore",
      currency: "USD",
      categoryCodes,
      variantCodes,
      variants: productVariants,
    });

    assert.equal(result.publication.localization.complete, true);
    assert.deepEqual(result.projections.map((item) => item.locale).sort(), [
      "ar",
      "en",
    ]);
  }

  assert(indexed.every((item) => item.model.tenant === "default"));
  assert(indexed.every((item) => item.model.storeCode === "agoraApparelStore"));
  assert(
    indexed.every(
      (item) =>
        item.model.payload.price && item.model.payload.price.currency === "USD",
    ),
  );
  assert(
    indexed.every(
      (item) =>
        item.model.payload.availability &&
        item.model.payload.availability.status === "IN_STOCK",
    ),
  );
});
