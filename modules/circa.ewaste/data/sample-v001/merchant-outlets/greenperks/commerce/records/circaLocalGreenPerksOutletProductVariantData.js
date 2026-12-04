/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";
/**
 * @module circa.ewaste/data/sample-v001/merchant-outlets/greenperks/commerce/records/circaLocalGreenPerksOutletProductVariantData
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
    "code": "CIRCA_LOCAL_CAFE_GOODS_VARIANT",
    "productCode": "CIRCA_LOCAL_CAFE_GOODS",
    "sku": "CIRCA_LOCAL_CAFE_GOODS_SKU",
    "attributes": {
      "sample": true,
      "localDemoOnly": true
    },
    "status": "ACTIVE"
  },
  "record1": {
    "tenant": "default",
    "enterpriseCode": "GREENPERKS_RETAIL",
    "revision": 1,
    "active": true,
    "code": "CIRCA_LOCAL_BISTRO_GOODS_VARIANT",
    "productCode": "CIRCA_LOCAL_BISTRO_GOODS",
    "sku": "CIRCA_LOCAL_BISTRO_GOODS_SKU",
    "attributes": {
      "sample": true,
      "localDemoOnly": true
    },
    "status": "ACTIVE"
  }
};
