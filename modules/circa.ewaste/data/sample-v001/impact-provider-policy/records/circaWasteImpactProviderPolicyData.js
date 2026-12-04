/* Nodics. Copyright (c) 2026. Governed by the root LICENSE. */
"use strict";

/** @module circa.ewaste/data/circaWasteImpactProviderPolicyData @description Preserves the installed Circa profile and selects the reviewed eWaste advisory calculator. @layer data @owner circa.ewaste */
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
