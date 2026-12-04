/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";

/**
 * @layer test
 * @override Extend the owner’s test scenarios with project-specific cases and retain the existing assertions.
 * @module test/configurationInheritanceContract @description Protects project default activation, deployment overrides and configuration ownership. @owner nodics.kickoff */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const {
  loadRuntime,
  applicationProfile,
  frameworkRoot,
  activeModuleNames,
  corsOrigins,
  cacheConfiguration,
  databaseConfiguration,
  reviewedReceiverApproval,
} = require("./helpers/configuration");
const coreProperties = require("../modules/kickoffCore/config/properties");
const metadata = require("../modules/kickoffCore/package.json");
const dockerLocalAvailable = fs.existsSync(path.join(__dirname, "../envs/kickoffDockerLocal/package.json"));
const environment = "kickoffLocal";

require("node:test")(
  "Native Circa settings follow the existing runtime selections and preserve Waste-only overrides",
  () => {
    for (const server of [
      "platformServer", "processServer", "commerceServer", "commerceStagedServer",
      "wcmsStagedServer", "wcmsOnlineServer", "wasteServer",
    ]) {
      const runtime = loadRuntime(server, "kickoffLocal");
      const ownsWaste = server === "wasteServer";
      assert.equal(activeModuleNames(runtime).includes("eWaste"), ownsWaste, server);
      assert.equal(runtime.eWaste?.journey?.arrivalRadiusMetres, ownsWaste ? 50 : undefined, server);
      assert.equal(runtime.eWaste?.journey?.arrivalRadiusOverrideMetres, ownsWaste ? null : undefined, server);
      assert.equal(runtime.eWaste?.marketplace?.storeCode, ownsWaste ? null : undefined, server);
      if (ownsWaste) {
        const { circaMarketplace } = require("../modules/circa.ewaste/data/sample-v001/marketplace-binding/records/circaEWasteMarketplaceBindingData");
        assert.equal(circaMarketplace.storeCode, "circaMainStore");
      }
      assert.equal(runtime.profileExternalIdentity?.applications?.["circa.ewaste"], undefined, server);
      assert.equal(runtime.eWaste?.outcomeCommunication?.detailLinks?.TELEGRAM?.url, ownsWaste ? null : undefined, server);
      assert.equal(runtime.eWaste?.marketplace?.digitalOwnership?.qualified, ownsWaste ? null : undefined, server);
    }
  },
);

require("node:test")(
  "Only Waste loads the eWaste impact chain and the retained profile selects it",
  async () => {
    const dispatcher = require(path.join(frameworkRoot,
      "nodics.waste/modules/wasteImpact/src/service/defaultWasteImpactCalculationService"));
    const { circa_CIRCA_EWASTE_ESTIMATE } = require("../modules/circa.ewaste/data/sample-v001/waste-policy/records/eWasteImpactProfileData");
    const { circaWasteImpactProviderPolicy } = require("../modules/circa.ewaste/data/sample-v001/impact-provider-policy/records/circaWasteImpactProviderPolicyData");
    const profile = { ...circa_CIRCA_EWASTE_ESTIMATE, ...circaWasteImpactProviderPolicy };
    const effective = loadRuntime("wasteServer", environment);
    const expected = effective.wasteImpact.providerProfiles[profile.metadata.providerProfile];
    const globals = { CONFIG: global.CONFIG, SERVICE: global.SERVICE };
    try {
      global.CONFIG = { get: (key) => effective[key] };
      assert.equal(effective.wasteImpact.calculation.providerProfile, null);
      global.SERVICE = { DefaultWastePersistenceService: {
        list: async (schema, request, query, limit) => {
          assert.deepEqual([schema, request.tenant, query, limit],
            ["wasteImpactProfile", "default", { code: profile.code }, 2]);
          return [profile];
        },
      } };
      const settings = await dispatcher.settingsForStoredProfile({ tenant: "default" }, {
        profileCode: profile.code, revision: profile.revision, providerProfile: profile.metadata.providerProfile,
      });
      for (const key of ["providerService", "fallbackProviderServices", "timeoutMs", "failureMode"])
        assert.deepEqual(settings[key], expected[key], key);
    } finally {
      Object.assign(global, globals);
    }
    assert.equal(effective.copilot.providers.adapters.openai.credential.mode, "SECRET_REFERENCE");
    for (const server of ["commerceServer", "commerceStagedServer", "platformServer", "wcmsStagedServer"]) {
      assert.equal(loadRuntime(server, environment).wasteImpact, undefined, server);
    }
  },
);

require("node:test")(
  "Local Loyalty uses the exact signed reservation and evidence Sample",
  () => {
    const owner = require(path.join(
      frameworkRoot, "nodics.loyalty/modules/loyaltyWallet/config/properties",
    )).loyalty.reservationDecisions;
    const declared = require("../envs/kickoffLocal/commerceServer/config/properties").loyalty;
    const effective = loadRuntime("commerceServer", "kickoffLocal");
    assert.equal(declared?.reservationDecisions, undefined);
    assert.equal(declared?.api, undefined);
    assert.deepEqual(owner.callers, []);
    assert.deepEqual(effective.loyalty.reservationDecisions, owner);
    assert.equal(effective.loyalty?.api?.readEvidence, undefined);
    const sample = reviewedReceiverApproval("commerceReceiverApprovals");
    assert.equal(sample.tenant, "default");
    assert.deepEqual(sample.receiver, {
      project: "nodics.kickoff", environment: "kickoffLocal", server: "commerceServer",
    });
    const policies = sample.policies.filter(policy => policy.moduleName === "loyaltyWallet");
    const commerce = effective.runtimeIdentity;
    const tokens = require(path.join(frameworkRoot,
      "nodics.foundation/modules/nAuth/src/service/identity/defaultServiceTokenService"));
    assert.deepEqual(policies.find(policy => policy.scopeCode === "reservationDecisions").entries, [{
      tenant: "default", entCode: "default", serviceId: "apiAdmin",
      projectCode: commerce.projectCode, environmentCode: commerce.environmentCode,
      serverCode: commerce.serverCode, instanceCode: commerce.instanceCode,
      assignmentCode: tokens.runtimeDeploymentGrantCode(commerce.environmentCode, commerce.serverCode),
    }]);
    const readEntries = [
      ["wasteServer", "GREENPERKS_ONLINE"],
      ["commerceServer", "GREENPERKS_RETAIL"],
      ["commerceServer", "GREENPERKS_ONLINE"],
    ].map(([serverCode, enterpriseCode]) => ({
      tenant: "default", principalEnterpriseCode: "default", enterpriseCode, serviceId: "apiAdmin",
      projectCode: commerce.projectCode, environmentCode: commerce.environmentCode, serverCode,
      instanceCode: require(`../envs/kickoffLocal/${serverCode}/package.json`).nodics.runtimeIdentity.instanceCode,
      assignmentCode: tokens.runtimeDeploymentGrantCode(commerce.environmentCode, serverCode),
    }));
    assert.deepEqual(policies.find(policy => policy.scopeCode === "readEvidence").entries, readEntries);
    for (const server of ["commerceStagedServer", "wasteServer", "platformServer"]) {
      assert.deepEqual(loadRuntime(server).loyalty?.reservationDecisions?.callers || [], [], server);
    }

  },
);

require("node:test")(
  "Native runtimes inherit owner precision without retired marketplace reversal selections",
  () => {
    const local = require("../envs/" + environment + "/config/properties");
    for (const server of ["commerceServer", "commerceStagedServer", "platformServer", "wasteServer", "wcmsStagedServer"]) {
      const profile = require(`../envs/${environment}/${server}/config/properties`).eWaste || local.eWaste || {};
      assert.equal(profile.catalogue, undefined);
      if (!profile.marketplace) continue;
      for (const key of [
        "rewardScale",
        "carbonScale",
        "refundsEnabled",
        "catalogueDiscovery",
        "couponCarbonMode",
        "carbonRewardTypeCode",
      ])
        assert.equal(Object.hasOwn(profile.marketplace, key), false, key);
      assert.equal(
        profile.marketplace.listingPresentation?.warehouseName,
        undefined,
      );
    }
    const effective = loadRuntime("wasteServer", environment);
    for (const key of ["rewardScale", "carbonScale", "refundsEnabled"])
      assert.equal(
        Object.hasOwn(effective.eWaste.marketplace, key),
        false,
        key,
      );
  },
);

