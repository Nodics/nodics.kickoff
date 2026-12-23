/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @module nodics.kickoff/test/guidedInitializationProfilesContract.test
 * @description Checks that operator entry points resolve complete plans on the selected Local runtime.
 * @layer test
 * @owner nodics.kickoff
 * @override Extend the owner’s test scenarios with project-specific cases and retain the existing assertions.
 */

"use strict";
/** Exercises operator-visible Kickoff setup through canonical nConfig projection and nImport catalogue/plan owners. */
const assert = require("node:assert/strict");
const path = require("node:path");
const test = require("node:test");
const projectRoot = path.resolve(__dirname, "..");
const {loadEnvironment, frameworkRoot, moduleConfiguration} = require("./helpers/configuration");
const probe = require(path.join(frameworkRoot,"nodics.foundation/modules/nConfig/src/service/defaultDeploymentConfigurationProjectionService"));

const resolveRuntime = (server) => probe.resolve({
  projectRoot,
  frameworkRoot,
  environment: "kickoffLocal",
  server,
  variables: {
    NODICS_BOOTSTRAP_ADMIN_PASSWORD: "fixture-admin-password-for-offline-plan",
    NODICS_BOOTSTRAP_SERVICE_PASSWORD: "fixture-service-password-for-offline-plan",
    NODICS_API_KEY: "fixture-runtime-proof-for-offline-plan-only",
  },
});

