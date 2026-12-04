/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @module kickoffInt/test/series-f-local/data/sample-v002/series-f-experience/records/seriesFExperiencePlacementData
 * @description Retains seriesFExperiencePlacementData for comparison with the original owner data and its reviewed checksum.
 * @layer test
 * @owner kickoffInt
 * @override Create a separate owner fixture for changed data and preserve the original checksum for historical replay.
 */
module.exports = {
  "record0": {
    "code": "axisSeriesFExperiencePlacement0",
    "active": true,
    "site": "axisSeriesFContentSite",
    "pageType": "PRODUCT_LISTING",
    "slot": "hero",
    "targetType": "DEFAULT",
    "targetCode": "*",
    "component": "axis-series-f-business-pageHero",
    "rendererKey": "nexus.hero",
    "contractVersion": 1,
    "locale": "en",
    "channel": "web",
    "specificity": 0,
    "priority": 10,
    "publicationStatus": "STAGED",
    "deliveryStatus": "ACTIVE",
    "properties": {
      "title": "Series F default story"
    }
  },
  "record1": {
    "code": "axisSeriesFExperiencePlacement1",
    "active": true,
    "site": "axisSeriesFContentSite",
    "pageType": "PRODUCT_LISTING",
    "slot": "hero",
    "targetType": "COLLECTION",
    "targetCode": "seriesFAcceptanceCollection",
    "component": "axis-series-f-business-pageHero",
    "rendererKey": "nexus.hero",
    "contractVersion": 1,
    "locale": "en",
    "channel": "web",
    "specificity": 10,
    "priority": 10,
    "publicationStatus": "STAGED",
    "deliveryStatus": "ACTIVE",
    "properties": {
      "title": "Series F targeted story"
    }
  }
};
