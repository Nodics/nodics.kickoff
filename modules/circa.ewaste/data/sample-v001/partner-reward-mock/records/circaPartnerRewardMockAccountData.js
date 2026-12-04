/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";
/**
 * @module circa.ewaste/data/sample-v001/partner-reward-mock/records/circaPartnerRewardMockAccountData
 * @description Synthetic Retail account link; VERIFIED applies only to this mock fixture.
 * @owner circa.ewaste
 * @layer data
 * @override Extend the Circa simulated partner reward bindings dataset through its owner’s Sample release and keep its LOYALTY destination.
 */
module.exports = {
  circaGreenPerksRetailMockAccount: {
    code: "circa-greenperks-retail-online-mock-account",
    name: "SIMULATED Retail to Online partner account",
    description: "Test-only synthetic account locator; not real partner onboarding evidence.",
    active: true,
    revision: 0,
    status: "VERIFIED",
    integrationCode: "circa-greenperks-online-mock",
    partnerEnterpriseCode: "GREENPERKS_ONLINE",
    ownerType: "ENTERPRISE",
    ownerCode: "GREENPERKS_RETAIL",
    accountReference: "simulated:greenperks-retail-online-account",
    verificationReference: "simulated:circa-e11-fixture-only",
  },
};
