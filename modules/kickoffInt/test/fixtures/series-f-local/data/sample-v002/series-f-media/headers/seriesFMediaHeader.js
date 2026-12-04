/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @module kickoffInt/test/series-f-local/data/sample-v002/series-f-media/headers/seriesFMediaHeader
 * @description Retains seriesFMediaHeader for comparison with the original owner data and its reviewed checksum.
 * @layer test
 * @owner kickoffInt
 * @override Create a separate owner fixture for changed data and preserve the original checksum for historical replay.
 */
module.exports = {
  "media": {
    "seriesFMedia": {
      "options": {
        "enabled": true,
        "schemaName": "media",
        "operation": "saveAll",
        "dataFilePrefix": "seriesFMedia",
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
