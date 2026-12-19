/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";

/** @description Agora Apparel operational SalesChannel. @owner agora.apparel
 * @module agora.apparel/data/sample-v001/store/records/agoraApparelSalesChannelData
 * @layer data
 * @override Select a separately reviewed agora.apparel release to change the authored values while preserving previous installation receipts.
 */
module.exports = {
  "record0": {
    "code": "agoraApparelWeb",
    "tenant": "default",
    "name": "Agora Apparel Web",
    "status": "ACTIVE",
    "storeCode": "agoraApparelStore",
    "applicationCode": "agoraapparel",
    "channelCode": "WEB",
    "channelType": "WEB",
    "sourceRef": {
      "applicationCode": "agoraapparel",
      "moduleName": "agoraCore",
      "code": "browser"
    },
    "enterpriseRef": {
      "moduleName": "profile",
      "schemaName": "enterprise",
      "code": "default"
    },
    "active": true
  }
};
