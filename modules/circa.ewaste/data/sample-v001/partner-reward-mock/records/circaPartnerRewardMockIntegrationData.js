/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";
/**
 * @module circa.ewaste/data/sample-v001/partner-reward-mock/records/circaPartnerRewardMockIntegrationData
 * @description Governed simulation selection, never a qualified real GreenPerks integration.
 * @owner circa.ewaste
 * @layer data
 * @override Extend the Circa simulated partner reward bindings dataset through its owner’s Sample release and keep its LOYALTY destination.
 */
module.exports = {
  circaGreenPerksOnlineMock: {
    code: "circa-greenperks-online-mock",
    name: "SIMULATED GreenPerks Online partner rewards",
    description: "Test-only simulation; no external account or partner credit is verified.",
    active: true,
    revision: 0,
    status: "ACTIVE",
    partnerEnterpriseCode: "GREENPERKS_ONLINE",
    providerKey: "mock",
    conversionEnabled: true,
    sourceRewards: [{ programCode: "circa", rewardTypeCode: "points" }],
    termsReference: "simulated:circa-greenperks-online",
    termsRevision: "1",
    providerBindingReference: "simulated:circa-greenperks-online-mock",
    rules: { simulated: true, testOnly: true },
  },
};
