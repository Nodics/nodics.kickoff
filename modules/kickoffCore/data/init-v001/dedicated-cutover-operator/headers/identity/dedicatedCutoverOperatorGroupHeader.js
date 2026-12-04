/* Nodics. Copyright (c) 2026. Governed by the root LICENSE. */
"use strict";

/** @module kickoffCore/data/init-v001/dedicatedCutoverOperatorGroupHeader @description Selects Profile's insert-only group seed operation. @layer data @owner kickoffCore */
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
