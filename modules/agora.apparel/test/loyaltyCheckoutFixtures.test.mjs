/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @override Extend the owner’s test scenarios with project-specific cases and retain the existing assertions.
 * @module agora.apparel/test/loyaltyCheckoutFixtures @description Verifies application product selections and external fixture bindings. @owner agora.apparel @layer test */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const require = createRequire(import.meta.url);
const projectRoot = fileURLToPath(new URL('../../..', import.meta.url));
const foundation = path.join(require("../../../test/helpers/configuration").frameworkRoot, "nodics.foundation");
const bindings = require(path.join(foundation, 'modules/nConfig/src/service/defaultConfigurationBindingService'));
const application = require('../config/properties');
const declared = require('../../../test/fixtures/acceptance.json').loyaltyRewardCheckout.value;
const { readProjectAcceptanceInputs } = await import(path.join(foundation, 'modules/nTooling/src/service/project/defaultProjectEnvironmentConfigurationService.mjs'));
const externalFields = [
  ['customerCode', 'NODICS_LOYALTY_CHECKOUT_CUSTOMER_CODE', 'isolated-test-customer'],
  ['walletCode', 'NODICS_LOYALTY_CHECKOUT_WALLET_CODE', 'isolated-test-wallet'],
  ['maximumRewardAmount', 'NODICS_LOYALTY_CHECKOUT_MAXIMUM_REWARD_AMOUNT', '7.25'],
  ['customer.email', 'NODICS_LOYALTY_CHECKOUT_CUSTOMER_EMAIL', 'test@example.test'],
  ['customer.firstName', 'NODICS_LOYALTY_CHECKOUT_CUSTOMER_FIRST_NAME', 'Test'],
  ['customer.lastName', 'NODICS_LOYALTY_CHECKOUT_CUSTOMER_LAST_NAME', 'Customer'],
  ['shippingAddress.line1', 'NODICS_LOYALTY_CHECKOUT_ADDRESS_LINE1', 'Test address'],
  ['shippingAddress.city', 'NODICS_LOYALTY_CHECKOUT_ADDRESS_CITY', 'Test city'],
  ['shippingAddress.region', 'NODICS_LOYALTY_CHECKOUT_ADDRESS_REGION', 'Test region'],
  ['shippingAddress.postalCode', 'NODICS_LOYALTY_CHECKOUT_ADDRESS_POSTAL_CODE', 'TEST'],
  ['shippingAddress.country', 'NODICS_LOYALTY_CHECKOUT_ADDRESS_COUNTRY', 'AE'],
];
const valueAt = (value, field) => field.split('.').reduce((current, key) => current?.[key], value);
const variables = Object.fromEntries(externalFields.map(([, name, value]) => [name, value]));
const resolveFixture = environmentVariables => bindings.resolve({ fixture: declared }, {}, { environmentVariables }).fixture;

test('Apparel declares product choices but binds every identity, contact, address and spending limit externally', () => {
  const original = JSON.stringify(application);
  for (const [field, name] of externalFields) assert.deepEqual(valueAt(declared, field), { $config: 'env', name });
  const resolved = resolveFixture(variables);
  for (const [field, , value] of externalFields) assert.equal(valueAt(resolved, field), value);
  assert.equal(resolved.maximumRewardAmount, '7.25');
  assert.equal(resolved.productCode, 'agoraStylePass5Coupon');
  assert.equal(resolved.variantCode, 'agoraStylePass5CouponDigital');
  assert.equal(resolved.providerCode, 'loyalty-reward-points');
  assert.deepEqual(resolved.cart, { storeCode: 'agoraApparelStore', channelCode: 'agoraApparelWeb', locale: 'en', jurisdiction: 'AE', currency: 'USD' });
  const { applicationProfile, loadRuntime } = require('../../../test/helpers/configuration');
  const profile = applicationProfile(loadRuntime('platformServer'), 'agoraapparel');
  assert.equal(profile.siteCode, 'agoraApparelSite');
  assert.equal(profile.owner, require('../package.json').name);
  assert.equal(JSON.stringify(application), original);
});

test('application fixture never supplies defaults for absent external values', () => {
  for (const [field, name] of externalFields) {
    for (const empty of [false, true]) {
      const supplied = { ...variables };
      if (empty) supplied[name] = ''; else delete supplied[name];
      const fixture = resolveFixture(supplied);
      assert.equal(valueAt(fixture, field), undefined);
    }
  }
});

test('Platform command inputs resolve the fixture externally without startup properties', () => {
  const probe = require(path.join(foundation, 'modules/nTooling/src/service/project/defaultProjectConfigurationProbeService'));
  const result = probe.read({ projectRoot, environment: 'kickoffLocal', server: 'platformServer', variables });
  assert.ok(result.modules.includes('agora.apparel'));
  const inputs = readProjectAcceptanceInputs(projectRoot, { environment: "kickoffLocal" }, { server: "platformServer" }, result.properties.tooling?.acceptance || {}, result.properties, variables);
  assert.deepEqual(inputs.loyaltyRewardCheckout, resolveFixture(variables));
  assert.equal(result.properties.tooling?.acceptance?.loyaltyRewardCheckout, undefined);
});
