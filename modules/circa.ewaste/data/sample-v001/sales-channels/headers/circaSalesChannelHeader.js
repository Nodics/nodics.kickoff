/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";

/**
 * @module circa.ewaste/data/sample-v001/sales-channels/headers/circaSalesChannelHeader
 * @description Installs reviewed channels for the existing Circa Store.
 * @owner circa.ewaste
 * @layer data
 * @override Extend the Circa sales channels dataset through its owner’s Sample release and keep its COMMERCE destination.
 */
module.exports = {
  store: {
    channels: {
      options: { enabled: true, schemaName: "salesChannel", operation: "saveAll",
        dataFilePrefix: "circaSalesChannelData", tenants: ["default"] },
      query: { code: "$code", tenant: "$tenant" },
    },
  },
};
