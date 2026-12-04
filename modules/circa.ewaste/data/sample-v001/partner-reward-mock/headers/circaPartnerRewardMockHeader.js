/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";
/**
 * @module circa.ewaste/data/sample-v001/partner-reward-mock/headers/circaPartnerRewardMockHeader
 * @description Optional simulated partner bindings only; no wallet, credit or identity writes.
 * @owner circa.ewaste
 * @layer data
 * @override Extend the Circa simulated partner reward bindings dataset through its owner’s Sample release and keep its LOYALTY destination.
 */
module.exports = {
  loyaltyWallet: {
    circaPartnerRewardMockIntegration: {
      options: {
        enabled: true, schemaName: "loyaltyPartnerRewardIntegration", operation: "saveAll",
        dataFilePrefix: "circaPartnerRewardMockIntegrationData", tenants: ["default"],
      },
      query: { code: "$code" },
    },
    circaPartnerRewardMockAccount: {
      options: {
        enabled: true, schemaName: "loyaltyPartnerRewardAccount", operation: "saveAll",
        dataFilePrefix: "circaPartnerRewardMockAccountData", tenants: ["default"],
      },
      query: { code: "$code" },
    },
  },
};
