/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";
/**
 * @module nodics.kickoff/test/agoraDemoSellingContextContract.test
 * @layer test
 * @owner nodics.kickoff
 * @override Extend the owner’s test scenarios with project-specific cases and retain the existing assertions.
 * @description Verifies published demo catalogue selling context and variant/price references. */
const assert = require("node:assert/strict");
const test = require("node:test");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { loadRuntime, importedPriceRows } = require("./helpers/configuration");
const profile = loadRuntime(
  "commerceStagedServer",
);
function uniqueMatch(items, predicate, description) {
  const matches = items.filter(predicate);
  assert.equal(matches.length, 1, description);
  return matches[0];
}

test("the Apparel release has consistent enterprise, currency and sellable references", async () => {
  const domain = uniqueMatch(
    profile.activeModules.compositions.agora.domains,
    candidate => candidate.code === "apparel",
    "Apparel domain in the current Agora composition",
  );
  assert.equal(domain.frameworkGroup, "agora");
  assert.equal(Object.hasOwn(domain, "projectPack"), false);
  const pack = uniqueMatch(
    profile.activeModules.modules,
    name => name === "agora.apparel",
    "Explicit Apparel Sample on Commerce Staged",
  );
  const root = path.resolve(__dirname, "../modules", pack);
  const metadata = require(path.join(root, "package.json")).nodics;
  assert.equal(metadata.referenceDemo, true);
  assert.ok(metadata.extends.includes(domain.frameworkGroup));
  const dataRoot = path.join(root, "data");
  const manifest = require(path.join(dataRoot, "manifest.json"));
  const sections = Object.values(manifest.sections);
  const release = uniqueMatch(
    sections,
    (section) => section.destinationRole === "COMMERCE_STAGED" &&
      Object.keys(section.files || {}).some((file) => file.endsWith("ProductData.js")),
    "Staged product catalogue release",
  );
  const records = new Map();
  for (const [relative, checksum] of Object.entries(release.files)) {
    const file = path.join(dataRoot, relative);
    assert.equal(
      crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex"),
      checksum,
      relative,
    );
    if (!relative.includes("/records/")) continue;
    const values = Object.values(require(file));
    for (const record of values) {
      if (relative.endsWith("PriceRowData.js")) {
        assert(!Object.hasOwn(record, "tenant") && !Object.hasOwn(record, "enterpriseCode"));
        continue;
      }
      assert.equal(record.tenant, "default");
      assert.equal(
        record.enterpriseCode,
        "default",
        `${relative}:${record.code}`,
      );
    }
    records.set(path.basename(relative), values);
  }
  const read = (suffix) => {
    const file = uniqueMatch([...records.keys()], name => name.endsWith(suffix), suffix);
    const rows = records.get(file);
    assert(rows.length > 0, "Staged selling data must contain " + suffix);
    return rows;
  };
  const storeRelease = uniqueMatch(
    sections,
    (section) => section.destinationRole === "COMMERCE" &&
      Object.keys(section.files || {}).some((file) => file.endsWith("StoreData.js")),
    "Operational Store release",
  );
  const storeFile = uniqueMatch(
    Object.keys(storeRelease.files),
    (file) => file.endsWith("StoreData.js"),
    "Store record source",
  );
  assert.equal(crypto.createHash("sha256")
    .update(fs.readFileSync(path.join(dataRoot, storeFile))).digest("hex"), storeRelease.files[storeFile]);
  const store = uniqueMatch(Object.values(require(path.join(dataRoot, storeFile))),
    row => row.code === "agoraApparelStore", "Apparel Store reference");
  assert.equal(store.status, "ACTIVE");
  const books = new Map(
    read("PriceBookData.js").map((item) => [item.code, item]),
  );
  const products = new Map(
    read("ProductData.js").map((item) => [item.code, item]),
  );
  assert(products.size > 0);
  const authored = read("PriceRowData.js");
  const prices = await importedPriceRows([...books.values()], authored, store.tenant);
  assert.equal(prices.length, authored.length);
  for (const row of prices) {
    const book = books.get(row.priceBookCode);
    assert.equal(book.enterpriseCode, store.enterpriseRef.code);
    assert.equal(row.tenant, store.tenant);
    assert.equal(row.enterpriseCode, book.enterpriseCode);
    assert.equal(products.get(row.productCode)?.enterpriseCode, book.enterpriseCode);
    assert.equal(row.currency, store.defaultCurrency);
    assert.equal(books.get(row.priceBookCode)?.currency, row.currency);
  }
  const variants = read("ProductVariantData.js");
  const skus = new Set();
  for (const variant of variants) {
    assert(products.has(variant.productCode));
    assert(variant.sku);
    assert(!skus.has(variant.sku));
    skus.add(variant.sku);
  }
  const pricedProducts = new Set(prices.filter(row => row.active).map(row => row.productCode));
  const variantProducts = new Set(variants.filter(row => row.active).map(row => row.productCode));
  for (const product of products.values()) {
    if (!product.active) continue;
    assert(pricedProducts.has(product.code), "Missing active Sample price for " + product.code);
    assert(variantProducts.has(product.code), "Missing active Sample variant for " + product.code);
  }
  // Opening stock is owned by the operational Inventory release.
  assert.equal([...records.keys()].some(file => file.endsWith("InventoryBalanceData.js")), false);
  const headerFile = uniqueMatch(Object.keys(release.files),
    (file) => file.endsWith("CatalogHeader.js"), "Staged catalogue header");
  const header = require(path.join(dataRoot, headerFile));
  assert.equal(header.store, undefined);
  assert.equal(header.tax.policies.options.schemaName, "taxPolicy");
});
