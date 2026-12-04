/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @module kickoffInt/test/series-f-local/data/sample-v002/series-f-acceptance/headers/seriesFContentHeader
 * @description Retains seriesFContentHeader for comparison with the original owner data and its reviewed checksum.
 * @layer test
 * @owner kickoffInt
 * @override Create a separate owner fixture for changed data and preserve the original checksum for historical replay.
 */
module.exports = {
  "catalog": {
    "seriesF00catalog": {
      "options": {
        "enabled": true,
        "schemaName": "catalog",
        "operation": "saveAll",
        "dataFilePrefix": "seriesF00catalog",
        "tenants": [
          "AXIS_SERIES_F_ACCEPTANCE"
        ]
      },
      "query": {
        "code": "$code"
      }
    }
  },
  "cms": {
    "seriesF02cmsTypeCode": {
      "options": {
        "enabled": true,
        "schemaName": "cmsTypeCode",
        "operation": "saveAll",
        "dataFilePrefix": "seriesF02cmsTypeCode",
        "tenants": [
          "AXIS_SERIES_F_ACCEPTANCE"
        ]
      },
      "query": {
        "code": "$code"
      }
    },
    "seriesF03cmsTypeCode2Renderer": {
      "options": {
        "enabled": true,
        "schemaName": "cmsTypeCode2Renderer",
        "operation": "saveAll",
        "dataFilePrefix": "seriesF03cmsTypeCode2Renderer",
        "tenants": [
          "AXIS_SERIES_F_ACCEPTANCE"
        ]
      },
      "query": {
        "code": "$code"
      }
    },
    "seriesF04cmsComponentTypeGroup": {
      "options": {
        "enabled": true,
        "schemaName": "cmsComponentTypeGroup",
        "operation": "saveAll",
        "dataFilePrefix": "seriesF04cmsComponentTypeGroup",
        "tenants": [
          "AXIS_SERIES_F_ACCEPTANCE"
        ]
      },
      "query": {
        "code": "$code"
      }
    },
    "seriesF05cmsSlotDefinition": {
      "options": {
        "enabled": true,
        "schemaName": "cmsSlotDefinition",
        "operation": "saveAll",
        "dataFilePrefix": "seriesF05cmsSlotDefinition",
        "tenants": [
          "AXIS_SERIES_F_ACCEPTANCE"
        ]
      },
      "query": {
        "code": "$code"
      }
    },
    "seriesF06cmsPageTemplate": {
      "options": {
        "enabled": true,
        "schemaName": "cmsPageTemplate",
        "operation": "saveAll",
        "dataFilePrefix": "seriesF06cmsPageTemplate",
        "tenants": [
          "AXIS_SERIES_F_ACCEPTANCE"
        ]
      },
      "query": {
        "code": "$code"
      }
    },
    "seriesF01cmsSite": {
      "options": {
        "enabled": true,
        "schemaName": "cmsSite",
        "operation": "saveAll",
        "dataFilePrefix": "seriesF01cmsSite",
        "tenants": [
          "AXIS_SERIES_F_ACCEPTANCE"
        ]
      },
      "query": {
        "code": "$code"
      }
    }
  }
};
