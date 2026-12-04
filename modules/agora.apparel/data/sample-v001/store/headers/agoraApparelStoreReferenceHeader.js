/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";

/** @description Imports Agora Apparel operational selling locations. @owner agora.apparel
 * @module agora.apparel/data/sample-v001/store/headers/agoraApparelStoreReferenceHeader
 * @layer data
 * @override Select a separately reviewed agora.apparel release to change the destination or import operation.
 */
const entry = (schemaName, dataFilePrefix) => ({
  options: { enabled: true, schemaName, operation: "saveAll", dataFilePrefix },
  query: { code: "$code", tenant: "$tenant" },
});

module.exports = {
  store: {
    stores: entry("store", "agoraApparelStoreData"),
    channels: entry("salesChannel", "agoraApparelSalesChannelData"),
    points: entry("pointOfService", "agoraApparelPointOfServiceData"),
  },
};
