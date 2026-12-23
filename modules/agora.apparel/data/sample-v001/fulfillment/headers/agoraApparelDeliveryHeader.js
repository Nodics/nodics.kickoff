/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

'use strict';

/**
 * @module agora.apparel/headers/agoraApparelDeliveryHeader
 * @owner agora.apparel
 * @layer data
 * @description Select Apparel delivery terms for the existing merchant Store. Fulfillment resolves its scope and currency.
 * @override Extend the merchant delivery selection in an owner Sample and refresh its manifest. Preserve Store scope and revision checks.
 */
module.exports = {
  fulfillmentCore: {
    apparelDelivery: {
      options: { enabled: true, insertOnly: true, schemaName: "fulfillmentCustomerMethods", operation: "saveAll",
        dataFilePrefix: "agoraApparelDeliveryData" },
      query: { code: "$code", tenant: "$tenant" },
    },
  },
};
