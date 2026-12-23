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
 * @module test/customerRuntimeOverrideAdoption @description Verifies customer deployment override placement without starting runtimes or resolving providers. @owner nodics.kickoff @layer test */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");
const root = path.resolve(__dirname, "..");
const properties = (environment, server) =>
  require(path.join(root, "envs", environment, server || "", "config/properties"));

const environment = "kickoffLocal";

test("Native Local retains its seven backend receivers and effective API/CORS restrictions", () => {
  const { activeModuleNames, corsOrigins, frameworkRoot, loadRuntime } = require("./helpers/configuration");
  const configUtils = require(path.join(frameworkRoot,
    "nodics.foundation/modules/nConfig/src/utils/utils"));
  const resolveSelector = configUtils.createConfigurationSelectorReader({ framework: frameworkRoot, project: root });
  const router = require(path.join(frameworkRoot,
    "nodics.foundation/modules/nRouter/src/service/defaultHttpHardeningService"));
  const directory = path.join(root, "envs", environment);
  const servers = fs.readdirSync(directory).filter((name) => {
    const file = path.join(directory, name, "package.json");
    if (!fs.existsSync(file)) return false;
    const metadata = JSON.parse(fs.readFileSync(file, "utf8")).nodics;
    return metadata?.kind === "server" && metadata.runtimeTooling?.enabled !== false;
  });
  assert.equal(servers.length, 7);
  const nativeRuntimes = new Map();
  for (const server of ["", ...servers]) {
    assert.ok(!JSON.stringify(properties(environment, server)).includes('"runtimeRoleProfiles"'), `${environment}/${server}`);
    if (server) {
      const metadata = require(path.join(directory, server, "package.json")).nodics;
      const authored = properties(environment, server);
      assert.ok(metadata.runtimeRole.code && metadata.runtimeRole.publication, server);
      assert.equal(authored.runtimeRole, undefined, server);
      const effective = loadRuntime(server, environment, { NODICS_AGORA_DOMAINS: "all" });
      nativeRuntimes.set(server, effective);
      assert.equal(effective.runtimeRole.code, metadata.runtimeRole.code, server);
      assert.equal(effective.runtimeRole.publication, metadata.runtimeRole.publication, server);
      const loadedModules = activeModuleNames(effective);
      for (const key of ["groups", "modules"]) {
        if (!metadata.activeModules?.[key]) continue;
        assert.ok(effective.activeModules[key].every(name => typeof name === "string"), server);
        for (const name of metadata.activeModules[key].filter(entry => typeof entry === "string")) {
          assert.ok(loadedModules.includes(resolveSelector(name)), `${server} ${key}: ${name}`);
        }
        assert.equal(authored.activeModules?.[key], undefined, server);
      }
    }
    const workflowTarget = properties(environment, server).copilot?.knowledge?.workflowRefresh?.actionAuthority;
    assert.equal(workflowTarget?.runtimeRole, undefined, `${environment}/${server}: retired Workflow role`);
    assert.equal(workflowTarget?.publication, undefined, `${environment}/${server}: inherit Workflow publication default`);
  }
  for (const server of ["processServer", "wcmsStagedServer"]) {
    const authored = properties(environment, server).httpHardening?.cors;
    const effective = nativeRuntimes.get(server);
    const nexus = router.resolveCorsEndpointOrigins(effective.httpHardening.cors).get("nexus");
    assert.ok(nexus, `${server}: Nexus endpoint resolves from its owner`);
    const origins = corsOrigins(effective);
    assert.equal(origins.deniedOrigins.includes(nexus), server === "wcmsStagedServer", server);
    if (server === "processServer") assert.equal(effective.httpHardening.cors.originEndpointPublicRoutes.nexus.length, 4);
    assert.ok(!origins.allowedOrigins.includes(nexus), `${server}: Nexus is not allowed`);
    assert.equal(authored?.originEndpoints?.nexus, undefined, server);
  }
  const authoredOnline = properties(environment, "wcmsOnlineServer").apiExposure?.categories;
  const online = nativeRuntimes.get("wcmsOnlineServer")?.apiExposure.categories || authoredOnline;
  for (const category of ["schemaApi", "schemaMaintenance", "dataImport", "mediaManagement"]) {
    assert.equal(online[category].enabled, false, `${environment}/${category}`);
    assert.equal(authoredOnline?.[category], undefined, category);
  }
  for (const server of ["processServer", "wcmsOnlineServer"]) {
    assert.equal(properties(environment, server).apiExposure?.categories?.dataExport, undefined);
  }
  const commerce = properties(environment, "commerceServer");
  assert.equal(commerce.stripeProvider, undefined);
  assert.equal(commerce.paymentCore, undefined);
  assert.deepEqual(commerce.commerce.payment, { providerSelection: { CARD: "stripe-sandbox" } });
  assert.equal(properties(environment, "commerceStagedServer").commerce?.payment, undefined);
});

