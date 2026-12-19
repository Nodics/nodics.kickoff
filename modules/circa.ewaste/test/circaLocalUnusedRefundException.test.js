/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";
/**
 * @override Extend the owner’s test scenarios with project-specific cases and retain the existing assertions.
 * @module circa.ewaste/test/circaLocalUnusedRefundException @description Verifies governed Order approval inputs and immutable campaign sources. @layer test @owner circa.ewaste */
const test = require("node:test"), assert = require("node:assert/strict");
const { frameworkRoot, loadRuntime } = require("../../../test/helpers/configuration");

test("the original 50-POINTS unused purchase remains review input for governed Order approval", () => {
  const runtime = loadRuntime("commerceServer");
  assert.equal(runtime.order.refunds.enabled, undefined);
  const { decisions } = require("../../../test/evidence/owner-sample-replay/axis-administration/kickoffCore/data/sample-v001/order/records/operational/orderReviewPolicy.json");
  assert.deepEqual(decisions.REFUND.applicationStores, [{ applicationCode: "CIRCA_EWASTE", storeCode: "circaMainStore" }]);
  const input = require("./fixtures/orderRefundExceptionApprovalAdoption.json");
  assert.deepEqual(input, {
    contractVersion: 1,
    selections: [{
      environmentName: "kickoffLocal",
      tenant: "default",
      enterpriseCode: "GREENPERKS_ONLINE",
      ownerId: "customer@circa.local",
      orderCode: "CIRCA_ORDER_261009:GP-A01-UNUSED-REFUND:order",
      caseCode: "ORDER_REVIEW_EBAABBBC41098AF799F44B680CDDD130",
      amount: "50.00",
      currency: "POINTS",
      entitlementCode: "digitalEntitlement:5ea8973f942b650766948c9ef9b163fbe84a4a28",
      couponCode: "CIRCA_COUPON_GP-A01_BATCH:1",
    }],
  });
  assert.equal(runtime.enterpriseManagement?.accessAssignments?.roles, undefined);
  const role = Object.values(require(frameworkRoot + "/nodics.commerce/modules/checkout/modules/order/data/init-v001/records/identity/orderSpecialAccessRoleData"))
    .find(row => row.code === "COMMERCE_REFUND_EXCEPTION_REVIEW");
  assert.equal(role.groupCodes[0],
    "commerceRefundExceptionReviewerUserGroup");
});

test("Native Local runtimes declare no retired refund exception configuration", () => {
  for (const server of ["commerceServer", "commerceStagedServer", "platformServer", "processServer",
    "wasteServer", "wcmsOnlineServer", "wcmsStagedServer"]) {
    assert.equal(loadRuntime(server, "kickoffLocal").order?.refunds?.policyExceptions, undefined, server);
  }
});

test("original campaign and price fixture pins remain unchanged by exception setup", context => {
  require("./helpers/reviewedCampaign").useReviewedCampaign(context);
  require("./fixtures/circaItemCouponJourneySelectionFactory").verifyCircaItemCouponSelectionSources();
});
