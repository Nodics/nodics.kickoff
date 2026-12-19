/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";
/** @module kickoffCore/data/sample-v001/commsProcessTemplateHeader @description Reuses the Communication schema import for reviewed Local template references. @owner kickoffCore @layer data
 * @override Select a separately reviewed kickoffCore release to change the destination or import operation.
 */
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
