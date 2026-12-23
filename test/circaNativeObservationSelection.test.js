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
 * @module test/circaNativeObservationSelection @description Verifies only the reviewed native customer observation selection; framework tests own generic authorization behavior. @owner nodics.kickoff @layer test */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { assertNoKickoffCoreData, loadRuntime, applicationProfile, activeModuleNames, frameworkRoot } = require("./helpers/configuration");
const observer = require(path.join(frameworkRoot, "nodics.foundation/modules/nPublish/src/service/defaultPublicationSetupObservationService"));
const projection = require(path.join(frameworkRoot, "nodics.foundation/modules/nConfig/src/service/defaultDeploymentConfigurationProjectionService"));
const root = path.resolve(__dirname, "..");
const receivers = ["platformServer", "processServer", "commerceServer", "commerceStagedServer",
  "wcmsStagedServer", "wasteServer"];
const planCode = "circa-native-reviewed";
const selectedFile = "test/evidence/setup-observation/circa-native-reviewed-revision-39.json";
const bytes = fs.readFileSync(path.join(root, "modules/circa.ewaste", selectedFile));
const plan = JSON.parse(bytes);
const checksum = crypto.createHash("sha256").update(bytes).digest("hex");
test("User authority consolidation changes only access pins and preserves signed scopes", () => {
  assert.equal(checksum, "a181a6f86f12f08f6d2c1e50f03b1afb6dbcdccc8482d2c07371dd6b13b26b6a");
  assert.equal(plan.revision, 39);
  assert.equal(plan.stages.length, 93);
  assert.equal(plan.stages.filter(stage => stage.release).length, 85);
  const read = revision => fs.readFileSync(path.join(root,
    "modules/circa.ewaste/test/evidence/setup-observation/circa-native-reviewed-revision-" + revision + ".json"));
  const previous = read(35);
  assert.equal(crypto.createHash("sha256").update(previous).digest("hex"), "53979837101317af290593856aa502e8587c8c4e4c67ae34a9d499ddff14f01a");
  const original = read(36);
  assert.equal(crypto.createHash("sha256").update(original).digest("hex"), "1f8d414e0636018430a3d93c425d18fa0c5f0021aae3765a991bc6f3a9213704");
  const retained = read(37);
  assert.equal(crypto.createHash("sha256").update(retained).digest("hex"),
    "09aefcef5a06b7933c9737423ebaa613f3c8946a3dfda9eb5c61dfbedc7c20b0");
  const restored = JSON.parse(retained);
  const expected = structuredClone(restored);
  const store = expected.stages.find(stage => stage.code === "store:accessGroups").release;
  const catalogue = store.prerequisites.filter(pin => pin.moduleName === "catalog" && pin.sectionCode === "permissionCatalogue");
  assert.deepEqual(catalogue, [{ moduleName: "catalog", sectionCode: "permissionCatalogue", version: "0.0.0",
    checksum: "85aa1657fb6ce92d185d96053cdbd8a012a2f7f3a8d2381b85457b0809cea5f1", partition: "DEFAULT" }]);
  store.prerequisites = store.prerequisites.filter(pin => !catalogue.includes(pin));
  const identity = read(38);
  assert.equal(crypto.createHash("sha256").update(identity).digest("hex"), "96702360916ad876c507225c49a5e59c9021e1bc60cf9a173b17fed6143ace77");
  compareAccessPins(plan, JSON.parse(identity), 25);
  compareAccessPins(JSON.parse(identity), expected, 25);
  const priorPlan = JSON.parse(original);
  const index = restored.stages.findIndex(stage => stage.code === "circa.ewaste:operations");
  assert(index >= 0);
  assert.notEqual(restored.stages[index].release.checksum, priorPlan.stages[index].release.checksum);
  restored.stages[index].release.checksum = priorPlan.stages[index].release.checksum;
  restored.revision = priorPlan.revision;
  assert.deepEqual(restored, priorPlan);
  compareAccessPins(priorPlan, JSON.parse(previous), 26);
  const baseline = read(34);
  assert.equal(crypto.createHash("sha256").update(baseline).digest("hex"), "17f2ee65e5d4d3c2118bde8db86c914e5d4bc60679441e06c0cfd43812e457d5");
  const prior = JSON.parse(baseline);
  compareAccessPins(JSON.parse(previous), prior, 26);
  compareAccessPins(prior, JSON.parse(read(33)), 25);
});

