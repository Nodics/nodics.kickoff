/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";

/** @module kickoffCore/data/init-v001/dedicatedCutoverOperatorGroupData @description Defines the exact Native Local cutover operator permissions. @layer data @owner kickoffCore
 * @override Select a separately reviewed kickoffCore release to change the authored values while preserving previous installation receipts.
 */
module.exports = {
  record0: {
    code: "kickoffDedicatedCutoverOperatorUserGroup",
    name: "Kickoff Dedicated Tenant Cutover Operator",
    active: true,
    permissions: ["commerce.dispute.review", "commerce.refund.execute", "import.sample.run"],
  },
};
