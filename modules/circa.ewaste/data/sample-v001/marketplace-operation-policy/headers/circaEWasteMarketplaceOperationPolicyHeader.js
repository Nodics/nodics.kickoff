/* Nodics. Copyright (c) 2026. Governed by the root LICENSE. */
"use strict";

/** @module circa.ewaste/data/circaEWasteMarketplaceOperationPolicyHeader @description Adopts exact operation decisions on the existing active Circa Store binding. @layer data-header @owner circa.ewaste */
module.exports = {
  eWaste: {
    circaEWasteMarketplaceOperationPolicyData: {
      options: {
        enabled: true,
        schemaName: "eWasteMarketplaceBinding",
        operation: "update",
        dataFilePrefix: "circaEWasteMarketplaceOperationPolicyData",
        tenants: ["default"],
      },
      query: {
        code: "$code",
        tenant: "$tenant",
        active: true,
        storeCode: "circaMainStore",
        programCode: "circa",
        rewardTypeCode: "points",
        listingHandoffEnabled: { $exists: false },
        digitalOwnership: { $exists: false },
      },
    },
  },
};
