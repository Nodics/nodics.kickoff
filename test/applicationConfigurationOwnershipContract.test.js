/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";
// Frozen reviewed fixture, not deployed authority or configuration-derived access.
const runtimePermissions = require("./fixtures/kickoffNativeRuntimePermissions.json");

/**
 * @layer test
 * @override Extend the owner’s test scenarios with project-specific cases and retain the existing assertions.
 * @module test/applicationConfigurationOwnershipContract @description Verifies customer application selections, policy and deployment bindings without starting listeners. @owner nodics.kickoff */
const assert = require("node:assert/strict");
const test = require("node:test");
const path = require("node:path");
const { existsSync } = require("node:fs");
const {
  loadRuntime,
  activeModuleNames,
  corsOrigins,
  applicationProfile,
  frameworkRoot,
  reviewedReceiverApproval,
  reviewedCommunicationTemplates,
  assertNoKickoffCoreData,
} = require("./helpers/configuration");

const dockerLocalDeferred = !existsSync(path.join(__dirname, "../envs/kickoffDockerLocal/package.json"));

test("Native Circa derives the browser storefront and keeps the governed Telegram destination", async (t) => {
  const owner = require(path.join(frameworkRoot,
    "nodics.accelerators/modules/waste/modules/eWaste/src/service/defaultEWasteOutcomeCommunicationService"));
  const router = require(path.join(frameworkRoot,
    "nodics.foundation/modules/nRouter/src/service/defaultHttpHardeningService"));
  const previous = { CONFIG: global.CONFIG, SERVICE: global.SERVICE, NODICS: global.NODICS };
  t.after(() => {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete global[key];
      else global[key] = value;
    }
  });
  const runtime = loadRuntime("wasteServer", "kickoffLocal", { VITE_CIRCA_PORT: "3690" });
  const authored = require("../envs/kickoffLocal/wasteServer/config/properties").eWaste?.outcomeCommunication;
  const { circaJourneyPolicy } = require("../modules/circa.ewaste/data/sample-v001/journey-policy/records/circaEWasteJourneyPolicyData");
  const { circaJourneyOutcomePolicy } = require("../modules/circa.ewaste/data/sample-v001/journey-outcome-policy/records/circaEWasteJourneyOutcomePolicyData");
  assert.equal(authored, undefined);
  assert.equal(runtime.eWaste.outcomeCommunication.detailLinks.IN_APP.endpointCode, undefined);
  assert.equal(runtime.eWaste.outcomeCommunication.enabled, null);
  assert.equal(runtime.eWaste.outcomeCommunication.detailLinks.TELEGRAM.url, null);
  const policy = { ...circaJourneyPolicy, ...circaJourneyOutcomePolicy };
  global.CONFIG = { get: (key) => runtime[key] };
  const eWastePackage = require(path.join(frameworkRoot,
    "nodics.accelerators/modules/waste/modules/eWaste/package.json"));
  global.NODICS = {
    getActiveModules: () => activeModuleNames(runtime),
    getRawModule: name => name === "eWaste" ? { metaData: eWastePackage } : undefined,
  };
  global.SERVICE = {
    DefaultHttpHardeningService: router,
    DefaultModuleService: require(path.join(frameworkRoot,
      "nodics.foundation/modules/nService/src/service/module/defaultModuleService")),
    DefaultEWasteExperienceService: require(path.join(frameworkRoot,
      "nodics.accelerators/modules/waste/modules/eWaste/src/service/defaultEWasteExperienceService")),
    DefaultEWasteJourneyService: require(path.join(frameworkRoot,
      "nodics.accelerators/modules/waste/modules/eWaste/src/service/defaultEWasteJourneyService")),
    DefaultWastePersistenceService: { context: ({ tenant }) => ({ tenant }) },
    DefaultEWasteJourneyPolicyService: { get: async ({ tenant, query, options }) => {
      assert.equal(tenant, policy.tenant);
      assert.equal(options.skipItemCache, true);
      assert.deepEqual(query, { tenant, code: policy.code });
      return { code: "SUC_FIND_00000", result: [structuredClone(policy)], count: 1 };
    } },
  };
  const communication = await owner.settingsFor({ tenant: policy.tenant });
  assert.equal(communication.enabled, true);
  assert.equal(communication.connectionName, null);
  assert.equal(owner.detailLink(communication, "IN_APP", "WST_A"), "http://localhost:3690/mobile?submission=WST_A");
  assert.equal(owner.detailLink(communication, "TELEGRAM", "WST_A"),
    "https://t.me/nodics_ewaste_circa_local_bot?startapp=WST_A");
  assert(corsOrigins(runtime).allowedOrigins.includes("http://localhost:3690"));
});

