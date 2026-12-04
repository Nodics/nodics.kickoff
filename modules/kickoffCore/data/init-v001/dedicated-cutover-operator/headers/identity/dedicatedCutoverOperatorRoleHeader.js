/* Nodics. Copyright (c) 2026. Governed by the root LICENSE. */
"use strict";

/** @module kickoffCore/data/init-v001/dedicatedCutoverOperatorRoleHeader @description Seeds the reviewed role only in Profile's existing authority tenant. @layer data @owner kickoffCore */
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
