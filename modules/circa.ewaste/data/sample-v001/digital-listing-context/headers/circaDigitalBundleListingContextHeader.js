/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";
/**
 * @module circa.ewaste/data/sample-v001/digital-listing-context/headers/circaDigitalBundleListingContextHeader
 * @description Imports Circa's reviewed participant listing destination through Digital Core's generated owner.
 * @owner circa.ewaste
 * @layer data
 * @override Extend the Circa Digital bundle listing destinations dataset through its owner’s Sample release and keep its COMMERCE destination.
 */
module.exports = {
  digitalCore: {
    circaDigitalBundleListingContextData: {
      options: {
        enabled: true,
        schemaName: "digitalBundleListingContext",
        operation: "saveAll",
        dataFilePrefix: "circaDigitalBundleListingContextData",
      },
      query: { code: "$code", tenant: "$tenant", enterpriseCode: "$enterpriseCode" },
    },
  },
};
