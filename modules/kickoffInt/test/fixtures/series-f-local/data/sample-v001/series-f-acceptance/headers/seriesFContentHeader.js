/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @module kickoffInt/test/series-f-local/data/sample-v001/series-f-acceptance/headers/seriesFContentHeader
 * @description Retains seriesFContentHeader for comparison with the original owner data and its reviewed checksum.
 * @layer test
 * @owner kickoffInt
 * @override Create a separate owner fixture for changed data and preserve the original checksum for historical replay.
 */
module.exports = {
  "catalog": {
    "seriesFcatalog": {
      "options": {
        "enabled": true,
        "schemaName": "catalog",
        "operation": "saveAll",
        "dataFilePrefix": "seriesFcatalog",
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
    "seriesFcmsTypeCode": {
      "options": {
        "enabled": true,
        "schemaName": "cmsTypeCode",
        "operation": "saveAll",
        "dataFilePrefix": "seriesFcmsTypeCode",
        "tenants": [
          "AXIS_SERIES_F_ACCEPTANCE"
        ]
      },
      "query": {
        "code": "$code"
      }
    },
    "seriesFcmsTypeCode2Renderer": {
      "options": {
        "enabled": true,
        "schemaName": "cmsTypeCode2Renderer",
        "operation": "saveAll",
        "dataFilePrefix": "seriesFcmsTypeCode2Renderer",
        "tenants": [
          "AXIS_SERIES_F_ACCEPTANCE"
        ]
      },
      "query": {
        "code": "$code"
      }
    },
    "seriesFcmsComponentTypeGroup": {
      "options": {
        "enabled": true,
        "schemaName": "cmsComponentTypeGroup",
        "operation": "saveAll",
        "dataFilePrefix": "seriesFcmsComponentTypeGroup",
        "tenants": [
          "AXIS_SERIES_F_ACCEPTANCE"
        ]
      },
      "query": {
        "code": "$code"
      }
    },
    "seriesFcmsSlotDefinition": {
      "options": {
        "enabled": true,
        "schemaName": "cmsSlotDefinition",
        "operation": "saveAll",
        "dataFilePrefix": "seriesFcmsSlotDefinition",
        "tenants": [
          "AXIS_SERIES_F_ACCEPTANCE"
        ]
      },
      "query": {
        "code": "$code"
      }
    },
    "seriesFcmsPageTemplate": {
      "options": {
        "enabled": true,
        "schemaName": "cmsPageTemplate",
        "operation": "saveAll",
        "dataFilePrefix": "seriesFcmsPageTemplate",
        "tenants": [
          "AXIS_SERIES_F_ACCEPTANCE"
        ]
      },
      "query": {
        "code": "$code"
      }
    },
    "seriesFcmsSite": {
      "options": {
        "enabled": true,
        "schemaName": "cmsSite",
        "operation": "saveAll",
        "dataFilePrefix": "seriesFcmsSite",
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