/** Verify every non-checksum field including caller, partition, subject and stage order. */
function compareAccessPins(plan, prior, expectedChanges) {
  const restored = structuredClone(plan);
  restored.revision = prior.revision;
  let changes = 0;
  for (const [i, stage] of restored.stages.entries()) {
    if (!stage.release) continue;
    const before = prior.stages[i].release;
    if (stage.release.checksum !== before.checksum) changes++;
    stage.release.checksum = before.checksum;
    for (const [j, pin] of stage.release.prerequisites.entries()) pin.checksum = before.prerequisites[j].checksum;
  }
  assert.equal(changes, expectedChanges);
  assert.deepEqual(restored, prior);
}
test("Revision 33 binds the original identity data and the CMS edit group", () => {
  const bytes = fs.readFileSync(path.join(root,
    "modules/circa.ewaste/test/evidence/setup-observation/circa-native-reviewed-revision-33.json"));
  const plan = JSON.parse(bytes);
  assert.equal(crypto.createHash("sha256").update(bytes).digest("hex"), "dcd2e2e87568c72ed730c5aa9ad362bf84d0cc3a0001b160087c9fa5d3462e00");
  assert.equal(plan.revision, 33);
  const prior = require("../modules/circa.ewaste/test/evidence/setup-observation/circa-native-reviewed-revision-32.json");
  const restored = structuredClone(plan);
  restored.revision = prior.revision;
  for (const [i, stage] of restored.stages.entries()) {
    if (!stage.release) continue;
    const before = prior.stages[i].release;
    stage.release.checksum = before.checksum;
    if (stage.code === "cms:enterpriseRoles") {
      const dependency = stage.release.prerequisites.pop();
      assert.equal(dependency.moduleName, "cms");
      assert.equal(dependency.sectionCode, "businessAccessGroups");
      assert.equal(dependency.partition, undefined);
    }
    for (const [j, pin] of stage.release.prerequisites.entries()) pin.checksum = before.prerequisites[j].checksum;
  }
  assert.deepEqual(restored, prior);
});
test("historical revision 28 and the independent reviewed catalogue stay exact outside config", () => {
  const original28 = fs.readFileSync(path.join(root,
    "modules/circa.ewaste/test/evidence/setup-observation/circa-native-reviewed-revision-28.json"));
  assert.equal(crypto.createHash("sha256").update(original28).digest("hex"),
    "3a4212ef191d22a0a71495a012d26973782856582b2a4a9fca6a9eee20103f97");
  const plan = JSON.parse(original28);
  assert.equal(plan.revision, 28);
  const reviewed = fs.readFileSync(path.join(root, "modules/circa.ewaste/test/evidence/setup-observation/circa-native-reviewed-revision-26.json"));
  assert.equal(crypto.createHash("sha256").update(reviewed).digest("hex"), "7446f90df5165f1ed0e75dffb63387de48ed389d7940351b50be9a3a4988b8b0");
  const prior = JSON.parse(reviewed);
  const original = fs.readFileSync(path.join(root, "modules/circa.ewaste/test/evidence/setup-observation/circa-native-reviewed-revision-27.json"));
  assert.equal(crypto.createHash("sha256").update(original).digest("hex"), "5e2ca030a0c77d7b3304afa400c4e1cd82c21f30c3b7de1f0ccbeced883e79f9");
  const retained = JSON.parse(original);
  assert.deepEqual(retained, { ...prior, revision: 27, baseline: { ...prior.baseline,
    descriptorDigest: "2c270c694de449ce50cfba5edf475e8251575079bca9fc737d9ce5a8796f54eb" } });
  const { stages, baseline, revision, ...selection } = plan;
  assert.deepEqual({ ...selection, stages: retained.stages, baseline: retained.baseline, revision: retained.revision }, retained);
  assert.deepEqual({ ...baseline, descriptorDigest: retained.baseline.descriptorDigest }, retained.baseline);
  for (const [index, stage] of stages.entries()) {
    const before = retained.stages[index];
    if (!stage.release) { assert.deepEqual(stage, before); continue; }
    assert.equal(stage.release.version, "0.0.0");
    assert.deepEqual({ ...stage, release: { ...stage.release, version: before.release.version,
      checksum: before.release.checksum, prerequisites: before.release.prerequisites } }, before);
    const identity = pin => [pin.moduleName, pin.sectionCode, pin.partition];
    assert.deepEqual(stage.release.prerequisites.map(identity), before.release.prerequisites.map(identity));
  }
  assert.equal(plan.stages.length, 93);
  assert.equal(plan.profileDigest, "3b040154325c997dd8696a2710716729a1c9e2d4e6d0f05284f4b70d82c3a88c");
  const catalogue = fs.readFileSync(path.join(root, "modules/circa.ewaste/test/evidence/setup-observation/circa-native-reviewed-catalogue.json"));
  assert.equal(crypto.createHash("sha256").update(catalogue).digest("hex"),
    "58833871e8a8e922666a3f0b341a9efe6ba709450ea32ae0dcad24ee8242af80");
  assert.equal(JSON.parse(catalogue).items.length, 46);
  for (const name of ["circa-native-reviewed-revision-28.json", "circa-native-reviewed-catalogue.json"])
    assert.equal(fs.existsSync(path.join(root, "modules/circa.ewaste/config/setup-observation", name)), false);
});

test("Circa successors change only their reviewed release pins", () => {
  const read = (revision, hash) => {
    const bytes = fs.readFileSync(path.join(root, "modules/circa.ewaste/test/evidence/setup-observation",
      "circa-native-reviewed-revision-" + revision + ".json"));
    assert.equal(crypto.createHash("sha256").update(bytes).digest("hex"), hash);
    return JSON.parse(bytes);
  };
  let previous = read(28, "3a4212ef191d22a0a71495a012d26973782856582b2a4a9fca6a9eee20103f97");
  for (const [revision, hash, sections] of [
    [29, "21001bbdc87ecdb5e20884e86fceada41e92e70814359dc4feabb0e2ced1375f",
      ["circaGreenPerksOutletCommerce", "circaRenewWorksOutletCommerce", "circaLoopCycleOutletCommerce", "commerce"]],
    [30, "5b7b5f94e697f1124e22a9b96371ae834f07dad24d215ba8572c9d6764b4e029", ["profile", "operations"]],
    [31, "c298a4e414b993b2910f67718a38cdbd0dc7af6e6cf7c0a50ce0bba1a5886a36", ["commerce"]],
  ]) {
    const next = read(revision, hash), comparison = structuredClone(next), changed = [];
    comparison.revision = previous.revision;
    for (const [index, stage] of comparison.stages.entries()) {
      const prior = previous.stages[index];
      if (stage.release?.checksum !== prior.release?.checksum) {
        changed.push(stage.code);
        stage.release.checksum = prior.release.checksum;
      }
    }
    assert.deepEqual(changed.sort(), sections.map(code => "circa.ewaste:" + code).sort());
    assert.deepEqual(comparison, previous);
    previous = next;
  }
  const plan = read(32, "b8e56983db129eab5ab035298ff526ca2cec7c70408a7c645c694ca6f194f39b");
  assert.equal(plan.revision, 32);
  assert.equal(plan.stages.length, 93);
  const restored = structuredClone(plan);
  restored.revision = previous.revision;
  restored.profileDigest = previous.profileDigest;
  let changes = 0;
  for (const [index, stage] of restored.stages.entries()) {
    const old = previous.stages[index];
    if (!old.code.includes("L08")) continue;
    changes++;
    const code = old.code.replace("L08", "");
    assert.equal(stage.code, code);
    assert.equal(stage.descriptor.code, code);
    stage.code = stage.descriptor.code = old.code;
    if (stage.release) {
      assert.equal(stage.release.releaseCode, code);
      assert.equal(stage.release.sectionCode, code.split(":")[1]);
      Object.assign(stage.release, { releaseCode: old.code, sectionCode: old.release.sectionCode,
        declaredFiles: old.release.declaredFiles, environmentScope: old.release.environmentScope, checksum: old.release.checksum });
    } else stage.descriptor.publicationPlan = old.descriptor.publicationPlan;
  }
  assert.equal(changes, 9);
  assert.deepEqual(restored, previous);
});

