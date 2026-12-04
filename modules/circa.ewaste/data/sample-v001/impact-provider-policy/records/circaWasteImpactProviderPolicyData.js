/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";

/** @module circa.ewaste/data/circaWasteImpactProviderPolicyData @description Preserves the installed Circa profile and selects the reviewed eWaste advisory calculator. @layer data @owner circa.ewaste
 * @override Select a separately reviewed circa.ewaste release to change the authored values while preserving previous installation receipts.
 */
module.exports = {
  circaWasteImpactProviderPolicy: {
    code: "CIRCA_EWASTE_ESTIMATE",
    metadata: {
      sample: true,
      publicClaimAllowed: false,
      assessmentUse: "ADVISORY_SUBMISSION_GATE",
      providerProfile: "eWasteEnvironmentalAssessment",
    },
  },
};