require("node:test")(
  "Digital bundle listings use approved owner data without runtime-wide enablement",
  () => {
    const owner = require(
      path.join(
        frameworkRoot,
        "nodics.commerce/modules/digitalCommerce/modules/digitalCore/config/properties",
      ),
    );
    assert.equal(owner.digitalCore.bundleListings.enabled, undefined);
    for (const server of ["commerceServer", "commerceStagedServer"]) {

      assert.equal(
        loadRuntime(server, environment).digitalCore.bundleListings.enabled,
        undefined,
        `${server}/${environment}`,
      );
    }
  },
);

require("node:test")(
  "Engagement resolves Profile communication destinations without widening other deployments",
  () => {
    const engagement = loadRuntime("processServer", "kickoffLocal");
    assert.equal(
      engagement.runtimeIdentity.remoteModules.includes("profile"),
      true,
    );
  },
);

require("node:test")(
  "Local Waste may prepare a verified Profile channel handoff without widening siblings",
  () => {
    assert.equal(
      loadRuntime(
        "wasteServer",
        "kickoffLocal",
      ).runtimeIdentity.remoteModules.includes("commsApi"),
      true,
    );
  },
);

require("node:test")(
  "Knowledge runtimes include governance without enabling unrelated sibling runtimes",
  () => {
    const platform = loadRuntime("platformServer", "kickoffLocal");
    assert.equal(platform.dynamoEnabled, true);
    assert.equal(activeModuleNames(platform).includes("dynamo"), true);
    assert.equal(platform.runtimePropertyGovernance.persistence.enabled, true);
    for (const server of [
      "commerceServer",
      "commerceStagedServer",
      "wasteServer",
      "wcmsStagedServer",
      "wcmsOnlineServer",
      "processServer",
    ]) {
      const sibling = loadRuntime(server, "kickoffLocal");
      assert.equal(sibling.dynamoEnabled, false);
      assert.equal(
        activeModuleNames(sibling).includes("dynamo"),
        server === "wasteServer",
      );
      if (server === "wasteServer") {
        assert.equal(
          sibling.runtimePropertyGovernance.persistence.enabled,
          true,
        );
        assert.deepEqual(
          sibling.copilot.knowledge.sourceRegistry.definitions,
          [],
        );
      } else {
        assert.notEqual(
          sibling.runtimePropertyGovernance?.persistence?.enabled,
          true,
          server + " must not opt into persistence without its owner",
        );
      }
    }

  },
);

require("node:test")(
  "WCMS Online discovers the canonical Axis composition policy without activating Axis",
  () => {
    const projection = require(
      path.join(
        frameworkRoot,
        "nodics.foundation/modules/nConfig/src/service/defaultDeploymentConfigurationProjectionService",
      ),
    );
    const result = projection.read({
      projectRoot: path.resolve(__dirname, ".."),
      frameworkRoot,
      environment: "kickoffLocal",
      server: "wcmsOnlineServer",
    });
    const source = require(
      path.join(
        frameworkRoot,
        "nodics.platform/modules/axis/config/properties",
      ),
    );
    assert.deepEqual(
      result.properties.cms.publication.baselines.axis,
      source.cms.publication.baselines.axis,
    );
    assert.equal(result.properties.cms.publication.runtimeRole, "ONLINE");
    assert.equal(result.properties.cms.runtimeRoleProfiles, undefined);
    assert.equal(result.properties.axis, undefined);
    assert.equal(result.modules.includes("axis"), false);
    assert.equal(result.modules.includes("profile"), false);
    assert.deepEqual(
      result.properties.runtimeIdentity,
      {
        ...require("../envs/kickoffLocal/wcmsOnlineServer/package.json").nodics.runtimeIdentity,
        projectCode: "nodics.kickoff",
        environmentCode: "kickoffLocal",
        serverCode: "wcmsOnlineServer",
      },
    );
    const configuration = require(
      path.join(
        frameworkRoot,
        "nodics.foundation/modules/nConfig/src/service/DefaultFrameworkInitializerService",
      ),
    );
    const previous = global.NODICS;
    try {
      global.NODICS = undefined;
      const offline = configuration.readDeploymentConfiguration({
        projectRoot: path.resolve(__dirname, ".."),
        frameworkRoot,
        environmentCode: "kickoffLocal",
        serverCode: "wcmsOnlineServer",
      });
      assert.deepEqual(
        offline.cms.publication.baselines.axis,
        source.cms.publication.baselines.axis,
      );
      const disabled = configuration.readDeploymentConfiguration({
        projectRoot: path.resolve(__dirname, ".."),
        frameworkRoot,
        environmentCode: "kickoffLocal",
        serverCode: "wcmsOnlineServer",
        inheritedProperties: {
          cms: {
            publication: {
              baselines: {
                axis: {
                  employeeCompositionPaths: { $config: "replace", value: [] },
                },
              },
            },
          },
        },
      });
      assert.deepEqual(
        disabled.cms.publication.baselines.axis.employeeCompositionPaths,
        [],
      );
      assert.equal(global.NODICS, undefined);
    } finally {
      global.NODICS = previous;
    }
  },
);

require("node:test")(
  "Native inherits nConfig's explicit private capture launch attestation",
  () => {
    const selected = { NODICS_PRIVATE_CAPTURE_QUALIFIED: "true" };
    for (const server of [
      "platformServer",
      "processServer",
      "commerceServer",
    ]) {
      const policy = loadRuntime(server, "kickoffLocal", selected).log
        .requestPrivacy;
      assert.equal(policy.qualified, true);
      assert.equal(policy.captureMode, "disabled");
      assert.equal(
        loadRuntime(server, "kickoffLocal", {
          NODICS_ENTERPRISE_ONBOARDING_ENABLED: "true",
          NODICS_PRIVATE_CAPTURE_QUALIFIED: "false",
        }).log.requestPrivacy.qualified,
        false,
      );
    }
    assert.equal(
      loadRuntime("platformServer", "kickoffLocal", {
        NODICS_ENTERPRISE_ONBOARDING_ENABLED: "true",
      }).log.requestPrivacy.qualified,
      false,
    );
  },
);

require("node:test")(
  "Local enterprise setup inspection and continuation qualifications remain independent",
  () => {
    const flags = {
      inspectionQualified: "NODICS_ENTERPRISE_SETUP_INSPECTION_QUALIFIED",
      privateGuardsQualified: "NODICS_ENTERPRISE_SETUP_PRIVACY_QUALIFIED",
      resumeQualified: "NODICS_ENTERPRISE_SETUP_RESUME_QUALIFIED",
    };
    const unset = Object.fromEntries(
      Object.values(flags).map((name) => [name, "false"]),
    );
    const policy = (environment) =>
      loadRuntime("platformServer", "kickoffLocal", environment)
        .enterpriseManagement.setupContinuation;
    const baseline = policy({
      ...unset,
      NODICS_ENTERPRISE_ONBOARDING_ENABLED: "true",
    });
    for (const key of Object.keys(flags)) assert.equal(baseline[key], false);
    for (const [key, name] of Object.entries(flags)) {
      const selected = policy({ ...unset, [name]: "true" });
      for (const other of Object.keys(flags))
        assert.equal(selected[other], other === key);
    }
    const all = Object.fromEntries(
      Object.values(flags).map((name) => [name, "true"]),
    );
    const qualified = policy(all);
    for (const key of Object.keys(flags)) assert.equal(qualified[key], true);
    assert.equal(
      loadRuntime("platformServer", "kickoffLocal", all).enterpriseManagement
        .registration.enabled,
      false,
      "Setup qualification does not enable registration",
    );
    for (const server of [
      "commerceServer",
      "wasteServer",
    ]) {
      const sibling = loadRuntime(server, "kickoffLocal", all)
        .enterpriseManagement?.setupContinuation;
      for (const key of Object.keys(flags))
        assert.notEqual(sibling?.[key], true, server + ": " + key);
    }

  },
);

require("node:test")(
  "Local recovery API exposure is selected on Platform and remains opt-in",
  () => {
    const server = require("../envs/kickoffLocal/platformServer/config/properties");
    assert.equal(server.apiExposure?.categories?.profileEmployeeRecovery, undefined);
    const enabled = { NODICS_EMPLOYEE_RECOVERY_ENABLED: "true", NODICS_ENTERPRISE_ONBOARDING_ENABLED: "false" };
    const disabled = { NODICS_EMPLOYEE_RECOVERY_ENABLED: "false", NODICS_ENTERPRISE_ONBOARDING_ENABLED: "true" };
    assert.equal(
      loadRuntime("platformServer", "kickoffLocal", enabled).apiExposure
        .categories.profileEmployeeRecovery.enabled,
      true,
    );
    assert.equal(
      loadRuntime("platformServer", "kickoffLocal", disabled).apiExposure
        .categories.profileEmployeeRecovery.enabled,
      false,
    );
    {
      const name = "commerceServer";

      assert.notEqual(
        loadRuntime(name, environment, enabled).apiExposure?.categories
          ?.profileEmployeeRecovery?.enabled,
        true,
      );
    }
  },
);

