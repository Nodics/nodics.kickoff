/* Nodics. Copyright (c) 2026. Governed by the root LICENSE. */
"use strict";

/** @module circa.ewaste/data/circaEWasteJourneyPolicyHeader @description Imports the reviewed application policy through the eWaste model. @layer data-header @owner circa.ewaste */
module.exports = {
  eWaste: {
    circaEWasteJourneyPolicyData: {
      options: {
        enabled: true,
        schemaName: "eWasteJourneyPolicy",
        operation: "saveAll",
        dataFilePrefix: "circaEWasteJourneyPolicyData",
      },
      query: { code: "$code", tenant: "$tenant" },
    },
  },
};
