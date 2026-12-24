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
 * @module circa.ewaste/test/circaReferenceCompatibility @description Checks current Circa Sample overrides against neutral eWaste Core and preserves the pinned preset for replay. @owner circa.ewaste @layer test */
const { ownerArtifact } = require('nodics.foundation/modules/nTooling/test/helpers/projectConfiguration');
const assert = require("node:assert/strict");
const test = require("node:test");
const path = require("node:path");
const fs = require("node:fs");
const crypto = require("node:crypto");
const { frameworkRoot } = require("../../../test/helpers/configuration");
const eWasteRoot = path.join(
  frameworkRoot,
  "nodics.accelerators/modules/waste/modules/eWaste",
);
const core = {
  profiles: Object.values(
    require(
      path.join(
        eWasteRoot,
        "data/core-v001/records/waste/eWasteImpactProfileData",
      ),
    ),
  ),
  categories: Object.values(
    require(
      path.join(eWasteRoot, "data/core-v001/records/waste/eWasteCategoryData"),
    ),
  ),
  itemTypes: Object.values(
    require(
      path.join(eWasteRoot, "data/core-v001/records/waste/eWasteItemTypeData"),
    ),
  ),
};
const policy = require(
  ownerArtifact(frameworkRoot, 'wasteCore', 'defaultWasteDataContributionPolicyService'),
);
const dataRoot = path.resolve(__dirname, "../data");
const sample = name => Object.values(require(path.join(dataRoot, "sample-v001/waste/records", name)));
const customerPolicy = name => Object.values(require(path.join(dataRoot, "sample-v001/waste-policy/records", name)));
const contribution = (records, project = false) => ({
  moduleName: project ? "circa.ewaste" : "eWaste",
  layerKind: project ? "PROJECT" : "SCENARIO_ACCELERATOR",
  records,
});
const categories = customerPolicy("eWasteCategoryData");
const itemTypes = customerPolicy("eWasteItemTypeData");

test("Current Circa waste and policy payloads retain every manifest hash", () => {
  const manifest = require("../data/manifest.json");
  for (const name of ["waste", "waste-policy"]) {
    for (const [file, hash] of Object.entries(manifest.sections[name].files)) {
      assert.equal(
        crypto
          .createHash("sha256")
          .update(fs.readFileSync(path.join(dataRoot, file)))
          .digest("hex"),
        hash,
        file,
      );
    }
  }
});

test("the selected Sample owns its additions and overrides only the selected Core taxonomy", () => {
  for (const [defaults, records] of [[core.categories, categories], [core.itemTypes, itemTypes]]) {
    const initial = structuredClone(defaults);
    const effective = policy.resolveByCode([contribution(records, true), contribution(defaults)]);
    assert.equal(new Set(records.map(row => row.code)).size, records.length);
    assert.equal(Object.keys(effective).length, records.length);
    for (const base of defaults) {
      const row = effective[base.code];
      assert.equal(row._contributionModule, "circa.ewaste", base.code);
      assert.equal(row.impactProfileCode, base.code === "MOBILE_DEVICE"
        ? "CIRCA_VERIFIED_DEVICE_RECOVERY" : "CIRCA_EWASTE_ESTIMATE", base.code);
      if (base.code !== "MOBILE_DEVICE") {
        const original = records.find(item => item.code === base.code);
        assert.deepEqual(original, { ...base, impactProfileCode: row.impactProfileCode }, base.code);
      }
    }
    const additions = records.filter(row => row.code.startsWith("CIRCA_"));
    assert.equal(additions.length, 14);
    for (const row of additions) {
      assert.equal(row.metadata.sample, true);
      if (records === categories) assert.ok(row.metadata.legacySourceId);
    }
    assert.deepEqual(defaults, initial);
  }
});

test("Circa category and collection rules retain the reviewed receipt and recovery requirements", () => {
  const effective = policy.resolveByCode([contribution(core.categories), contribution(categories, true)]);
  assert.equal(Object.keys(effective).length, 25);
  assert.equal(effective.MOBILE_DEVICE.name.en, "Circa Mobile Device");
  assert.equal(effective.MOBILE_DEVICE.revision, 2);
  assert.equal(effective.SMART_HOME_DEVICE.impactProfileCode, "CIRCA_VERIFIED_DEVICE_RECOVERY");
  const rules = customerPolicy("eWasteAcceptanceRuleData").filter(rule => rule.code === "CIRCA_DROP_OFF_SMART_HOME");
  assert.equal(rules.length, 1);
  assert.equal(rules[0].categoryCode, effective.SMART_HOME_DEVICE.code);
  assert.equal(rules[0].collectionPointType, "E_WASTE_DROP_OFF");
  assert.equal(rules[0].decision, "ACCEPT");
  assert.equal(rules[0].requiresReceipt, true);
  assert.equal(rules[0].requiresPreApproval, false);
  assert.equal(rules[0].active, true);
});

