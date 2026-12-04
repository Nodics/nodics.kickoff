/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";

/** @module circa.ewaste/data/circaEWasteJourneyPolicyHeader @description Imports the reviewed application policy through the eWaste model. @layer data @owner circa.ewaste
 * @override Select a separately reviewed circa.ewaste release to change the destination or import operation.
 */
module.exports = {
  eWaste: {
    circaEWasteJourneyPolicyData: {
      options: {
        enabled: true,
        schemaName: "eWasteJourneyPolicy",
        operation: "saveAll",
        dataFilePrefix: "circaEWasteJourneyPolicyData",
      },
      query: { code: "$code", tenant: "$tenant" },
    },
  },
};