test("Native environment and server layers inherit the resolved policies selected in the cleanup", () => {
  const local = "kickoffLocal";
  const servers = fs.readdirSync(path.join(root, "envs", local), { withFileTypes: true })
    .filter(entry => entry.isDirectory() && fs.existsSync(path.join(root, "envs", local, entry.name, "package.json")))
    .map(entry => entry.name)
    .filter(name => require(path.join(root, "envs", local, name, "package.json")).nodics?.kind === "server");
  for (const server of ["", ...servers]) {
    const authored = properties(local, server);
    const scope = server || local;
    assert.equal(authored.backofficeRegistry?.store?.mode, undefined, scope);
    assert.equal(authored.runtimePropertyGovernance?.persistence?.enabled, undefined, scope);
    assert.equal(authored.publish?.setup?.observation?.enabled, undefined, scope);
    assert.equal(authored.publish?.setup?.observation?.profilePlans?.circa, undefined, scope);
    assert.equal(authored.backofficeApplicationInitialization?.dataReleaseTimeoutMs, undefined, scope);
    assert.equal(authored.backofficeApplicationInitialization?.profiles?.circa?.preparationSelection, undefined, scope);
    assert.equal(authored.profile?.tenantProvisioning?.runtimeDeploymentBootstrapEnabled, undefined, scope);
    assert.equal(authored.profile?.tenantProvisioning?.runtimeRemoteModuleExtensions, undefined, scope);
    assert.equal(authored.dataResetProvider, undefined, scope);
    assert.equal(authored.promotion?.legacyTokenHashPolicies, undefined, scope);
  }
  const { frameworkRoot, loadRuntime } = require("./helpers/configuration");
  assert.equal(loadRuntime("platformServer", local).backofficeRegistry.store.mode, "memory");
  const reminders = require(path.join(frameworkRoot,
    "nodics.commerce/modules/digitalCommerce/modules/digitalCore/config/properties")).digitalCore.couponReminders;
  assert.equal(properties(local, "commerceServer").digitalCore?.couponReminders?.leadTimeSeconds, undefined);
  const promotionDefaults = require(path.join(frameworkRoot,
    "nodics.commerce/modules/baseCommerce/modules/promotion/config/properties")).promotion;
  const commerce = loadRuntime("commerceServer", local);
  const staged = loadRuntime("commerceStagedServer", local);
  assert.equal(commerce.digitalCore.couponReminders.leadTimeSeconds, reminders.leadTimeSeconds);
  for (const runtime of [commerce, staged]) {
    assert.deepEqual(runtime.promotion.legacyTokenHashPolicies, promotionDefaults.legacyTokenHashPolicies);
  }
});

