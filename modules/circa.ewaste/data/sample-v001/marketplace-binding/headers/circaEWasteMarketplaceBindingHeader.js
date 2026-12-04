/* Nodics. Copyright (c) 2026. Governed by the root LICENSE. */
"use strict";

/** @module circa.ewaste/data/circaEWasteMarketplaceBindingHeader @description Imports the reviewed marketplace binding through the eWaste model. @layer data-header @owner circa.ewaste */
module.exports = {
  eWaste: {
    circaEWasteMarketplaceBindingData: {
      options: {
        enabled: true,
        schemaName: "eWasteMarketplaceBinding",
        operation: "saveAll",
        dataFilePrefix: "circaEWasteMarketplaceBindingData",
      },
      query: { code: "$code", tenant: "$tenant" },
    },
  },
};
