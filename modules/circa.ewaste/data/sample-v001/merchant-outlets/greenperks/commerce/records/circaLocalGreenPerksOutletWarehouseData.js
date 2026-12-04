/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";
/**
 * @module circa.ewaste/data/sample-v001/merchant-outlets/greenperks/commerce/records/circaLocalGreenPerksOutletWarehouseData
 * @description Supplies approved fictional Local outlet records through the canonical schema owner.
 * @owner circa.ewaste
 * @layer data
 * @override A separately reviewed owner release can supply replacement records for this selection and its original destination.
 */
module.exports = {
  "record0": {
    "tenant": "default",
    "enterpriseCode": "GREENPERKS_RETAIL",
    "revision": 1,
    "active": true,
    "code": "circaLocalCafeWarehouse",
    "name": "Local demo take-home coffee goods warehouse",
    "status": "ACTIVE",
    "storeCode": "greenperks-cafe",
    "fulfillmentTypes": [
      "SHIP_TO_HOME"
    ],
    "pickupEnabled": false,
    "priority": 1
  },
  "record1": {
    "tenant": "default",
    "enterpriseCode": "GREENPERKS_RETAIL",
    "revision": 1,
    "active": true,
    "code": "circaLocalBistroWarehouse",
    "name": "Local demo pantry goods warehouse",
    "status": "ACTIVE",
    "storeCode": "greenperks-bistro",
    "fulfillmentTypes": [
      "SHIP_TO_HOME"
    ],
    "pickupEnabled": false,
    "priority": 1
  }
};