test("governed Commerce adoption is explicit and stays outside the sealed Circa plan", async () => {
  const options = { projectRoot: root, frameworkRoot, environment: "kickoffLocal", server: "commerceServer" };
  const { properties } = await projection.resolve(options);
  const imports = SERVICE.DefaultDataReleaseService;
  assertNoKickoffCoreData();
  const sectionCode = "loyaltyCreditSourceApprovals";
  assert.throws(() => imports.discoverManifestRelease({ moduleName: "kickoffCore", sectionCode }, "sample"));
  assert.equal(typeof SERVICE.DefaultLoyaltySampleCreditApprovalService.reviewCredit, "function");
  assert(!plan.stages.some(stage => stage.release?.moduleName === "kickoffCore" && stage.release?.sectionCode === sectionCode));
  const retired = "publicationDeliveryPolicyDrafts";
  assert.throws(() => imports.discoverManifestRelease({ moduleName: "kickoffCore", sectionCode: retired }, "sample"),
    error => error.code === "ERR_IMP_00004" || error.code === "ERR_IMP_00003");
  assert(!plan.stages.some(stage => stage.release?.moduleName === "kickoffCore" && stage.release?.sectionCode === retired));
  assert.equal(properties.order.refunds.policyExceptions, undefined);
  assert.equal(properties.loyalty.sampleCredits.approvedSources, undefined);
  const reviewedOrder = require("../modules/circa.ewaste/test/fixtures/orderRefundExceptionApprovalAdoption.json");
  assert.equal(reviewedOrder.contractVersion, 1);
  assert.equal(reviewedOrder.selections.length, 1);
  assert.equal(reviewedOrder.selections[0].environmentName, "kickoffLocal");
  assert.deepEqual(Object.keys(reviewedOrder.selections[0]).sort(), ["amount", "caseCode", "couponCode", "currency",
    "enterpriseCode", "entitlementCode", "environmentName", "orderCode", "ownerId", "tenant"]);
  await projection.resolve({ ...options, server: "platformServer" });
  const platformImports = SERVICE.DefaultDataReleaseService;
  const permission = platformImports.discoverManifestRelease(
    { moduleName: "order", sectionCode: "refundExceptionApprovalPermission" }, "init");
  assert.equal(permission.selectionPolicy, "EXPLICIT");
  assert.equal(platformImports.validateDestination(permission), true);
  assert(!plan.stages.some(stage => stage.release?.moduleName === "order" &&
    stage.release?.sectionCode === "refundExceptionApprovalPermission"));
});

test("historical Store selections stay in replay evidence and outside runtime configuration", () => {
  const source = require("./evidence/owner-sample-replay/publicationDeliveryPolicies-v2.json");
  const previousFile = require.resolve("./evidence/owner-sample-replay/publicationDeliveryPolicies-v1.json");
  const bytes = require("node:fs").readFileSync(previousFile);
  assert.equal(require("node:crypto").createHash("sha256").update(bytes).digest("hex"),
    "f47fc70683b773160fc18adc101e1ac2cd66a17a5c070b05f9abe8bf3d77d91c");
  const { policies, tenant } = source;
  assert.equal(source.contractVersion, 2);
  assert.equal(tenant, "default");
  assert.deepEqual(policies.map(({ ownerModule, stores }) => ({
    code: "publicationDeliveryPolicy:" + ownerModule, tenant, ownerModule, status: "DRAFT", revision: 0, stores,
  })), JSON.parse(bytes).policies);
  assert.deepEqual(policies.map(policy => policy.ownerModule), ["product", "pricing", "tax", "inventory", "promotion"]);
  assert.deepEqual(policies.map(policy => policy.stores.length), [6, 6, 6, 6, 2]);
  const authored = require("../envs/kickoffLocal/commerceServer/config/properties.js");
  assert.equal(authored.product?.discovery?.activationScopes, undefined);
  const properties = loadRuntime("commerceServer", "kickoffLocal");
  assert.equal(properties.product.discovery.activationScopes, null);
  for (const policy of policies) {
    assert.deepEqual(Object.keys(policy).sort(), ["ownerModule", "stores"]);
    assert.equal(new Set(policy.stores.map(store => store.storeCode)).size, policy.stores.length);
    if (policy.ownerModule === "product") continue;
    for (const key of ["enabled", "rootCodes", "storeCodes", "rootCodesByStore"]) {
      assert.equal(authored[policy.ownerModule]?.publication?.delivery?.[key], undefined);
      assert.equal(properties[policy.ownerModule].publication?.delivery?.[key], undefined);
    }
  }
});
test("six native receivers inherit coordinator discovery and adopt the same confined exact plan", () => {
  for (const server of receivers) {
    const runtime = loadRuntime(server, "kickoffLocal");
    const policy = runtime.publish.setup.observation;
    assert.equal(policy.enabled, null);
    assert(activeModuleNames(runtime).includes("publish"));
    if (server === "processServer") assert.equal(policy.plans[planCode], undefined);
    else assert.deepEqual(policy.plans[planCode], {
      moduleName: "circa.ewaste", path: selectedFile, checksum,
    });
    assert.equal(policy.callers, null);
    if (server !== "commerceServer") assert.deepEqual(policy.targetObservers, {});
  }
  const online = loadRuntime("wcmsOnlineServer", "kickoffLocal");
  assert.equal(online.publish.setup.observation.plans[planCode], undefined);
  assert(!plan.stages.some(stage => stage.server === "wcmsOnlineServer" || stage.online?.server === "wcmsOnlineServer"));
});

