/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

'use strict';

/**
 * @module nodics.kickoff/data/docs-v001/records/documentation/kickoffDocumentationRelease002SlotData
 * @layer data
 * @owner nodics.kickoff
 * @override Update the project’s documentation through the owning CMS release and retain the original manifest for replay.
 * @description Nodics Kickoff documentation template slots. */
module.exports = {
  "record0": {
    "code": "kickoffDocumentationNavigationSlot",
    "template": "kickoffDocumentationArticleTemplate",
    "name": "navigation",
    "minItems": 1,
    "maxItems": 1,
    "allowedComponentTypes": [
      "kickoffDocumentationNavigationComponentType"
    ],
    "active": true,
    "authoringScope": {
      "enterpriseCode": "default",
      "catalogCode": "documentationContentCatalog"
    }
  },
  "record1": {
    "code": "kickoffDocumentationArticleSlot",
    "template": "kickoffDocumentationArticleTemplate",
    "name": "article",
    "minItems": 1,
    "maxItems": 1,
    "allowedComponentTypes": [
      "kickoffDocumentationArticleComponentType"
    ],
    "active": true,
    "authoringScope": {
      "enterpriseCode": "default",
      "catalogCode": "documentationContentCatalog"
    }
  }
};
