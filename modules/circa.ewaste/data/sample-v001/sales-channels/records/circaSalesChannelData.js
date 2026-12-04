/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";

/**
 * @module circa.ewaste/data/sample-v001/sales-channels/records/circaSalesChannelData
 * @description Reviewed Native Local browser and Telegram channels for the exact Circa Store.
 * @owner circa.ewaste
 * @layer data
 * @override Extend the Circa sales channels dataset through its owner’s Sample release and keep its COMMERCE destination.
 */
module.exports = {
  browser: {
    code: "circaWeb",
    tenant: "default",
    storeCode: "circaMainStore",
    name: "Circa Web",
    applicationCode: "CIRCA_EWASTE",
    channelCode: "WEB",
    channelType: "WEB",
    status: "ACTIVE",
    active: true,
    sourceRef: { applicationCode: "CIRCA_EWASTE", moduleName: "eWaste", code: "browser" },
    defaultForCheckout: true,
  },
  telegram: {
    code: "circaTelegram",
    tenant: "default",
    storeCode: "circaMainStore",
    name: "Circa Telegram",
    applicationCode: "CIRCA_EWASTE",
    channelCode: "TELEGRAM",
    channelType: "MOBILE",
    status: "ACTIVE",
    active: true,
    sourceRef: { applicationCode: "CIRCA_EWASTE", moduleName: "eWaste", code: "telegram" },
  },
};
