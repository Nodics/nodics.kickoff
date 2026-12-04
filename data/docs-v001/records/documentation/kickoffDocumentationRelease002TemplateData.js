/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

'use strict';

/**
 * @module nodics.kickoff/data/docs-v001/records/documentation/kickoffDocumentationRelease002TemplateData
 * @layer data
 * @owner nodics.kickoff
 * @override Update the project’s documentation through the owning CMS release and retain the original manifest for replay.
 * @description Nodics Kickoff documentation template. */
module.exports = {
  "record0": {
    "code": "kickoffDocumentationArticleTemplate",
    "name": "Nodics Kickoff Documentation Article",
    "renderer": "documentation.template.article",
    "contractVersion": 0,
    "slots": [
      "kickoffDocumentationNavigationSlot",
      "kickoffDocumentationArticleSlot"
    ],
    "active": true,
    "authoringScope": {
      "enterpriseCode": "default",
      "catalogCode": "documentationContentCatalog"
    }
  }
};