test("only Native Commerce selects the Card simulator and both placements inherit owner bindings", () => {
  const { frameworkRoot, loadRuntime } = require("./helpers/configuration");
  const commerce = loadRuntime("commerceServer", "kickoffLocal");
  const staged = loadRuntime("commerceStagedServer", "kickoffLocal");
  const defaults = require(path.join(frameworkRoot,
    "nodics.commerce/modules/payment/modules/paymentProviders/modules/stripeProvider/config/properties.js"));
  assert.equal(staged.runtimeRole.publication, "STAGED");
  assert.equal(commerce.stripeProvider, undefined);
  assert.equal(staged.stripeProvider, undefined);
  assert.deepEqual(commerce.commerce.payment.providerSelection, { CARD: "stripe-sandbox", LOYALTY_REWARD: "loyalty-reward-points" });
  assert.deepEqual(staged.commerce.payment.providerSelection, { LOYALTY_REWARD: "loyalty-reward-points" });
  for (const runtime of [commerce, staged]) {
    assert.equal(runtime.paymentCore, undefined);
    assert.deepEqual(runtime.commerce.payment.providerBindings["stripe-sandbox"], defaults.commerce.payment.providerBindings["stripe-sandbox"]);
  }
});

test("Native employee Copilot and Waste photo metadata inherit their own provider policies", async (t) => {
  const { frameworkRoot, loadRuntime } = require("./helpers/configuration");
  const local = "kickoffLocal";
  const platform = loadRuntime("platformServer", local);
  const waste = loadRuntime("wasteServer", local);
  const providerRoot = path.join(frameworkRoot, "nodics.copilot/modules/copilotProviders/modules/copilotProvider");
  const defaults = require(path.join(providerRoot, "config/properties")).copilot.providers;
  const provider = require(path.join(providerRoot, "src/service/defaultCopilotProviderService"));
  const core = require(path.join(frameworkRoot, "nodics.copilot/modules/copilotCore/src/service/defaultCopilotOrchestrationService"));
  const photo = require(path.join(frameworkRoot, "nodics.waste/modules/wasteSubmission/src/service/defaultWastePhotoMetadataProviderService"));

  assert.deepEqual(properties(local, "platformServer").copilot, { api: { enabled: true } });
  assert.equal(platform.copilot.providers.enabled, defaults.enabled);
  const employee = core.providerConfiguration(platform.copilot);
  assert.equal(employee.enabled, true);
  assert.equal(provider.selectDefaultAdapter(employee), "ollama");
  assert.equal(employee.profiles.eWastePhotoMetadata, undefined);

  const authoredWaste = properties(local, "wasteServer");
  assert.equal(authoredWaste.copilot.providers.default?.maximumRequestBytes, undefined);
  assert.equal(authoredWaste.wasteSubmission?.metadataSuggestion?.maximumRequestBytes, undefined);
  assert.equal(authoredWaste.wasteSubmission?.metadataSuggestion?.adapter, undefined);
  assert.equal(waste.copilot.providers.default.maximumRequestBytes, defaults.default.maximumRequestBytes);
  assert.equal(waste.wasteSubmission.metadataSuggestion.maximumRequestBytes, 8000000);
  assert.equal(waste.wasteSubmission.metadataSuggestion.adapter, "openai");
  assert.equal(waste.wasteSubmission.metadataSuggestion.profile, "eWastePhotoMetadata");
  assert.equal(waste.copilot.api?.enabled === true, false);

  const photoAdapter = waste.copilot.providers.adapters.openai;
  const photoProfile = waste.copilot.providers.profiles.eWastePhotoMetadata;
  const coLocated = {
    ...platform.copilot,
    providers: {
      ...platform.copilot.providers,
      adapters: { ...platform.copilot.providers.adapters, openai: photoAdapter },
      profiles: { ...platform.copilot.providers.profiles, eWastePhotoMetadata: photoProfile },
    },
  };
  const previousServices = Object.getOwnPropertyDescriptor(global, "SERVICE");
  t.after(() => previousServices
    ? Object.defineProperty(global, "SERVICE", previousServices)
    : delete global.SERVICE);
  global.SERVICE = {
    DefaultCopilotProviderService: provider,
    [photoAdapter.handler]: { invoke: () => assert.fail("Provider resolution must be read-only") },
  };
  const previousConfig = Object.getOwnPropertyDescriptor(global, "CONFIG");
  t.after(() => previousConfig
    ? Object.defineProperty(global, "CONFIG", previousConfig)
    : delete global.CONFIG);
  global.CONFIG = {
    get: (name, tenant) => {
      assert.equal(name, "wasteSubmission");
      assert.equal(tenant, "default");
      return waste.wasteSubmission;
    },
  };
  const { settings: metadata } = await photo.settingsFor({ tenant: "default" }, async ({ tenant }) => ({
    applicationCode: "circa.ewaste",
    enabled: true,
    tenant,
  }));
  const employeeWithPhoto = core.providerConfiguration(coLocated);
  assert.equal(provider.selectDefaultAdapter(employeeWithPhoto), "ollama");
  assert.equal(employeeWithPhoto.adapters.openai, undefined);
  assert.equal(employeeWithPhoto.profiles.eWastePhotoMetadata, undefined);
  const photosWithAxis = photo.resolve(metadata, coLocated.providers);
  assert.equal(photosWithAxis.adapter, "openai");
  assert.deepEqual(Object.keys(photosWithAxis.configuration.adapters), ["openai"]);
  assert.equal(photosWithAxis.configuration.accounting, undefined);
  assert.equal(photosWithAxis.configuration.default.maximumRequestBytes, 8000000);
  assert.equal(core.providerConfiguration({ ...coLocated, api: { enabled: false } }).enabled, false);
  assert.equal(photo.resolve(metadata, { ...coLocated.providers, enabled: false }).adapter, "openai");
  assert.throws(() => photo.resolve({ ...metadata, enabled: false }, coLocated.providers), /ERR_WASTE_RECOGNITION_UNAVAILABLE/);
  assert.equal(provider.selectDefaultAdapter(core.providerConfiguration(coLocated)), "ollama");
});