test("operator entry points resolve complete plans on the selected Local runtime", async () => {
  const topology = loadEnvironment("kickoffLocal");
  const tooling = await import(path.join(frameworkRoot,"nodics.foundation/modules/nTooling/src/service/project/defaultProjectEnvironmentConfigurationService.mjs"));
  const {locationSetupRuntime} = await import(path.join(frameworkRoot,"nodics.platform/modules/backoffice/src/service/acceptance/defaultApplicationBootstrapAcceptanceService.mjs"));
  const bootstrap = tooling.projectRuntimeAcceptance(projectRoot, topology, {role:"PLATFORM"}).applicationBootstrap;
  const guided = tooling.projectRuntimeAcceptance(projectRoot, topology, {role:"WCMS_STAGED"}).guidedInitialization;
  const staged = tooling.projectRuntime(topology, guided.runtime);
  const stagedProfile = tooling.projectInitializationProfile(staged, guided.profileCode, guided.profileTemplate);
  const maps = locationSetupRuntime(topology, bootstrap.locationInitializationProfile);
  assert.equal(maps.server, "wasteServer");
  const expected = {
    platformServer: {[bootstrap.platformInitializationProfile]: ["init","core"], circaIdentityAuthority:["init"], axisIdentityDefinitions:["init"], contentAccessDefinitions:["init"], enterpriseOnboarding:["init"]},
    [staged.server]: {[stagedProfile]:["init","core"],documentationFoundation:["init"]},
    [maps.server]: {[bootstrap.locationInitializationProfile]:["core"],wasteFoundation:["core","sample"]},
  };
  for (const runtime of topology.topology.groups.backends) {
    const advertised = runtime.initializationProfiles.map(row => row.code).sort();
    const shapes = expected[runtime.server] || {};
    assert.deepEqual(advertised, Object.keys(shapes).sort(), runtime.server);
    if (!advertised.length) continue;
    const projection = await resolveRuntime(runtime.server);
    assert.deepEqual(projection.initializationProfiles.map(({code}) => code).sort(), advertised);
    const owner = {...SERVICE.DefaultDataReleaseService, getInstallations:async () => [],
      error:(code,message)=>Object.assign(new Error(message),{code})};
    if (runtime.server === staged.server) {
      const configuration = owner.configuration();
      const withoutDocumentation = {
        ...owner, configuration: () => ({
          ...configuration,
          contributions: configuration.contributions.filter(selector => selector.moduleName !== "axis"),
        }),
      };
      assert.equal(NODICS.isModuleActive("axis"), false);
      assert.equal(withoutDocumentation.initializationProfiles().documentationFoundation, undefined);
      assert(withoutDocumentation.initializationProfiles().wcmsFoundation);
      const disabledByPartner = {
        ...owner, configuration: () => ({
          ...configuration, initializationProfiles: { wcmsFoundation: { enabled: false } },
        }),
      };
      assert.equal(disabledByPartner.initializationProfiles().wcmsFoundation, undefined);
      assert(disabledByPartner.initializationProfiles().documentationFoundation);
    }
    const request = {tenant:"default"};
    const catalogue = await owner.getInitializationProfiles(request);
    assert.deepEqual(catalogue.data.map(row=>row.profileCode).sort(), advertised);
    for (const item of catalogue.data) {
      const input = {...request, profileCode:item.profileCode};
      const {data:plan} = await owner.getInitializationProfile(input);
      assert.equal(plan.publicationContext, CONFIG.get("runtimeRole").publication);
      assert.deepEqual(plan.steps.map(step=>step.dataType), shapes[item.profileCode]);
      for (const field of ["label","description","completionMessage"]) assert(plan[field]?.trim());
      assert.equal(plan.blocked,false,item.profileCode);
      assert(plan.steps.some(step=>step.releases.length),item.profileCode);
      const codes = plan.steps.flatMap(step=>step.releases.map(release=>release.releaseCode));
      if (item.profileCode === "enterpriseOnboarding") {
        assert.deepEqual(codes, ["profile:enterpriseRoles"]);
        assert.deepEqual(plan.requiredPermissions, ["import.init.run"]);
        assert.equal(owner.discoverReleases("sample").some(release =>
          release.releaseCode === "kickoffCore:platformEnterpriseOnboardingReceipt"), false);
        assert.equal(plan.steps[0].releases[0].status, "NOT_INSTALLED");
        assert.equal(owner.ownedInitializationProfiles().enterpriseOnboarding.startup, undefined);
        const [step] = owner.initializationProfiles().enterpriseOnboarding.steps;
        const fresh = await owner.preparePlan({ ...input, releaseRequest: step });
        assert.deepEqual(fresh.requestSelection.requestedReleaseCodes, codes);
        const referenceSections = new Set(["permissionCatalogue", "accessGroups", "enterpriseRoles"]);
        for (const release of fresh.releases) {
          assert(referenceSections.has(release.sectionCode), release.releaseCode);
        }
        const [roles] = plan.steps[0].releases;
        assert.equal(roles.selectionPolicy, "EXPLICIT");
        const current = {
          ...owner,
          getInstallations: async () => [{
            code: owner.installationCode(input.tenant, roles), version: roles.version, checksum: roles.checksum,
          }],
          execute: async () => assert.fail("A current role release must not run again"),
        };
        const { data } = await current.runInitializationProfile({
          ...input, authData: { permissions: ["import.init.run"] },
        }, true);
        assert.equal(data.profile.status, "CURRENT");
        assert.equal(data.results[0].skipped, true);
        // A guided root has the same physical receipt status as the ordinary catalogue.
        for (const [version, checksum, status] of [
          ["0.0.3", roles.checksum, "DOWNGRADE_AVAILABLE"],
          [roles.version, "0".repeat(64), "INVALID_RELEASE"],
        ]) {
          const receipt = Object.freeze({ code: owner.installationCode(input.tenant, roles),
            version, checksum, status: "CURRENT" });
          const blocked = { ...current, getInstallations: async () => [receipt],
            preflight: async () => assert.fail("A blocked role release must not enter preflight") };
          const { data: view } = await blocked.getInitializationProfile(input);
          assert.equal(view.status, "BLOCKED");
          assert.equal(view.steps[0].releases[0].status, status);
          assert.equal(view.steps[0].releases[0].installedVersion, version);
          assert.equal(view.steps[0].releases[0].installedChecksum, checksum);
          for (const execute of [false, true]) {
            await assert.rejects(blocked.runInitializationProfile({
              ...input, authData: { permissions: ["import.init.run"] },
            }, execute), { code: "ERR_IMP_00003" });
          }
        }
      }
      if (item.profileCode === bootstrap.platformInitializationProfile) {
        assert(codes.includes("profile:init-v001"),"Platform setup must include the Profile foundation");
        assert(codes.includes("loyaltyProgram:partnerEligibilityAdministrationPermission"),
          "Platform setup must discover the Loyalty owner's default permission release");
      }
      if (item.profileCode === "documentationFoundation") {
        const authored = require("../envs/kickoffLocal/wcmsStagedServer/config/properties");
        assert.equal(
          authored.data?.dataReleases?.initializationProfiles,
          undefined,
        );
        assert.deepEqual(codes.sort(),["axis:axisBaseline","cms:init-v001"]);
      }
      if (item.profileCode === "axisIdentityDefinitions") {
        assert(codes.includes("axis:accessGroups"));
        assert(!codes.includes("profile:enterpriseRoles"), "definition selection must not install responsibility records");
        assert(!codes.includes("axis:axisBaseline"), "access definitions must not install CMS content");
      }
      if (item.profileCode === "contentAccessDefinitions") {
        assert(codes.includes("cms:businessAccessGroups"));
        assert(!codes.includes("cms:businessAccessRoles"), "tenant group preparation must not install authority role definitions");
        assert(!codes.includes("cms:init-v001"), "group preparation must not install content foundations");
        assert(!codes.some(code => code.startsWith("nexus.web:")), "access definitions must not initialize an application");
      }
      if (item.profileCode === bootstrap.locationInitializationProfile)
        assert.deepEqual(codes,["locationMap:core-map-reference"]);
      if (item.profileCode === "wasteFoundation") {
        assert.deepEqual(codes.sort(),["circa.ewaste:waste-policy","eWaste:core-reference","wasteMaterial:core-v001"]);
        assert(plan.requiredPermissions.includes("import.core.run"));
        assert(plan.requiredPermissions.includes("import.sample.run"));
        await assert.rejects(owner.runInitializationProfile({
          ...input, authData: { permissions: ["import.core.run"] },
        }, true), { code: "ERR_AUTH_00003" });
      }
      if (item.profileCode !== "wasteFoundation") assert(!plan.steps.some(step=>step.dataType === "sample"));
      await assert.rejects(owner.runInitializationProfile(input,true),{code:"ERR_AUTH_00003"});
    }
  }
});

