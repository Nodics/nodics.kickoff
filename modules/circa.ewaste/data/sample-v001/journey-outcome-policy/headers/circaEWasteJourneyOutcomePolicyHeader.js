/* Nodics. Copyright (c) 2026. Governed by the root LICENSE. */
"use strict";

/** @module circa.ewaste/data/circaEWasteJourneyOutcomePolicyHeader @description Adopts outcome delivery only on the exact existing journey predecessor. @layer data-header @owner circa.ewaste */
module.exports = {
  eWaste: {
    circaEWasteJourneyOutcomePolicyData: {
      options: {
        enabled: true,
        schemaName: "eWasteJourneyPolicy",
        operation: "update",
        dataFilePrefix: "circaEWasteJourneyOutcomePolicyData",
        tenants: ["default"],
      },
      query: {
        code: "$code",
        tenant: "$tenant",
        active: true,
        arrivalRadiusMetres: 200,
        "reviewAssignment.queueCode": "CIRCA_EWASTE_REVIEW",
        "reviewAssignment.label": "Circa review team",
        outcomeCommunication: { $exists: false },
      },
    },
  },
};
