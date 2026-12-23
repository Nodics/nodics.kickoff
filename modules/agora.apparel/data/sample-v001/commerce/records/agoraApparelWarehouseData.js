/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";

/** @module agora.apparel/data/agoraApparelWarehouseData.js
 * @description Enterprise-scoped local reference records for governed Commerce publication.
 * @layer data
 * @owner agora.apparel
 * @override Customer projects may replace their own Sample rows through a reviewed release.
 * @lifecycle PUBLISHABLE
 * @destination COMMERCE_STAGED
 */
module.exports = {
  "agoraApparelWarehouse": {
    code: "agoraApparelWarehouse",
    tenant: "default",
    name: "Agora apparel Warehouse",
    status: "ACTIVE",
    priority: 1,
    revision: 1,
    active: true,
    enterpriseCode: "default",
  },
};
