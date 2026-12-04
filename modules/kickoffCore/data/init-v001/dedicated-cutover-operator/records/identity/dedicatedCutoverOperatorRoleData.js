/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";

/** @module kickoffCore/data/init-v001/dedicatedCutoverOperatorRoleData @description Defines the responsibility used by Profile's reviewed operator assignment. @layer data @owner kickoffCore
 * @override Select a separately reviewed kickoffCore release to change the authored values while preserving previous installation receipts.
 */
module.exports = {
  record0: {
    code: "KICKOFF_DEDICATED_CUTOVER_OPERATOR",
    name: "Kickoff Dedicated Tenant Cutover Operator",
    label: "Dedicated Tenant Cutover Operator",
    active: true,
    description: "Executes the approved Native Local sample and Order review cutover.",
    groupCodes: ["kickoffDedicatedCutoverOperatorUserGroup"],
    scopeType: "ENTERPRISE",
    delegable: true,
    assignmentPermissions: ["identity.migration.apply"],
    ownerModule: "kickoffCore",
  },
};
