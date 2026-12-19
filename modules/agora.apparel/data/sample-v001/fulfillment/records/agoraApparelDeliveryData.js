/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

'use strict';

/**
 * @module agora.apparel/records/agoraApparelDeliveryData
 * @owner agora.apparel
 * @layer records
 * @description Select Apparel delivery terms for the existing merchant Store. Fulfillment resolves its scope and currency.
 * @override Keep existing actor, revision, owner and scope checks.
 */
module.exports = {
  catalogue: {
    storeCode: "agoraApparelStore",
    promise: "3-5 business days",
    returns: ["PICKUP", "DROP_OFF", "STORE_RETURN"],
  },
};
