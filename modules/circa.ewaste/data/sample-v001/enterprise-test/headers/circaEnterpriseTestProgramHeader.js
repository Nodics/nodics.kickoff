/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";
/** @module circa.ewaste/data/enterpriseTestProgram @description Conditionally selects the existing Local program's test reward type without replaying program data. @owner circa.ewaste @layer data
 * @override Select a separately reviewed circa.ewaste release to change the destination or import operation.
 */
module.exports = {
  loyaltyProgram: {
    circaEnterpriseTestProgram: {
      options: {
        enabled: true,
        schemaName: "loyaltyProgram",
        operation: "update",
        dataFilePrefix: "circaEnterpriseTestProgramData",
        tenants: ["default"],
      },
      query: {
        code: "$code",
        revision: 1,
        status: "ACTIVE",
        active: true,
        earningEnabled: true,
        defaultRewardTypeCode: "points",
        $or: [
          { testCreditRewardTypeCodes: { $exists: false } },
          { testCreditRewardTypeCodes: ["points"] },
        ],
      },
    },
  },
};