test("Circa identity authority remains separate from observation and startup", async () => {
  const selection = { projectRoot: root, frameworkRoot, environment: "kickoffLocal" };
  const platform = await projection.resolve({ ...selection, server: "platformServer" });
  const profile = SERVICE.DefaultBackofficeApplicationInitializationService.profile("circa");
  assert.equal(observer.digest(profile), plan.profileDigest);
  assert(!observer.configuredSteps(profile).some(step => step.code === "circa.ewaste:circaEnterpriseRoles"));
  const releases = platform.properties.data.dataReleases;
  const imports = SERVICE.DefaultDataReleaseService;
  const identity = imports.initializationProfiles().circaIdentityAuthority;
  assert.equal(releases.initializationProfiles.circaIdentityAuthority, undefined);
  assert.equal(releases.initializationProfileDefaults.circaIdentityAuthority, undefined);
  assert.deepEqual(platform.initializationProfiles.find(item => item.code === "circaIdentityAuthority"),
    { code: "circaIdentityAuthority", template: "eWasteIdentityDefinitions" });
  assert.equal(identity.dataTemplate, "eWaste:eWasteIdentityDefinitions");
  assert.equal(identity.enabled, undefined);
  assert.equal(identity.startup, undefined);
  assert.match(identity.description, /Fresh Circa installations require.*before demo setup/);
  assert.deepEqual(identity.steps, [{ dataType: "init", releaseCodes: [
    "profile:enterpriseRoles", "cms:accessGroups", "cms:enterpriseRoles", "cms:businessAccessRoles",
    "store:accessGroups", "product:enterpriseRoles", "product:businessAccessRoles", "promotion:enterpriseRoles",
    "promotion:businessAccessRoles", "order:enterpriseRoles", "order:businessAccessRoles",
    "digitalCore:enterpriseRoles", "wasteCore:enterpriseRoles", "wasteCore:businessAccessRoles",
    "digitalCore:bundleParticipantPermissions", "digitalCore:participantAccessGroups", "loyaltyWallet:participantAccessGroups", "loyaltyWallet:specialAccessGroups", "loyaltyWallet:specialAccessRoles", "wasteCarbon:participantAccessGroups", "wasteReward:participantAccessGroups", "import:specialAccessGroups", "import:specialAccessRoles", "inventory:specialAccessGroups", "inventory:specialAccessRoles", "order:specialAccessGroups", "order:specialAccessRoles"] }]);
  const waste = projection.read({ ...selection, server: "wasteServer" });
  assert(!waste.initializationProfiles.some(item => item.code === "circaIdentityAuthority"));
});

test("the active plan pins the complete effective profile and preserves revision 18", () => {
  const platform = loadRuntime("platformServer", "kickoffLocal");
  const config = platform.backofficeApplicationInitialization, raw = config.profiles.circa;
  const profile = applicationProfile(platform, "circa");
  const previous = fs.readFileSync(path.join(root,
    "modules/circa.ewaste/test/evidence/setup-observation/history/circa-native-reviewed-revision-18.json"));
  assert.equal(crypto.createHash("sha256").update(previous).digest("hex"),
    "482e39186b177e578f9382cb20aa7441f3bd6c95e83c21ef1751f4798723db45");
  assert.notEqual(JSON.parse(previous).profileDigest, observer.digest(profile));
  assert.equal(plan.profileDigest, observer.digest(profile));
  assert.equal(plan.tenant, platform.defaultTenant);
  assert.equal(plan.baselineCode, profile.baselineCode);
  assert.deepEqual(plan.stages.map(stage => stage.descriptor),
    observer.configuredSteps(profile).map(step => observer.stepIdentity(step)));
  assert.equal(plan.baseline.server, "wcmsStagedServer");
  assert.equal(plan.stages.find(stage => stage.descriptor.type === "MEDIA_ASSET_MANIFEST").assets.length, 18);
});