test("reference server lifecycle hooks do not duplicate Knowledge startup", async (t) => {
  const descriptor = Object.getOwnPropertyDescriptor(global, "SERVICE");
  t.after(() => {
    if (descriptor) Object.defineProperty(global, "SERVICE", descriptor);
    else delete global.SERVICE;
  });
  global.SERVICE = new Proxy(
    {},
    {
      get: () => {
        throw new Error("Reference hook must be inert");
      },
    },
  );
  for (const server of ["platformServer", "wasteServer"]) {
    const lifecycle = require(`../envs/kickoffLocal/${server}/nodics`);
    assert.equal(await lifecycle.init(), true);
    assert.equal(await lifecycle.postInit(), true);
  }
});

test("Native Waste inherits Framework photo and conversation defaults", () => {
  const runtime = loadRuntime("wasteServer", "kickoffLocal");
  assert.equal(
    runtime.wasteSubmission.metadataSuggestion.profile,
    "eWastePhotoMetadata",
  );
  assert.equal(
    runtime.copilot.providers.profiles.eWastePhotoMetadata
      .maximumOutputTokens,
    2400,
  );
  assert.equal(
    runtime.copilot.providers.profiles.customerGuidance.maximumOutputTokens,
    500,
  );
  assert.equal(runtime.eWaste.conversation.profile, "customerGuidance");
  const rawWaste = require("../envs/kickoffLocal/wasteServer/config/properties");
  const profiles = rawWaste.copilot?.providers?.profiles;
  assert.equal(profiles?.eWastePhotoMetadata, undefined);
  assert.equal(profiles?.customerGuidance, undefined);
  const commerce = loadRuntime("commerceServer", "kickoffLocal");
  assert.equal(commerce.store.placementRead.runtimeRole, undefined, "Store does not carry a duplicate runtime-role selector");
  assert.equal(commerce.runtimeRole.publication, "OPERATIONAL");
  assert.equal(commerce.store.placementRead.enabled, undefined);
  const raw = require("../envs/kickoffLocal/commerceServer/config/properties");
  assert.equal(raw.store?.placementRead, undefined);
  assert.equal(
    raw.pricing?.merchantEvidence?.businessCallers,
    undefined,
  );
});

test("Native Telegram launch input stays out of the authored credential maps", () => {
  const reference = "telegram.bot.circa";
  const expected = "123:synthetic-provider-input";
  assert.equal(require("../envs/kickoffLocal/config/properties").credentials?.[reference], undefined);
  for (const server of ["platformServer", "processServer"]) {
    const authored = require(`../envs/kickoffLocal/${server}/config/properties`);
    const runtime = loadRuntime(server, "kickoffLocal", { NODICS_TELEGRAM_BOT_TOKEN: expected });
    const definition = server === "processServer"
      ? runtime.communication.telegramDelivery.launchCredential
      : runtime.profileExternalIdentity.providers.TELEGRAM.launchCredential;
    assert.equal(authored.credentials?.[reference], undefined);
    assert.equal(runtime.credentials?.[reference], undefined, server);
    assert.equal(runtime.runtimeConfiguration?.credentials?.[reference], undefined, server);
    assert.deepEqual(definition, { name: "NODICS_TELEGRAM_BOT_TOKEN", type: "string", fallback: null });
    const field = runtime.runtimeConfigurationSchemas[
      server === "processServer" ? "telegramDelivery" : "telegramExternalIdentity"
    ].fields.find((candidate) => candidate.code === "botToken");
    assert.equal(field.sensitive, true);
  }
  for (const server of ["wasteServer", "commerceServer", "commerceStagedServer", "wcmsStagedServer", "wcmsOnlineServer"]) {
    const runtime = loadRuntime(server, "kickoffLocal", { NODICS_TELEGRAM_BOT_TOKEN: expected });
    assert.equal(Object.hasOwn(runtime.credentials, reference), false, server);
  }
});