require("node:test")(
  "Local read-only identity assessment does not qualify or activate identity mutations",
  () => {
    const selected = { NODICS_IDENTITY_ASSESSMENT_ENABLED: "true" };
    const local = loadRuntime("platformServer", "kickoffLocal", selected);
    assert.equal(local.identityGovernance.migration.assessment.enabled, true);
    assert.equal(
      local.enterpriseManagement.registration.inventoryQualified,
      false,
    );
    assert.equal(
      local.enterpriseManagement.registration.assignmentClaimIndexQualified,
      false,
    );
    assert.equal(local.profileEmployeeRecovery.credentialWriteQualified, false);
    assert.equal(
      loadRuntime("platformServer", "kickoffLocal", {
        NODICS_IDENTITY_ASSESSMENT_ENABLED: "false",
      }).identityGovernance.migration.assessment.enabled,
      false,
    );

  },
);

require("node:test")(
  "Retired bootstrap launch input cannot qualify identity review or registration",
  () => {
    const flag = "NODICS_LOCAL_BOOTSTRAP_IDENTITY_REVIEW_ENABLED";
    const selected = { [flag]: "true" };
    const local = loadRuntime("platformServer", "kickoffLocal", selected);
    assert.equal(
      local.identityGovernance.migration.assessment.bootstrapReview.enabled,
      false,
    );
    assert.equal(local.identityGovernance.migration.assessment.enabled, false);
    assert.equal(
      local.enterpriseManagement.registration.inventoryQualified,
      false,
    );
    assert.equal(
      local.enterpriseManagement.registration.assignmentClaimIndexQualified,
      false,
    );
    assert.equal(local.profileEmployeeRecovery.inventoryQualified, false);
    assert.equal(local.profileEmployeeRecovery.credentialWriteQualified, false);
    assert.equal(
      loadRuntime("platformServer", "kickoffLocal", { [flag]: "false" })
        .identityGovernance.migration.assessment.bootstrapReview.enabled,
      false,
    );
    {
      const server = "processServer";

      assert.notEqual(
        loadRuntime(server, environment, selected).identityGovernance?.migration
          ?.assessment?.bootstrapReview?.enabled,
        true,
      );
    }
  },
);

require("node:test")(
  "Local registration prerequisites require separate installed-owner attestations",
  () => {
    const flags = {
      inventoryQualified: "NODICS_REGISTRATION_INVENTORY_QUALIFIED",
      assignmentClaimIndexQualified:
        "NODICS_REGISTRATION_CLAIM_INDEX_QUALIFIED",
    };
    const unset = Object.fromEntries(
      Object.values(flags).map((name) => [name, "false"]),
    );
    for (const [key, flag] of Object.entries(flags)) {
      const selected = { ...unset, [flag]: "true" };
      const local = loadRuntime("platformServer", "kickoffLocal", selected);
      for (const other of Object.keys(flags))
        assert.equal(
          local.enterpriseManagement.registration[other],
          other === key,
        );
      assert.equal(local.enterpriseManagement.registration.enabled, false);
      assert.equal(local.profileEmployeeRecovery.inventoryQualified, false);
      assert.equal(
        local.profileEmployeeRecovery.credentialWriteQualified,
        false,
      );
      assert.equal(
        local.enterpriseManagement.memberships.inventoryQualified,
        false,
      );

    }
  },
);

require("node:test")(
  "Local Platform explicitly delegates only its registration Communication operations",
  () => {
    const local = loadRuntime("platformServer", "kickoffLocal");
    const identity = require("../envs/kickoffLocal/platformServer/package.json")
      .nodics.runtimeIdentity;
    assert.equal(
      identity.remoteModules.filter((name) => name === "commsApi").length,
      1,
    );
    assert.equal(activeModuleNames(local).includes("commsApi"), false);
    assert.deepEqual(
      local.profile.tenantProvisioning.runtimeRemoteModuleExtensions,
      [],
    );
    {
      const server = "commerceServer";

      const runtime = loadRuntime(server, environment);
      assert.deepEqual(
        runtime.profile.tenantProvisioning.runtimeRemoteModuleExtensions || [],
        [],
      );
    }
  },
);

require("node:test")(
  "Local Commerce delegates reward payment only to its remote Loyalty owner",
  () => {
    const runtime = loadRuntime("commerceServer", "kickoffLocal");
    assert.equal(
      runtime.runtimeIdentity.remoteModules.filter(
        (name) => name === "loyaltyApi",
      ).length,
      1,
    );
    assert.equal(activeModuleNames(runtime).includes("loyaltyApi"), true);
  },
);

require("node:test")(
  "Local employee review selects only its existing Process owner declaration without qualifying Profile or other deployments",
  () => {
    const { moduleConfiguration } = require("./helpers/configuration");
    const local = loadRuntime("processServer", "kickoffLocal");
    assert.equal(local.process.runtime.internalStarts.enabled, undefined);
    assert.deepEqual(local.process.runtime.internalStarts.allowedDefinitions, []);
    const authored = require("../envs/kickoffLocal/processServer/config/properties");
    assert.equal(authored.process?.runtime?.internalStarts, undefined);
    const approval = reviewedReceiverApproval("processWorkflowReceiverApprovals").policies.find(row => row.scopeCode === "ownedStarts");
    assert.equal(approval.moduleName, "workflow");
    assert.deepEqual(approval.entries, ["profileEmployeeApplicationReview"]);
    assert.equal(
      local.process.runtime.internalStarts.permission,
      "process.instance.start.internal",
    );
    assert.equal(local.process.runtime.internalRetirements.enabled, false);
    const action = "profile.applyEmployeeApplicationDecision";
    assert.equal(
      reviewedReceiverApproval("processWorkflowActionApprovals").policies[0].entries.filter(
        (key) => key === action,
      ).length,
      1,
    );
    assert.equal(authored.process?.actionAdapters, undefined);
    assert.equal(
      local.process.actionAdapters.definitions[action],
      undefined,
      "Remote owner declarations must not be copied into Process",
    );
    assert.equal(activeModuleNames(local).includes("profile"), false);
    assert.ok(
      require("../envs/kickoffLocal/processServer/package.json").nodics.runtimeModuleRoots.includes(
        "nodics.platform",
      ),
      "Remote Profile action declarations require their discovery root without activation",
    );
    assert.equal(
      local.process.remoteActions.targets.profile,
      undefined,
    );
    assert.equal(
      moduleConfiguration(local, "profile").abstractEndpoint.httpPort,
      4300,
    );
    const declaration = require(
      path.join(
        frameworkRoot,
        "nodics.platform/modules/profile/config/properties",
      ),
    ).process.actionAdapters.definitions[action];
    assert.equal(declaration.remote.moduleName, "profile");
    assert.deepEqual(declaration.remote.targetAuthority, { publication: "OPERATIONAL" });
    assert.equal(declaration.remote.runtimeRole, undefined);
    assert.equal(declaration.remote.requiresCompletedTask, true);
    assert.equal(
      declaration.remote.apiName,
      "/enterprise-access/applications/process-decision",
    );

    const platform = loadRuntime("platformServer", "kickoffLocal");
    assert.equal(platform.enterpriseManagement.registration.enabled, false);
    assert.equal(
      platform.enterpriseManagement.registration.inventoryQualified,
      false,
    );
    assert.equal(
      platform.enterpriseManagement.registration.assignmentClaimIndexQualified,
      false,
    );
    assert.equal(
      platform.enterpriseManagement.applications.review.enabled,
      false,
    );
    assert.equal(
      platform.profileEmployeeRecovery.credentialWriteQualified,
      false,
    );
  },
);

require("node:test")(
  "Local tenant provisioning selects all consumers but exposes only the Profile owner",
  () => {
    const enabled = { NODICS_TENANT_PROVISIONING_ENABLED: "true", NODICS_ENTERPRISE_ONBOARDING_ENABLED: "false" };
    const disabled = { NODICS_TENANT_PROVISIONING_ENABLED: "false", NODICS_ENTERPRISE_ONBOARDING_ENABLED: "true" };
    for (const name of [
      "platformServer",
      "commerceServer",
      "processServer",
      "wasteServer",
    ]) {
      const selected = loadRuntime(name, "kickoffLocal", enabled);
      assert.equal(selected.profile.tenantProvisioning.enabled, true);
      assert.equal(
        selected.profile.tenantProvisioning.allowInsecureLoopback,
        undefined,
      );
      assert.equal(
        loadRuntime(name, "kickoffLocal", disabled).profile.tenantProvisioning
          .enabled,
        false,
      );
      assert.equal(
        selected.apiExposure?.categories?.profileTenantProvisioning?.enabled ===
          true,
        name === "platformServer",
      );
    }
    const local = loadRuntime("platformServer", "kickoffLocal", enabled);

  },
);