test("revision 19 adds the nine Platform role releases to the reviewed stage list", () => {
  const previous = require("../modules/circa.ewaste/test/evidence/setup-observation/history/circa-native-reviewed-revision-18.json");
  const successor = require("../modules/circa.ewaste/test/evidence/setup-observation/history/circa-native-reviewed-revision-19.json");
  const retained = new Set(previous.stages.map(stage => stage.code));
  assert.equal(successor.revision, previous.revision + 1);
  assert.deepEqual(successor.stages.filter(stage => retained.has(stage.code)), previous.stages);
  assert.deepEqual(successor.baseline, previous.baseline);
  const added = successor.stages.filter(stage => !retained.has(stage.code));
  assert.deepEqual(added.map(stage => stage.code), [
    "profile:enterpriseRoles", "cms:accessGroups", "cms:enterpriseRoles",
    "cms:businessAccessRoles", "store:accessGroups", "product:businessAccessRoles",
    "order:businessAccessRoles", "wasteCore:enterpriseRoles", "wasteCore:businessAccessRoles",
  ]);
  for (const stage of added) {
    assert.equal(stage.server, "platformServer");
    assert.equal(stage.enterpriseCode, "default");
    assert.equal(stage.descriptor.phase, "BEFORE_PUBLICATION");
    assert.equal(stage.release.dataType, "init");
  }
});

test("revision 20 changes only two owner-confirmed participation release pins", () => {
  const previous = require("../modules/circa.ewaste/test/evidence/setup-observation/history/circa-native-reviewed-revision-19.json");
  const retainedFile = path.join(root, "modules/circa.ewaste/test/evidence/setup-observation/circa-native-reviewed.json");
  const retainedBytes = fs.readFileSync(retainedFile);
  assert.equal(crypto.createHash("sha256").update(retainedBytes).digest("hex"),
    "64bf7c8082b44296d65a1f78b8b4b3a38e9f35aa6eb57b26a326988a7cc0b42e");
  const plan = JSON.parse(retainedBytes);
  assert.equal(plan.revision, previous.revision + 1);
  assert.deepEqual(plan.baseline, previous.baseline);
  assert.equal(plan.profileDigest, previous.profileDigest);
  assert.equal(plan.stages.length, previous.stages.length);
  const changes = [];
  for (const [index, stage] of plan.stages.entries()) {
    const original = previous.stages[index];
    if (stage.release?.checksum === original.release?.checksum) {
      assert.deepEqual(stage, original);
      continue;
    }
    changes.push(stage.code);
    assert.deepEqual(stage, {
      ...original,
      release: { ...original.release, checksum: stage.release.checksum, prerequisites: stage.release.prerequisites },
    });
    const current = stage.release.prerequisites.find(item => item.sectionCode === "participantTransactionAccess");
    const retained = original.release.prerequisites.find(item => item.sectionCode === "participantTransactionAccess");
    assert(current && retained && current.checksum !== retained.checksum);
  }
  assert.deepEqual(changes.sort(), ["digitalCore:enterpriseParticipationAccess", "loyaltyWallet:enterpriseParticipationAccess"]);
});

test("Native revision 21 changes only its nine reviewed Promotion stages", () => {
  const retainedFile = path.join(root, "modules/circa.ewaste/test/evidence/setup-observation/circa-native-reviewed-l08-20261110.json");
  const bytes = fs.readFileSync(retainedFile);
  const plan = JSON.parse(bytes);
  const checksum = crypto.createHash("sha256").update(bytes).digest("hex");
  const retained = require("../modules/circa.ewaste/test/evidence/setup-observation/circa-native-reviewed.json");
  assert.equal(plan.revision, retained.revision + 1);
  assert.equal(checksum, "f800ff475030707f2b1d843bf643ed1eb99ad0ab5aa16cbaf87201d40014b359");
  assert.deepEqual(plan.baseline, retained.baseline);
  assert.equal(plan.stages.length, retained.stages.length);
  const replacements = plan.stages.filter((stage, index) => stage.code !== retained.stages[index].code);
  assert.equal(replacements.length, 9);
  for (const [index, stage] of plan.stages.entries()) {
    const original = retained.stages[index];
    if (stage.code === original.code) assert.deepEqual(stage, original);
    else {
      assert.match(stage.code, /^circa\.ewaste:circa(GreenPerks|RenewWorks|LoopCycle)L08(PublicationPlan|Budget|Issuance)$/);
      assert.equal(stage.code.replace("L08", ""), original.code);
      assert.equal(stage.enterpriseCode, original.enterpriseCode);
      assert.equal(stage.server, original.server);
    }
  }
});

test("Native revision 22 preserves reviewed stages while advancing release pins", () => {
  const plan = require("../modules/circa.ewaste/test/evidence/setup-observation/circa-native-reviewed-revision-22.json");
  const previous = require("../modules/circa.ewaste/test/evidence/setup-observation/circa-native-reviewed-l08-20261110.json");
  assert.equal(plan.revision, previous.revision + 1);
  const { revision, baseline, stages, ...policy } = plan;
  const { revision: oldRevision, baseline: oldBaseline, stages: oldStages, ...oldPolicy } = previous;
  assert.deepEqual(policy, oldPolicy);
  assert.equal(stages.length, oldStages.length);
  assert.deepEqual({ ...baseline, descriptorDigest: oldBaseline.descriptorDigest }, oldBaseline);
  const changed = [];
  for (const [index, stage] of stages.entries()) {
    const old = oldStages[index];
    if (stage.release?.version !== old.release?.version || stage.release?.checksum !== old.release?.checksum) {
      assert(stage.release && old.release);
      const { version, checksum, prerequisites, ...source } = stage.release;
      const { version: oldVersion, checksum: oldChecksum, prerequisites: oldPrerequisites, ...oldSource } = old.release;
      assert.deepEqual(source, oldSource, stage.code);
      assert.deepEqual(prerequisites.map(({moduleName, sectionCode, partition}) => ({moduleName, sectionCode, partition})),
        oldPrerequisites.map(({moduleName, sectionCode, partition}) => ({moduleName, sectionCode, partition})), stage.code);
      assert.deepEqual({ ...stage, release: old.release }, old);
      changed.push(stage.code);
    } else assert.deepEqual(stage, old);
  }
  assert.equal(changed.length, 37);
});

