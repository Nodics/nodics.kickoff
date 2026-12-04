/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";

/** @module circa.ewaste/data/circaWasteImpactProviderPolicyHeader @description Amends the reviewed legacy Waste Impact profile in its existing tenant. @layer data @owner circa.ewaste
 * @override Select a separately reviewed circa.ewaste release to change the destination or import operation.
 */
module.exports = {
  wasteImpact: {
    circaWasteImpactProviderPolicyData: {
      options: {
        enabled: true,
        schemaName: "wasteImpactProfile",
        operation: "update",
        dataFilePrefix: "circaWasteImpactProviderPolicyData",
        tenants: ["default"],
      },
      query: {
        code: "$code",
        active: true,
        status: "ACTIVE",
        revision: 1,
        formulaType: "EXTERNAL_PROVIDER",
        metadata: { sample: true, publicClaimAllowed: false },
      },
    },
  },
};