test("Native Waste selects reviewed sale admission and canonical evidence without claiming installed financial success", () => {
  const native = require("../envs/kickoffLocal/wasteServer/config/properties");
  const identity = require("../envs/kickoffLocal/wasteServer/package.json")
    .nodics.runtimeIdentity;
  assert.equal(native.eWaste?.marketplace?.digitalOwnership, undefined);
  for (const name of ["digitalCore", "product", "loyaltyApi", "profile"])
    assert(identity.remoteModules.includes(name));
  const permissions = runtimePermissions.wasteServer;
  assert(permissions.includes("commerce.digital.own.read"));
  assert(permissions.includes("loyalty.wallet.read"));
  const runtime = loadRuntime("wasteServer", "kickoffLocal");
  assert.deepEqual(runtime.eWaste.marketplace.digitalOwnership.targets, {
    commerce: "COMMERCE",
    loyalty: "LOYALTY",
    profile: "PLATFORM",
  });
  assert.equal(runtime.eWaste.marketplace.digitalOwnership.enabled, null);
  assert.equal(runtime.eWaste.marketplace.digitalOwnership.qualified, null);
  const { circaMarketplaceOperationPolicy } = require("../modules/circa.ewaste/data/sample-v001/marketplace-operation-policy/records/circaEWasteMarketplaceOperationPolicyData");
  assert.deepEqual(circaMarketplaceOperationPolicy.digitalOwnership, { enabled: true, qualified: true });
  assert.deepEqual(runtime.eWaste.marketplace.digitalOwnership.allowedServicePrincipals, []);
  const [principalApproval] = reviewedReceiverApproval("wasteDigitalOwnershipServicePrincipals").policies;
  assert.equal(principalApproval.moduleName, "eWaste");
  assert.equal(principalApproval.scopeCode, "digitalOwnershipServicePrincipals");
  assert.deepEqual(principalApproval.entries, ["apiAdmin"]);
  assert.equal(
    runtime.eWaste.marketplace.digitalOwnership.customerEvidenceApiName,
    "/internal/customer-evidence",
  );
  assert.equal(runtime.eWaste.marketplace.digitalOwnership.businessCallers, undefined);
  const business = reviewedReceiverApproval("wasteReceiverApprovals").policies[0].entries;
  assert.equal(business.length, 3);
  assert.equal(business[0].serverCode, "commerceServer");
  assert.equal(business[0].enterpriseCode, "GREENPERKS_ONLINE");
  assert.equal(business[0].principalEnterpriseCode, "default");
  assert.deepEqual(business[0].permissions, [
    "waste.asset.marketplace.project",
    "waste.asset.sale.transfer",
  ]);
  assert.equal(business[1].serverCode, "commerceStagedServer");
  assert.equal(business[1].enterpriseCode, "GREENPERKS_ONLINE");
  assert.equal(business[1].principalEnterpriseCode, "default");
  assert.deepEqual(business[1].permissions, [
    "waste.asset.listing.intent.read",
  ]);
  assert.deepEqual(business[2], {
    tenant: "default",
    principalEnterpriseCode: "default",
    enterpriseCode: "GREENPERKS_RETAIL",
    serviceId: "apiAdmin",
    projectCode: "nodics.kickoff",
    environmentCode: "kickoffLocal",
    serverCode: "commerceServer",
    instanceCode: "kickoff-local-commerce-1",
    assignmentCode: "kickoff-local-commerce-runtime-deployment",
    permissions: ["waste.asset.sale.transfer"],
  });
  const loyalty = loadRuntime("commerceServer", "kickoffLocal");
  assert.equal(loyalty.apiExposure.categories.loyaltyInternal.enabled, true);
  assert.equal(loyalty.loyalty?.api?.readEvidence, undefined);
  const receiverOwner = require(path.join(frameworkRoot,
    "nodics.foundation/modules/nAuth/src/service/identity/defaultRuntimeReceiverApprovalService"));
  const wallet = require(path.join(frameworkRoot,
    "nodics.loyalty/modules/loyaltyWallet/src/schemas/schemas")).loyaltyWallet;
  const previous = global.CONFIG;
  try {
    global.CONFIG = { get: (key, tenant) => {
      assert.equal(tenant, loyalty.defaultTenant);
      return loyalty[key];
    } };
    assert.deepEqual(receiverOwner.legacy({ tenant: loyalty.defaultTenant,
      path: wallet.loyaltyWalletRuntimeReceiverApproval.runtimeReceiverApprovalScopes.readEvidence }), []);
  } finally { global.CONFIG = previous; }
  assert.deepEqual(
    reviewedReceiverApproval("commerceReceiverApprovals").policies
      .find(item => item.moduleName === "loyaltyWallet" && item.scopeCode === "readEvidence").entries,
    [
      [
        "wasteServer",
        "GREENPERKS_ONLINE",
        "kickoff-local-waste-1",
        "kickoff-local-waste-runtime-deployment",
      ],
      [
        "commerceServer",
        "GREENPERKS_RETAIL",
        "kickoff-local-commerce-1",
        "kickoff-local-commerce-runtime-deployment",
      ],
      [
        "commerceServer",
        "GREENPERKS_ONLINE",
        "kickoff-local-commerce-1",
        "kickoff-local-commerce-runtime-deployment",
      ],
    ].map(([serverCode, enterpriseCode, instanceCode, assignmentCode]) => ({
      tenant: "default",
      principalEnterpriseCode: "default",
      enterpriseCode,
      serviceId: "apiAdmin",
      projectCode: "nodics.kickoff",
      environmentCode: "kickoffLocal",
      serverCode,
      instanceCode,
      assignmentCode,
    })),
  );
  const platform = loadRuntime("platformServer", "kickoffLocal");
  assert.deepEqual(platform.profileCustomerEvidence, { enabled: true });
  const release = require("./evidence/owner-sample-replay/axis-administration/circa.ewaste/data/manifest.json").sections.circaRuntimeCustomerEvidence;
  assert.equal(release.installer, "RUNTIME_CUSTOMER_EVIDENCE");
  assert.equal(release.selectionPolicy, "EXPLICIT");
  const selection = require("./evidence/owner-sample-replay/axis-administration/circa.ewaste/data/sample-v001/runtime-customer-evidence/records/runtimeCustomerEvidence.json");
  assert.deepEqual(selection.enterprises, ["GREENPERKS_ONLINE"]);
  const staged = loadRuntime("commerceStagedServer", "kickoffLocal");
  assert.notEqual(staged.profileCustomerEvidence?.enabled, true);
});

