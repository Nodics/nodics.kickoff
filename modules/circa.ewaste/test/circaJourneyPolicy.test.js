/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @module circa.ewaste/test/circaJourneyPolicy.test
 * @description Checks that outcome policy is a separate explicit Waste adoption for the exact active journey predecessor.
 * @layer test
 * @owner circa.ewaste
 * @override Extend the owner’s test scenarios with project-specific cases and retain the existing assertions.
 */


"use strict";
const path = require("node:path");
const { frameworkRoot } = require("../../../test/helpers/configuration");
const test = require("node:test"),
  assert = require("node:assert/strict");
const service = require(path.join(frameworkRoot, "nodics.accelerators/modules/waste/modules/eWaste/src/service/defaultEWasteJourneyService"));
const settings = require(path.join(frameworkRoot, "nodics.accelerators/modules/waste/modules/eWaste/config/properties")).eWaste.journey;
const { circaJourneyPolicy } = require("../data/sample-v001/journey-policy/records/circaEWasteJourneyPolicyData");
const policyContext = { tenant: "default" };
function adoptJourneyPolicy() {
  SERVICE.DefaultEWasteJourneyPolicyService = {
    get: async (request) => {
      assert.deepEqual(request.query, { tenant: policyContext.tenant, code: circaJourneyPolicy.code });
      assert.equal(request.options.skipItemCache, true);
      return { code: "SUC_FIND_00000", count: 1, result: [structuredClone(circaJourneyPolicy)] };
    },
  };
}

