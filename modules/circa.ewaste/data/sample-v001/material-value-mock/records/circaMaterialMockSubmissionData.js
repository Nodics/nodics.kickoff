/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";
/**
 * @module circa.ewaste/data/sample-v001/material-value-mock/records/circaMaterialMockSubmissionData
 * @description Governed synthetic E16 fixture only; no installed effects.
 * @owner circa.ewaste
 * @layer data
 * @override Extend the Circa simulated material-value prerequisites dataset through its owner’s Sample release and keep its WASTE destination.
 */
module.exports = {
  "circaE16Submission": {
    "active": true,
    "revision": 0,
    "synthetic": true,
    "metadata": {
      "synthetic": true,
      "scenario": "CIRCA_E16_LOCAL",
      "description": "SIMULATED test fixture; no real physical receipt or recycler payment."
    },
    "code": "CIRCA_SIM_E16_SUB_V001",
    "submitterRef": {
      "module": "profile",
      "schema": "customer",
      "code": "circa-customer"
    },
    "submissionChannel": "SIMULATION",
    "submissionStatus": "SUBMITTED",
    "description": "SIMULATED E16 contribution only; no existing asset or physical submission assertion.",
    "quantity": 1,
    "sourceContext": {
      "synthetic": true,
      "scenario": "CIRCA_E16_LOCAL"
    }
  }
};
