/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @override Extend the owner’s test scenarios with project-specific cases and retain the existing assertions.
 * @module circa.ewaste/test/circaResolvedComposition @description Protects resolved deployment choices while reusable protocol metadata moves to framework owners. @owner circa.ewaste @layer test */
const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { createHash } = require("node:crypto");
const { createRequire } = require("node:module");
const path = require("node:path");
const {
  loadRuntime,
  activeModuleNames,
  frameworkRoot,
} = require("../../../test/helpers/configuration");
const snapshots = require("./fixtures/circaResolvedCompositionBeforeMetadataExtraction.json");
const projectRoot = path.resolve(__dirname, "../../..");
const framework = file => require(path.join(frameworkRoot, file));
const requireFoundation = createRequire(path.join(frameworkRoot, "nodics.foundation/package.json"));
const get = (value, selector) =>
  selector.split(".").reduce((item, key) => item?.[key], value) ?? null;
const scopedOwners = {
  "eWaste.channelAuthentication": "eWaste",
  "eWaste.outcomeCommunication": "eWaste",
  "eWaste.journey": "eWaste",
  "order.disputes": "order",
  "order.refunds": "order",
  "media.customerUploads": "media",
  "digitalCore.merchantRedemption": "digitalCore",
  "waste.operations": "wasteCore",
};

const { reviewedRecord, reviewedHistoricalDecision } = require("./helpers/reviewedRecord");

