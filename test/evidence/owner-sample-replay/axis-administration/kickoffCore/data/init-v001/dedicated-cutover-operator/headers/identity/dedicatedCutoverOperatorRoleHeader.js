/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";

/** @module kickoffCore/data/init-v001/dedicatedCutoverOperatorRoleHeader @description Seeds the reviewed role only in Profile's existing authority tenant. @layer data @owner kickoffCore
 * @override Select a separately reviewed kickoffCore release to change the destination or import operation.
 */
const authorityTenant = (typeof CONFIG !== "undefined" && CONFIG.get("defaultTenant")) || "default";

module.exports = {
  profile: {
    dedicatedCutoverOperatorRole: {
      options: {
        enabled: true,
        schemaName: "enterpriseRole",
        operation: "ensureReferenceAll",
        dataFilePrefix: "dedicatedCutoverOperatorRoleData",
        userGroups: ["adminGroup"],
        tenants: [authorityTenant],
      },
      query: { code: "$code" },
    },
  },
};
