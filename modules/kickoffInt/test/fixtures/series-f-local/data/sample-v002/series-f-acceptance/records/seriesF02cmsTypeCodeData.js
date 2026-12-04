/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @module kickoffInt/test/series-f-local/data/sample-v002/series-f-acceptance/records/seriesF02cmsTypeCodeData
 * @description Retains seriesF02cmsTypeCodeData for comparison with the original owner data and its reviewed checksum.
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
    "code": "nexusCorporateStandardPageType",
    "kind": "PAGE",
    "contractVersion": 0,
    "active": true
  },
  "record1": {
    "authoringScope": {
      "enterpriseCode": "AXIS_SERIES_F_ACCEPTANCE",
      "catalogCode": "axisSeriesFContentCatalog"
    },
    "code": "nexusPageHeroType",
    "kind": "COMPONENT",
    "propertySchema": {
      "title": {
        "localized": true,
        "requiredLocales": [
          "en"
        ]
      },
      "body": {
        "localized": true
      }
    },
    "contractVersion": 0,
    "active": true
  },
  "record2": {
    "authoringScope": {
      "enterpriseCode": "AXIS_SERIES_F_ACCEPTANCE",
      "catalogCode": "axisSeriesFContentCatalog"
    },
    "code": "nexusContentSectionType",
    "kind": "COMPONENT",
    "contractVersion": 0,
    "active": true
  },
  "record3": {
    "authoringScope": {
      "enterpriseCode": "AXIS_SERIES_F_ACCEPTANCE",
      "catalogCode": "axisSeriesFContentCatalog"
    },
    "code": "nexusCardGridType",
    "kind": "COMPONENT",
    "contractVersion": 0,
    "active": true
  }
};
