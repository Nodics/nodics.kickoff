/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";

/** @module agora.apparel/data/agoraApparelPromotionData.js
 * @description Enterprise-scoped local reference records for governed Commerce publication.
 * @layer data
 * @owner agora.apparel
 * @lifecycle PUBLISHABLE
 * @destination COMMERCE_STAGED
 * @override Select a separately reviewed agora.apparel release to change the authored values while preserving previous installation receipts.
 */
module.exports = {
  "agoraStylePass5PercentRule": {
    code: "agoraStylePass5PercentRule",
    couponOffer: {
      version: 1,
      supply: { mode: "LIMITED", quantity: 100 },
      expiry: { mode: "FROM_IMPORT", days: 60 },
      requirements: { type: "PAYMENT", priceRef: "agoraStylePass5CouponPrice" },
      terms: [],
    },
    enterpriseRef: { moduleName: "profile", schemaName: "enterprise", code: "default" },
    issuerEnterpriseRef: { moduleName: "profile", schemaName: "enterprise", code: "default" },
    vendorEnterpriseRef: { moduleName: "profile", schemaName: "enterprise", code: "default" },
    tenant: "default",
    name: "Agora Style Pass 5 Percent Discount",
    status: "ACTIVE",
    priority: 25,
    conditions: {
      couponRequired: true,
      customerOwnsCouponCode: true,
      sourceProductCode: "agoraStylePass5Coupon",
      sourceDigitalDeliveryType: "COUPON_CODE",
    },
    actions: {
      discountType: "PERCENT",
      discountValue: "5",
      discountAmount: "5.00",
      reasonCode: "AGORA_STYLE_PASS_5",
    },
    budget: {
      limit: "500.00",
    },
    revision: 1,
    active: true,
    enterpriseCode: "default",
  },
  "agoraCapsuleEdit10PercentRule": {
    code: "agoraCapsuleEdit10PercentRule",
    couponOffer: {
      version: 1,
      supply: { mode: "LIMITED", quantity: 50 },
      expiry: { mode: "FROM_IMPORT", days: 60 },
      requirements: { type: "PAYMENT", priceRef: "agoraCapsuleEdit10CouponPrice" },
      terms: [],
    },
    enterpriseRef: { moduleName: "profile", schemaName: "enterprise", code: "default" },
    issuerEnterpriseRef: { moduleName: "profile", schemaName: "enterprise", code: "default" },
    vendorEnterpriseRef: { moduleName: "profile", schemaName: "enterprise", code: "default" },
    tenant: "default",
    name: "Agora Capsule Edit 10 Percent Discount",
    status: "ACTIVE",
    priority: 30,
    conditions: {
      couponRequired: true,
      customerOwnsCouponCode: true,
      sourceProductCode: "agoraCapsuleEdit10Coupon",
      sourceDigitalDeliveryType: "COUPON_CODE",
    },
    actions: {
      discountType: "PERCENT",
      discountValue: "10",
      discountAmount: "10.00",
      reasonCode: "AGORA_CAPSULE_EDIT_10",
    },
    budget: {
      limit: "500.00",
    },
    revision: 1,
    active: true,
    enterpriseCode: "default",
  },
  "agoraPrivateSale20PercentRule": {
    code: "agoraPrivateSale20PercentRule",
    couponOffer: {
      version: 1,
      supply: { mode: "LIMITED", quantity: 20 },
      expiry: { mode: "FROM_IMPORT", days: 60 },
      requirements: { type: "PAYMENT", priceRef: "agoraPrivateSale20CouponPrice" },
      terms: [],
    },
    enterpriseRef: { moduleName: "profile", schemaName: "enterprise", code: "default" },
    issuerEnterpriseRef: { moduleName: "profile", schemaName: "enterprise", code: "default" },
    vendorEnterpriseRef: { moduleName: "profile", schemaName: "enterprise", code: "default" },
    tenant: "default",
    name: "Agora Private Sale 20 Percent Discount",
    status: "ACTIVE",
    priority: 35,
    conditions: {
      couponRequired: true,
      customerOwnsCouponCode: true,
      sourceProductCode: "agoraPrivateSale20Coupon",
      sourceDigitalDeliveryType: "COUPON_CODE",
    },
    actions: {
      discountType: "PERCENT",
      discountValue: "20",
      discountAmount: "20.00",
      reasonCode: "AGORA_PRIVATE_SALE_20",
    },
    budget: {
      limit: "400.00",
    },
    revision: 1,
    active: true,
    enterpriseCode: "default",
  },
};
