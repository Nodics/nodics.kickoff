/* Nodics. Copyright (c) 2026. Governed by the root LICENSE. */
"use strict";
/** @module kickoffCore/data/kickoffCustomerFulfillmentMethodsHeader @description Imports the reference method catalogue through the generated Fulfillment owner. @layer data-header @owner kickoffCore */
module.exports = {
  fulfillmentCore: {
    kickoffCustomerFulfillmentMethodsData: {
      options: {
        enabled: true,
        schemaName: "fulfillmentCustomerMethods",
        operation: "saveAll",
        dataFilePrefix: "kickoffCustomerFulfillmentMethodsData",
      },
      query: { code: "$code", tenant: "$tenant" },
    },
  },
};