test("the reviewed Core preset remains recoverable and current Circa presets resolve their rules", () => {
  const presetFile = "core-v001/records/waste/eWasteCollectionPresetData.js";
  const coreData = path.join(eWasteRoot, "data");
  const source = path.join(coreData, presetFile);
  const historicalDigest = "f5fabc7c03f682c9f3a120945959b6947612c3676a50971bbc452d3bfc741cc1";
  const section = require(path.join(coreData, "manifest.json")).sections["core-reference"];
  const bytes = fs.readFileSync(source);
  assert.equal(crypto.createHash("sha256").update(bytes).digest("hex"), section.files[presetFile]);
  const recover = require(path.join(frameworkRoot, "nodics.foundation/modules/nTooling/test/helpers/readFrozenFixtureSource"));
  const evidence = require("./fixtures/history/eWasteCollectionPresetDocumentation.json");
  assert.ok(recover(bytes, historicalDigest, evidence), "The current preset must reconstruct the exact historical preset");
  const defaults = Object.values(require(source));
  const overrides = customerPolicy("eWasteCollectionPresetData");
  const presets = policy.resolveByCode([
    contribution(defaults),
    contribution(overrides, true),
  ]);
  assert(
    presets.EWASTE_DROP_OFF_STANDARD.serviceCapabilities.includes(
      "CIRCA_ONBOARDING",
    ),
  );
  assert(
    presets.CIRCA_MALL_DROP_OFF.acceptanceRuleCodes.includes(
      "CIRCA_DROP_OFF_SMART_HOME",
    ),
  );
});

test("Circa profiles retain their distinct semantics and all current taxonomy references resolve", () => {
  const profiles = policy.resolveByCode([
    contribution(core.profiles),
    contribution(customerPolicy("eWasteImpactProfileData"), true),
  ]);
  assert.deepEqual(profiles.CIRCA_EWASTE_ESTIMATE.metadata, {
    sample: true,
    publicClaimAllowed: false,
  });
  assert.equal(
    profiles.CIRCA_EWASTE_ESTIMATE.name.en,
    "Circa illustrative impact estimate",
  );
  assert.equal(
    profiles.EWASTE_ENVIRONMENTAL_ESTIMATE.metadata.assessmentUse,
    "ADVISORY_SUBMISSION_GATE",
  );
  assert.equal(
    profiles.CIRCA_VERIFIED_DEVICE_RECOVERY.metricRules[1].factor,
    0.72,
  );
  for (const record of [
    ...categories,
    ...itemTypes,
    ...customerPolicy("eWasteCollectionPresetData"),
  ]) {
    assert(profiles[record.impactProfileCode], record.code);
  }
  // Historical opening results are evidence, not taxonomy references to relabel.
  for (const record of sample("circaWasteImpactResultData")) {
    assert.equal(record.profileCode, "CIRCA_SAMPLE_OPENING");
    assert.equal(record.metadata.publicClaimAllowed, false);
  }
});

test("actual Circa selectors declare the owner references and keep sample imports user-triggered", () => {
  const properties = require("../config/properties");
  const { applicationProfile, loadRuntime } = require("../../../test/helpers/configuration");
  const waste = loadRuntime("wasteServer", "kickoffLocal");
  const foundation = require(path.join(eWasteRoot, "data/manifest.json")).initializationProfileTemplates.wasteFoundation;
  const adopted = require("../data/manifest.json").initializationProfiles.wasteFoundation;
  assert.equal(properties.data?.dataReleases?.initializationProfiles, undefined, "loading Circa alone must not select an operator run");
  assert.equal(waste.data.dataReleases.initializationProfiles?.wasteFoundation, undefined);
  assert.deepEqual(foundation.steps, [{ dataType: "core", releaseCodes: [
    "wasteMaterial:core-v001",
    "eWaste:core-reference",
  ] }]);
  assert.deepEqual(adopted, {
    template: "eWaste:wasteFoundation",
    receiver: { moduleName: "eWaste", publication: "OPERATIONAL" },
    sampleReleases: ["circa.ewaste:waste-policy"],
  });
  const packs = applicationProfile(loadRuntime("platformServer", "kickoffLocal"), "circa").dataPackages;
  for (const code of [
    "eWaste:core-reference",
    "circa.ewaste:waste-policy",
    "circa.ewaste:waste",
  ]) {
    const pack = packs.find((item) => item.code === code);
    assert(pack, code);
    assert.equal(pack.trigger, "USER");
    assert.equal(pack.targetRuntimeRole, "WASTE");
  }
  assert.equal(
    packs.find((item) => item.code === "circa.ewaste:waste").dataType,
    "sample",
  );
});
