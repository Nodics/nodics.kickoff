/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";
/**
 * @module circa.ewaste/data/sample-v001/material-value-mock/headers/circaMaterialValueMockHeader
 * @description Five independent simulation prerequisites through their canonical owners; no batch, wallet, ledger or grant imports.
 * @owner circa.ewaste
 * @layer data
 * @override Extend the Circa simulated material-value prerequisites dataset through its owner’s Sample release and keep its WASTE destination.
 */
module.exports = {
  "wasteSubmission": {
    "circaMaterialMockSubmissionData": {
      "options": {
        "enabled": true,
        "schemaName": "wasteSubmission",
        "operation": "saveAll",
        "dataFilePrefix": "circaMaterialMockSubmissionData",
        "tenants": [
          "default"
        ]
      },
      "query": {
        "code": "$code"
      }
    }
  },
  "wasteReceipt": {
    "circaMaterialMockReceiptData": {
      "options": {
        "enabled": true,
        "schemaName": "wasteReceipt",
        "operation": "saveAll",
        "dataFilePrefix": "circaMaterialMockReceiptData",
        "tenants": [
          "default"
        ]
      },
      "query": {
        "code": "$code"
      }
    }
  },
  "wasteReward": {
    "circaMaterialMockPolicyData": {
      "options": {
        "enabled": true,
        "schemaName": "wasteMaterialValuePolicy",
        "operation": "saveAll",
        "dataFilePrefix": "circaMaterialMockPolicyData",
        "tenants": [
          "default"
        ]
      },
      "query": {
        "code": "$code"
      }
    },
    "circaMaterialMockValuationData": {
      "options": {
        "enabled": true,
        "schemaName": "wasteMaterialValueMockEvidence",
        "operation": "saveAll",
        "dataFilePrefix": "circaMaterialMockValuationData",
        "tenants": [
          "default"
        ]
      },
      "query": {
        "code": "$code"
      }
    },
    "circaMaterialMockPaymentData": {
      "options": {
        "enabled": true,
        "schemaName": "wasteMaterialValueMockEvidence",
        "operation": "saveAll",
        "dataFilePrefix": "circaMaterialMockPaymentData",
        "tenants": [
          "default"
        ]
      },
      "query": {
        "code": "$code"
      }
    }
  }
};