require("node:test")(
  "Platform preparation and isolated probes leave knowledge selection to runtime governance",
  () => {
    const { execFileSync } = require("node:child_process");
    const registry = require(
      path.join(
        frameworkRoot,
        "nodics.copilot/modules/copilotKnowledge/src/service/defaultCopilotKnowledgeSourceRegistryService",
      ),
    );
    const variables = { NODICS_COPILOT_AXIS_KNOWLEDGE_ENABLED: "false" };
    const probe = loadRuntime("platformServer", environment, variables)
      .copilot.knowledge.sourceRegistry;
    const expected = probe?.definitions || [];
    const prepared = JSON.parse(
      execFileSync(
        process.execPath,
        [
          "-e",
          `
    const path = require('node:path');
    const options = JSON.parse(process.argv[1]);
    const prepare = require(path.join(options.frameworkRoot, 'nodics.foundation/modules/nTooling/test/helpers/projectRuntimePreparation.cjs'));
    (async () => {
    for (const server of ['commerceServer', 'wasteServer', 'platformServer']) await prepare({...options, server});
    const settings = CONFIG.get('copilot').knowledge.sourceRegistry;
    process.stdout.write(JSON.stringify(settings?.definitions || []));
    })().catch(error => { console.error(error); process.exitCode = 1; });
  `,
          JSON.stringify({
            projectRoot: path.resolve(__dirname, ".."),
            frameworkRoot,
            environment,
          }),
        ],
        {
          encoding: "utf8",
          timeout: 30000,
          env: {
            PATH: process.env.PATH,
            HOME: process.env.HOME,
            ...variables,
          },
        },
      ),
    );
    assert.deepEqual(
      prepared,
      expected,
      "Prepared registry must match the isolated configuration probe",
    );
    assert.deepEqual(
      prepared,
      [],
      "Module activation must not select knowledge sources",
    );
  },
);

require("node:test")(
  "Local Process resolves its complete remote action inventory without activating Profile",
  () => {
    const { execFileSync } = require("node:child_process");
    const [approval] = reviewedReceiverApproval("processWorkflowActionApprovals").policies;
    const result = JSON.parse(
      execFileSync(
        process.execPath,
        [
          "-e",
          `
    const path = require("node:path");
    const options = JSON.parse(process.argv[1]);
    (async () => {
    await require(path.join(options.frameworkRoot, "nodics.foundation/modules/nTooling/test/helpers/projectRuntimePreparation.cjs"))(options);
    const registry = require(path.join(options.frameworkRoot, "nodics.process/modules/workflow/src/service/operation/defaultProcessActionAdapterRegistryService"));
    process.stdout.write(JSON.stringify({
      profileActive: NODICS.getActiveModules().includes("profile"),
      actions: registry.deployedActions(options.approval).map(action => registry.actionKey(action))
    }));
    })().catch(error => { console.error(error); process.exitCode = 1; });
  `,
          JSON.stringify({
            projectRoot: path.resolve(__dirname, ".."),
            frameworkRoot,
            environment: "kickoffLocal",
            server: "processServer",
            approval,
          }),
        ],
        { encoding: "utf8" },
      ),
    );
    assert.equal(result.profileActive, false);
    assert.deepEqual(result.actions, approval.entries);
    assert.ok(
      result.actions.includes("profile.applyEmployeeApplicationDecision"),
    );
    assert.ok(result.actions.includes("cms.applyPublicationDecision"));
  },
);

require("node:test")("Local Waste inherits disabled startup ingestion and retains explicit extension", () => {
  const bindings = require(path.join(frameworkRoot, "nodics.foundation/modules/nConfig/src/service/defaultConfigurationBindingService"));
  const local = require("../envs/kickoffLocal/wasteServer/config/properties").copilot;
  assert.equal(local.knowledge, undefined);
  assert.equal(require("../envs/kickoffLocal/config/properties").copilot, undefined);
  const { copilot } = loadRuntime("wasteServer", "kickoffLocal");
  assert.equal(copilot.knowledge.ingestion.enabled, false);
  assert.equal(copilot.knowledge.ingestion.ingestOnStart, false);
  const later = bindings.merge({ copilot }, { copilot: { knowledge: { ingestion: { enabled: true, ingestOnStart: true } } } });
  assert.equal(later.copilot.knowledge.ingestion.enabled, true);
  assert.equal(later.copilot.knowledge.ingestion.ingestOnStart, true);
});

require("node:test")(
  "Native Platform inherits Knowledge defaults and ignores retired launch selectors",
  () => {
    const bindings = require(
      path.join(
        frameworkRoot,
        "nodics.foundation/modules/nConfig/src/service/defaultConfigurationBindingService",
      ),
    );
    const environment = "kickoffLocal";
    const runtime = loadRuntime("platformServer", environment, {
      NODICS_COPILOT_KNOWLEDGE_ENABLED: "true",
      NODICS_COPILOT_KNOWLEDGE_INGEST_ON_START: "true",
      NODICS_COPILOT_AXIS_KNOWLEDGE_ENABLED: "true",
      NODICS_COPILOT_AXIS_SOURCE_CODE_ENABLED: "true",
      NODICS_COPILOT_AXIS_ROOT: "/external-knowledge-not-read/axis",
    });
    assert.equal(runtime.copilot.core.environment, environment);
    const knowledge = runtime.copilot.knowledge;
    assert.equal(knowledge.ingestion.enabled, false);
    assert.equal(knowledge.ingestion.ingestOnStart, false);
    assert.deepEqual(knowledge.sourceRegistry.definitions, []);
    assert.equal(knowledge.repositoryRoots.framework, frameworkRoot);
    assert.equal(knowledge.repositoryRoots.project, path.resolve(__dirname, ".."));
    assert.equal(knowledge.repositoryRoots["nodics.axis"], undefined);
    const ownerCore = require(
      path.join(
        frameworkRoot,
        "nodics.copilot/modules/copilotCore/config/properties",
      ),
    ).copilot.core;
    assert.equal(
      require("../envs/kickoffLocal/platformServer/config/properties").copilot.core?.environment,
      undefined,
    );
    assert.equal(
      bindings.resolve(
        bindings.merge(
          ownerCore,
          require("../envs/kickoffLocal/platformServer/config/properties").copilot.core,
        ),
        {},
        {
          environmentCode: "unrelatedDeployment",
        },
      ).environment,
      "unrelatedDeployment",
    );
    assert.equal(
      JSON.stringify(require("../envs/kickoffLocal/platformServer/config/properties").copilot).includes("envs/kickoffLocal"),
      false,
    );
    assert.equal(
      require("../envs/kickoffLocal/config/properties").tooling?.acceptance?.browserValidation,
      undefined,
      "The non-runtime tooling owner supplies browser-validation defaults",
    );
    const toolingOwner = require(path.join(frameworkRoot, "nodics.foundation/modules/nTooling/config/properties"));
    assert.equal(toolingOwner.tooling.acceptance.browserValidation.enabled, false);
  },
);

require("node:test")(
  "Editorial inherits the operational Workflow peer and its deployment coordinates",
  () => {
    const { moduleConfiguration } = require("./helpers/configuration");
    const runtime = loadRuntime("wcmsStagedServer", environment);
    assert.equal(runtime.editorial.workflow.processBaseUrl, undefined);
    assert.equal(runtime.editorial.workflow.processConnectionName, undefined);
    const process = loadRuntime("processServer", environment);
    assert.ok(activeModuleNames(process).includes("workflow"));
    assert.equal(process.runtimeRole.publication, "OPERATIONAL");
    const peer = moduleConfiguration(runtime, "process");
    assert.equal(peer.abstractEndpoint.httpPort, 4330);
    assert.equal(peer.abstractEndpoint.httpHost, "localhost");
  },
);
const administration = {
  backofficeApplicationInitialization:
    coreProperties.backofficeApplicationInitialization,
  backofficeFunctionalModuleActivationData:
    coreProperties.backofficeFunctionalModuleActivationData,
};

