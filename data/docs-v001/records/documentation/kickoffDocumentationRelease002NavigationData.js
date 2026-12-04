/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

'use strict';

/**
 * @module nodics.kickoff/data/docs-v001/records/documentation/kickoffDocumentationRelease002NavigationData
 * @layer data
 * @owner nodics.kickoff
 * @override Update the project’s documentation through the owning CMS release and retain the original manifest for replay.
 * @description Generated Nodics Kickoff documentation navigation catalogue metadata. */
module.exports = {
  "record0": {
    "code": "kickoffDocumentationNavigationTree",
    "product": "kickoffDocumentationProduct",
    "name": "Nodics Kickoff Documentation Navigation",
    "renderer": "documentation.component.navigation",
    "searchLabel": "Search Kickoff documentation",
    "searchPlaceholder": "Search setup, runtime, modules, and customization",
    "emptyMessage": "No Kickoff documentation matches your search.",
    "expandable": true,
    "accessMode": "PUBLIC",
    "lifecycleState": "STAGED",
    "managedInAxis": true,
    "axisAuthoringPermissions": [
      "documentation.navigation.update"
    ],
    "workflowRequired": true,
    "workflowTriggers": [
      "NAVIGATION_CHANGE"
    ],
    "active": true
  }
};
