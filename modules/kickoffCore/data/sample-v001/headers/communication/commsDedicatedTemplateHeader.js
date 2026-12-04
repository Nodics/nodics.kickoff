/* Nodics. Copyright (c) 2026. Governed by the root LICENSE. */
"use strict";
/** @module kickoffCore/data/sample-v001/commsDedicatedTemplateHeader @description Limits each Process template data source to its exact tenant. @owner kickoffCore @layer data */
const tenants = require("../../records/communication/commsDedicatedTenants");
const definitions = [
  ["commsTemplate", "Data"],
  ["commsTemplateVersion", "VersionData"],
];

module.exports = {
  commsSchema: Object.fromEntries(tenants.flatMap((tenant, index) =>
    definitions.map(([schemaName, suffix]) => {
      const dataFilePrefix = "commsDedicatedTemplate" + index + suffix;
      return [dataFilePrefix, {
        options: { enabled: true, schemaName, operation: "saveAll", dataFilePrefix,
          tenants: [tenant], userGroups: ["adminGroup"] },
        query: { code: "$code", tenant: "$tenant" },
      }];
    })
  )),
};