test("consolidation preserves owner contributions, business activation and reachable preparation targets", async () => {
const registrationPackages = (moduleName) => SERVICE.DefaultModuleRegistrationAgentService
  .buildActivationDataPackages(moduleName, NODICS.getRawModule(moduleName));
const { properties: commerceRuntime, modules: commerceModules } = await resolveRuntime("commerceServer");
const loyaltyPackages = registrationPackages("loyaltyProgram");
assert.equal(
  commerceRuntime.servers.loyalty.endpoint.httpPort,
  4350,
  "commerceServer must know the Loyalty runtime endpoint",
);
assert.equal(
  moduleConfiguration(commerceRuntime,"commerceServer").abstractEndpoint.httpHost,
  "localhost",
  "commerceServer must expose abstract Loyalty routing",
);

const { properties: platformRuntime } = await resolveRuntime("platformServer");
const applicationSetup = SERVICE.DefaultBackofficeApplicationInitializationService;
const circaPackages = applicationSetup.resolveProfile(applicationSetup.profileDeclarations().circa, "circa").dataPackages;
assert(circaPackages.length > 0, "Platform must resolve the selected Circa preparation");

const platformServerPackage = require(
  path.join(
    projectRoot,
    "envs",
    "kickoffLocal",
    "platformServer",
    "package.json",
  ),
);
for (const root of ["nodics.platform","nodics.waste","nodics.loyalty","nodics.commerce","nodics.accelerators/modules/nexus"])
  assert(platformServerPackage.nodics.runtimeModuleRoots.includes(root),root);
assert(platformServerPackage.nodics.extends.includes("docs"), "Platform inherits the Docs owner");
assert.equal(
  platformRuntime.servers.loyalty.endpoint.httpPort,
  4350,
  "platformServer must publish the Loyalty runtime endpoint",
);
assert.equal(
  moduleConfiguration(platformRuntime,"commerceServer").abstractEndpoint.httpPort,
  4350,
  "platformServer must publish abstract Loyalty routing",
);
// The catalogue combines selected contribution recipes with sources derived from the deployment.
for (const { moduleName, sections } of platformRuntime.data.dataReleases.contributions) {
  assert.equal(new Set(sections).size, sections.length, moduleName);
}
const owner = { ...SERVICE.DefaultDataReleaseService, getInstallations: async () => [] };
const { data: initCatalogue } = await owner.getCatalogue({ tenant: "default", dataType: "init" });
for (const releaseCode of [
  "locationMap:permissionCatalogue",
  "wasteCarbon:participantAccessGroups",
  "pricing:administrativeAuthoringPermission",
  "pricing:administrativePublicationPermission",
  "loyaltyWallet:specialAccessRoles",
]) {
  const matches = initCatalogue.filter((release) => release.releaseCode === releaseCode);
  assert.equal(matches.length, 1, releaseCode);
  assert.equal(matches[0].selectionPolicy, "EXPLICIT", releaseCode);
  assert.equal(matches[0].status, "NOT_INSTALLED", releaseCode);
}
assert.equal(
  platformRuntime.activeModules.modules.includes("locationMap"),
  false,
  "discover Map permissions without activating the Map receiver on Platform",
);
assert.equal(
  platformRuntime.activeModules.modules.includes("wasteCollection"),
  false,
  "platformServer must not activate Waste modules while discovering their data contributions",
);
assert.equal(
  platformRuntime.activeModules.modules.includes("loyaltyCore"),
  false,
  "platformServer must not activate Loyalty modules while discovering their data contributions",
);
const loyaltyPermission = loyaltyPackages.find(
  ({ code }) => code === "loyaltyProgram:partnerEligibilityAdministrationPermission",
);
assert.equal(loyaltyPermission?.required, true);
assert.equal(loyaltyPermission.targetModule, "profile");
assert.equal(loyaltyPermission.targetServer, "platformServer",
  "Loyalty activation routes the permission release to the Platform Profile owner");
assert.deepEqual(
  SERVICE.DefaultFunctionalModuleCatalogueService.getActivationDependencies("nodics.waste"),
  [],
  "Waste activation must preserve optional Location composition",
);

assert.deepEqual(
  commerceRuntime.servers.loyalty.endpoint,
  commerceRuntime.servers.commerce.endpoint,
  "Loyalty and Commerce must resolve to the same Operational listener",
);
assert.equal(
  commerceModules.includes("loyaltyLedger"),
  true,
  "Loyalty explicitly selects its ledger module",
);
assert.equal(
  commerceModules.includes("loyaltyReservation"),
  true,
  "Loyalty explicitly selects its reservation module",
);
assert.equal(
  commerceRuntime.loyalty.capabilities,
  undefined,
  "Unconsumed capability maps must not masquerade as feature enforcement",
);

const { properties: wasteRuntime, modules: wasteModules } = await resolveRuntime("wasteServer");
const wasteProfile = SERVICE.DefaultDataReleaseService.initializationProfiles().wasteFoundation;
const rulesWorkflow = registrationPackages("rulesApi").find(
  ({ code }) => code === "rulesApi:rulesPolicyApproval",
);
assert.equal(rulesWorkflow?.required, true);
assert.equal(rulesWorkflow.targetModule, "workflow");
assert.equal(rulesWorkflow.targetServer, "processServer",
  "Rules Engine activation routes the approval workflow to the Process owner");
const wastePackages = ["wasteCore", "eWaste", "circa.ewaste"].flatMap(registrationPackages);
const demoRelease = /enterprise-reference|sample-enterprises|wasteCore:core-reference|sample-profile-addresses/;
for (const pack of [...loyaltyPackages, ...wastePackages]) {
  assert.equal(pack.required && demoRelease.test(pack.code), false, pack.code);
}
assert.equal(
  wasteRuntime.servers.default.endpoint.httpPort,
  4370,
  "wasteServer must own the Waste runtime endpoint",
);
assert.equal(
  wasteRuntime.apiExposure.categories.schemaApi.enabled,
  true,
  "wasteServer must expose Schema Workbench for standalone BackOffice inspection",
);
for (const moduleName of ["waste", "eWaste", "circa.ewaste"]) {
  assert(
    wasteModules.includes(moduleName),
    `wasteServer must activate the selected ${moduleName} module`,
  );
}
assert.equal(wasteRuntime.waste.accelerator, undefined);
assert.equal(wasteRuntime.waste.projectOverlay, undefined);
assert.deepEqual(
  wasteProfile.steps[0].releaseCodes,
  [
    "wasteMaterial:core-v001",
    "eWaste:core-reference",
  ],
  "Framework core references must remain independent of optional demo policy",
);
assert.deepEqual(
  wasteProfile.steps[1],
  { dataType: "sample", releaseCodes: ["circa.ewaste:waste-policy"] },
  "The selected Circa demo policy must use an explicit separate sample step",
);

assert.deepEqual(
  wasteRuntime.servers.location.endpoint,
  wasteRuntime.servers.waste.endpoint,
  "Location and Waste must resolve to the same Operational listener",
);
assert.equal(
  wasteRuntime.servers.profile.remoteOnly,
  true,
  "The co-hosted Location capability reaches Profile on Platform",
);
assert.equal(
  wasteModules.includes("locationCore"),
  true,
  "Location explicitly selects its semantic place owner",
);
assert.deepEqual(
  wasteRuntime.data.dataReleases.contributions.find(source => source.moduleName === "wasteCollection"),
  { moduleName: "wasteCollection", sections: ["collection-capabilities"] },
  "The Waste receiver must expose collection capabilities to its co-hosted Location owner",
);
const wastePolicy = require("../modules/circa.ewaste/data/manifest.json")
  .sections["waste-policy"];
assert.equal(wastePolicy.destinationRole, "WASTE");
assert.equal(wastePolicy.dataType, "sample");
assert.equal(wastePolicy.selectionPolicy, "EXPLICIT");



// Application preparation must have a concrete connection for each destination.
for (const pack of circaPackages) {
  assert(
    moduleConfiguration(platformRuntime, pack.targetServer).abstractEndpoint,
    `Missing Circa preparation connection: ${pack.targetServer}`,
  );
}
assert.deepEqual(
  platformRuntime.servers.wasteServer,
  platformRuntime.servers.waste,
);
assert.equal(platformRuntime.servers.wasteServer.endpoint.httpPort, 4370);

});

