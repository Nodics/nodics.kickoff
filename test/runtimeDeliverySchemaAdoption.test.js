/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @override Extend the owner’s test scenarios with project-specific cases and retain the existing assertions.
 * @module test/runtimeDeliverySchemaAdoption @description Verifies reference-runtime adoption of the Communication-owned schema, without provisioning or activating providers. @layer test @owner nodics.kickoff */
const assert = require("node:assert/strict");
const test = require("node:test");
const { activeModuleNames, loadRuntime, frameworkRoot, reviewedReceiverApproval } = require("./helpers/configuration");
const schemaOwner = require(require('node:path').join(frameworkRoot,
  'nodics.foundation/modules/nSystem/src/service/config/defaultRuntimeConfigurationSchemaService'));

const deliveryOwner = require(require("node:path").join(frameworkRoot,
  "nodics.communication/modules/commsCore/src/service/defaultCommunicationRuntimeService"));

test("Local Process adopts the delivery owner's schema without loading the Circa application", async (t) => {
  const processRuntime = loadRuntime("processServer", "kickoffLocal", {});
  const platform = loadRuntime("platformServer", "kickoffLocal", {});
  const prior = { CONFIG: global.CONFIG, SERVICE: global.SERVICE, NODICS: global.NODICS, _: global._ };
  t.after(() => Object.assign(global, prior));
  global.CONFIG = { get: (key) => processRuntime[key] };
  const { entries } = reviewedReceiverApproval("processCommunicationDeliverySelections")
    .policies.find(policy => policy.scopeCode === "telegramOutboundDelivery");
  global.NODICS = { getModule: name => name === "commsSchema" ? {} : undefined };
  global.SERVICE = {
    DefaultCommunicationRuntimeService: deliveryOwner,
    DefaultCommsSchemaOperationControlService: { get: async () => ({ code: "SUC_FIND_00000", count: 0, result: [] }) },
    DefaultIdentityGovernanceService: { getSystemAuthData: () => ({}) },
    DefaultRuntimeReceiverApprovalService: {
      digest: () => "absent",
      scope: (tenant, owner, operation) => {
        assert.deepEqual([tenant, owner, operation], ["default", "commsSchema", "telegramOutboundDelivery"]);
        return { code: operation, scopeCode: operation, tenant, receiver: {moduleName:owner} };
      },
      read: async () => ({ status: "APPROVED", entries }),
    },
  };
  const frameworkRequire = require("node:module").createRequire(
    require("node:path").join(frameworkRoot, "nodics.foundation/package.json"),
  );
  global._ = frameworkRequire("lodash");
  const schema = await schemaOwner.resolveSchema("telegramDelivery", "default");
  assert.equal(schema.ownerModule, "commsCore");
  assert.equal(schema.fields[0].code, "botToken");
  assert.equal(schema.fields[0].required, true);
  assert.equal(schema.fields[0].sensitive, true);
  assert.equal(schema.fields[0].type, "string");
  assert.equal(schema.fields[0].pattern, "^\\d+:[^\\s]+$");
  const reference = entries[0].credentialReference;
  assert.deepEqual(processRuntime.communication.providers, {});
  assert.equal(schema.fields[0].credentialReference, reference);
  assert.equal(schema.fields[0].path, undefined);
  assert.deepEqual(schemaOwner.resolveFieldPath(schema.fields[0]), ["credentials", reference, "value"]);
  assert.ok(!Object.hasOwn(schema.fields[0], 'value'), 'Schema metadata never embeds a configured credential');
  assert.equal(
    platform.runtimeConfigurationSchemas?.telegramDelivery,
    undefined,
  );
  assert.equal(
    platform.runtimeConfigurationSchemas.telegramExternalIdentity.ownerModule,
    "profile",
  );
  assert.equal(
    require("../modules/circa.ewaste/config/properties")
      .runtimeConfigurationSchemas,
    undefined,
  );
  assert.equal(
    activeModuleNames(processRuntime).includes("circa.ewaste"),
    false,
  );
  assert.equal(
    require("../envs/kickoffLocal/processServer/config/properties")
      .runtimeConfigurationSchemas?.telegramDelivery,
    undefined,
  );
});