for (const snapshot of snapshots.filter(prior => prior.environment === "kickoffLocal"))
  test(
    snapshot.environment +
      "/" +
      snapshot.server +
      " preserves effective identity, delivery and customer choices",
    async t => {
      const runtime = loadRuntime(snapshot.server, snapshot.environment);
      const modules = activeModuleNames(runtime);
      const globals = { CONFIG: global.CONFIG, SERVICE: global.SERVICE, NODICS: global.NODICS };
      t.after(() => Object.assign(global, globals));
      global.CONFIG = { get: key => runtime[key] };
      const packages = [
        framework("nodics.accelerators/modules/waste/modules/eWaste/package.json"),
        require("../package.json"),
      ];
      global.NODICS = {
        getActiveModules: () => modules,
        getRawModule(name) {
          const metaData = packages.find(pack => pack.name === name);
          return metaData && modules.includes(name) ? { name, metaData } : undefined;
        },
      };
      for (const [selector, original] of Object.entries(snapshot.expected)) {
        // Profile enrollment supplies the application now. Its legacy compatibility
        // defaults remain available only for active Profile compositions.
        if (selector === "profileExternalIdentity.enabled" || selector === "profileExternalIdentity.applications") {
          const expected = !modules.includes("profile") ? null :
            selector.endsWith(".enabled") ? false : {};
          assert.deepEqual(get(runtime, selector), expected, selector);
          continue;
        }
        if (scopedOwners[selector] && !modules.includes(scopedOwners[selector])) {
          assert.equal(get(runtime, selector), null, selector);
          continue;
        }
        if (selector === "wasteImpact.calculation") {
          if (!modules.includes("wasteImpact")) {
            assert.equal(runtime.wasteImpact, undefined, "Inactive owners contribute no copied provider defaults");
          } else {
            const dispatcher = framework("nodics.waste/modules/wasteImpact/src/service/defaultWasteImpactCalculationService");
            assert.equal(runtime.wasteImpact.calculation.providerProfile, null);
            const { circaWasteImpactProviderPolicy } =
              reviewedRecord("circa.ewaste", "impactProviderPolicy", "wasteImpact", "WASTE");
            const { circa_CIRCA_EWASTE_ESTIMATE } =
              require("../data/sample-v001/waste-policy/records/eWasteImpactProfileData");
            const profile = { ...circa_CIRCA_EWASTE_ESTIMATE, ...circaWasteImpactProviderPolicy };
            global.SERVICE = { DefaultWastePersistenceService: {
              list: async (_schema, request, query) => {
                assert.equal(request.tenant, "default");
                assert.deepEqual(query, { code: profile.code });
                return [profile];
              },
            } };
            const settings = await dispatcher.settingsForStoredProfile({ tenant: "default" }, {
              profileCode: profile.code, revision: profile.revision, providerProfile: profile.metadata.providerProfile,
            });
            assert.deepEqual(settings, original, "The retained profile preserves the effective provider contract");
          }
          continue;
        }
        let expected = structuredClone(original);
        if (selector === "digitalCore.merchantRedemption" && modules.includes("digitalCore")) {
          const defaults = require(path.join(frameworkRoot,
            "nodics.commerce/modules/digitalCommerce/modules/digitalCore/config/properties")).digitalCore.merchantRedemption;
          const ownerRoot = "nodics.commerce/modules/digitalCommerce/modules/digitalCore";
          const labels = framework(ownerRoot + "/data/backoffice/digitalWorkspacePresentationData").merchantRedemption;
          const { presentation: overrides, ...policy } = get(runtime, selector);
          const { presentation: historical, ...expectedPolicy } = expected;
          assert.deepEqual({ ...labels, ...overrides }, { ...labels, ...historical }, selector);
          expectedPolicy.pricedProvider.qualified = false;
          expectedPolicy.enabled = defaults.enabled;
          expectedPolicy.storeScope.enabled = defaults.storeScope.enabled;
          expectedPolicy.storeScope.qualified = defaults.storeScope.qualified;
          assert.deepEqual(policy, expectedPolicy, selector);

          const merchant = framework(ownerRoot + "/src/service/defaultDigitalCommerceMerchantService");
          const workspace = await merchant.workspace.call({ ...merchant,
            staff: async request => request,
            redemptionDecision: async () => ({ storeRequired: false }),
            itemEvidenceSelected: () => false,
          }, {});
          assert.equal(workspace.storeLabel, historical.storeLabel);
          assert.equal(workspace.pricedSourceLabel, historical.pricedSourceLabel);
          continue;
        }
        if (selector === "eWaste.journeys") expected = null;
        if (selector === "eWaste.channelAuthentication") {
          const channel = framework("nodics.accelerators/modules/waste/modules/eWaste/src/service/defaultEWasteChannelAuthenticationService");
          const { circaJourneyPolicy } = reviewedRecord("circa.ewaste", "journeyPolicy", "eWaste", "WASTE");
          const { circaJourneyChannelPolicy } = reviewedRecord("circa.ewaste", "journeyChannelPolicy", "eWaste", "WASTE");
          const row = { ...circaJourneyPolicy, ...circaJourneyChannelPolicy };
          const { enterpriseCode } = require("../../../test/evidence/owner-sample-replay/owner-settings/circa.ewaste/data/sample-v001/external-application-enrollment/records/externalApplicationEnrollment.json");
          const request = { tenant: row.tenant, enterpriseCode };
          assert.equal(row.code, runtime.eWaste.application.code);
          assert.equal(row.tenant, request.tenant);
          assert.deepEqual(get(runtime, selector), { enabled: null, timeoutMs: expected.timeoutMs, channels: {} });
          global.SERVICE = {
            DefaultEWasteJourneyService: framework("nodics.accelerators/modules/waste/modules/eWaste/src/service/defaultEWasteJourneyService"),
            DefaultWastePersistenceService: { context: ({ tenant }) => ({ tenant }) },
            DefaultEWasteJourneyPolicyService: {
              get: async ({ tenant, query }) => {
                assert.deepEqual(query, { tenant, code: row.code });
                return { code: "SUC_FIND_00000", count: 1, result: [row] };
              },
            },
          };
          assert.deepEqual(await channel.policy(request, "TELEGRAM"), {
            ...expected.channels.TELEGRAM, timeoutMs: expected.timeoutMs,
          });
          assert.equal(channel.applicationCode(runtime.eWaste, "TELEGRAM"), undefined);
          const governed = { ...runtime.eWaste, channelAuthentication: row.channelAuthentication };
          assert.equal(channel.applicationCode(governed, "TELEGRAM"), expected.channels.TELEGRAM.applicationCode);
          continue;
        }
        if (selector === "eWaste.outcomeCommunication") {
          const communication = framework("nodics.accelerators/modules/waste/modules/eWaste/src/service/defaultEWasteOutcomeCommunicationService");
          global.SERVICE = {
            DefaultHttpHardeningService: framework("nodics.foundation/modules/nRouter/src/service/defaultHttpHardeningService"),
            DefaultModuleService: framework("nodics.foundation/modules/nService/src/service/module/defaultModuleService"),
          };
          assert.equal(communication.inAppDetailDestination(), expected.detailLinks.IN_APP.url);
          expected.connectionName = null;
          expected.detailLinks.IN_APP.url = null;
          assert.equal(runtime.eWaste.outcomeCommunication.detailLinks.IN_APP.endpointCode, undefined);
          const { circaJourneyPolicy } = reviewedRecord("circa.ewaste", "journeyPolicy", "eWaste", "WASTE");
          const { circaJourneyOutcomePolicy } = reviewedRecord("circa.ewaste", "journeyOutcomePolicy", "eWaste", "WASTE");
          const row = { ...circaJourneyPolicy, ...circaJourneyOutcomePolicy };
          const { enabled, detailLinks } = get(runtime, selector);
          assert.equal(enabled, null);
          assert.equal(detailLinks.TELEGRAM.url, null);
          global.SERVICE.DefaultEWasteExperienceService =
            framework("nodics.accelerators/modules/waste/modules/eWaste/src/service/defaultEWasteExperienceService");
          global.SERVICE.DefaultEWasteJourneyService = { readPolicy: async () => row };
          assert.deepEqual(await communication.settingsFor({ tenant: row.tenant }), expected, selector);
          continue;
        }
        if (selector === "eWaste.journey") {
          const { circaJourneyPolicy } = reviewedRecord("circa.ewaste", "journeyPolicy", "eWaste", "WASTE");
          assert.equal(circaJourneyPolicy.active, true);
          assert.equal(circaJourneyPolicy.arrivalRadiusMetres, original.arrivalRadiusMetres);
          assert.deepEqual(circaJourneyPolicy.reviewAssignment, original.reviewAssignment);
          const defaults = framework("nodics.accelerators/modules/waste/modules/eWaste/config/properties").eWaste.journey;
          delete expected.reviewAssignment;
          expected.arrivalRadiusMetres = defaults.arrivalRadiusMetres;
          expected.arrivalRadiusOverrideMetres = defaults.arrivalRadiusOverrideMetres;
        }
        // Authority selectors now use publication scopes. The historical fixture retains role names.
        if (selector === "eWaste.targetAuthorities") {
          expected = modules.includes("eWaste")
            ? {
              commerce: { publication: "OPERATIONAL" },
              commerceStaged: { publication: "STAGED" },
              engagement: { publication: "OPERATIONAL" },
              wcms: { publication: "STAGED" },
            }
            : null;
        }
        if (selector === "waste.operations" && expected.profileTarget?.runtimeRole === "PLATFORM") {
          const scope = framework("nodics.waste/modules/wasteCore/src/service/defaultWasteOperationalAccessService");
          let invocation;
          global.SERVICE = { DefaultModuleService: { invokeModule: async options => {
            invocation = options;
            return { principalCode: "auditor", enterprise: { code: "fixture" }, scopes: [], deniedScopes: [] };
          } } };
          const request = { tenant: "tenant-fixture", authorization: "Bearer synthetic-scope", authData: { tenant: "tenant-fixture", principalType: "human", tokenType: "access", loginId: "auditor", entCode: "fixture" } };
          await scope.context(request);
          assert.equal(invocation.moduleName, "profile");
          assert.equal(invocation.connectionName, expected.profileTarget.connectionName);
          assert.deepEqual(invocation.targetAuthority, { publication: "OPERATIONAL" });
          assert.equal(invocation.tenant, request.tenant);
          assert.equal(invocation.header.Authorization, request.authorization);
          delete expected.profileTarget.connectionName;
          delete expected.profileTarget.runtimeRole;
          expected.profileTarget.targetAuthority = { publication: "OPERATIONAL" };
        }
        if (selector === "waste.operations") {
          delete expected.requireScopes;
          expected.requireVerification = null;
        }
        if (selector === "order.disputes" || selector === "order.refunds") {
          const operation = selector.endsWith(".disputes") ? "DISPUTE" : "REFUND";
          const review = reviewedHistoricalDecision("kickoffCore", "orderReviewOriginPolicy", "order", "COMMERCE");
          assert.equal(review.decisions[operation].orderCodePrefixes, undefined);
          assert.deepEqual(review.decisions[operation].applicationStores, [{ applicationCode: "CIRCA_EWASTE", storeCode: "circaMainStore" }]);
          assert.deepEqual(review.decisions[operation].stores.map(store => store.storeCode), Object.keys(original.storeCodes));
          if (operation === "REFUND")
            assert.deepEqual(Object.fromEntries(review.decisions.REFUND.stores.map(store => [store.storeCode, store.ownerPort])), original.ownerByStore);
          expected = get(framework("nodics.commerce/modules/checkout/modules/order/config/properties"), selector);
        }
        if (selector === "fulfillmentCore.customerShipping" && modules.includes("fulfillmentCore")) {
          const { catalogue } = require("../../../test/evidence/owner-sample-replay/fulfillment-communication/kickoffCore/data/sample-v001/fulfillment/records/kickoffCustomerFulfillmentMethodsData");
          assert.equal(catalogue.active, true);
          assert.deepEqual(catalogue.methods, original.methods);
          assert.deepEqual(catalogue.returnMethods, original.returnMethods);
          const ownerRoot = "nodics.commerce/modules/fulfillment/modules/fulfillmentCore";
          const owner = framework(ownerRoot + "/src/service/defaultFulfillmentOperationService");
          const request = { tenant: catalogue.tenant, authData: { tenant: catalogue.tenant } };
          const deliverable = { methods: original.methods, returnMethods: original.returnMethods };
          const empty = { methods: [], returnMethods: [] };
          let selected = catalogue;
          const previous = global.SERVICE;
          try {
            global.SERVICE = {
              DefaultFulfillmentReturnExecutionService: framework(ownerRoot + "/src/service/defaultFulfillmentReturnExecutionService"),
              DefaultFulfillmentCustomerMethodsService: { get: async input => {
                assert.equal(input.tenant, catalogue.tenant);
                assert.deepEqual(input.query, { tenant: catalogue.tenant, code: catalogue.code });
                const result = selected ? [selected] : [];
                return { code: "SUC_FIND_00000", count: result.length, result };
              } },
            };
            assert.deepEqual(await owner.customerMethods(request), deliverable);
            selected = { ...catalogue, active: false };
            assert.deepEqual(await owner.customerMethods(request), empty);
            selected = undefined;
            assert.deepEqual(await owner.customerMethods(request), empty);
          } finally {
            global.SERVICE = previous;
          }
          expected = get(framework(ownerRoot + "/config/properties"), selector);
        }
        if (selector === "wasteSubmission.metadataSuggestion" && modules.includes("wasteSubmission")) {
          expected.maximumRequestBytes = framework("nodics.waste/modules/wasteSubmission/config/properties").wasteSubmission.metadataSuggestion.maximumRequestBytes;
          const { circaJourneyPhotoPolicy } =
            reviewedRecord("circa.ewaste", "journeyPhotoPolicy", "eWaste", "WASTE");
          assert.equal(circaJourneyPhotoPolicy.code, runtime.eWaste.application.code);
          assert.equal(circaJourneyPhotoPolicy.photoMetadataSuggestionEnabled, original.enabled);
          expected.enabled = null;
        }
        if (selector === "eWaste.rewardValuationService") {
          assert.equal(
            get(runtime, selector),
            null,
            "Unused service-selection metadata is removed, not activated",
          );
        } else assert.deepEqual(get(runtime, selector), expected, selector);
      }
      const schema =
        runtime.runtimeConfigurationSchemas?.telegramExternalIdentity;
      if (!modules.includes("profile"))
        return assert.equal(schema, undefined, "Inactive Profile must not acquire an orphan credential schema");
      assert.equal(schema.ownerModule, "profile");
      const [field] = schema.fields;
      assert.equal(field.credentialReference, undefined);
      assert.equal(field.path, undefined);
      assert.equal(field.defaultCredentialReference, "telegram.bot.identity");
      assert.equal(field.credentialReferenceResolver, "DefaultExternalIdentityService");
    },
  );

