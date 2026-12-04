/* Nodics. Copyright (c) 2026. Governed by the root LICENSE. */
"use strict";

/** @module kickoffCore/data/init-v001/dedicatedCutoverOperatorGroupData @description Defines the exact Native Local cutover operator permissions. @layer data @owner kickoffCore */
module.exports = {
  record0: {
    code: "kickoffDedicatedCutoverOperatorUserGroup",
    name: "Kickoff Dedicated Tenant Cutover Operator",
    active: true,
    permissions: ["commerce.dispute.review", "commerce.refund.execute", "import.sample.run"],
  },
};
