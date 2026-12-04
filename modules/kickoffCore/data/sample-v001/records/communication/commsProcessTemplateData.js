/* Nodics. Copyright (c) 2026. Governed by the root LICENSE. */
"use strict";
/** @module kickoffCore/data/sample-v001/commsProcessTemplateData @description Selects the two exact Local Process message definitions. @owner kickoffCore @layer data */
module.exports = {
  "record0": {
    "code": "WASTE_REVIEW_OUTCOME_V1",
    "tenant": "default",
    "purpose": "WASTE_REVIEW_OUTCOME",
    "channels": [
      "TELEGRAM",
      "IN_APP"
    ],
    "declaredVariables": [
      "submissionCode",
      "status",
      "comment",
      "detailUrl"
    ],
    "sourceModules": [
      "eWaste"
    ],
    "currentVersion": 2,
    "status": "ACTIVE",
    "correlationId": "native-local-process-communication",
    "revision": 1,
    "active": true
  },
  "record1": {
    "code": "DIGITAL_COUPON_EXPIRING_IN_APP",
    "tenant": "default",
    "purpose": "DIGITAL_COUPON_EXPIRING",
    "channels": [
      "IN_APP"
    ],
    "declaredVariables": [
      "entitlementReference",
      "expiresAt"
    ],
    "sourceModules": [
      "digitalCore"
    ],
    "currentVersion": 1,
    "status": "ACTIVE",
    "correlationId": "native-local-process-communication",
    "revision": 1,
    "active": true
  }
};