test("Local delivery uses its reviewed slot and inherits the owner schema without a runtime property", () => {
  const { reviewedReceiverApproval } = require("./helpers/configuration");
  const processRuntime = properties("kickoffLocal", "processServer");
  assert.equal(processRuntime.runtimeConfigurationSchemas, undefined);
  assert.equal(processRuntime.communication, undefined);
  assert.equal(processRuntime.smtpCommsProvider, undefined);
  const { entries } = reviewedReceiverApproval("processCommunicationDeliverySelections")
    .policies.find(policy => policy.scopeCode === "telegramOutboundDelivery");
  assert.deepEqual(entries, [{ type: "TELEGRAM", credentialReference: "telegram.bot.circa" }]);
  assert.equal(processRuntime.credentials?.["telegram.bot.circa"], undefined);
});

test("Local Profile launch route bindings are inherited and private exposure remains explicit", () => {
  const local = "kickoffLocal";
  assert.equal(properties(local).apiExposure, undefined);
  assert.equal(properties(local, "platformServer").apiExposure, undefined);
  const { runtimeConfigurationContributions } = require("../envs/kickoffLocal/platformServer/package.json").nodics;
  const selections = runtimeConfigurationContributions.filter(source => source.namespace === "apiExposure");
  assert.deepEqual(selections, [
    "profileEmployeeBrowserSession", "profileCustomerBrowserSession", "profileInternal",
  ].map(category => ({ moduleName: "profile", namespace: "apiExposure", path: ["categories", category] })));
});

