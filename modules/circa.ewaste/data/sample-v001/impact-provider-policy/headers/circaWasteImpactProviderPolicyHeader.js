/* Nodics. Copyright (c) 2026. Governed by the root LICENSE. */
"use strict";

/** @module circa.ewaste/data/circaWasteImpactProviderPolicyHeader @description Amends the reviewed legacy Waste Impact profile in its existing tenant. @layer data-header @owner circa.ewaste */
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
