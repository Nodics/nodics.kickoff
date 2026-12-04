/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";
/**
 * @module circa.ewaste/data/sample-v001/operations/records/circaOutletAddressData
 * @description Supplies Profile-owned addresses for fictional demonstration outlets.
 * @owner circa.ewaste
 * @layer data
 * @override A separately reviewed owner release can supply replacement records for this selection and its original destination.
 */
module.exports = {
  record0: {
    code: "greenperks-cafe-address",
    type: "BUSINESS",
    isPrimery: true,
    addressLine1: "Fictional GreenPerks Hills Cafe, Dubai Hills demo location",
    city: "Dubai",
    state: "Dubai",
    postalCode: "00000",
    countryCode: "AE",
    active: true,
  },
  record1: {
    code: "greenperks-bistro-address",
    type: "BUSINESS",
    isPrimery: true,
    addressLine1:
      "Fictional GreenPerks Hills Bistro, Dubai Hills demo location",
    city: "Dubai",
    state: "Dubai",
    postalCode: "00000",
    countryCode: "AE",
    active: true,
  },
};