assert.deepEqual(metadata.nodics.owns, ["configuration", "data", "llm"]);
assert.deepEqual(metadata.nodics.runtime, {
  router: false,
  publish: false,
  web: false,
});
assert.equal(
  metadata.nodics.extends,
  undefined,
  "Kickoff Core project defaults must not activate WCMS or Commerce",
);
assert.equal(
  administration.backofficeApplicationInitialization.projectRoot,
  undefined,
);
assert.equal(
  administration.backofficeApplicationInitialization.projectCode,
  undefined,
);
const initializationOwner = require(
  path.join(
    frameworkRoot,
    "nodics.platform/modules/backoffice/config/properties",
  ),
).backofficeApplicationInitialization;
assert.deepEqual(initializationOwner.projectRoot, {
  $config: "path",
  base: "project",
  relative: "",
});
assert.equal(
  initializationOwner.projectCode.$config,
  "env",
  "BackOffice owns project-context mechanics without activating runtime capabilities",
);
assert.equal(
  administration.backofficeApplicationInitialization.target,
  undefined,
);
for (const profile of Object.values(
  administration.backofficeApplicationInitialization.profiles,
)) {
  assert.equal(
    profile.target,
    undefined,
    "Deployment transports stay in the selected environment/server",
  );
}

for (const environment of ["kickoffLocal"]) {
  require("node:test")(
    `${environment} Waste inherits approval and journey defaults without required customer copies`,
    () => {
      const local = require(`../envs/${environment}/config/properties`);
      const server = require(
        `../envs/${environment}/wasteServer/config/properties`,
      );
      assert.equal(
        (server.waste || local.waste)?.projectOverlay,
        undefined,
      );
      assert.equal(server.waste?.accelerator, undefined);

      assert.equal(
        Object.hasOwn(
          (server.waste || local.waste)?.operations ?? {},
          "requireDifferentApprover",
        ),
        false,
      );
      assert.equal(Object.hasOwn(server.eWaste ?? {}, "journeys"), false);
      assert.equal(Object.hasOwn(local.eWaste ?? {}, "journeys"), false);

      const runtime = loadRuntime("wasteServer", environment, {});
      const modules = activeModuleNames(runtime);
      for (const owner of ["wasteCore", "eWaste"]) {
        assert(modules.includes(owner));
        assert(modules.indexOf(owner) < modules.indexOf(environment));
      }
      const defaults = require(
        path.join(
          frameworkRoot,
          "nodics.waste/modules/wasteCore/config/properties",
        ),
      ).waste.operations;
      assert.equal(
        runtime.waste.operations.requireDifferentApprover,
        defaults.requireDifferentApprover,
      );
      assert.equal(server.waste?.operations?.requireScopes, undefined);
      assert.equal(server.waste?.operations?.requireVerification, undefined);
      assert.equal(runtime.waste.operations.requireScopes, undefined);
      assert.equal(runtime.waste.operations.requireVerification, defaults.requireVerification);
      for (const feature of ["wasteMaterialValue", "wasteCarbon"]) {
        assert.equal(Object.hasOwn(server, feature), false);
        assert.equal(runtime[feature].mock.enabled, false);
        assert.equal(runtime[feature].evidence.allowSynthetic, false);
      }
      assert.equal(
        runtime.eWaste.journey.arrivalRadiusMetres,
        50,
      );
      assert.equal(runtime.eWaste.journey.reviewAssignment, undefined);
      assert.equal(server.eWaste?.journey, undefined);
      assert.equal(
        runtime.eWaste.journey.depositInstruction,
        require(path.join(frameworkRoot,
          "nodics.accelerators/modules/waste/modules/eWaste/config/properties")).eWaste.journey.depositInstruction,
      );
      if (environment === "kickoffLocal") {
        assert.equal(Object.hasOwn(runtime.eWaste.application, "enabled"), false);
        assert.equal(runtime.eWaste.outcomeCommunication.enabled, null);
        assert.equal(server.eWaste?.outcomeCommunication, undefined);
        assert.equal(runtime.eWaste.outcomeCommunication.detailLinks.IN_APP.endpointCode, undefined);
      }
      assert.equal(runtime.eWaste.journeys, undefined);
      assert.equal(runtime.waste.projectOverlay, undefined);
      assert.equal(runtime.waste.accelerator, undefined);
    },
  );
}

require("node:test")(
  "Waste ignores the retired Native arrival launch input and inherits the Framework fallback",
  () => {
    const { eWaste } = loadRuntime("wasteServer", "kickoffLocal", { CIRCA_EWASTE_ARRIVAL_RADIUS_METRES: "125" });
    assert.equal(eWaste.journey.arrivalRadiusMetres, 50);
    assert.equal(eWaste.journey.arrivalRadiusOverrideMetres, null);
  },
);

{

  const waste = loadRuntime("wasteServer", environment, {});
  assert.equal(
    require(
      path.join(
        frameworkRoot,
        "nodics.accelerators/modules/waste/modules/eWaste/config/properties",
      ),
    ).eWaste.journey.arrivalRadiusMetres,
    50,
    "The implementing framework owner provides the approved default unless a deployment overrides it",
  );
  assert.equal(
    waste.eWaste.journey.arrivalRadiusMetres,
    50,
    "The reviewed Circa radius is governed data",
  );
  assert.deepEqual(
    waste.copilot.knowledge.sourceRegistry.definitions.map((source) => ({
      code: source.code,
      paths: source.paths,
    })),
    [],
    "Circa must not preselect or replace framework knowledge sources",
  );
  const commerce = loadRuntime("commerceServer", environment);
  const ingestion = waste.copilot.knowledge.ingestion;
  assert.equal(ingestion.enabled, false);
  assert.equal(ingestion.ingestOnStart, false);
  assert.equal(ingestion.startup.environment, environment);
  assert.equal(ingestion.startup.sourceProject, null);
  assert.equal(ingestion.startup.serviceId, "copilot-knowledge-startup");
  assert.equal(ingestion.startup.failOnRejectedFiles, false);
  assert.equal(ingestion.startup.rejectionMessage, null);
  assert.equal(commerce.copilot?.knowledge?.ingestion, undefined);
  assert.deepEqual(
    commerce.fulfillmentCore.customerShipping.methods.map(
      (method) => method.code,
    ),
    [],
    "Native Local inherits the owner empty default until its method catalogue is installed",
  );
  const environmentRoot = path.join(__dirname, "../envs", environment);
  assert(
    Number(metadata.index) >
      Number(require(path.join(environmentRoot, "package.json")).index),
    "Project-owned defaults load after environment identity and before server overrides",
  );
  for (const entry of fs.readdirSync(environmentRoot, {
    withFileTypes: true,
  })) {
    const file = path.join(environmentRoot, entry.name, "config/properties.js");
    if (!entry.isDirectory() || !fs.existsSync(file)) continue;
    const properties = require(file);
    assert.equal(
      (properties.activeModules?.modules || []).includes(
        "kickoffAdministration",
      ),
      false,
      "The synthetic kickoffAdministration module must not be selected",
    );
    if (entry.name !== "platformServer") continue;
    const effective = loadRuntime(entry.name, environment);
    const profiles = Object.fromEntries(
      Object.keys(effective.backofficeApplicationInitialization.profiles)
        .map(code => [code, applicationProfile(effective, code)]),
    );
    for (const code of Object.keys(
      administration.backofficeApplicationInitialization.profiles,
    )) {
      assert.equal(profiles[code].code, code);
      assert(
        profiles[code].owner &&
          profiles[code].siteCode &&
          profiles[code].baselineCode,
      );
      assert(
        profiles[code].target?.connectionName,
        "A shared profile still requires its deployment target",
      );
    }
    assert.equal(
      effective.backofficeFunctionalModuleActivationData.modules[
        "nodics.communication"
      ],
      undefined,
      "Communication package facts come from its registered manifest",
    );
    assert.equal(effective.dataResetProvider.enabled, false);
    assert.equal(effective.dataResetProvider.allowMissingModelServices, false);
    assert.equal(effective.dataResetProvider.environmentAllowlist, null);
  }
}
assert.equal(
  require("../envs/kickoffLocal/platformServer/config/properties")
    .profileBrowserSession,
  undefined,
);
assert.equal(
  require("../envs/kickoffLocal/config/properties").profileBrowserSession,
  undefined,
);
assert.equal(
  require("../envs/kickoffLocal/commerceServer/config/properties").product?.discovery?.catalogue,
  undefined,
);
assert.equal(
  loadRuntime("commerceServer").product.discovery.catalogue.maximumCandidates,
  1000,
);
const localProcessPackage = require("../envs/kickoffLocal/processServer/package.json");
assert(
  localProcessPackage.nodics.runtimeModuleRoots.includes("nodics.rulesEngine"),
  "Process must be able to discover inactive rulesApi data-release contributions without activating Rules behavior",
);
console.log(
  "Kickoff shared defaults, activation scope and deployment overlays validated",
);

