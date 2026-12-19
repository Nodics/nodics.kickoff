/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";
/** @module kickoffCore/data/sample-v001/commsDedicatedTemplateHeader @description Limits each Process template data source to its exact tenant. @owner kickoffCore @layer data
 * @override Select a separately reviewed kickoffCore release to change the destination or import operation.
 */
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
