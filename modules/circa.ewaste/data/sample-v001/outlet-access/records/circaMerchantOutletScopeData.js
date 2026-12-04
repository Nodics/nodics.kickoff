/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";
/**
 * @module circa.ewaste/data/sample-v001/outlet-access/records/circaMerchantOutletScopeData
 * @description Restricts existing demo merchant operators to exact Store redemption scopes. Role assignment remains a separate Profile operation.
 * @owner circa.ewaste
 * @layer data
 * @override A separately reviewed owner release can supply replacement records for this selection and its original destination.
 */
module.exports = {
  retailCafe: {
    code: "circa-retail-operator-greenperks-cafe",
    principalType: "human",
    principalCode: "retail.operator@circa.local",
    scopeType: "STORE",
    scopeCode: "greenperks-cafe",
    tenantCode: "default",
    enterpriseCode: "GREENPERKS_RETAIL",
    capabilityCode: "digitalCore",
    permissionCode: "commerce.coupon.pos.redeem",
    effect: "ALLOW",
    inheritanceMode: "DIRECT",
    status: "ACTIVE",
    reasonCode: "CIRCA_LOCAL_MERCHANT_REDEMPTION",
    active: true,
  },
  retailBistro: {
    code: "circa-retail-operator-greenperks-bistro",
    principalType: "human",
    principalCode: "retail.operator@circa.local",
    scopeType: "STORE",
    scopeCode: "greenperks-bistro",
    tenantCode: "default",
    enterpriseCode: "GREENPERKS_RETAIL",
    capabilityCode: "digitalCore",
    permissionCode: "commerce.coupon.pos.redeem",
    effect: "ALLOW",
    inheritanceMode: "DIRECT",
    status: "ACTIVE",
    reasonCode: "CIRCA_LOCAL_MERCHANT_REDEMPTION",
    active: true,
  },
  repair: {
    code: "circa-repair-operator-renewworks-repair",
    principalType: "human",
    principalCode: "repair.operator@circa.local",
    scopeType: "STORE",
    scopeCode: "renewworks-repair",
    tenantCode: "default",
    enterpriseCode: "RENEWWORKS_REPAIR_REUSE",
    capabilityCode: "digitalCore",
    permissionCode: "commerce.coupon.pos.redeem",
    effect: "ALLOW",
    inheritanceMode: "DIRECT",
    status: "ACTIVE",
    reasonCode: "CIRCA_LOCAL_MERCHANT_REDEMPTION",
    active: true,
  },
  recycling: {
    code: "circa-recycling-operator-loopcycle-accessories",
    principalType: "human",
    principalCode: "recycling.operator@circa.local",
    scopeType: "STORE",
    scopeCode: "loopcycle-accessories",
    tenantCode: "default",
    enterpriseCode: "LOOPCYCLE_RECYCLING",
    capabilityCode: "digitalCore",
    permissionCode: "commerce.coupon.pos.redeem",
    effect: "ALLOW",
    inheritanceMode: "DIRECT",
    status: "ACTIVE",
    reasonCode: "CIRCA_LOCAL_MERCHANT_REDEMPTION",
    active: true,
  },
};
