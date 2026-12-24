/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @override Extend the owner’s test scenarios with project-specific cases and retain the existing assertions.
 * @module test/circaCouponRecipientExposureSelection @description Verifies Local Platform consumes the existing private route exposure while preserving Profile permission admission. @layer test @owner nodics.kickoff */
"use strict";
const { ownerArtifact } = require('nodics.foundation/modules/nTooling/test/helpers/projectConfiguration');
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { createRequire } = require("node:module");
const { loadRuntime, frameworkRoot } = require("./helpers/configuration");

test("Local Platform exposes coupon recipient route but never grants its missing permission", t => {
  const keys = ["CONFIG", "CLASSES", "_"];
  const saved = keys.map(key => [key, Object.getOwnPropertyDescriptor(global, key)]);
  t.after(() => saved.forEach(([key, descriptor]) => descriptor
    ? Object.defineProperty(global, key, descriptor) : delete global[key]));
  const config = loadRuntime("platformServer", "kickoffLocal");
  const exposure = require(ownerArtifact(frameworkRoot, 'router', 'defaultRequestHandlerPipelineService'));
  const secured = require(ownerArtifact(frameworkRoot, 'router', 'defaultSecuredRequestPipelineService'));
  const routes = require(ownerArtifact(frameworkRoot, 'profile', 'routers', 'router')).profile;
  const route = routes.couponNotificationRecipients.resolve;
  const category = "profileInternal";
  for (const current of [routes.giftNotificationRecipients.resolve, routes.auctionNotificationRecipients.resolve,
    route, routes.transferNotificationRecipients.resolve, routes.loadDefaults.applyEmployeeApplicationDecision]) {
    assert.deepEqual(current.apiExposure, { category, requireAdmission: true });
    assert.deepEqual(current.authTokenTypes, ["service"]);
  }
  const declaration = require(ownerArtifact(frameworkRoot, 'profile', 'properties', 'config')).apiExposure.categories[category];
  assert.deepEqual(declaration, { receiverSelectable: true });
  assert.deepEqual(config.apiExposure.categories[category], { ...declaration, receiverSelected: true });
  assert.equal(require("../envs/kickoffLocal/config/properties").apiExposure, undefined);
  assert.equal(require("../envs/kickoffLocal/platformServer/config/properties").apiExposure, undefined);

  let properties = config;
  global._ = createRequire(path.join(frameworkRoot, "nodics.foundation/package.json"))("lodash");
  global.CONFIG = { get: key => key.split(".").reduce((value, part) => value?.[part], properties) };
  global.CLASSES = { NodicsError: class extends Error { constructor(code) { super(code); this.code = code; } } };
  const request = { router: route, moduleName: "profile", tenant: "default", authData: {
    principalType: "service", tokenType: "service", tenant: "default", entCode: "default",
    serviceId: "apiAdmin", modules: ["profile", "digitalCore"],
    permissions: [config.profileCouponNotifications.permission],
    runtimeInstanceId: "kickoff-local-commerce-1", runtimeScope: {
      projectCode: "nodics.kickoff", environmentCode: "kickoffLocal", serverCode: "commerceServer",
      instanceCode: "kickoff-local-commerce-1", assignmentCode: "kickoff-local-commerce-runtime-deployment",
    },
  } };
  const run = (owner, method) => {
    let passed = false, failure;
    owner[method](request, {}, {
      nextSuccess: () => { passed = true; },
      error: (_request, _response, error) => { failure = error.code; },
    });
    return { passed, failure };
  };
  assert.deepEqual(run(exposure, "validateApiExposure"), { passed: true, failure: undefined });
  assert.deepEqual(run(secured, "checkAccess"), { passed: true, failure: undefined });
  request.authData.permissions = [];
  assert.deepEqual(run(exposure, "validateApiExposure"), { passed: true, failure: undefined });
  assert.deepEqual(run(secured, "checkAccess"), { passed: false, failure: "ERR_AUTH_00003" });
  request.authData.permissions = [config.profileCouponNotifications.permission];
  properties = { ...config, apiExposure: { default: { enabled: true }, categories: { [category]: declaration } } };
  assert.deepEqual(run(exposure, "validateApiExposure"), { passed: false, failure: "ERR_AUTH_00003" });
  properties.apiExposure.categories[category] = { ...declaration, receiverSelected: true, enabled: false };
  assert.deepEqual(run(exposure, "validateApiExposure"), { passed: false, failure: "ERR_AUTH_00003" });
});
