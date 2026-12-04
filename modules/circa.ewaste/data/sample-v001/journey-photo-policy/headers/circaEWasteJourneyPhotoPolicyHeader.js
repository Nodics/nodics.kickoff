/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";

/** @module circa.ewaste/data/circaEWasteJourneyPhotoPolicyHeader @description Adopts photo recognition on the exact active Circa journey policy. @layer data @owner circa.ewaste
 * @override Select a separately reviewed circa.ewaste release to change the destination or import operation.
 */
module.exports = {
  eWaste: {
    circaEWasteJourneyPhotoPolicyData: {
      options: {
        enabled: true,
        schemaName: "eWasteJourneyPolicy",
        operation: "update",
        dataFilePrefix: "circaEWasteJourneyPhotoPolicyData",
        tenants: ["default"],
      },
      query: {
        code: "$code",
        tenant: "$tenant",
        active: true,
        photoMetadataSuggestionEnabled: { $exists: false },
      },
    },
  },
};
