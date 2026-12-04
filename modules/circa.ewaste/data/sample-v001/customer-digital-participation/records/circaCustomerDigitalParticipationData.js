/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";
/**
 * @module circa.ewaste/data/sample-v001/customer-digital-participation/records/circaCustomerDigitalParticipationData
 * @description Assigns Digital-owned bundle participation to existing Circa sample customers without credentials.
 * @owner circa.ewaste
 * @layer data
 * @override A separately reviewed owner release can supply replacement records for this selection and its original destination.
 */
module.exports = {
  record0: {
    code: "circa-customer",
    loginId: "customer@circa.local",
    expectedGroupCodes: [
      "customerUserGroup",
      "loyaltyParticipantCustomerUserGroup",
      "wasteCarbonCustomerUserGroup",
      "wasteMaterialValueCustomerUserGroup",
    ],
    groupCodes: ["digitalBundleCustomerUserGroup"],
  },
  record1: {
    code: "circa-seller",
    loginId: "seller@circa.local",
    expectedGroupCodes: [
      "customerUserGroup",
      "loyaltyParticipantCustomerUserGroup",
      "wasteCarbonCustomerUserGroup",
      "wasteMaterialValueCustomerUserGroup",
    ],
    groupCodes: ["digitalBundleCustomerUserGroup"],
  },
  record2: {
    code: "circa-recipient",
    loginId: "recipient@circa.local",
    expectedGroupCodes: [
      "customerUserGroup",
      "loyaltyParticipantCustomerUserGroup",
      "wasteCarbonCustomerUserGroup",
      "wasteMaterialValueCustomerUserGroup",
    ],
    groupCodes: ["digitalBundleCustomerUserGroup"],
  },
};
