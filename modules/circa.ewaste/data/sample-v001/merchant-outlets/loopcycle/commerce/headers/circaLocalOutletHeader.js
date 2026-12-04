/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";
/**
 * @module circa.ewaste/data/sample-v001/merchant-outlets/loopcycle/commerce/headers/circaLocalOutletHeader
 * @description Imports only approved outlet catalogue records; stock admission remains with Inventory.
 * @owner circa.ewaste
 * @layer data
 * @override A separately reviewed import header may vary these bindings under the owning release and its original destination.
 */
module.exports = {
  "product": {
    "circaLocalLoopCycleOutletProductData": {
      "options": {
        "enabled": true,
        "schemaName": "product",
        "operation": "saveAll",
        "dataFilePrefix": "circaLocalLoopCycleOutletProductData"
      },
      "query": {
        "code": "$code"
      }
    },
    "circaLocalLoopCycleOutletProductVariantData": {
      "options": {
        "enabled": true,
        "schemaName": "productVariant",
        "operation": "saveAll",
        "dataFilePrefix": "circaLocalLoopCycleOutletProductVariantData"
      },
      "query": {
        "code": "$code"
      }
    },
    "circaLocalLoopCycleOutletProductLocalizationData": {
      "options": {
        "enabled": true,
        "schemaName": "productLocalization",
        "operation": "saveAll",
        "dataFilePrefix": "circaLocalLoopCycleOutletProductLocalizationData"
      },
      "query": {
        "code": "$code"
      }
    },
    "circaLocalLoopCycleOutletProductVariantLocalizationData": {
      "options": {
        "enabled": true,
        "schemaName": "productVariantLocalization",
        "operation": "saveAll",
        "dataFilePrefix": "circaLocalLoopCycleOutletProductVariantLocalizationData"
      },
      "query": {
        "code": "$code"
      }
    }
  },
  "pricing": {
    "circaLocalLoopCycleOutletPriceBookData": {
      "options": {
        "enabled": true,
        "schemaName": "priceBook",
        "operation": "saveAll",
        "dataFilePrefix": "circaLocalLoopCycleOutletPriceBookData"
      },
      "query": {
        "code": "$code"
      }
    },
    "circaLocalLoopCycleOutletPriceRowData": {
      "options": {
        "enabled": true,
        "schemaName": "priceRow",
        "operation": "saveAll",
        "dataFilePrefix": "circaLocalLoopCycleOutletPriceRowData"
      },
      "query": {
        "code": "$code"
      }
    }
  },
  "tax": {
    "circaLocalLoopCycleOutletTaxPolicyData": {
      "options": {
        "enabled": true,
        "schemaName": "taxPolicy",
        "operation": "saveAll",
        "dataFilePrefix": "circaLocalLoopCycleOutletTaxPolicyData"
      },
      "query": {
        "code": "$code"
      }
    }
  },
  "inventory": {
    "circaLocalLoopCycleOutletWarehouseData": {
      "options": {
        "enabled": true,
        "schemaName": "warehouse",
        "operation": "saveAll",
        "dataFilePrefix": "circaLocalLoopCycleOutletWarehouseData"
      },
      "query": {
        "code": "$code"
      }
    }
  }
};
