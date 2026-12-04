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
const projectSelection = Object.freeze({
  tenant: "default",
  enterpriseCode: "GREENPERKS_ONLINE",
  storeCode: "circaMainStore",
});

/** Supplies only the sample application's reviewed identity and Store. */
export async function advanceRepublish(evidence, dependencies = {}) {
  const environment = dependencies.environment || process.env;
  const projectRoot = path.resolve(environment.NODICS_PROJECT_ROOT || process.cwd());
  const frameworkRoot = runtimeStart.resolveFrameworkRoot(projectRoot, environment);
  const { advanceBundleRepublish } = await import(pathToFileURL(path.join(frameworkRoot,
    "nodics.commerce/modules/baseCommerce/modules/product/src/service/acceptance/defaultCommercePublicationAcceptanceService.mjs")).href);
  return advanceBundleRepublish(evidence, projectSelection, dependencies);
}
