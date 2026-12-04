/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";
/**
 * @module circa.ewaste/data/sample-v001/operations/asset-policy/headers/circaDigitalOwnershipPolicyHeader
 * @description Selects reviewed local sale policy intent only; never ownership, payment, bindings or grants.
 * @owner circa.ewaste
 * @layer data
 * @override A separately reviewed import header may vary these bindings under the owning release and its original destination.
 */
module.exports = {
  wasteCore: {
    circaDigitalTransferPolicyData: {
      options: { enabled: true, schemaName: "wasteAssetTransferPolicy", operation: "saveAll", dataFilePrefix: "circaDigitalTransferPolicyData" },
      query: { code: "$code" }
    },
    circaDigitalRewardPolicyData: {
      options: { enabled: true, schemaName: "wasteRewardSettlementPolicy", operation: "saveAll", dataFilePrefix: "circaDigitalRewardPolicyData" },
      query: { code: "$code" }
    },
    circaDigitalCarbonPolicyData: {
      options: { enabled: true, schemaName: "wasteCarbonSettlementPolicy", operation: "saveAll", dataFilePrefix: "circaDigitalCarbonPolicyData" },
      query: { code: "$code" }
    }
  }
};
