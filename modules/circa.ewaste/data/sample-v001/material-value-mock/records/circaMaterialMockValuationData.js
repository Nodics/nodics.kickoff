/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";
/**
 * @module circa.ewaste/data/sample-v001/material-value-mock/records/circaMaterialMockValuationData
 * @description Governed synthetic E16 fixture only; no installed effects.
 * @owner circa.ewaste
 * @layer data
 * @override Extend the Circa simulated material-value prerequisites dataset through its owner’s Sample release and keep its WASTE destination.
 */
module.exports = {
  "circaE16Valuation": {
    "active": true,
    "revision": 0,
    "synthetic": true,
    "metadata": {
      "synthetic": true,
      "scenario": "CIRCA_E16_LOCAL",
      "description": "SIMULATED test fixture; no real physical receipt or recycler payment."
    },
    "code": "circa-e16-valuation-mock-v001",
    "qualificationRef": {
      "module": "wasteReward",
      "schema": "wasteMaterialValueMockEvidence",
      "code": "circa-e16-valuation-mock-v001"
    },
    "evidence": {
      "synthetic": true,
      "kind": "valuation",
      "status": "CONFIRMED",
      "batchRef": {
        "module": "wasteReward",
        "schema": "wasteMaterialValueMockEvidence",
        "code": "circa-e16-valuation-mock-v001"
      },
      "payerRef": {
        "module": "profile",
        "schema": "enterprise",
        "code": "GREENPERKS_RETAIL"
      },
      "payeeRef": {
        "module": "profile",
        "schema": "enterprise",
        "code": "GREENPERKS_ONLINE"
      },
      "currency": "AED",
      "confirmedValue": "1.00",
      "policyRef": {
        "module": "wasteReward",
        "schema": "wasteMaterialValuePolicy",
        "code": "circa-e16-material-policy-v001"
      },
      "contributions": [
        {
          "contributionRef": {
            "module": "wasteSubmission",
            "schema": "wasteSubmission",
            "code": "CIRCA_SIM_E16_SUB_V001"
          },
          "receiptRef": {
            "module": "wasteReceipt",
            "schema": "wasteReceipt",
            "code": "CIRCA_SIM_E16_RECEIPT_V001"
          }
        }
      ]
    }
  }
};
