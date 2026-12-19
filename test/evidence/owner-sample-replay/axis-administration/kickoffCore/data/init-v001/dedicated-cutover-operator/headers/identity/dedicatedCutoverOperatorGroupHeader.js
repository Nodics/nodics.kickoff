/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";

/** @module kickoffCore/data/init-v001/dedicatedCutoverOperatorGroupHeader @description Selects Profile's insert-only group seed operation. @layer data @owner kickoffCore
 * @override Select a separately reviewed kickoffCore release to change the destination or import operation.
 */
module.exports = {
  profile: {
    dedicatedCutoverOperatorGroup: {
      options: {
        enabled: true,
        schemaName: "userGroup",
        operation: "ensureReferenceAll",
        dataFilePrefix: "dedicatedCutoverOperatorGroupData",
        userGroups: ["adminGroup"],
      },
      query: { code: "$code" },
    },
  },
};
