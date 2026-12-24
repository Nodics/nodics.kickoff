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
 * @module circa.ewaste/test/circaRewardValuation @description Keeps customer rewards separate from WARM coefficients and issued credits, including unavailable assessments. @owner circa.ewaste @layer test */
const { ownerArtifact } = require('nodics.foundation/modules/nTooling/test/helpers/projectConfiguration');
const { frameworkRoot } = require("../../../test/helpers/configuration");
const { test, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const valuation = require(ownerArtifact(frameworkRoot, 'eWaste', 'defaultEWasteWeightRewardValuationService'));
const { runtime } = require("./helpers/deploymentPolicy");
const samplePolicy = {
  version: "circa-weight-rewards-v2",
  programCode: "circa",
  pointsRewardTypeCode: "points",
  carbonRewardTypeCode: "circaCarbon",
  pointsPerKg: 10,
  carbonUnitsPerEstimatedKg: 1,
};
let policy;
beforeEach(() => {
  policy = { ...samplePolicy };
  global.CLASSES = {
    NodicsError: class extends Error {
      constructor(code, message) {
        super(message);
        this.code = code;
      }
    },
  };
});
afterEach(() => {
  delete global.CLASSES;
});
test("invalid configured rates are rejected", () => {
  policy.pointsPerKg = -1;
  assert.throws(() => valuation.assess({}, policy), {
    code: "ERR_EWASTE_VALUATION_UNAVAILABLE",
  });
});
test("Circa sample rates exercise the framework valuation owner", () => {
  const input = { asset: { metadata: { facts: { weight: 2 } } } };
  const result = valuation.assess(input, policy);
  assert.equal(result.version, "circa-weight-rewards-v2");
  assert.equal(result.illustrative, true);
  assert.equal(result.rewards[0].programCode, "circa");
  assert.equal(result.rewards[0].amount, "20.00");
  policy.pointsPerKg = 7;
  assert.equal(valuation.assess(input, policy).rewards[0].amount, "14.00");
});
test("Native Waste inherits the unconfigured weight valuation default", () => {
  const effective = runtime("wasteServer", "kickoffLocal");
  assert.equal(effective.eWaste.rewardValuation, null);
  assert.equal(effective.eWaste.rewardRules.propertyProviderCode, "eWaste.reward");
  assert.throws(() => valuation.assess({}, effective.eWaste.rewardValuation), {
    code: "ERR_EWASTE_VALUATION_UNAVAILABLE",
  });
});
