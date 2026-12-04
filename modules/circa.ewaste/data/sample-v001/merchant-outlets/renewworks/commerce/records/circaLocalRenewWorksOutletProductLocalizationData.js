/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";
/**
 * @module circa.ewaste/data/sample-v001/merchant-outlets/renewworks/commerce/records/circaLocalRenewWorksOutletProductLocalizationData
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
    "code": "CIRCA_LOCAL_DEVICE_CARE_GOODS-en",
    "productCode": "CIRCA_LOCAL_DEVICE_CARE_GOODS",
    "locale": "en",
    "name": "Local demo device-care consumables kit",
    "description": "Fictional Local demonstration goods only; no physical delivery or repair-service claim.",
    "slug": "circa-local-device-care-goods",
    "status": "READY",
    "attributes": {
      "sample": true,
      "localDemoOnly": true
    }
  },
  "record1": {
    "tenant": "default",
    "enterpriseCode": "RENEWWORKS_REPAIR_REUSE",
    "revision": 1,
    "active": true,
    "code": "CIRCA_LOCAL_DEVICE_CARE_GOODS-ar",
    "productCode": "CIRCA_LOCAL_DEVICE_CARE_GOODS",
    "locale": "ar",
    "name": "\u0637\u0642\u0645 \u0639\u0646\u0627\u064a\u0629 \u0628\u0627\u0644\u0623\u062c\u0647\u0632\u0629 \u062a\u062c\u0631\u064a\u0628\u064a \u0645\u062d\u0644\u064a",
    "description": "Fictional Local demonstration goods only; no physical delivery or repair-service claim.",
    "slug": "circa-local-device-care-goods",
    "status": "READY",
    "attributes": {
      "sample": true,
      "localDemoOnly": true
    }
  }
};