test("Profile enrollment selects the logical Telegram credential for the active Circa application", async t => {
  const platform = loadRuntime("platformServer");
  const manifest = require("../data/manifest.json");
  assert.equal(manifest.sections.circaTelegramExternalApplication, undefined);
  const release = require("../../../test/evidence/owner-sample-replay/owner-settings/circa.ewaste/data/manifest.json").sections.circaTelegramExternalApplication;
  assert.equal(release.selectionPolicy, "EXPLICIT");
  assert.equal(release.owningDomain, "profile");
  assert.equal(release.destinationRole, "PLATFORM");
  assert.equal(release.installer, "EXTERNAL_APPLICATION_ENROLLMENT");
  const [[file, checksum]] = Object.entries(release.files);
  const input = readFileSync(path.join(__dirname, "../../../test/evidence/owner-sample-replay/owner-settings/circa.ewaste/data", file));
  assert.equal(createHash("sha256").update(input).digest("hex"), checksum);
  const { enterpriseCode, credentialReference } = JSON.parse(input);
  const applicationCode = manifest.module;
  const enterprise = { code: enterpriseCode, active: true, tenant: { code: "default", active: true } };
  const schemaOwner = framework("nodics.foundation/modules/nSystem/src/service/config/defaultRuntimeConfigurationSchemaService");
  const enrollment = framework("nodics.platform/modules/profile/src/service/identity/defaultExternalApplicationEnrollmentService");
  const identity = framework("nodics.platform/modules/profile/src/service/identity/defaultExternalIdentityService");
  const globals = Object.fromEntries(
    ["CONFIG", "NODICS", "SERVICE", "CLASSES", "_", "UTILS"].map(key => [key, global[key]]),
  );
  t.after(() => Object.assign(global, globals));
  global.CONFIG = { get: key => platform[key], getProperties: () => platform };
  global.NODICS = {
    getActiveModules: () => activeModuleNames(platform),
    getRawModule: code => code === applicationCode ? { metaData: require("../package.json") } : undefined,
    getCustomHome: () => projectRoot,
    getNodicsHome: () => path.join(frameworkRoot, "nodics.foundation"),
  };
  global.UTILS = framework("nodics.foundation/modules/nDatabase/database/src/utils/utils");
  global._ = requireFoundation("lodash");
  global.CLASSES = { NodicsError: class extends Error {
    constructor(code) {
      super(code);
      this.code = code;
    }
  } };
  let row;
  global.SERVICE = {
    DefaultFrameworkInitializerService: framework("nodics.foundation/modules/nConfig/src/service/DefaultFrameworkInitializerService"),
    DefaultModuleService: { isLocalModuleActive: name => activeModuleNames(platform).includes(name) },
    DefaultEnterpriseService: { retrieveEnterprise: async code => code === enterpriseCode ? enterprise : undefined },
    DefaultIdentityGovernanceService: { getSystemAuthData: () => ({ isSystem: true }) },
    DefaultExternalIdentityService: identity,
    DefaultExternalApplicationEnrollmentService: enrollment,
    DefaultExternalIdentityApplicationService: { get: async request => {
      assert.equal(enrollment.guardRead(request), true);
      assert.equal(request.tenant, enterprise.tenant.code);
      const found = row && Object.entries(request.query).every(([key, value]) => row[key] === value);
      return { code: "SUC_FIND_00000", result: found ? [structuredClone(row)] : [] };
    } },
  };
  const tenant = enterprise.tenant.code;
  const schemaCode = "telegramExternalIdentity";
  const schema = platform.runtimeConfigurationSchemas[schemaCode];
  const resolvePath = async () => {
    const resolved = await schemaOwner.resolveSchemaCredentials(schemaCode, schema, tenant);
    return schemaOwner.resolveFieldPath(resolved.fields[0]);
  };
  await assert.rejects(identity.resolveApplication(applicationCode, enterpriseCode, tenant), /ERR_PROFILE_EXTERNAL_ASSERTION/);
  assert.deepEqual(await resolvePath(), ["credentials", "telegram.bot.identity", "value"]);
  row = {
    code: enrollment.recordCode(applicationCode, enterpriseCode),
    applicationCode, enterpriseCode, credentialReference, provider: "TELEGRAM", active: true, revision: 0,
  };
  const { application } = await identity.resolveApplication(applicationCode, enterpriseCode, tenant);
  assert.equal(application.credentialReference, credentialReference);
  assert.equal(application.requireBrowserHandoff, true);
  assert.deepEqual(await resolvePath(), ["credentials", credentialReference, "value"]);
  await assert.rejects(identity.resolveApplication(applicationCode, enterpriseCode, "other"), /ERR_PROFILE_EXTERNAL_ASSERTION/);
  row.active = false;
  await assert.rejects(identity.resolveApplication(applicationCode, enterpriseCode, tenant), /ERR_PROFILE_EXTERNAL_ASSERTION/);
});