test("Local communication policy follows the selected Process runtime without activating Circa", () => {
  const authored = require("../envs/kickoffLocal/processServer/config/properties");
  assert.equal(authored.data, undefined, "Process release recipes come from owner data and deployment metadata");
  const local = loadRuntime("processServer", "kickoffLocal");
  assert.equal(
    local.communication.templates.WASTE_REVIEW_OUTCOME_V1,
    undefined,
  );
  assert.equal(local.communication.templateResources.modules.eWaste, undefined);
  assert.deepEqual(local.communication.templateResources.selections, {});
  assert.deepEqual(local.communication.trustedSourceModules, []);
  assert.equal(authored.communication, undefined);
  const sources = reviewedReceiverApproval("processCommunicationApprovals").policies.find(entry => entry.scopeCode === "intentSources");
  assert.deepEqual(sources.entries, [
    "eWaste",
    "profile",
    "digitalCore",
  ]);
  const outcome = reviewedCommunicationTemplates().templates.find(row => row.code === "WASTE_REVIEW_OUTCOME_V1");
  assert.equal(outcome.status, "ACTIVE");
  assert.deepEqual(outcome.channels, ["TELEGRAM", "IN_APP"]);
  assert.deepEqual(outcome.sourceModules, ["eWaste"]);
  assert.deepEqual(local.communication.providers, {});
  const outbound = reviewedReceiverApproval("processCommunicationDeliverySelections")
    .policies.find(entry => entry.scopeCode === "telegramOutboundDelivery");
  assert.deepEqual(outbound.entries, [{ type: "TELEGRAM", credentialReference: "telegram.bot.circa" }]);
  for (const name of ["circa.ewaste", "eWaste", "wasteCore"]) {
    assert.equal(activeModuleNames(local).includes(name), false);
  }
  for (const server of ["platformServer", "wcmsOnlineServer"]) {
    const runtime = loadRuntime(server, "kickoffLocal");
    assert.equal(
      runtime.communication?.templates?.WASTE_REVIEW_OUTCOME_V1,
      undefined,
    );
  }
});

