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
const assert = require("node:assert/strict");
const path = require("node:path");
const test = require("node:test");
const { frameworkRoot, reviewedReceiverApproval } = require("./helpers/configuration");
const projectRoot = path.resolve(__dirname, "..");
const projection = require(path.join(frameworkRoot,
  "nodics.foundation/modules/nConfig/src/service/defaultDeploymentConfigurationProjectionService"));

const selections = [
  ["processServer", "processEngagementActivationApprovals",
    "dedicatedProcessEngagementActivationApprovals", "dedicatedProcessWorkflowReceiverApprovals"],
  ["processServer", "processCommunicationDeliverySelections",
    "dedicatedProcessCommunicationDeliverySelections", "dedicatedProcessCommunicationApprovals"],
  ["wcmsStagedServer", "wcmsStagedDeliverySelections",
    "dedicatedWcmsStagedDeliverySelections", "dedicatedWcmsStagedPublishRuntimeEnterprises"],
];

function signedRequest(tenant, releaseCode, version = "0.0.1") {
  return {
    tenant,
    authData: {
      tenant,
      entCode: "fixtureEnterprise",
      principalType: "human",
      tokenType: "access",
      loginId: "fixtureOperator",
      userGroups: ["adminGroup"],
      permissions: ["import.sample.run", "profile.enterpriseAccess.assign"],
    },
    releaseRequest: { dataType: "sample", releaseCodes: [releaseCode],
      expectedReleases: { [releaseCode]: version } },
  };
}

async function checkSelection(policy, tenant, expected) {
  const { moduleName, scopeCode, entries } = policy;
  const authData = { tenant, tokenType: "access" };
  const request = { tenant, authData };
  if (moduleName === "customerReview" || moduleName === "customerFeedback") {
    const operation = scopeCode === "publicActivation" ?
      (moduleName === "customerReview" ? "listReviews" : "submitFeedback") : undefined;
    const scopedRequest = operation ? {
      tenant, entCode: "fixtureEnterprise", enterprise: { code: "fixtureEnterprise", tenant: { code: tenant } },
      router: { secured: false, apiExposure: "engagementPublic", operation },
    } : request;
    const capabilities = CONFIG.get("engagement").capabilities;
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
  } else if (scopeCode === "immutableDelivery" || scopeCode === "retainedPublication") {
    const check = scopeCode === "immutableDelivery"
      ? () => SERVICE.DefaultCmsDeliveryService.immutableDelivery(request)
      : () => SERVICE.DefaultMediaRetainedPublicationService.isEnabled(request);
    if (scopeCode === "immutableDelivery") assert.equal(CONFIG.get("cms").publication.enabled, null);
    else assert.equal(CONFIG.get("media").publication.versionProviderEnabled, null);
    if (expected === "REVOKED") await assert.rejects(check);
    else assert.equal(await check(), expected === "APPROVED");
  } else {
    const { enabled } = CONFIG.get("media").customerUploads;
    assert.equal(enabled, null);
    if (scopeCode === "delegatedCustomerUpload") authData.tokenType = "service";
    assert.equal(await SERVICE.DefaultCustomerMediaService.uploadsEnabled(request, enabled), expected === "APPROVED");
  }
}

