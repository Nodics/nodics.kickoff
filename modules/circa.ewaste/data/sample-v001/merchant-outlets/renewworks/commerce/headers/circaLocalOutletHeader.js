/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";
/**
 * @module circa.ewaste/data/sample-v001/merchant-outlets/renewworks/commerce/headers/circaLocalOutletHeader
 * @description Imports only approved outlet catalogue records; stock admission remains with Inventory.
 * @owner circa.ewaste
 * @layer data
 * @override A separately reviewed import header may vary these bindings under the owning release and its original destination.
 */
module.exports = {
  "product": {
    "circaLocalRenewWorksOutletProductData": {
      "options": {
        "enabled": true,
        "schemaName": "product",
        "operation": "saveAll",
        "dataFilePrefix": "circaLocalRenewWorksOutletProductData"
      },
      "query": {
        "code": "$code"
      }
    },
    "circaLocalRenewWorksOutletProductVariantData": {
      "options": {
        "enabled": true,
        "schemaName": "productVariant",
        "operation": "saveAll",
        "dataFilePrefix": "circaLocalRenewWorksOutletProductVariantData"
      },
      "query": {
        "code": "$code"
      }
    },
    "circaLocalRenewWorksOutletProductLocalizationData": {
      "options": {
        "enabled": true,
        "schemaName": "productLocalization",
        "operation": "saveAll",
        "dataFilePrefix": "circaLocalRenewWorksOutletProductLocalizationData"
      },
      "query": {
        "code": "$code"
      }
    },
    "circaLocalRenewWorksOutletProductVariantLocalizationData": {
      "options": {
        "enabled": true,
        "schemaName": "productVariantLocalization",
        "operation": "saveAll",
        "dataFilePrefix": "circaLocalRenewWorksOutletProductVariantLocalizationData"
      },
      "query": {
        "code": "$code"
      }
    }
  },
  "pricing": {
    "circaLocalRenewWorksOutletPriceBookData": {
      "options": {
        "enabled": true,
        "schemaName": "priceBook",
        "operation": "saveAll",
        "dataFilePrefix": "circaLocalRenewWorksOutletPriceBookData"
      },
      "query": {
        "code": "$code"
      }
    },
    "circaLocalRenewWorksOutletPriceRowData": {
      "options": {
        "enabled": true,
        "schemaName": "priceRow",
        "operation": "saveAll",
        "dataFilePrefix": "circaLocalRenewWorksOutletPriceRowData"
      },
      "query": {
        "code": "$code"
      }
    }
  },
  "tax": {
    "circaLocalRenewWorksOutletTaxPolicyData": {
      "options": {
        "enabled": true,
        "schemaName": "taxPolicy",
        "operation": "saveAll",
        "dataFilePrefix": "circaLocalRenewWorksOutletTaxPolicyData"
      },
      "query": {
        "code": "$code"
      }
    }
  },
  "inventory": {
    "circaLocalRenewWorksOutletWarehouseData": {
      "options": {
        "enabled": true,
        "schemaName": "warehouse",
        "operation": "saveAll",
        "dataFilePrefix": "circaLocalRenewWorksOutletWarehouseData"
      },
      "query": {
        "code": "$code"
      }
    }
  }
};
