/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";
/**
 * @module circa.ewaste/data/sample-v001/opening-staff/records/circaLocalOpeningStaffData
 * @description Exact approved retail, repair and recycling administrator group additions; no employee snapshots or credentials.
 * @owner circa.ewaste
 * @layer data
 * @override A separately reviewed owner release can supply replacement records for this selection and its original destination.
 */
module.exports = {
  record0: {
    code: "circa-retail-administrator",
    loginId: "retail.administrator@circa.local",
    enterpriseCode: "GREENPERKS_RETAIL",
    roleCodes: ["COMMERCE_INVENTORY_OPENING"],
    groupCodes: ["commerceInventoryOpeningUserGroup"],
  },
  record1: {
    code: "circa-repair-administrator",
    loginId: "repair.administrator@circa.local",
    enterpriseCode: "RENEWWORKS_REPAIR_REUSE",
    roleCodes: ["COMMERCE_INVENTORY_OPENING"],
    groupCodes: ["commerceInventoryOpeningUserGroup"],
  },
  record2: {
    code: "circa-recycling-administrator",
    loginId: "recycling.administrator@circa.local",
    enterpriseCode: "LOOPCYCLE_RECYCLING",
    roleCodes: ["COMMERCE_INVENTORY_OPENING"],
    groupCodes: ["commerceInventoryOpeningUserGroup"],
  },
};
