/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";
/**
 * @module circa.ewaste/data/sample-v001/merchant-outlets/renewworks/commerce/records/circaLocalRenewWorksOutletWarehouseData
 * @description Supplies approved fictional Local outlet records through the canonical schema owner.
 * @owner circa.ewaste
 * @layer data
 * @override A separately reviewed owner release can supply replacement records for this selection and its original destination.
 */
module.exports = {
  "record0": {
    "tenant": "default",
    "enterpriseCode": "RENEWWORKS_REPAIR_REUSE",
    "revision": 1,
    "active": true,
    "code": "circaLocalRenewWorksWarehouse",
    "name": "Local demo device-care consumables kit warehouse",
    "status": "ACTIVE",
    "storeCode": "renewworks-repair",
    "fulfillmentTypes": [
      "SHIP_TO_HOME"
    ],
    "pickupEnabled": false,
    "priority": 1
  }
};
