/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";
/**
 * @module circa.ewaste/data/sample-v001/refund-exception-staff/records/circaLocalUnusedRefundExceptionStaffData
 * @description Adds only the reviewed responsibility to the original marketplace administrator, preserving existing identity and access.
 * @owner circa.ewaste
 * @layer data
 * @override Extend the Circa Local unused coupon reviewer assignment dataset through its owner’s Sample release and keep its PLATFORM destination.
 */
module.exports = {
  record0: {
    code: "circa-online-administrator",
    loginId: "online.administrator@circa.local",
    enterpriseCode: "GREENPERKS_ONLINE",
    roleCodes: ["COMMERCE_REFUND_EXCEPTION_REVIEW"],
    groupCodes: ["commerceRefundExceptionReviewerUserGroup"],
  },
};