test("Native Feedback follows its owner gate and Testimonial follows its registered surface", async (t) => {
  const runtime = loadRuntime("processServer", "kickoffLocal");
  const source = require("../envs/kickoffLocal/processServer/config/properties");
  const operation = require(path.join(frameworkRoot,
    "nodics.engagement/modules/customerFeedback/src/service/defaultCustomerFeedbackOperationService"));
  const testimonial = require(path.join(frameworkRoot,
    "nodics.engagement/modules/testimonial/src/service/defaultTestimonialBackofficeCapabilityService"));
  const prior = { CONFIG: global.CONFIG, SERVICE: global.SERVICE };
  t.after(() => Object.assign(global, prior));
  global.CONFIG = { get: (key) => runtime[key] };
  global.SERVICE = { DefaultCustomerFeedbackGovernanceService: {
    error: (code) => Object.assign(new Error(code), { code }),
  } };
  assert.equal(source.customerFeedback, undefined);
  assert.equal(source.engagement, undefined);
  const active = activeModuleNames(runtime);
  for (const name of ["customerReview", "customerFeedback", "testimonial"]) assert.ok(active.includes(name), name);
  assert.equal(runtime.engagement?.capabilities?.customerReview, undefined);
  assert.equal(runtime.engagement?.capabilities?.customerFeedback, undefined);
  assert.ok(testimonial.getCapability().enabled);
  const activation = require(path.join(frameworkRoot,
    "nodics.engagement/modules/engagementCore/src/service/defaultEngagementCapabilityActivationService"));
  const approval = reviewedReceiverApproval("processEngagementActivationApprovals");
  const records = new Map();
  global.SERVICE.DefaultEngagementCapabilityActivationService = activation;
  global.SERVICE.DefaultCustomerFeedbackOperationControlService = {get:async()=>({ code:"SUC_FIND_00000",count:0,result:[] })};
  global.SERVICE.DefaultIdentityGovernanceService = {getSystemAuthData:()=>({})};
  global.SERVICE.DefaultRuntimeReceiverApprovalService = {
    digest: () => "absent",
    scope: (tenant, moduleName, scopeCode) => ({ code: tenant + "/" + moduleName + "/" + scopeCode, tenant, receiver: {moduleName}, moduleName, scopeCode }),
    read: async ({ moduleName, scopeCode }) => records.get(moduleName + "/" + scopeCode),
  };
  const publicRequest = {
    tenant: "default", entCode: "default", enterprise: { code: "default", tenant: { code: "default" } },
    router: { secured: false, apiExposure: "engagementPublic", operation: "submitFeedback" },
  };
  const signedRequest = { tenant: "default", authData: { tenant: "default", tokenType: "access" } };
  await assert.rejects(() => operation.assertEnabled(publicRequest, "submitFeedback"), { code: "ERR_FEEDBACK_00008" });
  for (const policy of approval.policies.filter(entry => entry.moduleName === "customerFeedback")) {
    records.set(policy.moduleName + "/" + policy.scopeCode, { entries: policy.entries, status: "APPROVED" });
  }
  await operation.assertEnabled(publicRequest, "submitFeedback");
  await operation.assertEnabled(signedRequest);
  await assert.rejects(() => operation.assertEnabled(publicRequest), { code: "ERR_FEEDBACK_00008" });
  await assert.rejects(() => operation.assertEnabled({ ...publicRequest, tenant: "foreign" }, "submitFeedback"),
    { code: "ERR_FEEDBACK_00008" });
  records.get("customerFeedback/publicActivation").status = "REVOKED";
  await assert.rejects(() => operation.assertEnabled(publicRequest, "submitFeedback"), { code: "ERR_FEEDBACK_00008" });
  await operation.assertEnabled(signedRequest);
  // Simulate a later deployment denial without modifying the loader's shared projection.
  const denied = { ...runtime.engagement, capabilities: { ...runtime.engagement?.capabilities, customerFeedback: false } };
  CONFIG.get = (key) => key === "engagement" ? denied : runtime[key];
  await assert.rejects(() => operation.assertEnabled(signedRequest), { code: "ERR_FEEDBACK_00008" });
});

