/* Nodics. Copyright (c) 2026. Governed by the root LICENSE. */
"use strict";

/** @module kickoffCore/data/init-v001/dedicatedCutoverOperatorRoleData @description Defines the responsibility used by Profile's reviewed operator assignment. @layer data @owner kickoffCore */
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