test("Platform offers owner access definitions separately from startup and assignments", async () => {
  await resolveRuntime("platformServer");
  const imports = SERVICE.DefaultDataReleaseService;
  const catalogue = imports.discoverReleases("init");
  const profiles = imports.ownedInitializationProfiles();
  const startup = new Set(Object.values(profiles).filter(profile => profile.startup)
    .flatMap(profile => profile.steps.flatMap(step => step.releaseCodes)));
  const roots = [
    "checkoutCore:enterpriseSpendingAccessRoles",
    "commercialAgreement:permissionCatalogue",
    "wasteImpact:carbonEvidencePermission",
  ].map(code => {
    const matches = catalogue.filter(entry => entry.releaseCode === code);
    assert.equal(matches.length, 1, code);
    const [entry] = matches;
    assert.equal(entry.selectionPolicy, "EXPLICIT");
    assert.equal(entry.destinationRole, "PLATFORM");
    assert.equal(imports.validateDestination(entry), true);
    assert.equal(NODICS.getActiveModules().includes(entry.moduleName), false);
    assert.equal(startup.has(code), false);
    return entry;
  });
  const plan = imports.resolvePrerequisiteReleases(roots, "init", CONFIG.get("defaultTenant"));
  const checkout = plan.releases.filter(release => release.moduleName === "checkoutCore");
  assert.deepEqual(checkout.map(release => release.sectionCode), [
    "enterpriseSpendingPermission", "enterpriseSpendingAccessGroups", "enterpriseSpendingAccessRoles",
  ]);
  for (const release of plan.releases) {
    assert.equal(imports.validateDestination(release), true);
    for (const target of imports.releaseDestinationTargets(release)) {
      assert.equal(target.moduleName, "profile");
      assert(["permission", "userGroup", "enterpriseRole"].includes(target.schemaName), target.schemaName);
    }
  }
});