test("outcome policy is a separate explicit Waste adoption for the exact active journey predecessor", async () => {
  const fs = require("node:fs");
  const { createHash } = require("node:crypto");
  const projectRoot = path.resolve(__dirname, "../../..");
  const data = path.resolve(__dirname, "../data");
  const manifest = require(path.join(data, "manifest.json"));
  const section = manifest.sections.journeyOutcomePolicy;
  const [headerPath, recordPath] = Object.keys(section.files);
  const header = require(path.join(data, headerPath)).eWaste.circaEWasteJourneyOutcomePolicyData;
  const { circaJourneyOutcomePolicy } = require(path.join(data, recordPath));
  const projector = require(path.join(frameworkRoot,
    "nodics.foundation/modules/nConfig/src/service/defaultDeploymentConfigurationProjectionService"));
  await projector.resolve({ projectRoot, frameworkRoot, environment: "kickoffLocal", server: "wasteServer" });
  const imports = SERVICE.DefaultDataReleaseService;
  const release = imports.discoverManifestRelease({ moduleName: "circa.ewaste", sectionCode: "journeyOutcomePolicy" }, "sample");
  assert.equal(release.selectionPolicy, "EXPLICIT");
  assert.equal(imports.validateDestination(release), true);
  assert.deepEqual(imports.releaseDestinationTargets(release).map(target => target.schemaName), ["eWasteJourneyPolicy"]);
  const { stages } = require("./evidence/setup-observation/circa-native-reviewed-revision-25.json");
  assert.equal(stages.length, 93);
  assert(!JSON.stringify(stages).includes("journeyOutcomePolicy"));
  for (const [file, digest] of Object.entries(section.files))
    assert.equal(createHash("sha256").update(fs.readFileSync(path.join(data, file))).digest("hex"), digest);

  const files = require(path.join(frameworkRoot,
    "nodics.foundation/modules/nData/nImport/import/src/service/process/file/defaultFileDataImportProcessService"));
  const models = require(path.join(frameworkRoot,
    "nodics.foundation/modules/nData/nImport/import/src/service/process/model/defaultModelImportProcessService"));
  NODICS.getActiveTenants = () => ["default", "otherTenant"];
  const fileProcess = { ...files, LOG: { warn: () => {} } };
  assert.deepEqual(fileProcess.resolveTargetTenants({ tenant: "default" }, header), ["default"]);
  assert.deepEqual(fileProcess.resolveTargetTenants({ tenant: "otherTenant" }, header), []);
  assert.equal(header.options.operation, "update");
  assert.deepEqual(models.resolveImportModelQuery(header.query, circaJourneyOutcomePolicy), {
    code: circaJourneyPolicy.code,
    tenant: circaJourneyPolicy.tenant,
    active: circaJourneyPolicy.active,
    arrivalRadiusMetres: circaJourneyPolicy.arrivalRadiusMetres,
    "reviewAssignment.queueCode": circaJourneyPolicy.reviewAssignment.queueCode,
    "reviewAssignment.label": circaJourneyPolicy.reviewAssignment.label,
    outcomeCommunication: { $exists: false },
  });
  const authored = require("../../../envs/kickoffLocal/wasteServer/config/properties").eWaste?.outcomeCommunication;
  assert.deepEqual(Object.keys(circaJourneyOutcomePolicy).sort(), ["code", "outcomeCommunication", "tenant"]);
  assert.deepEqual(circaJourneyOutcomePolicy.outcomeCommunication, {
    enabled: true, telegramDetailUrl: "https://t.me/nodics_ewaste_circa_local_bot",
  });
  assert.equal(authored, undefined);
});
let draft, seen, centres;
test.beforeEach(() => {
  draft = {
    code: "d1",
    revision: 1,
    submissionStatus: "DRAFT",
    submittedFacts: { quantity: 1 },
    metadata: {},
  };
  seen = [];
  centres = [
    {
      code: "c1",
      name: { en: "Centre" },
      location: { latitude: 25, longitude: 55, status: "ACTIVE" },
    },
  ];
  global.CONFIG = { get: () => ({ journey: settings, applicationCode: circaJourneyPolicy.code }) };
  global.SERVICE = {
    DefaultEWasteJourneyService: require(path.join(frameworkRoot, "nodics.accelerators/modules/waste/modules/eWaste/src/service/defaultEWasteJourneyService")),
    DefaultEWasteJourneyPolicyService: { get: async () => ({ code: "SUC_FIND_00000", count: 0, result: [] }) },
    DefaultWastePersistenceService: {
      context: (request) => ({ tenant: request.tenant || policyContext.tenant, authData: {} }),
      fail: (code, message) => {
        throw Object.assign(new Error(message), { code });
      },
      revision: (d, r) => assert.equal(d.revision, r),
      update: async (schema, request, old, patch) => {
        assert.equal(draft.revision, old.revision);
        draft = { ...old, ...patch, revision: old.revision + 1 };
        return draft;
      },
    },
    DefaultEWasteExperienceService: {
      experience: async () => ({ centres }),
      readDraft: async () => draft,
      confirm: async () => {
        seen.push("confirm");
        draft = {
          ...draft,
          revision: draft.revision + 1,
          submissionStatus: "SUBMITTED",
          metadata: { ...draft.metadata, confirmationKey: "command-key" },
        };
        return draft;
      },
      attachPhoto: async () => {
        seen.push("attach");
        return draft;
      },
    },
  };
});
test.afterEach(() => {
  delete global.CONFIG;
  delete global.SERVICE;
});
const position = () => ({ latitude: 25, longitude: 55, capturedAt: Date.now() });
test("outside arrival radius returns nearest three and never opens photo", async () => {
  centres = Array.from({ length: 4 }, (_, i) => ({
    code: `c${i}`,
    name: { en: "Centre" },
    location: { latitude: 25.01 + i * 0.01, longitude: 55, status: "ACTIVE" },
  }));
  const result = await service.arrival({
    expectedRevision: 1,
    payload: { position: position() },
  });
  assert.equal(result.nextAction, "TRAVEL");
  assert.equal(result.centres.length, 3);
  assert.equal(result.draft.metadata.arrival, null);
});
test("Circa submission uses its adopted review queue and owner deposit copy", async () => {
  CONFIG.get = () => ({ journey: settings, applicationCode: circaJourneyPolicy.code });
  adoptJourneyPolicy();
  SERVICE.DefaultWasteSubmissionOperationService = require(path.join(frameworkRoot,
    "nodics.waste/modules/wasteSubmission/src/service/defaultWasteSubmissionOperationService"));
  draft.submittedFacts.preferredCollectionPointCode = "previous-centre";
  draft.metadata.estimate = { code: "previous-estimate" };
  await service.arrival({
    ...policyContext,
    expectedRevision: 1,
    payload: { position: position() },
  });
  assert.equal(draft.submittedFacts.preferredCollectionPointCode, centres[0].code);
  assert.equal(draft.metadata.estimate, null);
  const result = await service.confirm({
    ...policyContext,
    expectedRevision: draft.revision,
    idempotencyKey: "command-key",
  });
  assert.equal(result.metadata.reviewAssignment.status, "ASSIGNED");
  assert.equal(result.metadata.reviewAssignment.queueCode, circaJourneyPolicy.reviewAssignment.queueCode);
  assert.equal(result.metadata.reviewAssignment.label, circaJourneyPolicy.reviewAssignment.label);
  assert.equal(result.metadata.depositInstruction, settings.depositInstruction.replace("{centreName}", "Centre"));
});
test("Circa retains its configured radius and public journey errors", () => {
  assert.equal(settings.arrivalRadiusMetres, 50);
  assert.equal(settings.maximumAccuracyMetres, undefined);
  for (const code of ["POSITION_INVALID", "POSITION_STALE", "ARRIVAL_REQUIRED", "JOURNEY_UNAVAILABLE"]) {
    assert.equal(service.errorCode("ERR_EWASTE_" + code), "ERR_EWASTE_" + code);
  }
  assert.equal(service.errorCode("ERR_WASTE_REVISION_CONFLICT"), "ERR_WASTE_REVISION_CONFLICT");
});
test("Circa permits the same employee to review and approve when both permissions are granted", () => {
  const policy = require("./helpers/deploymentPolicy").runtime("wasteServer", "kickoffLocal").waste.operations;
  assert.equal(policy.requireScopes, undefined);
  assert.equal(policy.requireVerification, null);
  assert.equal(policy.requireDifferentApprover, false);
});