for (const environment of ["kickoffLocal", "kickoffDockerLocal"]) {
  const options = { skip: environment === "kickoffDockerLocal" && dockerLocalDeferred && "Docker Local is deferred" };
  test(`${environment}: application baselines follow selection and consuming role`, options, async (t) => {
    const platform = loadRuntime("platformServer", environment, { NODICS_AGORA_DOMAINS: "all" });
    const projection = require(path.join(frameworkRoot,
      "nodics.foundation/modules/nConfig/src/service/defaultDeploymentConfigurationProjectionService"));
    const previous = process.env.NODICS_AGORA_DOMAINS;
    t.after(() => {
      if (previous === undefined) delete process.env.NODICS_AGORA_DOMAINS;
      else process.env.NODICS_AGORA_DOMAINS = previous;
    });
    for (const selection of [
      "all",
      "none",
      "apparel",
    ]) {
      await projection.resolve({ projectRoot: path.resolve(__dirname, ".."), frameworkRoot, environment, server: "wcmsStagedServer",
        variables: { NODICS_AGORA_DOMAINS: selection } });
      const baselines = SERVICE.DefaultCmsPublicationBaselineService;
      const code = "agoraapparel";
      const selected = selection === "all" || selection === "apparel";
      const declaration = baselines.baselineSelection(code);
      assert.equal(Boolean(declaration), selected);
      if (selected) {
        const source = require("../modules/agora.apparel/data/sample-v001/application-preparation/recipe.json");
        const pack = require("../modules/agora.apparel/package.json");
        const owner = require("../modules/agora.apparel/config/properties");
        assert.deepEqual(owner, { backofficeApplicationInitialization: { profiles: { [code]: {} } } });
        assert.deepEqual(declaration, { ...source.baseline, dataType: "sample" });
        assert.equal(baselines.descriptor(code).releaseVersion, source.baseline.releaseVersion);
        const profile = applicationProfile(platform, code);
        assert.equal(profile.presentation.title, pack.nodics.displayName);
        assert.equal(profile.applicationCode, source.applicationCode);
        assert.equal(profile.presentation.category, "application");
        assert.equal(
          profile.presentation.activationPolicy.approvalRequiredForOnline,
          true,
        );
        assert.equal(
          profile.presentation.activationPolicy.requiredDataTrigger,
          "USER",
        );
      }
    }
    assert.equal(activeModuleNames(platform).includes("cms"), false, "Inert application source metadata never activates the CMS owner on Platform");
    assert.equal(applicationProfile(platform, "agoraapparel").owner, "agora.apparel");
    const profiles = platform.backofficeApplicationInitialization.profiles;
    profiles.agoraapparel = { applicationCode: "partner-storefront" };
    assert.equal(applicationProfile(platform, "agoraapparel").applicationCode, "partner-storefront");
    assert.equal(applicationProfile(platform, "agoraapparel").owner, "agora.apparel");
    for (const denial of [null, false, { enabled: false }]) {
      profiles.agoraapparel = denial;
      const profile = applicationProfile(platform, "agoraapparel");
      assert.ok(!profile || profile.enabled === false);
    }
    const bindings = require(path.join(frameworkRoot,
      "nodics.foundation/modules/nConfig/src/service/defaultConfigurationBindingService"));
    const replacement = bindings.merge(platform, {
      backofficeApplicationInitialization: { profiles: { $config: "replace", value: { agoraapparel: {} } } },
    });
    platform.backofficeApplicationInitialization.profiles = replacement.backofficeApplicationInitialization.profiles;
    assert.equal(applicationProfile(platform, "agoraapparel").owner, "agora.apparel");
    assert.deepEqual(Object.keys(platform.backofficeApplicationInitialization.profiles), ["agoraapparel"]);
  });
}

