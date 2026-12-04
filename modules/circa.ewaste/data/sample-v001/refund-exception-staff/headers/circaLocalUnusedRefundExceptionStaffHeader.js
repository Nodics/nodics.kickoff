/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";
/**
 * @module circa.ewaste/data/sample-v001/refund-exception-staff/headers/circaLocalUnusedRefundExceptionStaffHeader
 * @description Adds the approved Local review role through Profile without replaying an employee snapshot.
 * @owner circa.ewaste
 * @layer data
 * @override Extend the Circa Local unused coupon reviewer assignment dataset through its owner’s Sample release and keep its PLATFORM destination.
 */
module.exports = {
  profile: {
    circaLocalUnusedRefundExceptionStaffData: {
      options: { enabled: true, schemaName: "employee", operation: "addReferenceGroupsAll",
        dataFilePrefix: "circaLocalUnusedRefundExceptionStaffData", tenants: ["default"] },
      query: { code: "$code", loginId: "$loginId" },
    },
  },
};