test("impact provider and profile failures cannot silently become a ready draft", async () => {
  SERVICE.DefaultWasteSubmissionOperationService={validateFacts:async()=>{}};
  for(const code of ["ERR_WASTE_IMPACT_PROFILE_INVALID","ERR_WASTE_IMPACT_PROVIDER_UNAVAILABLE"]) {
    SERVICE.DefaultEWasteExperienceService.estimate=async()=>{throw Object.assign(Error("Impact unavailable"),{code})};
    await assert.rejects(service.prepare({expectedRevision:1}),{code});
    assert.equal(draft.revision,1);
    assert.equal(draft.metadata.estimatePending,undefined);
  }
});

test("eWaste journey consumes deployment policy and preserves trusted branded origin", async () => {
  const domain = SERVICE.DefaultEWasteJourneyService;
  global.CONFIG = { get: (key) => key === "eWaste"
    ? { journey: { ...settings, arrivalRadiusMetres: 50 }, applicationCode: circaJourneyPolicy.code }
    : { journey: { arrivalRadiusMetres: 50 } } };
  assert.equal(service.settings().arrivalRadiusMetres, 50);
  assert.equal(service.settings().maximumPositionAgeMs, settings.maximumPositionAgeMs);
  let forwarded;
  SERVICE.DefaultEWasteExperienceService.prepareSubmission = async (request) => {
    forwarded = request;
    return draft;
  };
  const origin = { channel: "TELEGRAM", applicationCode: "circa" };
  await service.prepareSubmission({ authData: { eWasteOrigin: origin },
    payload: { position: position(), origin: { channel: "FORGED" } } });
  assert.equal(forwarded.preparationOrigin, origin);
  assert.deepEqual(service.origin({ payload: { origin } }), { channel: "WEB" });
  assert.equal(domain.errorCode("ERR_EWASTE_POSITION_STALE"), "ERR_EWASTE_POSITION_STALE");
});