test("Native Waste policy stays role-scoped and transport stays deployment-owned", async t => {
  const waste = loadRuntime("wasteServer", "kickoffLocal");
  assert.equal(waste.wasteSubmission.metadataSuggestion.enabled, null);
  const { circaJourneyPhotoPolicy } = require("../modules/circa.ewaste/data/sample-v001/journey-photo-policy/records/circaEWasteJourneyPhotoPolicyData");
  const photo = require(path.join(frameworkRoot, "nodics.waste/modules/wasteSubmission/src/service/defaultWastePhotoMetadataProviderService"));
  const globals = { CONFIG: global.CONFIG };
  t.after(() => Object.assign(global, globals));
  global.CONFIG = { get: key => waste[key] };
  const { settings } = await photo.settingsFor({ tenant: circaJourneyPhotoPolicy.tenant }, async () => ({
    tenant: circaJourneyPhotoPolicy.tenant, applicationCode: circaJourneyPhotoPolicy.code,
    enabled: circaJourneyPhotoPolicy.photoMetadataSuggestionEnabled,
  }));
  assert.equal(settings.enabled, true);
  assert.equal(waste.wasteSubmission.metadataSuggestion.adapter, "openai");
  assert.equal(waste.eWaste.application.projectModuleName, "circa.ewaste");
  assert.equal(waste.eWaste.conversation.project, undefined);
  assert.equal(waste.eWaste.conversation.adapter, undefined);
  const provider = require(path.join(frameworkRoot,
    "nodics.copilot/modules/copilotProviders/modules/copilotProvider/src/service/defaultCopilotProviderService"));
  const guidance = provider.getEffectiveConfiguration({ configuration: waste.copilot.providers,
    profile: waste.eWaste.conversation.profile, deriveLocalChatAdapter: true });
  assert.equal(guidance.adapterName, "ollama");
  assert.equal(guidance.profileName, "customerGuidance");
  const marketplace = require("../envs/kickoffLocal/wasteServer/config/properties").eWaste?.marketplace;
  assert.equal(marketplace?.currency, undefined, "Bidding owns the approved Store currency");
  assert.equal(marketplace?.jurisdiction, undefined, "The published Tax owner supplies jurisdiction");
  assert(waste.eWaste.journey.arrivalRadiusMetres > 0);
  assert.equal(
    waste.eWaste.outcomeCommunication.detailLinks.IN_APP.url,
    null,
  );
  const commerce = loadRuntime("commerceServer", "kickoffLocal");
  assert.equal(commerce.eWaste?.conversation?.project, undefined);
  assert.equal(activeModuleNames(commerce).includes("eWaste"), false);
  assert.equal(
    commerce.order.refunds.ownerPorts.eWaste,
    undefined,
    "Retired eWaste reversals must not remain a configured refund port",
  );
  assert.equal(commerce.bidding.holdTiming, "CHECKOUT_AFTER_ACCEPTANCE");
  assert.equal(commerce.bidding.validitySeconds, 86400);
  assert.equal(commerce.digitalCore.merchantRedemption.enabled, null);
  assert.equal(commerce.digitalCore.merchantRedemption.storeScope.enabled, null);
  assertNoKickoffCoreData();
  const enrollment = require("./evidence/owner-sample-replay/defaultEnterpriseMerchantRedemption.json");
  assert.equal(enrollment.tenant, "default");
  assert.deepEqual(enrollment.policies, [{
    moduleName: "digitalCore", scopeCode: "merchantRedemption", action: "ADOPT",
    digest: "51c0c88e60a935baab8de03677841281753d212c82245c54d4fa2d7edb9ef15f",
    entries: [{ enterpriseCode: "default", outletPolicy: "STORE_REQUIRED" }],
  }]);
  assert.equal(
    commerce.digitalCore.merchantRedemption.providerService,
    "DefaultDigitalCommerceMerchantScreenProviderService",
  );
});