const platformStartup =
  loadRuntime("platformServer").copilot.knowledge.ingestion;
assert.equal(platformStartup.startup.environment, "kickoffLocal");
assert.equal(platformStartup.startup.sourceProject, null);
assert.equal(
  platformStartup.startup.serviceId,
  "copilot-knowledge-startup",
);
assert.equal(platformStartup.startup.logSummary, false);
assert.equal(platformStartup.startup.failOnRejectedFiles, false);
// Knowledge owns startup dispatch; reference no-op hooks are covered by applicationConfigurationOwnershipContract.

{
  const environmentRoot = path.join(__dirname, "../envs", environment);

  const declaration = require(path.join(environmentRoot, "config/properties"));
  for (const server of fs.readdirSync(environmentRoot)) {
    const file = path.join(environmentRoot, server, "config/properties.js");
    if (!fs.existsSync(file)) continue;
    const metadata = require(
      path.join(environmentRoot, server, "package.json"),
    );
    if (metadata.nodics.retired) continue;
    const properties = require(file);
    assert(!(properties.activeModules?.modules || []).includes(server));
    assert(!(properties.activeModules?.modules || []).includes(environment));
    const effective = loadRuntime(server, environment, {
      NODICS_MONGODB_URI: "mongodb://configuration-test.invalid:27017",
      NODICS_ELASTICSEARCH_URL: "http://search-configuration-test.invalid:9200",
    });
    const declaredDatabaseName =
      properties.database?.default?.mongodb?.master?.databaseName;
    if (typeof declaredDatabaseName === "string") {
      assert.equal(
        effective.database.default.mongodb.master.databaseName,
        declaredDatabaseName,
        "Explicit server database isolation must survive the framework default change",
      );
    }

    assert.equal(declaration.httpHardening?.cors?.allowedHeaders, undefined);
    assert.equal(declaration.httpHardening?.cors?.exposedHeaders, undefined);
    assert.equal(effective.authSecurity.securityStamp.enabled, true);
    assert.equal(properties.httpHardening?.cors?.allowedOrigins, undefined);
    assert.equal(properties.httpHardening?.cors?.deniedOrigins, undefined);
    assert.equal(declaration.httpHardening?.cors?.allowedOrigins, undefined);
    assert.equal(declaration.httpHardening?.cors?.originEndpoints, undefined);
    const { allowedOrigins, deniedOrigins } = corsOrigins(effective);
    for (const origin of [...allowedOrigins, ...deniedOrigins]) {
      if (origin !== "*") assert.equal(new URL(origin).origin, origin);
    }
  }

  assert.equal(
    declaration.search,
    undefined,
    "Local inherits the provider-owned search address",
  );
  assert.equal(declaration.configurationValues, undefined);
  assert.equal(
    fs.existsSync(path.join(environmentRoot, "nodics.environment.json")),
    false,
  );
}
console.log(
  "Kickoff minimal topology, inherited connections and endpoint overrides validated",
);

require("node:test")(
  "Kickoff environments enable inherited Redis with deployment-owned isolation",
  async () => {
    const local = require("../envs/kickoffLocal/config/properties");
    assert.equal(local.cache, undefined, "Native Redis demand follows the required Auth channel");
    const effective = loadRuntime("commerceServer", environment);
    const redis = (await cacheConfiguration(effective, "auth")).engines.redis;
    assert.equal(redis.enabled, true);
    assert.equal(redis.options.prefix, "kickoffLocalRuntimeAuth");
    assert.equal(redis.options.host, "localhost");
    assert.equal(redis.options.port, 6379);
  },
);

require("node:test")(
  "Kickoff browser endpoints reach Online and Process without Platform activation",
  () => {
    const local = require("../envs/kickoffLocal/config/properties");
    assert.equal(local.httpHardening?.cors?.enabled, undefined);
    assert.equal(local.httpHardening?.cors?.originEndpoints, undefined);
    for (const server of ["wcmsOnlineServer", "processServer"]) {
      const effective = loadRuntime(server, "kickoffLocal", { NODICS_AGORA_DOMAINS: "all" });
      const modules = activeModuleNames(effective);
      assert.equal(modules.includes("nodics.platform"), false);
      assert.equal(modules.includes("axis"), false);
      assert.equal(effective.httpHardening.cors.enabled, true);
      const { allowedOrigins, deniedOrigins } = corsOrigins(effective);
      for (const port of [3300, 3600]) {
        assert(allowedOrigins.includes(`http://localhost:${port}`), server);
      }
      assert.equal(allowedOrigins.includes("http://localhost:3200"), server === "wcmsOnlineServer");
      assert.equal(deniedOrigins.includes("http://localhost:3200"), false);
    }
  },
);

assert.equal(
  require("../envs/kickoffLocal/config/properties").database,
  undefined,
  "Local must inherit MongoDB defaults instead of declaring a project-branded baseline",
);

require("node:test")(
  "Local publication callback and operational Commerce activation preserve destination authority",
  () => {
    const processRuntime = loadRuntime("processServer");
    assert.ok(processRuntime.runtimeIdentity.remoteModules.includes("cms"));
    assert.ok(
      processRuntime.runtimeIdentity.remoteModules.includes("editorial"),
    );
    assert.ok(
      processRuntime.runtimeIdentity.remoteModules.includes("rulesApi"),
    );
    assert.ok(
      processRuntime.data.dataReleases.contributions.some(
        (contribution) =>
          contribution.moduleName === "rulesApi" &&
          contribution.sections.includes("rulesPolicyApproval"),
      ),
    );
    const platform = loadRuntime("platformServer");
    assert.equal(platform.backofficeFunctionalModuleActivationData.modules?.[
      "nodics.commerce"
    ]?.dataPackages?.some(pack => pack.code === "store:core-reference") ?? false, false);
    const rulesPack = loadRuntime("wasteServer").backofficeFunctionalModuleActivationData.modules[
      "nodics.rulesEngine"
    ].dataPackages.find((pack) => pack.code === "rulesApi:rulesPolicyApproval");
    assert.equal(rulesPack.targetModule, "workflow");
    assert.equal(rulesPack.targetServer, undefined);
    assert.ok(activeModuleNames(processRuntime).includes(rulesPack.targetModule));
    const rulesManifest = require(
      path.join(
        frameworkRoot,
        "nodics.rulesEngine/modules/rulesApi/data/manifest.json",
      ),
    );
    assert.equal(
      processRuntime.runtimeRole.code,
      rulesManifest.sections.rulesPolicyApproval.destinationRole,
    );
  },
);

require("node:test")(
  "Native Product inherits owner publication admission and transport",
  () => {
    const bindings = require(path.join(frameworkRoot,
      "nodics.foundation/modules/nConfig/src/service/defaultConfigurationBindingService"));
    const owner = require(path.join(frameworkRoot,
      "nodics.commerce/modules/baseCommerce/modules/product/config/properties")).product.marketplaceAuthoring;
    const local = require("../envs/kickoffLocal/commerceStagedServer/config/properties").product?.marketplaceAuthoring;
    const runtime = loadRuntime("commerceStagedServer", "kickoffLocal");
    assert(activeModuleNames(runtime).includes("product"));
    assert.equal(local, undefined);
    assert.equal(runtime.product.marketplaceAuthoring.enabled, undefined);
    assert.equal(owner.bundlePublication.enabled, null);
    assert.deepEqual(runtime.product.marketplaceAuthoring.bundlePublication, owner.bundlePublication);
    const accelerator = require(path.join(frameworkRoot,
      "nodics.accelerators/modules/waste/modules/eWaste/config/properties")).product.marketplaceAuthoring;
    for (const key of ["storeSource", "intentSource"]) {
      assert.equal(owner[key].connectionName, null);
      const inherited = bindings.merge(owner[key], accelerator[key] || {});
      assert.deepEqual(runtime.product.marketplaceAuthoring[key], inherited);
      const later = { connectionName: "partnerOwner", timeoutMs: 10000 };
      assert.deepEqual(bindings.merge(inherited, bindings.resolve(later, inherited)), {
        ...inherited, ...later,
      });
      assert.equal(Object.hasOwn(owner[key], "allowInsecureLoopback"), false);

    }
  },
);

require("node:test")(
  "Local bundle Pricing inherits owner bounds on Native Commerce",
  () => {
    const owner = require(
      path.join(
        frameworkRoot,
        "nodics.commerce/modules/baseCommerce/modules/pricing/config/properties",
      ),
    ).pricing.bundleListings;
    assert.equal(require("../envs/kickoffLocal/commerceServer/config/properties").pricing?.bundleListings, undefined);
    assert.equal(owner.enabled, null);
    assert.equal(owner.qualified, null);
    assert.deepEqual(
      loadRuntime("commerceServer", "kickoffLocal").pricing.bundleListings,
      owner,
    );

  },
);