test("module-owned descriptors and guided selections resolve at their designated runtime", async (t) => {
  const globals = ["NODICS", "CONFIG", "CLASSES", "ENUMS", "UTILS", "SERVICE", "PIPELINE", "FACADE",
    "CONTROLLER", "TEST", "_"];
  const previous = globals.map(key => [key, Object.getOwnPropertyDescriptor(global, key)]);
  t.after(() => {
    for (const [key, descriptor] of previous) {
      if (descriptor) Object.defineProperty(global, key, descriptor);
      else delete global[key];
    }
  });
  for (const name of ["kickoffCore", "kickoffInt", "circa.ewaste", "agora.apparel"]) {
    const source = require(path.join(root, "modules", name, "config/properties"));
    assert.ok(!JSON.stringify(source).includes('"runtimeRoleProfiles"'), name);
  }
  const core = require("../modules/kickoffCore/config/properties");
  assert.equal(core.copilot, undefined);
  assert.equal(core.data?.dataReleases, undefined);
  const platform = properties(environment, "platformServer");
  assert.equal(platform.copilot.workbench?.target, undefined);
  assert.equal(platform.copilot.core?.environment, undefined);
  const { frameworkRoot, loadRuntime } = require("./helpers/configuration");
  const projection = require(path.join(frameworkRoot,
    "nodics.foundation/modules/nConfig/src/service/defaultDeploymentConfigurationProjectionService"));
  const options = { projectRoot: root, frameworkRoot, environment, server: "platformServer" };
  const effective = await projection.resolve(options);
  // Requested names are included in runtimePlacements. Only local providers prove an owner exists.
  const topology = SERVICE.DefaultDeploymentModuleOwnershipService.runtimeTopology();
  assert.ok(topology.some(runtime => runtime.serverCode === options.server));
  const providers = new Set(topology.flatMap(runtime =>
    runtime.modules.filter(name => !runtime.remoteModules.includes(name))));
  // These existing signed capabilities must still be supplied by local composition.
  const localCapabilities = {
    commerceServer: ["loyaltyCore", "loyaltyApi"],
    platformServer: ["publish"],
    wasteServer: ["locationCore"],
  };
  for (const [server, names] of Object.entries(localCapabilities)) {
    const runtime = topology.find(item => item.serverCode === server);
    for (const name of names) {
      assert.ok(runtime?.modules.includes(name) && !runtime.remoteModules.includes(name),
        server + " lost local ownership of " + name);
    }
  }
  for (const runtime of topology) {
    const grants = runtime.remoteModuleGrants;
    assert.equal(grants.length, new Set(grants).size, runtime.serverCode + " repeats a remote request");
    for (const name of grants) {
      assert.ok(!runtime.modules.includes(name) || runtime.remoteModules.includes(name),
        runtime.serverCode + " repeats a local module " + name);
      assert.ok(providers.has(name), runtime.serverCode + " requests an unserved module " + name);
    }
  }
  // Employee image reads, public content and provider labels do not grant service authority.
  const profile = require(path.join(frameworkRoot,
    "nodics.platform/modules/profile/src/service/identity/defaultRuntimeAuthorizationService"));
  const placements = SERVICE.DefaultDeploymentModuleOwnershipService.runtimePlacements();
  for (const [server, excluded] of Object.entries({
    commerceServer: ["wasteCore", "media"],
    commerceStagedServer: ["loyaltyCore", "wasteCore", "media"],
    platformServer: ["editorial"],
    wasteServer: ["cms", "editorial", "loyaltyCore", "engagementCore"],
  })) {
    const placement = placements.find(item => item.serverCode === server);
    assert.ok(placement, server);
    const { modules, ...claims } = placement;
    assert.deepEqual(profile.deployment(claims, modules), placement);
    for (const name of excluded) {
      assert.ok(providers.has(name), name + " must retain its actual owner");
      assert.throws(() => profile.deployment(claims, [...modules, name]), { code: "ERR_AUTH_00003" });
    }
  }
  const releases = effective.properties.data.dataReleases;
  {
    assert.equal(platform.data?.dataReleases, undefined);
    assert.deepEqual(releases.types.init.startupProfileSelections, []);
    const guided = Object.fromEntries(effective.initializationProfiles.map(item => [item.code, item.template]));
    assert.equal(guided.axisIdentityDefinitions, "axisAccessDefinitions");
    assert.equal(guided.contentAccessDefinitions, "axisContentAccessDefinitions");
    assert.equal(guided.circaIdentityAuthority, "eWasteIdentityDefinitions");
    const axisManifest = require(path.join(frameworkRoot, "nodics.platform/modules/axis/data/manifest.json"));
    assert.equal(axisManifest.initializationProfiles.axisIdentityDefinitions.includeAccessDefinitions, true);
    const imports = SERVICE.DefaultDataReleaseService;
    const loyaltyOwner = path.join(frameworkRoot, "nodics.loyalty/modules/loyaltyWallet");
    const loyaltyManifest = require(path.join(loyaltyOwner, "data/manifest.json"));
    const owners = imports.discoveryOwners("init");
    const required = ["accessGroups", "businessAccessGroups", "businessAccessRoles", "enterpriseRoles", "permissionCatalogue"];
    for (const [moduleName, sections] of [
      ["product", required], ["promotion", required], ["wasteCore", required],
      ["engagementCore", ["accessGroups", "permissionCatalogue"]],
      ["pricing", ["administrativeAuthoringPermission", "administrativePublicationPermission", "permissionCatalogue"]],
    ]) {
      const matches = owners.filter(entry => entry.moduleName === moduleName);
      assert.equal(matches.length, 1, moduleName);
      assert.equal(matches[0].active, false);
      assert.equal(matches[0].initOnly, true);
      assert.deepEqual([...matches[0].sections].sort(), sections, moduleName);
    }
    const loyaltySources = owners.find(entry => entry.moduleName === "loyaltyWallet");
    assert.equal(loyaltySources.active, false);
    for (const sectionCode of ["participantAccessGroups", "specialAccessRoles"]) {
      assert.ok(loyaltySources.sections.includes(sectionCode));
      const release = imports.discoverManifestRelease({ moduleName: "loyaltyWallet", sectionCode }, "init");
      assert.equal(release.invalidManifest, undefined);
      assert.equal(release.version, loyaltyManifest.sections[sectionCode].version);
      assert.equal(release.selectionPolicy, "EXPLICIT");
      assert.equal(release.destinationRole, "PLATFORM");
    }
  }
  const effectiveSources = releases.contributions;
  assert.ok(effectiveSources.every(entry =>
    typeof entry.moduleName === "string" && Array.isArray(entry.sections) && entry.sections.length > 0));
  const process = properties(environment, "processServer");
  {
    assert.equal(process.data?.dataReleases, undefined);
    assert.equal(process.process?.actionAdapters?.allowedActions, undefined);
    const projected = await projection.resolve({ ...options, server: "processServer" });
    assert.equal(projected.properties.data.dataReleases.contributions.find(entry => entry.moduleName === "editorial"),
      undefined);
    const imports = SERVICE.DefaultDataReleaseService;
    const editorialSources = imports.discoveryOwners("init").filter(entry => entry.moduleName === "editorial");
    assert.equal(editorialSources.length, 1);
    const [source] = editorialSources;
    assert.deepEqual([...source.sections].sort(), ["editorialWorkflows", "employeeArticleReview"]);
    assert.deepEqual(source, {
      moduleName: "editorial", sections: source.sections, active: false, initOnly: true, processOnly: true,
      requiresActionApproval: true,
    });
    const manifest = require(path.join(frameworkRoot, "nodics.wcms/modules/editorial/data/manifest.json"));
    const release = imports.discoverManifestRelease(
      { moduleName: "editorial", sectionCode: "editorialWorkflows" }, "init");
    assert.equal(release.invalidManifest, undefined);
    assert.equal(release.version, manifest.sections.editorialWorkflows.version);
    assert.equal(release.selectionPolicy, "EXPLICIT");
    assert.equal(release.destinationRole, "PROCESS");
    assert.equal(release.installer, "PROCESS_DEFINITION");
    assert.equal(imports.discoveryOwners("sample").some(entry => entry.moduleName === "editorial"), false);
  }
});

