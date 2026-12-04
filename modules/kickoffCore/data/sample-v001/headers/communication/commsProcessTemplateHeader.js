/* Nodics. Copyright (c) 2026. Governed by the root LICENSE. */
"use strict";
/** @module kickoffCore/data/sample-v001/commsProcessTemplateHeader @description Reuses the Communication schema import for reviewed Local template references. @owner kickoffCore @layer data */
module.exports = {
  "commsSchema": {
    "commsProcessTemplate": {
      "options": {
        "enabled": true,
        "schemaName": "commsTemplate",
        "operation": "saveAll",
        "dataFilePrefix": "commsProcessTemplateData",
        "userGroups": [
          "adminGroup"
        ]
      },
      "query": {
        "code": "$code",
        "tenant": "$tenant"
      }
    },
    "commsProcessTemplateVersion": {
      "options": {
        "enabled": true,
        "schemaName": "commsTemplateVersion",
        "operation": "saveAll",
        "dataFilePrefix": "commsProcessTemplateVersionData",
        "userGroups": [
          "adminGroup"
        ]
      },
      "query": {
        "code": "$code",
        "tenant": "$tenant"
      }
    }
  }
};
