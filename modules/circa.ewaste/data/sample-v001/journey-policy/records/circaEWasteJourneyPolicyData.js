/* Nodics. Copyright (c) 2026. Governed by the root LICENSE. */
"use strict";

/** @module circa.ewaste/data/circaEWasteJourneyPolicyData @description Exact Native Circa fallback distance and review handoff. @layer data @owner circa.ewaste */
module.exports = {
  circaJourneyPolicy: {
    code: "CIRCA_EWASTE",
    tenant: "default",
    arrivalRadiusMetres: 200,
    reviewAssignment: { queueCode: "CIRCA_EWASTE_REVIEW", label: "Circa review team" },
    active: true,
  },
};
