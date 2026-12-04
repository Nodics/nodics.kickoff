/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";
/**
 * @module circa.ewaste/data/sample-v001/carbon-mock/headers/circaCarbonMockHeader
 * @description Explicit synthetic evidence import; no holdings, grants or original-submission writes.
 * @owner circa.ewaste
 * @layer data
 * @override Extend the Circa simulated Carbon evidence dataset through its owner’s Sample release and keep its WASTE destination.
 */
module.exports = {
  wasteCarbon: {
    circaCarbonMockEvidence: {
      options: {
        enabled: true,
        schemaName: "wasteCarbonMockEvidence",
        operation: "saveAll",
        dataFilePrefix: "circaCarbonMockEvidenceData",
        tenants: ["default"],
      },
      query: { code: "$code" },
    },
  },
};
