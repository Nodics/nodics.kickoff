/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @override Extend the owning command through its supported project inputs and preserve the documented output contract.
 * @module scripts/acceptance/adapters/circaBiddingRepublishAdapter
 * @description Delegates the reviewed Circa cancellation/republication acceptance step to Product.
 * @layer test
 * @owner nodics.kickoff
 * @remarks This adapter supplies only existing Circa project selectors and runtime transport. Product
 * owns immutable graph preparation, held-bundle proof, Pricing evidence, publication and Online receipt.
 */

import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
const require = createRequire(import.meta.url);
const runtimeStart = require("nodics.foundation/modules/nTooling/src/service/project/defaultProjectRuntimeStartService");
export const BIDDING_SELECTION = "scripts/acceptance/fixtures/circa-bidding-auction.json";

/** Resolve only the reviewed cancellation listing, its exact Store and the active Profile Enterprise. */
export async function resolveRepublishPlacement({ projectRoot, frameworkRoot }, evidence) {
  const { readAcceptanceSelection } = await import(pathToFileURL(path.join(frameworkRoot,
    "nodics.foundation/modules/nTooling/src/service/project/defaultProjectAcceptanceService.mjs")).href);
  const { validateBiddingAuctionSelection } = await import(pathToFileURL(path.join(frameworkRoot,
    "nodics.commerce/modules/bidding/src/service/acceptance/defaultBiddingAuctionAcceptanceService.mjs")).href);
  const selection = validateBiddingAuctionSelection(readAcceptanceSelection(projectRoot, BIDDING_SELECTION));
  const { tenant, storeCode, cases: { cancellationRepublish: { listing, replacementPublicationCode } } } = selection;
  if (evidence && (evidence.productCode !== listing.productCode ||
      evidence.previousPublicationCode !== listing.publicationCode ||
      evidence.replacementPublicationCode !== replacementPublicationCode)) {
    throw new Error("CIRCA_BIDDING_REPUBLISH_CASE_REQUIRED");
  }

  const source = require(path.join(frameworkRoot, "nodics.foundation/modules/nTooling/src/service/project/defaultProjectDataManifestService"));
  const release = (section, role) => {
    const snapshot = source.readReleasePayloads(path.join(projectRoot, "modules/circa.ewaste"), section);
    if (snapshot.release.destinationRole !== role || snapshot.release.releaseCode !== `circa.ewaste:${section}`)
      throw new Error("CIRCA_BIDDING_RELEASE_PLACEMENT_REQUIRED");
    return snapshot.records;
  };
  const unique = (records, name, code) => {
    const files = Object.keys(records).filter(file => file.endsWith("/records/" + name + ".js"));
    const rows = files.length === 1 ? Object.values(records[files[0]]).filter(row => row.tenant === tenant && row.code === code) : [];
    if (rows.length !== 1 || rows[0].active !== true) throw new Error("CIRCA_BIDDING_EXACT_PLACEMENT_REQUIRED");
    return rows[0];
  };
  const commerce = release("commerce", "COMMERCE_STAGED");
  const product = unique(commerce, "circaProductData", listing.productCode);
  const variant = unique(commerce, "circaProductVariantData", listing.variantCode);
  const store = unique(release("store", "COMMERCE"), "circaStoreData", storeCode);
  const { enterpriseCode, enterpriseRef } = store;
  if (variant.productCode !== product.code || product.enterpriseCode !== enterpriseCode || variant.enterpriseCode !== enterpriseCode ||
      [store, product, variant].some(row => row.status !== "ACTIVE") ||
      enterpriseRef?.moduleName !== "profile" || enterpriseRef.schemaName !== "enterprise" || enterpriseRef.code !== enterpriseCode) {
    throw new Error("CIRCA_BIDDING_EXACT_PLACEMENT_REQUIRED");
  }
  unique(release("operations", "PLATFORM"), "circaEnterpriseData", enterpriseCode);
  return { selection, placement: { tenant, enterpriseCode, storeCode } };
}

/** Delegate the confirmed case to Product. Product independently checks the input and exact Online Store receipt. */
export async function advanceRepublish(evidence, dependencies = {}) {
  const environment = dependencies.environment || process.env;
  const projectRoot = path.resolve(environment.NODICS_PROJECT_ROOT || process.cwd());
  const frameworkRoot = runtimeStart.resolveFrameworkRoot(projectRoot, environment);
  const { advanceBundleRepublish } = await import(pathToFileURL(path.join(frameworkRoot,
    "nodics.commerce/modules/baseCommerce/modules/product/src/service/acceptance/defaultCommercePublicationAcceptanceService.mjs")).href);
  const { placement } = await resolveRepublishPlacement({ projectRoot, frameworkRoot }, evidence);
  return advanceBundleRepublish(evidence, placement, dependencies);
}