require("node:test")(
  "Local Product publication inherits neutral owner fields and retains selected authority",
  () => {
    const bindings = require(path.join(frameworkRoot,
      "nodics.foundation/modules/nConfig/src/service/defaultConfigurationBindingService"));
    const loader = require(path.join(frameworkRoot,
      "nodics.foundation/modules/nConfig/src/service/DefaultFrameworkInitializerService"));
    const ownerRoot = path.join(frameworkRoot, "nodics.commerce/modules/baseCommerce/modules/product");
    const owner = require(path.join(ownerRoot, "config/properties")).product.publication;
    const ownerIndex = require(path.join(ownerRoot, "package.json")).index;
    const environmentIndex = require("../envs/kickoffLocal/package.json").index;
    assert.deepEqual(loader.sortModules([environmentIndex, ownerIndex]), [ownerIndex, environmentIndex]);
    for (const server of ["commerceServer", "commerceStagedServer"]) {
      const runtime = loadRuntime(server, "kickoffLocal");
      assert.ok(activeModuleNames(runtime).includes("product"));
      assert.equal(require(`../envs/kickoffLocal/${server}/config/properties`).product?.publication, undefined);
      assert.equal(runtime.product.publication.targetTransportProvider, "DefaultProductPublicationTransportService");
      for (const [key, publication] of [["target", "OPERATIONAL"], ["source", "STAGED"]]) {
        const inherited = owner[key];
        assert.deepEqual(inherited, {
          moduleName: "product", connectionName: null, connectionType: "abstract", publication,
        });
        assert.deepEqual(runtime.product.publication[key], inherited);
        const override = { connectionName: "partnerPublication", connectionType: "rest", publication: "ONLINE" };
        assert.deepEqual(bindings.merge(inherited, override), { ...inherited, ...override });
      }
    }
  },
);

require("node:test")(
  "Local physical search isolation inherits keyed logical identities and owner mappings",
  async () => {
    const { merge } = require("./helpers/configuration");
    const loader = require(
      path.join(
        frameworkRoot,
        "nodics.foundation/modules/nConfig/src/service/DefaultFrameworkInitializerService",
      ),
    );
    const files = require(
      path.join(
        frameworkRoot,
        "nodics.foundation/modules/nConfig/src/service/defaultFilesLoaderService",
      ),
    );
    const provider = require(
      path.join(
        frameworkRoot,
        "nodics.foundation/modules/nSearch/elastic/src/service/schema/defaultElasticSearchSchemaHandlerService",
      ),
    );
    const search = require(path.join(frameworkRoot,
      "nodics.foundation/modules/nSearch/search/src/service/config/defaultSearchConfigurationService"));
    const indexes = {
      product: ["productLocalized", "productSearchProjection"],
      commerceSearchCore: ["commerceSearchRuleProjection"],
      discoveryProjection: ["discoveryDocumentProjection"],
    };
    const checkedOwners = [];
    for (const [server, paths] of [
      ["commerceServer", [
        "nodics.commerce/modules/baseCommerce/modules/product",
        "nodics.commerce/modules/baseCommerce/modules/commerceSearch/modules/commerceSearchCore",
      ]],
      ["platformServer", ["nodics.discovery/modules/discoveryProjection"]],
    ]) {
      const runtime = loadRuntime(server, "kickoffLocal");
      const owners = paths.map((relative) => {
        const root = path.join(frameworkRoot, relative);
        const metadata = require(path.join(root, "package.json"));
        assert.ok(activeModuleNames(runtime).includes(metadata.name));
        return { name: metadata.name, path: root, index: metadata.index };
      });
      const localMetadata = require("../envs/kickoffLocal/package.json");
      const modules = [
        ...owners,
        {
          name: localMetadata.name,
          index: localMetadata.index,
          path: path.resolve(__dirname, "../envs/kickoffLocal"),
        },
      ];
      assert.deepEqual(
        loader.sortModules(modules.map((module) => module.index)),
        modules.map((module) => module.index),
      );
      assert.ok(activeModuleNames(runtime).includes("elastic"));

      const previous = {
        NODICS: global.NODICS,
        CONFIG: global.CONFIG,
        UTILS: global.UTILS,
      };
      try {
        global.NODICS = {
          getIndexedModules: () => modules,
          getNodicsHome: () => frameworkRoot,
          getSelectedEnvironmentName: () => localMetadata.name,
          getRawModule: () => ({ metaData: localMetadata }),
        };
        global.CONFIG = { get: (key) => runtime[key] };
        global.UTILS = {
          isBlank: (value) => !value || Object.keys(value).length === 0,
        };
        const definitions = { ...files, LOG: { debug() {} } }.loadFiles(
          "/src/search/indexes.js",
        );
        const namespace = search.getIndexNameNamespace();
        assert.equal(namespace, "kickofflocal");
        for (const { name: moduleName } of owners) {
          checkedOwners.push(moduleName);
          for (const typeName of indexes[moduleName]) {
            const target = {
              typeName,
              properties: { code: { type: "keyword" } },
            };
            const definition = definitions[moduleName]?.[typeName] || {};
            const indexName = search.resolveAuthoredIndexName(definition, typeName, namespace);
            const current = provider.prepareFromDefinitions(
              moduleName,
              "default",
              { ...definition, indexName },
              target,
              typeName,
            );
            const before = provider.prepareFromDefinitions(
              moduleName,
              "default",
              { ...definition, indexName, typeName },
              target,
              typeName,
            );
            assert.deepEqual(current, before);
            assert.equal(current.typeName, typeName);
            assert.equal(current.indexName, "kickofflocal_" + typeName.toLowerCase());
            assert.deepEqual(current.properties.code, {
              name: "code",
              type: "keyword",
              enabled: false,
              index: "not_analyzed",
              weight: runtime.search.defaultPropertyWeight,
              sequence: runtime.search.defaultPropertySequence,
            });
            const mapping = await provider.prepareTypeSchema({ indexDef: current });
            assert.deepEqual(mapping.properties.code, target.properties.code);
            if (definition.properties) {
              for (const field of Object.keys(definition.properties))
                assert.ok(current.properties[field]);
            }
            const laterDefinition = merge({}, definition, {
              indexName: "partner_" + typeName.toLowerCase(),
            });
            const later = provider.prepareFromDefinitions(
              moduleName,
              "default",
              {
                ...laterDefinition,
                indexName: search.resolveAuthoredIndexName(laterDefinition, typeName, namespace),
              },
              target,
              typeName,
            );
            assert.equal(later.typeName, typeName);
            assert.equal(later.indexName, "partner_" + typeName.toLowerCase());
            assert.deepEqual(later.properties, current.properties);
          }
        }
      } finally {
        for (const [key, value] of Object.entries(previous)) {
          if (value === undefined) delete global[key];
          else global[key] = value;
        }
      }
    }
    assert.deepEqual(checkedOwners.sort(), Object.keys(indexes).sort());
    assert.equal(search.resolveAuthoredIndexName({}, "productLocalized"), "productLocalized");
    assert.equal(search.resolveAuthoredIndexName({ retirement: null }, "retiredIndex", "kickofflocal"),
      "retiredIndex");
  },
);

require("node:test")(
  "Publication bridge mechanics inherit without selecting deployment authority",
  () => {
    const bindings = require(
      path.join(
        frameworkRoot,
        "nodics.foundation/modules/nConfig/src/service/defaultConfigurationBindingService",
      ),
    );
    const owner = require(
      path.join(
        frameworkRoot,
        "nodics.foundation/modules/nPublish/config/properties",
      ),
    ).publish;
    for (const server of ["commerceStagedServer", "wcmsStagedServer"]) {
      const declaration = require(
        path.join(
          __dirname,
          "../envs/kickoffLocal",
          server,
          "config/properties",
        ),
      );
      const selected = declaration.publish?.approvalWorkflow?.target;
      assert.equal(selected, undefined);
      const inherited = owner.approvalWorkflow.target;
      assert.deepEqual(inherited, {
        connectionName: null,
        connectionType: "abstract",
        targetAuthority: { publication: "OPERATIONAL" },
      });
      const effective = loadRuntime(server, "kickoffLocal");
      assert(activeModuleNames(effective).includes("publish"));
      assert.deepEqual(effective.publish.approvalWorkflow.target, inherited);
      assert.equal(declaration.publish?.providers, undefined);
      for (const domain of server === "commerceStagedServer"
        ? ["product", "pricing", "inventory", "tax", "promotion"]
        : ["media"]) {
        assert.equal(
          effective.publish.providers.workflowProviders[domain],
          "DefaultPublicationApprovalWorkflowService",
          server +
            ": selected Staged role inherits the owner's provider registration",
        );
      }
      const override = {
        connectionName: "partnerProcess",
        connectionType: "rest",
        timeoutMs: 43210,
      };
      const later = bindings.merge(
        inherited,
        bindings.resolve(override, inherited),
      );
      assert.deepEqual(later, { ...inherited, ...override });
      const changedOwner = {
        ...owner.approvalWorkflow.target,
        connectionType: "rest",
      };
      assert.equal(
        bindings.merge(changedOwner, selected || {}).connectionType,
        "rest",
        "The customer no longer pins the inherited transport type",
      );
    }

    const unselected = loadRuntime("wcmsOnlineServer", environment).publish;
    assert.equal(unselected.approvalWorkflow.target.connectionName, null);
    assert.notEqual(
      unselected.providers.workflowProviders.media,
      "DefaultPublicationApprovalWorkflowService",
    );
  },
);

