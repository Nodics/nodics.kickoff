/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";
/**
 * @module circa.ewaste/data/sample-v001/material-value-mock/records/circaMaterialMockReceiptData
 * @description Governed synthetic E16 fixture only; no installed effects.
 * @owner circa.ewaste
 * @layer data
 * @override Extend the Circa simulated material-value prerequisites dataset through its owner’s Sample release and keep its WASTE destination.
 */
module.exports = {
  "circaE16Receipt": {
    "active": true,
    "revision": 0,
    "synthetic": true,
    "metadata": {
      "synthetic": true,
      "scenario": "CIRCA_E16_LOCAL",
      "description": "SIMULATED test fixture; no real physical receipt or recycler payment."
    },
    "code": "CIRCA_SIM_E16_RECEIPT_V001",
    "submissionCode": "CIRCA_SIM_E16_SUB_V001",
    "collectionPointCode": "SIMULATED_CIRCA_E16_POINT",
    "receivedBy": {
      "synthetic": true,
      "scenario": "CIRCA_E16_LOCAL"
    },
    "receivedAt": "2026-10-25T00:00:00.000Z",
    "receiptStatus": "RECEIVED",
    "receivedQuantity": 1,
    "receivedFacts": {
      "synthetic": true,
      "materialCategoryCode": "SIMULATED_E16_MATERIAL",
      "quantityUnitOfMeasure": "unit"
    }
  }
};