test("Local Platform inherits Strict and Secure cookies and strict bootstrap through its existing private launcher", (t) => {
  const { frameworkRoot, loadRuntime } = require("./helpers/configuration");
  const authored = properties("kickoffLocal", "platformServer");
  for (const key of ["profileBrowserSession", "profileCustomerBrowserSession", "profileCustomerRegistrationForm"]) {
    assert.equal(authored[key], undefined);
  }
  assert.equal(authored.authSecurity?.compatibility?.allowLocalBootstrapIdentity, undefined);

  const temporaryProject = fs.mkdtempSync(path.join(require("node:os").tmpdir(), "nodics-strict-bootstrap-"));
  t.after(() => fs.rmSync(temporaryProject, { recursive: true, force: true }));
  const localCredentials = require(path.join(frameworkRoot,
    "nodics.foundation/modules/nTooling/src/service/project/defaultProjectLocalRuntimeCredentialService"));
  const validator = require(path.join(frameworkRoot,
    "nodics.foundation/modules/nAuth/src/service/security/defaultAuthSecurityService"));
  const local = "kickoffLocal";
  const deployment = {
    NODICS_BOOTSTRAP_ADMIN_PASSWORD: localCredentials.randomSecret(),
  };
  const environment = localCredentials.mergeEnvironment(temporaryProject, local, deployment);
  const effective = loadRuntime("platformServer", local, environment);
  assert.equal(effective.authSecurity.compatibility.allowLocalBootstrapIdentity, false);
  assert.doesNotThrow(() => validator.validateBootstrapIdentity({ get: (key) => effective[key] }));
  assert.throws(() => validator.validateBootstrapIdentity({
    get: (key) => key === "bootstrapIdentity"
      ? { ...effective.bootstrapIdentity, adminPassword: "change-me" }
      : effective[key],
  }), /strong bootstrap adminPassword/);
  for (const config of [effective.profileBrowserSession, effective.profileCustomerBrowserSession]) {
    assert.equal(config.secure, true);
    assert.equal(config.sameSite, "Strict");
    assert.equal(config.allowInsecureLoopback, false);
  }
});

