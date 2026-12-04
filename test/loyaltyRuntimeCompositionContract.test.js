/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");
const path = require("node:path");

/**
 * @override Extend the owner’s test scenarios with project-specific cases and retain the existing assertions.
 * @module test/loyaltyRuntimeCompositionContract @description Verifies the reference runtime observes the framework-owned Loyalty module and schema contracts. @layer test @owner nodics.kickoff */

const projectRoot = path.resolve(__dirname, "..");

const { frameworkRoot } = require("./helpers/configuration");
const prepare = require(
  path.join(
    frameworkRoot,
    "nodics.foundation/modules/nTooling/test/helpers/projectRuntimePreparation.cjs",
  ),
);

const expectedLoyaltyModules = [
  "loyaltyCore",
  "loyaltyProgram",
  "loyaltyRewardType",
  "loyaltyWallet",
  "loyaltyLedger",
  "loyaltyReservation",
  "loyaltyRedemption",
  "loyaltyApi",
  "nodics.loyalty",
];

test("Native Commerce owns the selected Loyalty runtime, connection and internal API", async () => {
  const environment = "kickoffLocal";
  const server = "commerceServer";
  await prepare({
    projectRoot,
    frameworkRoot,
    environment,
    server,
    expectedApiExposure: ["loyaltyInternal"],
  });

  assert.equal(CONFIG.get("runtimeRole").code, "COMMERCE");
  assert.equal(CONFIG.get("servers").default.endpoint.httpPort, 4350);

  const database = SERVICE.DefaultDatabaseConfigurationService;
  const tenant = CONFIG.get("defaultTenant") || "default";
  const connection = database.getDatabaseConfiguration("nodics.loyalty", tenant);
  assert.equal(connection.master.databaseName, "kickoffLocalLoyalty");

  const activeConnections = database.getDatabaseActiveModules();
  for (const moduleName of expectedLoyaltyModules) {
    assert.equal(NODICS.isModuleActive(moduleName), true, moduleName);
    assert.ok(activeConnections.includes(moduleName), moduleName);
    assert.deepEqual(database.getDatabaseConfiguration(moduleName, tenant), connection, moduleName);
  }
  for (const moduleName of ["nodics.commerce", "baseCommerce", "checkout", "payment"]) {
    assert.equal(NODICS.isModuleActive(moduleName), true, moduleName);
  }
});