test("experience and validation share inherited defaults and later customer overrides", async () => {
  const experienceSource = require(path.join(frameworkRoot, "nodics.accelerators/modules/waste/modules/eWaste/src/service/defaultEWasteExperienceService"));
  const experience = { ...experienceSource, settings: () => CONFIG.get("eWaste") };
  const defaults = require(path.join(frameworkRoot, "nodics.accelerators/modules/waste/modules/eWaste/config/properties")).eWaste.journey;
  const customer = { ...settings };
  for (const key of ["maximumPositionAgeMs", "captureTimeoutMs", "nearestCentreCount"]) {
    assert.equal(require("../config/properties").eWaste.journey, undefined);
    delete customer[key];
  }
  CONFIG.get = () => ({ journey: { ...defaults, ...customer }, applicationCode: circaJourneyPolicy.code });
  SERVICE.DefaultEWasteJourneyService = service;
  const now = Date.now();
  const assertProjection = async () => {
    const projected = experience.publicJourney();
    const effective = service.settings();
    assert.deepEqual(projected, Object.fromEntries(Object.entries(effective).filter(([key]) => !["reviewAssignment", "arrivalRadiusOverrideMetres"].includes(key))));
    assert.equal(projected.contractVersion, defaults.contractVersion);
    assert.equal(projected.reviewAssignment, undefined);
    return projected;
  };
  const initial = await assertProjection();
  assert.equal(initial.maximumPositionAgeMs, 60000);
  assert.equal(initial.captureTimeoutMs, 12000);
  assert.equal(initial.nearestCentreCount, 3);
  assert.equal(initial.arrivalRadiusMetres, 50);
  const observation = { ...position(), capturedAt: now - 61000 };
  const before = structuredClone(draft);
  await assert.rejects(service.arrival({ expectedRevision: 1, payload: { position: observation } }),
    { code: "ERR_EWASTE_POSITION_STALE" });
  await assert.rejects(service.arrival({ expectedRevision: 1, payload: { position: { ...position(), latitude: 999 } } }),
    { code: "ERR_EWASTE_POSITION_INVALID" });
  assert.deepEqual(draft, before);
  Object.assign(customer, { maximumPositionAgeMs: 120000, captureTimeoutMs: 18000,
    nearestCentreCount: 4, arrivalRadiusMetres: 125 });
  const overridden = await assertProjection();
  assert.equal(overridden.maximumPositionAgeMs, 120000);
  assert.equal(overridden.captureTimeoutMs, 18000);
  assert.equal(overridden.nearestCentreCount, 4);
  assert.equal(overridden.arrivalRadiusMetres, 125);
  assert.equal((await service.previewArrival({ payload: { position: observation } })).nextAction, "PHOTO");
  const custom = { ...service, distance: () => 100 };
  assert.equal((await custom.previewArrival({ payload: { position: position() } })).nextAction, "PHOTO");
  customer.arrivalRadiusMetres = 50;
  assert.equal((await custom.previewArrival({ payload: { position: position() } })).nextAction, "TRAVEL");
  centres = Array.from({ length: 5 }, (_, index) => ({
    code: "far-" + index, location: { latitude: 26 + index, longitude: 55, status: "ACTIVE" },
  }));
  assert.equal((await service.previewArrival({ payload: { position: position() } })).centres.length, 4);
  customer.captureTimeoutMs = 0;
  assert.throws(() => experience.publicJourney(), { code: "ERR_EWASTE_JOURNEY_UNAVAILABLE" });
  assert.throws(() => service.position(position()), { code: "ERR_EWASTE_JOURNEY_UNAVAILABLE" });
  assert.equal(defaults.captureTimeoutMs, 12000);
});

test("adopted Native 200m and inherited 50m radii retain inclusive boundaries and centre precedence", async () => {
  const { loadRuntime, activeModuleNames } = require("../../../test/helpers/configuration");
  const experienceSource = require(path.join(frameworkRoot, "nodics.accelerators/modules/waste/modules/eWaste/src/service/defaultEWasteExperienceService"));
  const experience = { ...experienceSource, settings: () => CONFIG.get("eWaste") };
  SERVICE.DefaultEWasteJourneyService = service;
  const properties = loadRuntime("wasteServer", "kickoffLocal");
  for (const [adopted, radius] of [[false, 50], [true, 200]]) {
    assert(activeModuleNames(properties).includes("eWaste"));
    assert(activeModuleNames(properties).includes("circa.ewaste"));
    CONFIG.get = (key) => properties[key];
    if (adopted) adoptJourneyPolicy();
    const projected = experience.publicJourney(await service.settingsFor(policyContext));
    assert.equal(projected.arrivalRadiusMetres, radius);
    assert.equal(projected.maximumPositionAgeMs, 60000);
    assert.equal(projected.captureTimeoutMs, 12000);
    assert.equal(projected.nearestCentreCount, 3);
    assert.equal(projected.reviewAssignment, undefined);
    assert.equal(projected.arrivalRadiusOverrideMetres, undefined);
    for (const distance of [radius - 1, radius, radius + 0.01, radius + 1]) {
      const arrival = await service.previewArrival.call(
        { ...service, distance: () => distance },
        { ...policyContext, payload: { position: position() } },
      );
      assert.equal(arrival.nextAction, distance <= radius ? "PHOTO" : "TRAVEL");
      assert.equal(arrival.policy.arrivalRadiusMetres, radius);
    }
    assert.equal(service.arrivalRadius({ arrivalRadiusMetres: 85 }, projected), 85);
  }
});
