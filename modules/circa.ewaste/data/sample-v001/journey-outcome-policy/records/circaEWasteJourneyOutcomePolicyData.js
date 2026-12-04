/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";

/** @module circa.ewaste/data/circaEWasteJourneyOutcomePolicyData @description Adopts the existing Native Circa review notification selection. @layer data @owner circa.ewaste
 * @override Select a separately reviewed circa.ewaste release to change the authored values while preserving previous installation receipts.
 */
module.exports = {
  circaJourneyOutcomePolicy: {
    code: "CIRCA_EWASTE",
    tenant: "default",
    outcomeCommunication: {
      enabled: true,
      telegramDetailUrl: "https://t.me/nodics_ewaste_circa_local_bot",
    },
  },
};
