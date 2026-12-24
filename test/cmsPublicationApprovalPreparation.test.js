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
 * @module kickoff/test/cmsPublicationApprovalPreparation @description Exercises fresh approval discovery, the sealed CMS graph and deterministic pending-publication replay with in-memory Process persistence. @owner nodics.kickoff @layer test */
const { ownerArtifact } = require('nodics.foundation/modules/nTooling/test/helpers/projectConfiguration');
const assert = require("node:assert/strict");
const path = require("node:path");
const test = require("node:test");
const { frameworkRoot } = require("./helpers/configuration");
const projectRoot = path.resolve(__dirname, "..");
const projection = require(ownerArtifact(frameworkRoot, 'config', 'defaultDeploymentConfigurationProjectionService'));

test("Native Process discovers the CMS approval definition and creates one review task on replay", async () => {
  await projection.resolve({ frameworkRoot, projectRoot, environment: "kickoffLocal", server: "processServer" });
  assert(!NODICS.getActiveModules().includes("cms"), "Native Process consumes detached CMS source");
  const installs = [];
  let version, instance, task, approved = false;
  const authority = SERVICE.DefaultRuntimeReceiverApprovalService;
  const selected = require("./evidence/owner-sample-replay/workflowActionApprovals.json").policies
    .find(policy => policy.scopeCode === "deployedActionAdapters");
  const releaseCode = "kickoffCore:processWorkflowActionApprovals";
  const pin = require("./evidence/owner-sample-replay/workflowActionApprovalRelease.json");
  const adoptionSource = {
    moduleName: pin.moduleName, releaseCode, version: pin.section.version, checksum: pin.releaseChecksum,
  };
  function find(row, { tenant, query }) {
    assert.equal(tenant, "default");
    const matches = row && Object.entries(query).every(([key, value]) =>
      Array.isArray(value?.$in) ? value.$in.includes(row[key]) : row[key] === value,
    );
    const result = matches ? [structuredClone(row)] : [];
    return { code: "SUC_FIND_00000", count: result.length, result };
  }
  const instances = {
    get: async request => find(instance, request),
    save: async ({ model }) => { assert.equal(instance, undefined); instance = structuredClone(model); return { code: "SUC_SAVE_00000", result: structuredClone(instance) }; },
    update: async ({ query, model }) => {
      assert(Object.entries(query).every(([k, v]) => instance[k] === v));
      Object.assign(instance, model.$set);
      return { code: "SUC_UPD_00000", result: { acknowledged: true, matchedCount: 1, modifiedCount: 1 } };
    },
  };
  const tasks = {
    get: async request => find(task, request),
    save: async ({ model }) => { assert.equal(task, undefined); task = structuredClone(model); return { code: "SUC_SAVE_00000", result: structuredClone(task) }; },
  };
  const importer = {
    ...SERVICE.DefaultDataReleaseService,
    getInstallations: async () => [],
    execute: async function (request) {
      const plan = await this.preparePlan(request);
      assert.deepEqual(plan.releases.map(row => row.releaseCode), ["cms:cmsPublicationApproval"]);
      const [release] = plan.releases;
      assert.equal(request.releaseRequest.expectedReleases[release.releaseCode], release.version);
      assert.equal(release.installer, "PROCESS_DEFINITION");
      installs.push(release.releaseCode);
      return SERVICE.DefaultProcessDefinitionContributionService.installContribution({ ...request, contribution: release });
    },
  };
  const jwt = require(require.resolve("jsonwebtoken", {paths: [frameworkRoot]}));
  const secret = require("node:crypto").randomBytes(32);
  const privateLogger = {...SERVICE.DefaultLoggerService, isRequestPrivacyQualified: () => true};
  global.SERVICE = { ...SERVICE, DefaultDataReleaseService: importer, DefaultLoggerService: privateLogger,
    DefaultAuthorizationProviderService: {
      authorizeToken: async ({authToken}) => ({
        code: "SUC_SYS_00000", result: jwt.verify(authToken, secret, {algorithms: ["HS256"], issuer: "kickoff-fixture"}),
      }),
    },
    DefaultProcessDefinitionVersionService: { get: async request => find(version, request) },
    DefaultModuleRegistrationAgentService: {
      ...SERVICE.DefaultModuleRegistrationAgentService,
      assertModuleOperational: async owner => assert.equal(owner, "workflow"),
    },
    DefaultWorkflowRuntimeReceiverApprovalService: {
      get: async input => {
        authority.guardRead(input);
        const scope = authority.scope("default", "workflow", "deployedActionAdapters");
        assert.deepEqual(input.query, { code: scope.code, tenant: scope.tenant });
        const result = approved ? [{
          code: scope.code, tenant: scope.tenant, receiver: scope.receiver, scopeCode: scope.scopeCode,
          entries: selected.entries, digest: selected.digest, active: true, status: "APPROVED",
          adoptedBy: "fixture-reviewer", adoptionSource,
        }] : [];
        return { code: "SUC_FIND_00000", count: result.length, result };
      },
    },
    DefaultProcessDefinitionService: { get: async request => find(version, request) },
    DefaultProcessDefinitionLifecycleService: {
      findDefinition: async () => version,
      createDefinition: async ({ processDefinition }) => { version = { ...processDefinition, status: "DRAFT" }; },
      publishDraft: async ({ definitionCode }) => {
        assert.equal(definitionCode, version.code);
        Object.assign(version, { definitionCode, status: "PUBLISHED", version: 1 });
        return { data: version };
      },
    },
    DefaultProcessInstanceService: instances, DefaultProcessTaskService: tasks,
    DefaultProcessRuntimeLifecycleService: { ...SERVICE.DefaultProcessRuntimeLifecycleService,
      resolveStartVersion: async () => { assert.equal(version.status, "PUBLISHED"); return version; },
      instanceService: () => instances, taskService: () => tasks, audit: async () => {},
    },
  };
  const service = SERVICE.DefaultProcessPublicationApprovalService;
  const placement = SERVICE.DefaultDeploymentModuleOwnershipService.runtimeTopology().find(row =>
    row.runtimeRole.publication === "STAGED" && row.modules.includes("cms") && !row.remoteModules.includes("cms"));
  assert(placement, "CMS Staged must have a declared source placement");
  const {projectCode, environmentCode, serverCode, instanceCode} = placement;
  const assignmentCode = SERVICE.DefaultServiceTokenService.runtimeDeploymentGrantCode(environmentCode, serverCode);
  const sign = value => jwt.sign(value, secret, {algorithm: "HS256", issuer: "kickoff-fixture", expiresIn: "1m"});
  const primary = sign({principalType: "service", tokenType: "service", serviceId: "fixture-cms", tenant: "default",
    entCode: "default", modules: ["cms"], runtimeInstanceId: instanceCode,
    runtimeScope: {projectCode, environmentCode, serverCode, instanceCode, assignmentCode}});
  const employee = sign({tenant: "default", entCode: "default", tokenType: "access",
    principalType: "human", loginId: "fixture-reviewer"});
  const request = {tenant: "default", authData: jwt.verify(primary, secret, {algorithms: ["HS256"], issuer: "kickoff-fixture"}),
    httpRequest: {headers: {authorization: "Bearer " + primary}},
    publicationApproval: {publicationCode: "cmsBaseline_axis_0_0_1", enterpriseCode: "default", tenantCode: "default",
      requestedBy: "fixture-reviewer", publicationRevision: 3, sourceVersion: "0", siteCode: "axisCmsSite", correlationId: "offline-regression"}};
  const start = () => privateLogger.runRequestPrivacy(request.httpRequest, () => {
    privateLogger.resolveRequestPrivacy(request.httpRequest, true);
    assert(privateLogger.admitPrivateRoute(request.httpRequest));
    privateLogger.inheritRequestPrivacy(request, request.httpRequest);
    const body = {...request.publicationApproval, authToken: employee};
    request.httpRequest.body = body;
    request.body = body;
    const controller = require(ownerArtifact(frameworkRoot, 'workflow', 'defaultProcessOperationsController', 'controller'));
    const scopedController = {...controller, invoke: (operation, input) => {
      assert.equal(operation, "startPublicationApproval");
      assert.equal(Object.hasOwn(input.httpRequest.body, "authToken"), false);
      assert.equal(Object.hasOwn(input.body, "authToken"), false);
      return service.start(input);
    }};
    return scopedController.startPublicationApproval(request);
  });
  await assert.rejects(start(), error =>
    ["ERR_IMP_00004", "ERR_PROCESS_00002"].includes(error.code));
  assert.equal(installs.length, 0);
  approved = true;
  const started = await start();
  assert.equal(started.data.instance.code, "cmsPublicationApproval-9910d27c2daac4bf49f91ca1");
  assert.equal(instance.startCompleted, true);
  assert.equal(instance.startFingerprint, started.data.instance.startFingerprint);
  assert.equal(task.instanceCode, started.data.instance.code);
  assert.equal(task.nodeCode, "publicationReview");
  assert.equal(task.status, "OPEN");
  assert.equal(JSON.stringify([instance, task]).includes(employee), false);
  const replay = await start();
  assert.equal(replay.data.replay, true);
  assert.equal(replay.data.task.code, task.code);
  assert.deepEqual(installs, ["cms:cmsPublicationApproval"]);
});
