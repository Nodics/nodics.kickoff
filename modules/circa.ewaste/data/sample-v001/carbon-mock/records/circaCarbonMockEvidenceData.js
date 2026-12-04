/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";
/**
 * @module circa.ewaste/data/sample-v001/carbon-mock/records/circaCarbonMockEvidenceData
 * @description Synthetic E15 scenario; REALIZED and ELIGIBLE describe simulation only, never registry credits.
 * @owner circa.ewaste
 * @layer data
 * @override Extend the Circa simulated Carbon evidence dataset through its owner’s Sample release and keep its WASTE destination.
 */
module.exports = {
  circaE15CarbonMock: {
    code: "circa-e15-carbon-mock-v001",
    name: "SIMULATED Circa E15 carbon evidence",
    description: "Synthetic test quantity, not an impact estimate, registry issuance or tradable credit.",
    active: true,
    revision: 0,
    synthetic: true,
    qualificationRef: {
      module: "wasteCarbon",
      schema: "wasteCarbonMockEvidence",
      code: "circa-e15-carbon-mock-v001",
    },
    evidence: {
      synthetic: true,
      programRef: {
        module: "wasteCarbon",
        schema: "wasteCarbonMockEvidence",
        code: "circa-e15-carbon-mock-v001",
      },
      state: "REALIZED",
      eligibility: "ELIGIBLE",
      scale: 2,
      unitOfMeasure: "tCO2e",
      issuedQuantity: "1.00",
      allocations: [{
        code: "circa-e15-original-contributor",
        kind: "CONTRIBUTOR",
        ownerRef: { module: "profile", schema: "customer", code: "circa-customer" },
        quantity: "1.00",
        contributionRef: { module: "wasteSubmission", schema: "wasteSubmission", code: "CIRCA_SUB_EWA-1042" },
      }],
    },
  },
};
