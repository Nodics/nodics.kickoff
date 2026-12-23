/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @override Extend the owner’s test scenarios with project-specific cases and retain the existing assertions.
 * @module kickoff/test/circaCouponReminderSelection @description Qualifies exact Local reminder selections and the immutable Process contribution without executing jobs or importing business data. @owner nodics.kickoff @layer test */
const test = require("node:test"),
  assert = require("node:assert/strict"),
  path = require("node:path"),
  fs = require("node:fs"),
  crypto = require("node:crypto");
const {
  loadRuntime,
  activeModuleNames,
  frameworkRoot,
  reviewedReceiverApproval,
  reviewedCommunicationTemplates,
} = require("./helpers/configuration");
test.beforeEach(t => {
  const registries = ["CONFIG", "NODICS", "SERVICE", "CLASSES", "CONTROLLER", "CSS", "ENUMS", "FACADE", "PIPELINE", "TEST", "UTILS"];
  const originals = registries.map(name => [name, Object.getOwnPropertyDescriptor(global, name)]);
  t.after(() => {
    for (const [name, descriptor] of originals) {
      if (descriptor) Object.defineProperty(global, name, descriptor);
      else delete global[name];
    }
  });
});

test("Local Engagement retains qualified reminder source and template selections after role projection", () => {
  const engagement = loadRuntime("processServer", "kickoffLocal");
  assert.equal(engagement.communication.trustedSourceModules, undefined);
  const approval = reviewedReceiverApproval("processCommunicationApprovals").policies.find(entry => entry.scopeCode === "intentSources");
  assert.deepEqual(approval.entries, ["eWaste", "profile", "digitalCore"]);
  assert.equal(
    engagement.communication.templateResources.modules.digitalCore,
    undefined,
  );
  assert.deepEqual(engagement.communication.templateResources.selections, {});
  const template = reviewedCommunicationTemplates().templates.find(row => row.code === "DIGITAL_COUPON_EXPIRING_IN_APP");
  assert.deepEqual(template.sourceModules, ["digitalCore"]);
  assert.deepEqual(template.channels, ["IN_APP"]);
  assert.equal(Object.hasOwn(engagement.communication.sourceEligibilityTransport, "allowInsecureLoopback"), false);
  assert.equal(activeModuleNames(engagement).includes("digitalCore"), false);
  const staged = loadRuntime("commerceStagedServer", "kickoffLocal");
  assert.equal(staged.communication?.trustedSourceModules, undefined);
});
test("Local reminder uses selected runtimes and IN_APP-only owner selection", () => {
  const commerce = loadRuntime("commerceServer", "kickoffLocal"),
    platform = loadRuntime("platformServer", "kickoffLocal"),
    process = loadRuntime("processServer", "kickoffLocal");
  const p = commerce.digitalCore.couponReminders;
  assert.equal(Object.hasOwn(p, "enabled"), false);
  const owner = require(path.join(frameworkRoot,
    "nodics.commerce/modules/digitalCommerce/modules/digitalCore/config/properties"));
  const authored = require("../envs/kickoffLocal/commerceServer/config/properties");
  assert.equal(authored.digitalCore?.couponReminders?.leadTimeSeconds, undefined);
  assert.equal(p.leadTimeSeconds, owner.digitalCore.couponReminders.leadTimeSeconds);
  assert.equal(p.delivery.channel, "IN_APP");
  const approvals = reviewedReceiverApproval("commerceReceiverApprovals").policies;
  for (const field of ["sourceCallers", "sweepCallers", "dispatchCallers"]) {
    assert.equal(p[field], undefined);
    const { entries } = approvals.find(row => row.moduleName === "digitalCore" && row.scopeCode === field);
    assert.equal(entries.length, 1);
    assert.equal(entries[0].enterpriseCode, "GREENPERKS_ONLINE");
    assert.equal(entries[0].principalEnterpriseCode, "default");
  }
  assert.equal(Object.hasOwn(platform.profileCouponNotifications, "enabled"), false);
  assert.equal(Object.hasOwn(platform.profileCouponNotifications, "allowInsecureLoopback"), false);
  assert.equal(Object.hasOwn(p.delivery, "allowInsecureLoopback"), false);
  for (const name of ["digitalCore", "editorial"]) {
    assert.equal((process.data.dataReleases.contributions || []).some(entry => entry.moduleName === name), false);
  }
  assert(["workflow", "cronjob"].every(moduleName => activeModuleNames(process).includes(moduleName)));
  assert.equal(activeModuleNames(process).includes("digitalCore"), false);
  assert.deepEqual(
    process.communication.dispatchEligibilityOwners.digitalCore
      .DIGITAL_COUPON_EXPIRING,
    {
      moduleName: "digitalCore",
      serviceName: "DefaultDigitalCouponReminderDeliveryService",
      targetAuthority: { publication: "OPERATIONAL" },
      apiName: "/internal/coupons/reminder-dispatch-eligibility",
    },
  );
  const digital = require(path.join(frameworkRoot, "nodics.commerce/modules/digitalCommerce/modules/digitalCore/config/properties"));
  const registry = require(path.join(frameworkRoot,
    "nodics.process/modules/workflow/src/service/operation/defaultProcessActionAdapterRegistryService"));
  const key = "digitalCore.couponExpirySweep";
  const action = registry.selectedAction(key, "digitalCore", digital.process.actionAdapters.definitions[key]);
  assert.equal(action.operation, "couponExpirySweep");
  const workflowDefaults = require(path.join(frameworkRoot, "nodics.process/modules/workflow/config/properties"));
  assert.deepEqual(process.process.actionAdapters.allowedActions, workflowDefaults.process.actionAdapters.allowedActions);
  assert.equal(require("../envs/kickoffLocal/processServer/config/properties").process?.actionAdapters, undefined);
  const historical = require("../modules/circa.ewaste/test/fixtures/circaE07CouponReminderContext.json");
  const job = require(path.join(frameworkRoot, "nodics.commerce/modules/digitalCommerce/modules/digitalCore/data/init-v001/records/jobs/digitalCouponExpiryReminderJobData")).record1;
  assert.equal(job.active, false);
  assert.equal(job.runOnInit, false);
  assert.equal(Object.hasOwn(process.cronjob.scheduleDrafts, "targets"), false);
  assert.equal(job.jobDetail.processTrigger.context?.entitlementCode, undefined);
  assert.equal(JSON.stringify(process.cronjob).includes(historical.entitlementCode), false);
  const offers = Object.values(require("../modules/circa.ewaste/data/sample-v001/commerce/records/circaPromotionData"));
  assert.deepEqual(offers.filter(row => row.couponOffer?.expiryReminderEnabled).map(row => row.code),
    ["CIRCA_COUPON_CPN-GRN-30_PROMO"]);
  assert.equal(process.process.remoteActions.targets.digitalCore, undefined);
  assert.equal(process.cronjob.runOnStartup, false);
});
test("optional v001 source passes actual nImport and Process graph contracts without activating a job", () => {
  const owner = {
    name: "digitalCore",
    path: path.join(frameworkRoot, "nodics.commerce/modules/digitalCommerce/modules/digitalCore"),
  };
  const manifest = require(path.join(owner.path, "data/manifest.json")),
    section = manifest.sections.couponReminderWorkflow;
  const releases = Object.create(
    require(
      path.join(
        frameworkRoot,
        "nodics.foundation/modules/nData/nImport/import/src/service/release/defaultDataReleaseService",
      ),
    ),
  );
  releases.configuration = () =>
    require(
      path.join(
        frameworkRoot,
        "nodics.foundation/modules/nData/nImport/import/config/properties",
      ),
    ).data.dataReleases;
  releases.error = (c, m) => new Error(c + ": " + m);
  const descriptor = releases.inspectSourceManifest(
    owner,
    path.join(owner.path, "data/manifest.json"),
    section,
    "couponReminderWorkflow",
  );
  assert.equal(descriptor.invalidManifest, undefined);
  const file = Object.keys(section.files)[0],
    payload = require(path.join(owner.path, "data", file));
  assert.equal(
    crypto
      .createHash("sha256")
      .update(fs.readFileSync(path.join(owner.path, "data", file)))
      .digest("hex"),
    section.files[file],
  );
  global.CONFIG = { get: () => ({}) };
  global.CLASSES = { NodicsError: class extends Error {} };
  global.SERVICE = {
    DefaultProcessGraphValidationService: require(
      path.join(
        frameworkRoot,
        "nodics.process/modules/workflow/src/service/designer/defaultProcessGraphValidationService",
      ),
    ),
  };
  const ownerService = require(
    path.join(
      frameworkRoot,
      "nodics.process/modules/workflow/src/service/definition/defaultProcessDefinitionContributionService",
    ),
  );
  assert.equal(
    ownerService.validateContribution(descriptor, payload).length,
    1,
  );
  assert.equal(
    payload.definitions[0].graph.nodes.filter((n) => n.type === "ACTION")
      .length,
    1,
  );
});

