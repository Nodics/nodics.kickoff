/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";

/** @module agora.apparel/data/agoraApparelCategoryData.js
 * @description Enterprise-scoped local reference records for governed Commerce publication.
 * @layer data
 * @owner agora.apparel
 * @lifecycle PUBLISHABLE
 * @destination COMMERCE_STAGED
 * @override Select a separately reviewed agora.apparel release to change the authored values while preserving previous installation receipts.
 */
module.exports = {
  "agoraNewArrivals": {
    code: "agoraNewArrivals",
    tenant: "default",
    name: "New Arrivals",
    status: "ACTIVE",
    revision: 1,
    active: true,
    enterpriseCode: "default",
  },
  "agoraWomen": {
    code: "agoraWomen",
    tenant: "default",
    name: "Women",
    status: "ACTIVE",
    revision: 1,
    active: true,
    enterpriseCode: "default",
  },
  "agoraMen": {
    code: "agoraMen",
    tenant: "default",
    name: "Men",
    status: "ACTIVE",
    revision: 1,
    active: true,
    enterpriseCode: "default",
  },
  "agoraWomenDresses": {
    code: "agoraWomenDresses",
    tenant: "default",
    name: "Women Dresses",
    parentCode: "agoraWomen",
    status: "ACTIVE",
    revision: 1,
    active: true,
    enterpriseCode: "default",
  },
  "agoraWomenTops": {
    code: "agoraWomenTops",
    tenant: "default",
    name: "Women Tops",
    parentCode: "agoraWomen",
    status: "ACTIVE",
    revision: 1,
    active: true,
    enterpriseCode: "default",
  },
  "agoraWomenAccessories": {
    code: "agoraWomenAccessories",
    tenant: "default",
    name: "Women Accessories",
    parentCode: "agoraWomen",
    status: "ACTIVE",
    revision: 1,
    active: true,
    enterpriseCode: "default",
  },
  "agoraWomenBags": {
    code: "agoraWomenBags",
    tenant: "default",
    name: "Women Bags",
    parentCode: "agoraWomenAccessories",
    status: "ACTIVE",
    revision: 1,
    active: true,
    enterpriseCode: "default",
  },
  "agoraSale": {
    code: "agoraSale",
    tenant: "default",
    name: "Sale",
    status: "ACTIVE",
    revision: 1,
    active: true,
    enterpriseCode: "default",
  },
  "agoraMenShirts": {
    code: "agoraMenShirts",
    tenant: "default",
    name: "Men Shirts",
    parentCode: "agoraMen",
    status: "ACTIVE",
    revision: 1,
    active: true,
    enterpriseCode: "default",
  },
  "agoraMenTrousers": {
    code: "agoraMenTrousers",
    tenant: "default",
    name: "Men Trousers",
    parentCode: "agoraMen",
    status: "ACTIVE",
    revision: 1,
    active: true,
    enterpriseCode: "default",
  },
  "agoraMenAccessories": {
    code: "agoraMenAccessories",
    tenant: "default",
    name: "Men Accessories",
    parentCode: "agoraMen",
    status: "ACTIVE",
    revision: 1,
    active: true,
    enterpriseCode: "default",
  },
  "agoraDigitalCoupons": {
    code: "agoraDigitalCoupons",
    tenant: "default",
    name: "Digital Coupons",
    parentCode: "agoraSale",
    status: "ACTIVE",
    revision: 1,
    active: true,
    enterpriseCode: "default",
  },
};
