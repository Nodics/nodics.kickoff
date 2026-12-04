/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";
/**
 * @module circa.ewaste/data/sample-v001/staff-access/headers/circaCommerceStaffAssignmentHeader
 * @description Selects Profile's additive, CAS-protected existing-employee role operation; no generic employee replacement.
 * @owner circa.ewaste
 * @layer data
 * @override A separately reviewed import header may vary these bindings under the owning release and its original destination.
 */
module.exports = {
  profile: {
    circaCommerceStaffAssignmentData: {
      options: {
        enabled: true,
        schemaName: "employee",
        operation: "addReferenceGroupsAll",
        dataFilePrefix: "circaCommerceStaffAssignmentData",
        tenants: ["default"],
      },
      query: { code: "$code", loginId: "$loginId" },
    },
  },
};