test("Local reminders inherit owner discovery while Process and Engagement aliases use the same endpoint", () => {
  const commerce = loadRuntime("commerceServer", "kickoffLocal");
  const selection =
    commerce.digitalCore.couponReminders.delivery.communicationConnectionName;
  assert.equal(selection, null);
  const effectiveEndpoint = connection => commerce.servers[connection].abstractEndpoint || commerce.servers[connection].endpoint;
  assert.deepEqual(effectiveEndpoint("process"), effectiveEndpoint("engagement"));
  const defaults = require(
    path.join(
      frameworkRoot,
      "nodics.commerce/modules/digitalCommerce/modules/digitalCore/config/properties",
    ),
  ).digitalCore;
  assert.equal(
    defaults.couponReminders.delivery.communicationConnectionName,
    null,
  );
});

test("Workflow metadata supplies detached Init recipes without reading an approval Sample and adoption still gates installation", async t => {
  const fromFramework = module => require(path.join(frameworkRoot, module));
  const probe = fromFramework("nodics.foundation/modules/nConfig/src/service/defaultDeploymentConfigurationProjectionService");
  const releases = fromFramework("nodics.foundation/modules/nData/nImport/import/src/service/release/defaultDataReleaseService");
  const registry = fromFramework("nodics.process/modules/workflow/src/service/operation/defaultProcessActionAdapterRegistryService");
  const runtime = await probe.resolve({
    projectRoot: path.resolve(__dirname, ".."), frameworkRoot, server: "processServer", environment: "kickoffLocal",
  });
  const sources = releases.discoveryOwners("init");
  for (const [name, expected] of [
    ["digitalCore", ["couponReminderSchedule", "couponReminderTrigger", "couponReminderWorkflow"]],
    ["editorial", ["editorialWorkflows", "employeeArticleReview"]],
  ]) {
    const selected = sources.filter(row => row.moduleName === name);
    assert.equal(selected.length, 1);
    assert.deepEqual([...selected[0].sections].sort(), expected);
    assert(selected[0].requiresActionApproval && selected[0].processOnly && !selected[0].active);
  }
  const approval = require("./evidence/owner-sample-replay/workflowActionApprovals.json").policies[0];
  let current = [];
  Object.assign(SERVICE, {
    DefaultProcessActionAdapterRegistryService: registry,
    DefaultRuntimeReceiverApprovalService: {
      ...SERVICE.DefaultRuntimeReceiverApprovalService,
      open: async () => ({ entries: current }),
      assertCurrent: async () => {},
    },
  });
  const legacyProperties = structuredClone(runtime.properties);
  legacyProperties.process.actionAdapters.allowedActions = approval.entries;
  CONFIG.setProperties(legacyProperties);
  const owners = releases.processDefinitionContributions(releases.configuration(), new Set(runtime.modules));
  const codes = owners.flatMap(({ moduleName, sections }) => sections.map(section => moduleName + ":" + section));
  const discover = () => releases.discoverReleases("init").filter(release => codes.includes(release.releaseCode));
  const summary = selected => selected.map(({ releaseCode, version, checksum, selectionPolicy, destinationRole }) =>
    ({ releaseCode, version, checksum, selectionPolicy, destinationRole }));
  const baseline = summary(discover());
  assert.deepEqual(new Set(baseline.map(row => row.releaseCode)), new Set(codes));
  for (const owner of ["product", "pricing", "tax", "promotion", "inventory"]) {
    assert(codes.includes(owner + ":" + owner + "PublicationWorkflow"));
    assert(codes.includes(owner + ":" + owner + "EmployeePublicationWorkflow"));
  }
  assert(codes.includes("cms:cmsPublicationApproval"));
  assert(codes.includes("digitalCore:couponReminderSchedule"));
  const properties = structuredClone(runtime.properties);
  properties.data.dataReleases.types.sample.enabled = false;
  CONFIG.setProperties(properties);
  const originalRead = releases.readContributionSourcePayload;
  t.after(() => { releases.readContributionSourcePayload = originalRead; });
  releases.readContributionSourcePayload = function (release, installer, ...args) {
    assert.notEqual(installer, "RUNTIME_RECEIVER_APPROVALS", "Recipe discovery read a receiver approval Sample");
    return originalRead.call(this, release, installer, ...args);
  };
  const candidates = discover();
  assert.deepEqual(summary(candidates), baseline);
  await assert.rejects(releases.assertDeployedProcessReleases({}, candidates), /outside the approved action scope/);
  current = approval.entries;
  await releases.assertDeployedProcessReleases({}, candidates);
});
