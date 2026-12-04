/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @module kickoffInt/test/series-f-local/data/sample-v002/series-f-acceptance/records/seriesF04cmsComponentTypeGroupData
 * @description Retains seriesF04cmsComponentTypeGroupData for comparison with the original owner data and its reviewed checksum.
 * @layer test
 * @owner kickoffInt
 * @override Create a separate owner fixture for changed data and preserve the original checksum for historical replay.
 */
module.exports = {
  "record0": {
    "authoringScope": {
      "enterpriseCode": "AXIS_SERIES_F_ACCEPTANCE",
      "catalogCode": "axisSeriesFContentCatalog"
    },
    "code": "nexusCorporateSectionGroup",
    "name": "Nexus Corporate Sections",
    "description": "Allowlisted corporate presentation components rendered by nodics.nexus.",
    "componentTypeCodes": [
      "nexusPageHeroType",
      "nexusContentSectionType",
      "nexusCardGridType"
    ],
    "status": "ACTIVE",
    "sortOrder": 10,
    "active": true
  }
};