test("WCMS Online admits only selected Apparel origins while Waste keeps them closed", () => {
  const variables = { NODICS_AGORA_DOMAINS: "none", VITE_AGORA_APPAREL_PORT: "3371" };
  const origin = "http://localhost:3371";
  const platform = loadRuntime("platformServer", "kickoffLocal", variables);
  assert.equal(activeModuleNames(platform).includes("agora.apparel"), false);

  const online = loadRuntime("wcmsOnlineServer", "kickoffLocal", variables);
  assert.equal(activeModuleNames(online).includes("agora.apparel"), false);
  assert.equal(corsOrigins(online).allowedOrigins.includes(origin), false);
  const admitted = corsOrigins(loadRuntime("wcmsOnlineServer", "kickoffLocal",
    { ...variables, NODICS_AGORA_DOMAINS: "apparel" }));
  assert.ok(admitted.allowedOrigins.includes(origin));
  assert.equal(admitted.deniedOrigins.includes(origin), false);
  assert.equal(admitted.allowedOrigins.includes("http://localhost:3300"), false);

  const waste = loadRuntime("wasteServer", "kickoffLocal", variables);
  assert.equal(corsOrigins(waste).allowedOrigins.includes(origin), false);
});

test(
  "Local Copilot selects Ollama and inherits accounting mechanics without budget or enrollment overrides",
  () => {
    const authored = require("../envs/kickoffLocal/platformServer/config/properties");
    assert.equal(authored.copilot.providers, undefined);
    const configuration = loadRuntime("platformServer", "kickoffLocal").copilot;
    const orchestration = require(path.join(frameworkRoot, "nodics.copilot/modules/copilotCore/src/service/defaultCopilotOrchestrationService"));
    const providers = orchestration.providerConfiguration(configuration);
    const providerRoot = path.join(frameworkRoot, "nodics.copilot/modules/copilotProviders/modules/copilotProvider");
    const usage = require(path.join(providerRoot, "src/service/defaultCopilotUsageService"));
    const { platformBudget } = require(path.join(providerRoot, "data/manifest.json")).sections;
    const defaults = require(path.join(providerRoot, "data/init-v001/records/accounting/copilotBootstrapBudget.json"));
    assert.equal(usage.validate(providers.accounting), providers.accounting);
    const provider = require(path.join(frameworkRoot, "nodics.copilot/modules/copilotProviders/modules/copilotProvider/src/service/defaultCopilotProviderService"));
    assert.equal(providers.enabled, true);
    assert.equal(provider.selectDefaultAdapter(providers), "ollama");
    for (const key of ["tenantLimit", "enterprises", "enabled"])
      assert.equal(Object.hasOwn(providers.accounting, key), false);
    assert.equal(platformBudget.selectionPolicy, "DEFAULT");
    assert.deepEqual(defaults, { enterpriseLimit: 100000, employeeLimit: 100000, principalCode: "admin",
      profiles: ["conversation", "structuredTool", "evaluation"] });
  },
);
