/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

'use strict';

/**
 * @module nodics.kickoff/data/docs-v001/records/documentation/kickoffDocumentationRelease002ProductData
 * @layer data
 * @owner nodics.kickoff
 * @override Update the project’s documentation through the owning CMS release and retain the original manifest for replay.
 * @description Generated Nodics Kickoff documentation product catalogue metadata. */
module.exports = {
  "record0": {
    "code": "kickoffDocumentationProduct",
    "name": "Nodics Kickoff Documentation",
    "description": "Project-owned documentation for the reference customer workspace, local setup, publication, qualification, customization, and functional journeys.",
    "contentCatalog": "documentationContentCatalog",
    "site": "kickoffDocumentationSite",
    "publicRootPath": "/docs/nodics-kickoff",
    "defaultLocale": "en",
    "channels": [
      "axis",
      "nexus",
      "web"
    ],
    "ownerFunctionalModule": "nodics.kickoff",
    "audience": [
      "business",
      "architect",
      "administrator",
      "developer",
      "operator",
      "qa",
      "ai-tool"
    ],
    "accessMode": "PUBLIC",
    "lifecycleState": "STAGED",
    "maturityState": "IMPLEMENTED",
    "active": true
  }
};
