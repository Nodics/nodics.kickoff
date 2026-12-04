/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";

/** @module circa.ewaste/data/circaEWasteMarketplaceOperationPolicyHeader @description Adopts exact operation decisions on the existing active Circa Store binding. @layer data @owner circa.ewaste
 * @override Select a separately reviewed circa.ewaste release to change the destination or import operation.
 */
module.exports = {
  eWaste: {
    circaEWasteMarketplaceOperationPolicyData: {
      options: {
        enabled: true,
        schemaName: "eWasteMarketplaceBinding",
        operation: "update",
        dataFilePrefix: "circaEWasteMarketplaceOperationPolicyData",
        tenants: ["default"],
      },
      query: {
        code: "$code",
        tenant: "$tenant",
        active: true,
        storeCode: "circaMainStore",
        programCode: "circa",
        rewardTypeCode: "points",
        listingHandoffEnabled: { $exists: false },
        digitalOwnership: { $exists: false },
      },
    },
  },
};