test("Native revision 23 records canonical selection metadata without changing actors, stages or release bytes", () => {
  const plan = require("../modules/circa.ewaste/test/evidence/setup-observation/circa-native-reviewed-revision-23.json");
  const previous = require("../modules/circa.ewaste/test/evidence/setup-observation/circa-native-reviewed-revision-22.json");
  assert.equal(plan.revision, previous.revision + 1);
  const { revision, baseline, stages, ...policy } = plan;
  const { revision: oldRevision, baseline: oldBaseline, stages: oldStages, ...oldPolicy } = previous;
  assert.deepEqual(policy, oldPolicy);
  assert.deepEqual(baseline, oldBaseline);
  assert.equal(stages.length, oldStages.length);
  let selections = 0;
  for (const [index, stage] of stages.entries()) {
    const old = oldStages[index];
    if (!stage.release) {
      assert.deepEqual(stage, old);
      continue;
    }
    assert.deepEqual({ ...stage, release: old.release }, old);
    const { selectionPolicy, ...release } = stage.release;
    const { selectionPolicy: oldSelectionPolicy, ...oldRelease } = old.release;
    assert.deepEqual(release, oldRelease, stage.code);
    if (oldSelectionPolicy !== undefined) assert.equal(selectionPolicy, oldSelectionPolicy, stage.code);
    else {
      assert(["EXPLICIT", "DEFAULT"].includes(selectionPolicy), stage.code);
      if (release.dataType === "sample") assert.equal(selectionPolicy, "EXPLICIT", stage.code);
      selections++;
    }
  }
  assert.equal(selections, 85);
});

test("Native revision 24 restores the exact credential-preserving installed employee release without changing other observations", () => {
  const plan = require("../modules/circa.ewaste/test/evidence/setup-observation/circa-native-reviewed-revision-24.json");
  const previous = require("../modules/circa.ewaste/test/evidence/setup-observation/circa-native-reviewed-revision-23.json");
  assert.equal(plan.revision, previous.revision + 1);
  assert.deepEqual({ ...plan, revision: previous.revision, stages: previous.stages }, previous);
  const changed = [];
  for (const [index, stage] of plan.stages.entries()) {
    const old = previous.stages[index];
    if (stage.code !== "circa.ewaste:operations") {
      assert.deepEqual(stage, old);
      continue;
    }
    changed.push(stage.code);
    assert.deepEqual({ ...stage, release: old.release }, old);
    assert.deepEqual(stage.release, {
      ...old.release,
      version: "0.0.3",
      checksum: "baedde9da11675722339473a6906ebb29edd11f97909814c5f944fbba3392b33",
    });
  }
  assert.deepEqual(changed, ["circa.ewaste:operations"]);
  const archive = path.join(root, "modules/circa.ewaste/test/evidence/setup-observation/history/revision-25-source-replay.tar.gz");
  const member = name => require("node:child_process").execFileSync("tar",
    ["-xOzf", archive, "nodics.kickoff/modules/circa.ewaste/data/" + name]);
  const section = JSON.parse(member("manifest.json")).sections.operations;
  const reader = require(path.join(frameworkRoot,
    "nodics.foundation/modules/nData/nImport/import/src/service/release/defaultDataReleaseService"));
  const pin = plan.stages.find(item => item.code === "circa.ewaste:operations").release;
  assert.equal(reader.releaseFileChecksum(section.files, pin.prerequisites), pin.checksum);
  const source = "sample-v001/operations/headers/circaOperationsHeader.js";
  const bytes = member(source);
  assert.equal(crypto.createHash("sha256").update(bytes).digest("hex"), section.files[source]);
  const context = { module: { exports: {} } };
  require("node:vm").runInNewContext(bytes.toString("utf8"), context, { timeout: 1000 });
  assert.equal(context.module.exports.profile.circaOperationalEmployeeData.options.operation, "ensureReferenceAll");
});

test("revision 17 to 18 retains its reviewed checksum differences", () => {
  const successor = require("../modules/circa.ewaste/test/evidence/setup-observation/history/circa-native-reviewed-revision-18.json");
  const previous = require("../modules/circa.ewaste/test/evidence/setup-observation/history/circa-native-reviewed-revision-17.json");
  const fixture = require("../modules/circa.ewaste/test/fixtures/circaUnreleasedObservationSourceDifferences.json");
  const differences = {};
  for (const stage of successor.stages.filter(stage => stage.release)) {
    const old = previous.stages.find(row => row.code === stage.code)?.release;
    if (old && old.checksum !== stage.release.checksum)
      differences[stage.code] = { retained: old.checksum, current: stage.release.checksum };
  }
  assert.deepEqual(fixture.stages, differences);
});