require("node:test")(
  "Kickoff adopts owner transport defaults and preserves deployment policy",
  () => {
    const bindings = require(
      path.join(
        frameworkRoot,
        "nodics.foundation/modules/nConfig/src/service/defaultConfigurationBindingService",
      ),
    );
    const cases = [
      [
        "kickoffLocal",
        "wcmsStagedServer",
        "cms",
        "nodics.wcms/modules/cms",
        {
          publication: {
            workflow: {
              target: {
                moduleName: "workflow",
                timeoutMs: 10000,
                maxAttempts: 2,
              },
            },
            target: { moduleName: "cms" },
          },
        },
      ],
      [
        "kickoffLocal",
        "wcmsStagedServer",
        "editorial",
        "nodics.wcms/modules/editorial",
        {
          publication: {
            target: { moduleName: "editorial" },
          },
        },
      ],
      [
        "kickoffLocal",
        "processServer",
        "process",
        "nodics.process/modules/workflow",
        { publicationDecisionCallback: { target: { moduleName: "cms" } } },
      ],
    ];
    for (const [environment, server, namespace, owner, removed] of cases) {
      const declaration = require(
        path.join(
          __dirname,
          "../envs",
          environment,
          server,
          "config/properties",
        ),
      );
      const defaults = require(
        path.join(frameworkRoot, owner, "config/properties"),
      )[namespace];
      const current = declaration[namespace] || {};
      const before = bindings.merge(current, removed);
      const effective = loadRuntime(server, environment);
      const context = { readLayeredProperty: (parts) =>
        parts.reduce((value, key) => value && value[key], effective) };
      const resolve = (contribution) =>
        bindings.merge(defaults, bindings.resolve(contribution, defaults, context));
      assert.deepEqual(
        resolve(current),
        resolve(before),
        environment + "/" + server + "/" + namespace,
      );
      assert(activeModuleNames(effective).includes(path.basename(owner)));
      const targets =
        namespace === "process"
          ? ["publicationDecisionCallback.target"]
          : namespace === "cms"
            ? ["publication.workflow.target", "publication.target"]
            : ["publication.target"];
      for (const targetPath of targets) {
        const parts = targetPath.split(".");
        const read = (object) =>
          parts.reduce((value, key) => value?.[key], object);
        const target = read(current);
        assert.equal(Object.hasOwn(read(effective[namespace]), "connectionType"), false);
        for (const key of Object.keys(read(removed) || {}))
          assert.equal(target?.[key], undefined);
        assert.deepEqual(read(effective[namespace]), read(resolve(before)));
        assert.equal(
          read(effective[namespace]).connectionName,
          namespace === "process" ? undefined : null,
        );
        const override = {};
        let cursor = override;
        for (const key of parts) cursor = cursor[key] = {};
        cursor.timeoutMs = 43210;
        cursor.connectionType = "partner-adapter";
        const later = bindings.merge(
          effective[namespace],
          bindings.resolve(override, effective[namespace]),
        );
        assert.equal(read(later).connectionType, "partner-adapter");
        assert.equal(
          read(later).timeoutMs,
          43210,
          "Later deployment overrides remain supported",
        );
        const changedOwner = bindings.merge(defaults, override);
        assert.equal(
          read(
            bindings.merge(
              changedOwner,
              bindings.resolve(current, changedOwner, context),
            ),
          ).timeoutMs,
          43210,
          "Unpinned owner defaults remain adoptable",
        );
      }
      if (namespace === "process") {
        assert.equal(current.actionAdapters, undefined);
        assert.deepEqual(
          effective.process.actionAdapters.allowedActions,
          defaults.actionAdapters.allowedActions,
        );
        assert.equal(
          effective.process.remoteActions.targets.editorial,
          undefined,
        );
        assert.equal(
          current.remoteActions?.targets,
          undefined,
        );
      } else {
        assert.equal(current.publication?.targetTransportProvider, undefined);
        assert.equal(
          effective[namespace].publication.targetTransportProvider,
          namespace === "cms"
            ? "DefaultCmsPublicationModuleTransportService"
            : "DefaultEditorialPublicationModuleTransportService",
        );
        assert.equal(declaration.cms?.publication?.enabled, undefined);
        assert.equal(effective.cms.publication.enabled, null);
        const sample = reviewedReceiverApproval("wcmsStagedDeliverySelections");
        assert.equal(sample.receiver.server, server);
        assert.equal(sample.tenant, "default");
        const immutable = sample.policies.find(policy =>
          policy.moduleName === "cms" && policy.scopeCode === "immutableDelivery");
        assert.equal(immutable.action, "ADOPT");
        assert.deepEqual(immutable.entries, ["IMMUTABLE"]);
        assert.equal(effective.runtimeRole.publication, "STAGED");
      }
    }
  },
);

require("node:test")(
  "Docker Commerce inherits schema participation for each Agora selection",
  { skip: !dockerLocalAvailable && "Docker Local is deferred" },
  () => {
    const bindings = require(
      path.join(
        frameworkRoot,
        "nodics.foundation/modules/nConfig/src/service/defaultConfigurationBindingService",
      ),
    );
    const participants = {
      domainCommerceCore: ["sharedModules", "domainCommerceCore"],
      agoraCatalog: ["domains", "apparel"],
    };
    const expectedParticipants = {
      all: ["agoraCatalog"],
      none: [],
      apparel: ["agoraCatalog"],
    };
    for (const server of ["commerceServer", "commerceStagedServer"]) {
      const declaration = require(
        path.join(
          __dirname,
          "../envs/kickoffDockerLocal",
          server,
          "config/properties",
        ),
      );
      const before = structuredClone(declaration.database);
      for (const [name, [field, includes]] of Object.entries(participants)) {
        assert.equal(declaration.database[name], undefined);
        before[name] = { $config: "selected", name: "agora", field, includes };
      }
      for (const selection of [
        "all",
        "none",
        "apparel",
      ]) {
        const variables = {
          NODICS_AGORA_DOMAINS: selection,
          NODICS_MONGODB_URI: "mongodb://cfg04.invalid:27017",
        };
        const context = { environmentVariables: variables };
        assert.deepEqual(
          bindings.resolve({ database: before }, coreProperties, context),
          bindings.resolve(
            { database: declaration.database },
            coreProperties,
            context,
          ),
          server +
            "/" +
            selection +
            " preserves resolved database contribution",
        );
        const effective = loadRuntime(server, "kickoffDockerLocal", variables);
        const modules = activeModuleNames(effective);
        for (const name of Object.keys(participants)) {
          const selected = expectedParticipants[selection].includes(name);
          assert.equal(
            modules.includes(name),
            selected,
            server + "/" + selection + "/" + name,
          );
          if (!selected) {
            assert.equal(effective.database[name], undefined);
            continue;
          }
          assert.ok(
            effective.database[name],
            name + " gets schema-derived participation",
          );
          const consumer = databaseConfiguration(effective, name);
          assert.equal(consumer.master.URI, variables.NODICS_MONGODB_URI);
          assert.equal(
            consumer.master.databaseName,
            declaration.database.default.mongodb.master.databaseName,
          );
          effective.database[name] = {
            mongodb: { master: { databaseName: "cfg04LaterOverride" } },
          };
          assert.equal(
            databaseConfiguration(effective, name).master.databaseName,
            "cfg04LaterOverride",
          );
          assert.equal(
            effective.database.default.mongodb.master.databaseName,
            declaration.database.default.mongodb.master.databaseName,
          );
        }
      }
    }
  },
);
