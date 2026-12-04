/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @module kickoffInt/test/series-f-local/data/sample-v002/series-f-media/records/seriesFMediaData
 * @description Retains seriesFMediaData for comparison with the original owner data and its reviewed checksum.
 * @layer test
 * @owner kickoffInt
 * @override Create a separate owner fixture for changed data and preserve the original checksum for historical replay.
 */
module.exports = {
  "record0": {
    "code": "axisSeriesFMediaA",
    "name": "Series F preview image A",
    "description": "Synthetic Local acceptance fixture",
    "folderCode": "cmsAssets",
    "formatCode": "original",
    "businessPurpose": "CMS_CONTENT",
    "ownerType": "CMS_COMPONENT",
    "ownerReference": "axis-series-f-business-pageHero",
    "reusable": false,
    "legalHold": false,
    "active": true,
    "asset": {
      "sourceFile": "series-f-media/assets/fixtureA.png"
    }
  },
  "record1": {
    "code": "axisSeriesFMediaB",
    "name": "Series F preview image B",
    "description": "Synthetic Local acceptance fixture",
    "folderCode": "cmsAssets",
    "formatCode": "original",
    "businessPurpose": "CMS_CONTENT",
    "ownerType": "CMS_COMPONENT",
    "ownerReference": "axis-series-f-business-pageHero",
    "reusable": false,
    "legalHold": false,
    "active": true,
    "asset": {
      "sourceFile": "series-f-media/assets/fixtureB.png"
    }
  }
};