test("dedicated receiver Samples preserve first use, scoped revocation and tenancy after property removal", async () => {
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
    assert.deepEqual(dedicated.receiver, baseline.receiver);
    assert.deepEqual(dedicated.policies, baseline.policies);
    assert(!dedicated.tenants.includes(baseline.tenant));

    const owner = SERVICE.DefaultRuntimeReceiverApprovalService;
    const nImport = { ...SERVICE.DefaultDataReleaseService, getInstallations: async () => [] };
    const releaseCode = "kickoffCore:" + dedicatedCode;
    const plan = await nImport.preparePlan(signedRequest(dedicated.tenants[0], releaseCode));
    assert.deepEqual(plan.releases.map(release => [release.releaseCode, release.selectionPolicy]), [[releaseCode, "EXPLICIT"]]);

    const memory = new Map();
    for (const moduleName of new Set(dedicated.policies.map(policy => policy.moduleName))) {
      const serviceCode = "Default" + moduleName[0].toUpperCase() + moduleName.slice(1) + "RuntimeReceiverApprovalService";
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
        async save(input) {
          owner.guardSave(input);
          assert.equal(input.options.insertOnly, true);
          assert.equal(memory.has(input.model.code), false);
          assert.equal(input.tenant, input.model.tenant);
          const stored = { ...structuredClone(input.model), _id: input.model.code };
          memory.set(stored.code, stored);
          return { code: "SUC_SAVE_00000", result: structuredClone(stored) };
        },
      };
    }

    const contribution = plan.releases[0];
    for (const tenant of dedicated.tenants) {
      CONFIG.setProperties(structuredClone(CONFIG.getProperties()), tenant);
      const request = { ...signedRequest(tenant, releaseCode), contribution };
      const uninstalled = await owner.preflightContribution(request);
      assert.equal(uninstalled.approvalStates.length, dedicated.policies.length);
      assert(uninstalled.approvalStates.every(row => row.status === "ABSENT"));
      for (const policy of dedicated.policies) await checkSelection(policy, tenant, "ABSENT");
      await owner.installContribution(request);
      const confirmed = await owner.preflightContribution(request);
      assert.deepEqual(confirmed.approvalStates.map(row => [row.scopeCode, row.status, row.digest]),
        dedicated.policies.map(policy => [policy.scopeCode, "APPROVED", policy.digest]));
      for (const policy of dedicated.policies) {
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

test("the Online owner Sample is qualified while HTTP and co-located import admission stay closed", async () => {
  await projection.resolve({ projectRoot, frameworkRoot, environment: "kickoffLocal", server: "wcmsOnlineServer" });
  const { dataReleases } = require(path.join(frameworkRoot,
    "nodics.foundation/modules/nData/nImport/import/src/router/routers")).import;
  const router = SERVICE.DefaultRequestHandlerPipelineService;
  for (const route of [dataReleases.preflightSample, dataReleases.executeSample]) {
    assert.equal(route.apiExposure, "dataImport");
    assert.equal(router.isApiExposureEnabled(route.apiExposure), false);
  }

  const nImport = { ...SERVICE.DefaultDataReleaseService, getInstallations: async () => [] };
  const releaseCode = "kickoffCore:wcmsOnlineDeliverySelections";
  const [release] = (await nImport.preparePlan(signedRequest("default", releaseCode, "0.0.0"))).releases;
  assert.equal(release.destinationRole, "WCMS_ONLINE");
  assert.equal(release.selectionPolicy, "EXPLICIT");
  const payload = await nImport.readContributionPayload(release, "RUNTIME_RECEIVER_APPROVALS", "runtimeReceiverApprovals.json");
  assert.deepEqual(payload, reviewedReceiverApproval("wcmsOnlineDeliverySelections"));

  const dedicatedCode = "kickoffCore:dedicatedWcmsOnlineDeliverySelections";
  const dedicated = reviewedReceiverApproval("dedicatedWcmsOnlineDeliverySelections");
  const activePartitions = reviewedReceiverApproval("dedicatedWcmsStagedDeliverySelections").tenants;
  assert.deepEqual([...dedicated.tenants].sort(), [...activePartitions].sort());
  assert.deepEqual(dedicated.receiver, payload.receiver);
  assert.deepEqual(dedicated.policies, payload.policies);
  assert(!dedicated.tenants.includes(payload.tenant));
  for (const tenant of dedicated.tenants) {
    const { releases } = await nImport.preparePlan(signedRequest(tenant, dedicatedCode, "0.0.0"));
    assert.equal(releases.length, 1);
    const [selection] = releases;
    assert.equal(selection.destinationRole, "WCMS_ONLINE");
    assert.equal(selection.selectionPolicy, "EXPLICIT");
    assert.equal(selection.installer, "RUNTIME_RECEIVER_APPROVALS");
    const member = await nImport.readContributionPayload(selection, selection.installer, "runtimeReceiverApprovals.json");
    assert.deepEqual(member, dedicated);
    assert.deepEqual(SERVICE.DefaultRuntimeReceiverApprovalService.sourcePolicies(member, tenant, payload.receiver, nImport), payload.policies);
  }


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
