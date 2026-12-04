/* Nodics. Copyright (c) 2026. Governed by the root LICENSE. */
"use strict";

/** @module circa.ewaste/data/circaEWasteJourneyPhotoPolicyHeader @description Adopts photo recognition on the exact active Circa journey policy. @layer data-header @owner circa.ewaste */
module.exports = {
  eWaste: {
    circaEWasteJourneyPhotoPolicyData: {
      options: {
        enabled: true,
        schemaName: "eWasteJourneyPolicy",
        operation: "update",
        dataFilePrefix: "circaEWasteJourneyPhotoPolicyData",
        tenants: ["default"],
      },
      query: {
        code: "$code",
        tenant: "$tenant",
        active: true,
        photoMetadataSuggestionEnabled: { $exists: false },
      },
    },
  },
};