test("each native receiver admits its pinned source on the resolved deployment graph", async () => {
  const projection = require(path.join(frameworkRoot,
    "nodics.foundation/modules/nConfig/src/service/defaultDeploymentConfigurationProjectionService"));
  const initializer = require(path.join(frameworkRoot,
    "nodics.foundation/modules/nConfig/src/service/DefaultFrameworkInitializerService"));
  for (const server of receivers) {
    await projection.resolve({ projectRoot: root, frameworkRoot, server, environment: "kickoffLocal" });
    const owner = SERVICE.DefaultPublicationSetupObservationService;
    const imports = SERVICE.DefaultDataReleaseService;
    const coordinatorPlacements = SERVICE.DefaultDeploymentModuleOwnershipService.runtimeTopology()
      .filter(placement => placement.serverCode === "platformServer" &&
        placement.runtimeRole.publication === "OPERATIONAL" && placement.modules.includes("backoffice") &&
        !placement.remoteModules.includes("backoffice"));
    assert.equal(coordinatorPlacements.length, 1);
    const coordinator = coordinatorPlacements[0];
    if (server === "processServer") {
      assert.throws(() => owner.resolvePlan(planCode));
      assert.throws(() => owner.resolvePlan(planCode, { ...coordinator, modules: [] }));
    }
    const resolved = owner.resolvePlan(planCode, coordinator);
    assert.equal(resolved.checksum, checksum);
    assert.equal(resolved.plan.revision, plan.revision);
    const owners = coordinator.modules.filter(module => !coordinator.remoteModules.includes(module));
    const context = initializer.getPropertyBindingContext(path.join(root, "envs", "kickoffLocal", server, "config", "properties.js"));
    const read = property => context.readRuntimeProperty(coordinator.serverCode, property, coordinator.nodeCode, resolved.reference.moduleName);
    assert.equal(owner.selectedPlanCode(plan.profileCode, resolved.reference.moduleName, read, owners), planCode);
    const withoutOwner = owners.filter(module => module !== resolved.reference.moduleName);
    assert.equal(owner.selectedPlanCode(plan.profileCode, resolved.reference.moduleName, read, withoutOwner), undefined);
    assert.deepEqual(read(["publish", "setup", "observation", "plans", planCode]), resolved.reference);
    if (server === "platformServer") {
      const setup = SERVICE.DefaultBackofficeApplicationInitializationService;
      assert.equal(setup.setupObservationPlan(setup.profile("circa"), { tenant: plan.tenant }).checksum, checksum);
    }
    if (server === plan.baseline.server) {
      const descriptor = SERVICE.DefaultCmsPublicationBaselineService.descriptor(plan.baselineCode);
      assert.equal(owner.digest(descriptor), plan.baseline.descriptorDigest);
    }
    for (const stage of plan.stages.filter(stage => stage.server === server)) {
      assert.equal(stage.descriptor.targetRuntimeRole, CONFIG.get("runtimeRole").code, stage.code);
      if (stage.release) {
        const pin = stage.release, actual = imports.discoverManifestRelease(pin, pin.dataType);
        for (const key of Object.keys(pin)) assert.deepEqual(actual[key], pin[key], stage.code + "/" + key);
        assert.equal(imports.validateDestination(actual), true, stage.code);
        const snapshot = owner.sourceSnapshot(actual);
        const hashes = Object.fromEntries(actual.declaredFiles.map(name => [
          name, crypto.createHash("sha256").update(snapshot.files.get(name)).digest("hex"),
        ]));
        assert.equal(imports.releaseFileChecksum(hashes, actual.prerequisites), pin.checksum, stage.code);
      }
      if (stage.manifest) owner.bytes(stage.manifest);
    }
  }
});

test("complete role setup is inherited once and keeps definitions before additive assignment", () => {
  const local = loadRuntime("platformServer", "kickoffLocal");
  const profile = applicationProfile(local, "circa");
  const platform = require("../envs/kickoffLocal/platformServer/config/properties");
  assert.equal(platform.backofficeApplicationInitialization?.profiles?.circa?.preparationSelection, undefined);
  const sample = require("../modules/circa.ewaste/config/properties")
    .backofficeApplicationInitialization.profiles.circa;
  assert.equal(sample.dataPackages, undefined);
  const recipe = require("../modules/circa.ewaste/data/sample-v001/application-preparation/recipe.json");
  const basePackages = recipe.dataPackages.filter(step => step.code.startsWith("circa.ewaste:"));
  const reference = recipe.referencePreparation[sample.preparationSelection];
  assert.equal(local.backofficeApplicationInitialization.referencePreparation?.[sample.preparationSelection]?.observationPlan, undefined);
  assert.equal(reference.observationPlan, planCode);
  assert.deepEqual(profile.presentation.visual, local.eWaste.application.visual);
  assert.equal(reference.releaseSelections, undefined);
  const campaigns = basePackages.filter(step => /(?:Budget|Issuance)$/.test(step.code));
  assert.equal(campaigns.length, 6);
  for (const { code } of campaigns) assert.equal(profile.dataPackages.filter(step => step.code === code).length, 1);
  const backoffice = require(path.join(frameworkRoot,
    "nodics.platform/modules/backoffice/src/service/defaultBackofficeApplicationInitializationService"));
  const steps = backoffice.preparationSteps(profile);
  assert.equal(new Set(steps.map(step=>step.code)).size,steps.length);
  const identity = steps.find(step => step.code === "circa.ewaste:operations");
  const assignment = steps.find(step => step.code === "circa.ewaste:circaCommerceStaffAssignments");
  assert(identity.order < assignment.order);
  const definitions = plan.stages.slice(50, 76);
  assert.equal(definitions.length, 26);
  for (const definition of definitions) {
    const selected = steps.filter(step=>step.code===definition.code);
    assert.equal(selected.length,1);
    assert.equal(selected[0].dataType,"init");
    assert.equal(selected[0].required,true);
    assert(selected[0].order < assignment.order);
  }
  assert(!steps.some(step=>/circaRetailParticipant|circaRetailPromotionDraft/.test(step.code)));
});
test("Local catalogue publication selects its reviewed approved successors without additional setup stages", () => {
  const profile = applicationProfile(loadRuntime("platformServer", "kickoffLocal"), "circa");
  const steps = observer.configuredSteps(profile);
  const catalogue = steps.filter(step => step.code === "circa.ewaste:circaCataloguePublicationPlan");
  assert.equal(catalogue.length, 1);
  assert.equal(catalogue[0].type, "GOVERNED_PUBLICATIONS");
  assert.equal(catalogue[0].phase, "AFTER_PUBLICATION");
  assert.equal(catalogue[0].operatorEnterpriseCode, "GREENPERKS_ONLINE");
  assert.deepEqual(catalogue[0].publicationPlan,
    require("../modules/circa.ewaste/test/evidence/setup-observation/circa-native-reviewed-catalogue.json"));
  assert(steps.some(step => step.code === "circa.ewaste:commerce"));
  const removed = ["circaAssetClassification", "circaAssetClassificationPublicationPlan",
    "circaCatalogueCurrentPublicationPlan", "circaProductMediaReferences",
    "circaProductMediaPublicationPlan", "circaCatalogueMediaCurrentPublicationPlan"];
  for (const code of removed) assert(!steps.some(step => step.code === `circa.ewaste:${code}`));
  for (const issuer of ["GreenPerks", "RenewWorks", "LoopCycle"])
    assert(steps.some(step => step.code === `circa.ewaste:circa${issuer}PublicationPlan`));
});

