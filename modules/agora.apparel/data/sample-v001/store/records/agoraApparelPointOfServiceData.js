/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";

/** @description Agora Apparel operational PointOfService. @owner agora.apparel
 * @module agora.apparel/data/sample-v001/store/records/agoraApparelPointOfServiceData
 * @layer data
 * @override Select a separately reviewed agora.apparel release to change the authored values while preserving previous installation receipts.
 */
module.exports = {
  "record0": {
    "code": "agoraApparelOnline",
    "tenant": "default",
    "name": "Agora Apparel Online",
    "status": "ACTIVE",
    "storeCode": "agoraApparelStore",
    "timezone": "Asia/Dubai",
    "operatorEnterpriseRef": {
      "moduleName": "profile",
      "schemaName": "enterprise",
      "code": "default"
    },
    "active": true
  }
};
