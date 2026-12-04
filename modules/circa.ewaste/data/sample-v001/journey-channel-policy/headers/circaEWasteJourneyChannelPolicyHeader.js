/* Nodics. Copyright (c) 2026. Governed by the root LICENSE. */
"use strict";

/** @module circa.ewaste/data/circaEWasteJourneyChannelPolicyHeader @description Adopts the channel decision on the exact active Circa journey policy. @layer data-header @owner circa.ewaste */
module.exports = {
  eWaste: {
    circaEWasteJourneyChannelPolicyData: {
      options: {
        enabled: true,
        schemaName: "eWasteJourneyPolicy",
        operation: "update",
        dataFilePrefix: "circaEWasteJourneyChannelPolicyData",
        tenants: ["default"],
      },
      query: {
        code: "$code",
        tenant: "$tenant",
        active: true,
        channelAuthentication: { $exists: false },
      },
    },
  },
};