test("Native revision 25 changes only the 35 approved copy successors and pins their exact receipts", () => {
  const originalBytes = fs.readFileSync(path.join(root, "modules/circa.ewaste/test/evidence/setup-observation/circa-native-reviewed-revision-25.json"));
  assert.equal(crypto.createHash("sha256").update(originalBytes).digest("hex"), "181cb76a194d553264c09cacb41c45d27c98541849db2afb3779e7d395ac95a0");
  const plan = JSON.parse(originalBytes);
  const previous = require("../modules/circa.ewaste/test/evidence/setup-observation/circa-native-reviewed-revision-24.json");
  assert.equal(plan.revision, previous.revision + 1);
  assert.deepEqual(plan.baseline, previous.baseline);
  assert.equal(plan.stages.length, previous.stages.length);
  for (const [index, stage] of plan.stages.entries()) {
    const original = previous.stages[index];
    if (stage.code !== "circa.ewaste:circaCataloguePublicationPlan") { assert.deepEqual(stage, original); continue; }
    assert.equal(stage.publications.length, 35);
    assert.equal(stage.descriptor.publicationPlan.items.length, 46);
    for (const [i, item] of stage.descriptor.publicationPlan.items.entries()) {
      const before = original.descriptor.publicationPlan.items[i];
      if (!before.rootCode.startsWith("CIRCA_COUPON_GP-")) { assert.deepEqual(item, before); continue; }
      const code = `circa-copy-${before.rootCode.replace("CIRCA_COUPON_", "")}-20261113`;
      assert.deepEqual(item, { ...before, code, sourceVersion: "3", input: { ...before.input, publicationCode: code, versionId: 2 } });
      const pin = stage.publications.find(value => value.code === code);
      assert(Number.isSafeInteger(pin.revision) && pin.revision > 3);
      assert(pin.operationKey && pin.targetVersion && pin.previousOnlineVersion);
    }
  }
});

test("native Platform inherits the BackOffice import timeout outside the sealed profile", () => {
  const ownerDefaults = require(path.join(frameworkRoot, "nodics.platform/modules/backoffice/config/properties"))
    .backofficeApplicationInitialization;
  const authored = require("../envs/kickoffLocal/platformServer/config/properties").backofficeApplicationInitialization;
  const runtime = loadRuntime("platformServer", "kickoffLocal");
  const native = runtime.backofficeApplicationInitialization;
  assert.equal(authored?.dataReleaseTimeoutMs, undefined);
  assert.equal(native.dataReleaseTimeoutMs, ownerDefaults.dataReleaseTimeoutMs);
  assert.equal(native.profiles.circa.dataReleaseTimeoutMs, undefined);
  const profile = applicationProfile(runtime, "circa");
  const digest = observer.digest(profile);
  assert.equal(digest, plan.profileDigest);
  native.dataReleaseTimeoutMs = 120000;
  assert.equal(observer.digest(applicationProfile(runtime, "circa")), digest, "transport timeout cannot alter the profile digest");
  assert.equal(loadRuntime("commerceServer", "kickoffLocal").backofficeApplicationInitialization.dataReleaseTimeoutMs, undefined);
});

test("Online observer selects only target read hooks without source publication registrations", () => {
  const online = loadRuntime("commerceServer", "kickoffLocal").publish;
  assert.deepEqual(online.setup.observation.targetObservers, {
    product: "DefaultProductPublicationVersionProviderService", pricing: "DefaultPricingPublicationService",
    inventory: "DefaultInventoryPublicationService", tax: "DefaultTaxPublicationService", promotion: "DefaultPromotionPublicationService",
  });
  for (const key of ["domainAdapters", "versionProviders", "workflowProviders"])
    assert(Object.values(online.providers[key] || {}).every(value => !value), "Online has no selected source provider");
});

test("the prior Circa coupon selection remains reconstructable from its manifest and unchanged members", () => {
  const directory = path.join(root, "modules/circa.ewaste");
  const retained = path.join(directory, "test/fixtures/beforeImportWindow");
  const { sections } = require(path.join(retained, "manifest.json"));
  const previous = fs.readdirSync(path.join(retained, "sample-v001"), { recursive: true })
    .map(name => "sample-v001/" + name).filter(name => fs.statSync(path.join(retained, name)).isFile());
  assert.equal(previous.length, 10);
  for (const file of previous) {
    const matches = Object.values(sections).filter(section => section.files?.[file]);
    assert.equal(matches.length, 1);
    for (const [member, hash] of Object.entries(matches[0].files)) {
      const prior = path.join(retained, member);
      const bytes = fs.readFileSync(fs.existsSync(prior) ? prior : path.join(directory, "data", member));
      assert.equal(crypto.createHash("sha256").update(bytes).digest("hex"), hash, member);
    }
  }
});