test("Discovery sources remain available without duplicate Commerce or Waste ownership selections", () => {
  const { activeModuleNames, loadRuntime } = require("./helpers/configuration");
  const environment = "kickoffLocal";
  const dependencies = ["discoveryConfig", "discoverySource", "discoveryRuntime",
    "discoveryProjection", "search"];
  for (const server of ["commerceServer", "commerceStagedServer"]) {
    const metadata = require(path.join(root, "envs", environment, server, "package.json")).nodics;
    assert.equal(metadata.extends.some(name => ["discovery", "nodics.discovery"].includes(name)), false);
    assert.ok(metadata.runtimeModuleRoots.includes("nodics.discovery"));
    const modules = metadata.activeModules?.modules ?? properties(environment, server).activeModules.modules;
    assert.equal(modules.some(name =>
      typeof name === "string" && /^discovery/.test(name)), false);
  }
  const platform = require(path.join(root, "envs", environment, "platformServer", "package.json")).nodics;
  assert.ok(platform.extends.includes("discovery"));
  assert.ok(activeModuleNames(loadRuntime("platformServer", environment)).includes("nodics.discovery"));
  const waste = require("../envs/kickoffLocal/wasteServer/package.json").nodics.activeModules.modules;
  assert.ok(waste.includes("discoveryQuery"));
  for (const name of ["discoveryConfig", "discoverySource", "discoveryMapping", "discoveryProjection"]) {
    assert.equal(waste.includes(name), false, `${environment}/${name}`);
  }
  const effective = activeModuleNames(loadRuntime("wasteServer", environment));
  for (const name of dependencies) {
    assert.equal(waste.includes(name), false, `Direct Waste selection for ${name}`);
    assert.ok(effective.includes(name), `Effective Waste dependency ${name}`);
  }
});
