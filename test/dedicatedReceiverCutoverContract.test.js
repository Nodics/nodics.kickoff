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
 * @module test/dedicatedReceiverCutoverContract @description Verifies detached Sample qualification and exact signed receiver coverage through the real nImport and nAuth owners. @layer test @owner nodics.kickoff */
const { ownerArtifact } = require('nodics.foundation/modules/nTooling/test/helpers/projectConfiguration');
const assert = require("node:assert/strict");
const path = require("node:path");
const test = require("node:test");
const { assertNoKickoffCoreData, frameworkRoot, reviewedReceiverApproval } = require("./helpers/configuration");
const projectRoot = path.resolve(__dirname, "..");
const projection = require(ownerArtifact(frameworkRoot, 'config', 'defaultDeploymentConfigurationProjectionService'));

const selections = [
  ["processServer", "processEngagementActivationApprovals",
    "dedicatedProcessEngagementActivationApprovals", "dedicatedProcessCommunicationApprovals"],
  ["processServer", "processCommunicationDeliverySelections",
    "dedicatedProcessCommunicationDeliverySelections", "dedicatedProcessCommunicationApprovals"],
];

function signedRequest(tenant, releaseCode, version = "0.0.0") {
  return {
    tenant,
    authData: {
      tenant,
      entCode: "fixtureEnterprise",
      principalType: "human",
      tokenType: "access",
      loginId: "fixtureOperator",
      userGroups: ["adminGroup"],
      permissions: ["import.sample.run"],
    },
    releaseRequest: { dataType: "sample", releaseCodes: [releaseCode],
      expectedReleases: { [releaseCode]: version } },
  };
}

async function checkSelection(policy, tenant, expected) {
  const { moduleName, scopeCode, entries } = policy;
  const authData = { tenant, entCode: "fixtureEnterprise", tokenType: "access" };
  const request = { tenant, authData };
  if (moduleName === "customerReview" || moduleName === "customerFeedback") {
    const operation = scopeCode === "publicActivation" ?
      (moduleName === "customerReview" ? "listReviews" : "submitFeedback") : undefined;
    const scopedRequest = operation ? {
      tenant, entCode: "fixtureEnterprise", enterprise: { code: "fixtureEnterprise", tenant: { code: tenant } },
      router: { secured: false, apiExposure: "engagementPublic", operation },
    } : request;
    const capabilities = CONFIG.get("engagement")?.capabilities || {};
    assert.equal(Object.hasOwn(capabilities, moduleName), false);
    assert.equal(await SERVICE.DefaultEngagementCapabilityActivationService.enabled(
      scopedRequest, moduleName, operation, capabilities[moduleName]), expected === "APPROVED");
  } else if (moduleName === "commsSchema") {
    const channel = scopeCode === "telegramOutboundDelivery" ? "TELEGRAM" : "EMAIL";
    const delivery = SERVICE.DefaultCommunicationRuntimeService;
    const config = CONFIG.get("communication", tenant);
    assert.equal(config.providers[channel], undefined);
    const selection = () => delivery.channelSelection(tenant, config, channel);
    if (expected === "REVOKED") await assert.rejects(selection, /COMMUNICATION_DELIVERY_SELECTION_INVALID/);
    else {
      const [entry] = entries;
      const approved = channel === "TELEGRAM" ?
        { type: entry.type, credentialReferences: [entry.credentialReference] } : entry;
      assert.deepEqual(await selection(), expected === "APPROVED" ? approved : undefined);
    }
  } else {
    assert.fail("Unexpected live receiver decision " + scopeCode);
  }
}

