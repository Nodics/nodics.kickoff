/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";
/** @module kickoffCore/data/kickoffCustomerFulfillmentMethodsData @description Offers the reviewed Local sample shipping and return terms. @layer data @owner kickoffCore
 * @override Select a separately reviewed kickoffCore release to change the authored values while preserving previous installation receipts.
 */
module.exports = {
  "catalogue": {
    "code": "customerMethods",
    "tenant": "default",
    "active": true,
    "methods": [
      {
        "code": "STANDARD",
        "label": "Standard",
        "price": "0.00",
        "currency": "USD",
        "promise": "3-5 business days",
        "requiresAddress": true,
        "returnEligible": true
      },
      {
        "code": "STANDARD_AED",
        "label": "Standard",
        "price": "0.00",
        "currency": "AED",
        "promise": "3-5 business days",
        "requiresAddress": true,
        "returnEligible": true
      }
    ],
    "returnMethods": [
      {
        "code": "PICKUP",
        "label": "Pickup from address",
        "requiresAddress": true
      },
      {
        "code": "DROP_OFF",
        "label": "Drop off",
        "requiresAddress": false
      },
      {
        "code": "STORE_RETURN",
        "label": "Store return",
        "requiresAddress": false
      }
    ]
  }
};
