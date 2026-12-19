/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";

/**
 * @module circa.ewaste/data/sample-v001/profile/headers/circaProfileSampleHeader
 * @description Imports the Circa sample section through owning generated services.
 * @owner circa.ewaste
 * @layer data
 * @override A separately reviewed import header may vary these bindings under the owning release and its original destination.
 */
module.exports = {
  profile: {
    circaCustomerData: {
      options: {
        enabled: true,
        schemaName: "customer",
        operation: "ensurePrivateSampleActors",
        dataFilePrefix: "circaCustomerData",
        userGroups: ["adminGroup"],
      },
      query: {
        code: "$code",
        loginId: "$loginId",
      },
    },
    circaAddressData: {
      options: {
        enabled: true,
        schemaName: "address",
        operation: "saveAll",
        dataFilePrefix: "circaAddressData",
      },
      query: {
        code: "$code",
      },
    },
  },
};