test("retired dedicated Samples are absent from fresh setup and preserve replay, scoped revocation and tenancy after property removal", async () => {
  let loadedServer;
  for (const [server, defaultCode, dedicatedCode, tenantSource] of selections) {
    if (loadedServer !== server) {
      await projection.resolve({ projectRoot, frameworkRoot, environment: "kickoffLocal", server });
      loadedServer = server;
    }
    const dedicated = reviewedReceiverApproval(dedicatedCode);
    const baseline = reviewedReceiverApproval(defaultCode);
    const prior = reviewedReceiverApproval(tenantSource);
    assert.deepEqual(dedicated.tenants, prior.tenants);
    for (const source of [dedicated, baseline]) {
      assert.equal(source.contractVersion, 3);
      assert.equal(Object.hasOwn(source, "receiver"), false);
    }
    assert.deepEqual(dedicated.policies, baseline.policies);
    assert(!dedicated.tenants.includes(baseline.tenant));

    const owner = SERVICE.DefaultRuntimeReceiverApprovalService;
    const nImport = { ...SERVICE.DefaultDataReleaseService, getInstallations: async () => [] };
    const releaseCode = "kickoffCore:" + dedicatedCode;
    await assert.rejects(nImport.preparePlan(signedRequest(dedicated.tenants[0], releaseCode)));
    const pin = require("./evidence/owner-sample-replay/retiredOperatorReleases.json")[dedicatedCode];
    const contribution = { ...pin.section, moduleName: pin.moduleName, releaseCode, checksum: pin.releaseChecksum };
    // Supply the pinned historical input only to this detached replay of the original owner contract.
    SERVICE.DefaultDataReleaseService = { ...nImport, readContributionPayload: async source => {
      assert.deepEqual(source, contribution);
      return structuredClone(dedicated);
    } };

    const memory = new Map();
    for (const moduleName of new Set(dedicated.policies.map(policy => policy.moduleName))) {
      const serviceCode = "Default" + moduleName[0].toUpperCase() + moduleName.slice(1) + "RuntimeReceiverApprovalService";
      const settingOwner = moduleName === "commsSchema" ? SERVICE.DefaultCommunicationRuntimeService :
        SERVICE.DefaultEngagementCapabilityActivationService;
      SERVICE[serviceCode.replace("RuntimeReceiverApproval", "OperationControl")] = {
        get(input) {
          settingOwner.guardSettingRead(input);
          return { code: "SUC_FIND_00000", count: 0, result: [] };
        }
      };
      SERVICE[serviceCode] = {
        async get(input) {
          owner.guardRead(input);
          assert.equal(input.query.tenant, input.tenant);
          assert.deepEqual(input.options, { recursive: false, skipItemCache: true });
          assert.deepEqual(input.searchOptions, { pageNumber: 1, pageSize: 2 });
          const result = memory.has(input.query.code) ? [structuredClone(memory.get(input.query.code))] : [];
          assert(result.every(row => row.tenant === input.tenant));
          return { code: "SUC_FIND_00000", count: result.length, result };
        },
        save: () => assert.fail("A retained decision cannot be recreated by an importer"),
      };
    }


    for (const tenant of dedicated.tenants) {
      CONFIG.setProperties(structuredClone(CONFIG.getProperties()), tenant);
      const request = { ...signedRequest(tenant, releaseCode), contribution };
      // An ordinary importer cannot recreate a privileged snapshot. Exercise the
      // already adopted rows under their original tenant and immutable source.
      await assert.rejects(owner.preflightContribution(request), error => error.code === "ERR_AUTH_00003");
      await assert.rejects(owner.installContribution(request), error => error.code === "ERR_AUTH_00003");
      for (const policy of dedicated.policies) {
        await checkSelection(policy, tenant, "ABSENT");
        const { code, receiver } = owner.scope(tenant, policy.moduleName, policy.scopeCode);
        assert.equal(owner.digest(policy.entries), policy.digest);
        memory.set(code, { _id: code, code, receiver, tenant, scopeCode: policy.scopeCode,
          entries: structuredClone(policy.entries), digest: policy.digest, status: "APPROVED", active: true,
          adoptedBy: "fixtureOperator", adoptionSource: { moduleName: pin.moduleName, releaseCode,
            version: pin.section.version, checksum: pin.releaseChecksum } });
        await checkSelection(policy, tenant, "APPROVED");
        const approval = owner.scope(tenant, policy.moduleName, policy.scopeCode);
        const row = memory.get(approval.code);
        memory.set(approval.code, { ...row, status: "REVOKED", active: false,
          revokedBy: "fixtureOperator", revocationSource: row.adoptionSource });
        await checkSelection(policy, tenant, "REVOKED");
        memory.set(approval.code, row);
      }
    }

    for (const tenant of [baseline.tenant, "unlistedTenant"]) {
      await assert.rejects(owner.preflightContribution({ ...signedRequest(tenant, releaseCode), contribution }),
        error => error.code === "ERR_AUTH_00003");
    }
    const unsigned = signedRequest(dedicated.tenants[0], releaseCode);
    unsigned.authData.tokenType = "service";
    await assert.rejects(owner.installContribution({ ...unsigned, contribution }),
      error => error.code === "ERR_AUTH_00003");
    assert.equal(memory.size, dedicated.tenants.length * dedicated.policies.length);
  }
});

test("Online Samples retire while HTTP and co-located import admission stay closed", async () => {
  await projection.resolve({ projectRoot, frameworkRoot, environment: "kickoffLocal", server: "wcmsOnlineServer" });
  const { dataReleases } = require(ownerArtifact(frameworkRoot, 'import', 'routers', 'router')).import;
  const router = SERVICE.DefaultRequestHandlerPipelineService;
  for (const route of [dataReleases.preflightSample, dataReleases.executeSample]) {
    assert.equal(router.getApiExposureCategory(route), "dataImport");
    assert.equal(router.isApiExposureEnabled(router.getApiExposureCategory(route), { route }), false);
  }

  const nImport = { ...SERVICE.DefaultDataReleaseService, getInstallations: async () => [] };
  const releaseCode = "kickoffCore:wcmsOnlineDeliverySelections";
  assertNoKickoffCoreData();

  // Projection does not start the router. Supply its prepared route shape and
  // prove the real local dispatch consults the existing category before effects.
  const route = { ...dataReleases.executeSample, active: true, moduleName: "import", method: "post" };
  const getRouter = NODICS.getRouter;
  const controller = global.CONTROLLER;
  let checked = 0;
  NODICS.getRouter = (name, moduleName) => {
    assert.deepEqual([name, moduleName], ["import_datareleases_executesample", "import"]);
    return route;
  };
  global.CONTROLLER = { DefaultDataReleaseController: { executeSample: () => assert.fail("Online invoked Sample install") } };
  SERVICE.DefaultRequestHandlerPipelineService = {
    ...router,
    isApiExposureEnabled(category, options) {
      ++checked;
      assert.equal(category, "dataImport");
      return router.isApiExposureEnabled(category, options);
    },
  };
  try {
    await assert.rejects(nImport.dispatchGovernedRelease({
      originalRequest: signedRequest("default", releaseCode, "0.0.0"),
      dataType: "sample",
      mode: "execute",
      releaseRequest: { releaseCodes: [releaseCode], expectedReleases: { [releaseCode]: "0.0.0" } },
    }), error => error.code === "ERR_AUTH_00003");
    assert.equal(checked, 1);
  } finally {
    NODICS.getRouter = getRouter;
    global.CONTROLLER = controller;
    SERVICE.DefaultRequestHandlerPipelineService = router;
  }
});
