/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";

/** @module circa.ewaste/data/circaEWasteJourneyPolicyData @description Exact Native Circa fallback distance and review handoff. @layer data @owner circa.ewaste
 * @override Select a separately reviewed circa.ewaste release to change the authored values while preserving previous installation receipts.
 */
module.exports = {
  circaJourneyPolicy: {
    code: "CIRCA_EWASTE",
    tenant: "default",
    arrivalRadiusMetres: 200,
    reviewAssignment: { queueCode: "CIRCA_EWASTE_REVIEW", label: "Circa review team" },
    active: true,
  },
};