test("Framework owns the provider descriptor and generic credential schema", () => {
  const profile = require(
    path.join(
      frameworkRoot,
      "nodics.platform/modules/profile/config/properties",
    ),
  );
  const owner = require(
    path.join(
      frameworkRoot,
      "nodics.accelerators/modules/waste/modules/eWaste/config/properties",
    ),
  );
  const demo = require("../config/properties");
  assert.equal(profile.profileExternalIdentity.enabled, false);
  assert.deepEqual(profile.profileExternalIdentity.applications, {});
  assert.equal(
    profile.runtimeConfigurationSchemas.telegramExternalIdentity.fields[0]
      .defaultCredentialReference,
    "telegram.bot.identity",
  );
  assert.doesNotMatch(
    JSON.stringify([
      profile.runtimeConfigurationSchemas.telegramExternalIdentity,
      owner.eWaste.application,
    ]),
    /circa|greenperks|renewworks|loopcycle/i,
  );
  const order = require(
    path.join(
      frameworkRoot,
      "nodics.commerce/modules/checkout/modules/order/config/properties",
    ),
  );
  assert.equal(order.order.refunds.enabled, undefined);
  assert.equal(demo.runtimeConfigurationSchemas, undefined);
  assert.equal(demo.order, undefined);
  assert.equal(demo.eWaste.targetAuthorities, undefined);
});
