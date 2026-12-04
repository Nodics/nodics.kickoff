/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @override Extend the owner’s test scenarios with project-specific cases and retain the existing assertions.
 * @module test/circaPublicationPreparationPrerequisites
 * @description Verifies the reference deployment observes owner workflow prerequisites through layered preparation descriptors.
 * @layer test
 * @owner nodics.kickoff
 */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { createHash } = require("node:crypto");
const { test } = require("node:test");
const { applicationProfile, loadRuntime, frameworkRoot } = require("./helpers/configuration");
const projectRoot = path.resolve(__dirname, "..");
const projection = require(path.join(frameworkRoot,
  "nodics.foundation/modules/nConfig/src/service/defaultDeploymentConfigurationProjectionService"));
const owners = ["media", "product", "pricing", "tax", "promotion", "inventory"];
const ownerRoot = (owner) =>
  path.join(
    frameworkRoot,
    owner === "media"
      ? "nodics.wcms/modules/media"
      : `nodics.commerce/modules/baseCommerce/modules/${owner}`,
  );
test("Native Local publishes the Process prerequisites before Circa and Nexus preparation", async () => {
  const platform = loadRuntime("platformServer", "kickoffLocal", {});
  const service = require(
    path.join(
      frameworkRoot,
      "nodics.platform/modules/backoffice/src/service/defaultBackofficeApplicationInitializationService",
    ),
  );
  const steps = service.preparationSteps(applicationProfile(platform, "circa"));
  for (const code of [
    "circa.ewaste:profile",
    "circa.ewaste:operations",
    "circa.ewaste:loyalty",
  ]) {
    assert.equal(
      steps.find((step) => step.code === code)?.required,
      true,
      `${code} must remain required`,
    );
  }
  const profileIndex = steps.findIndex(
    (step) => step.code === "circa.ewaste:profile",
  );
  for (const code of [
    "loyaltyWallet:participantAccessGroups",
    "wasteCarbon:participantAccessGroups",
    "wasteReward:participantAccessGroups",
  ]) {
    const index = steps.findIndex((step) => step.code === code);
    assert(
      index >= 0 && index < profileIndex,
      `${code} must precede the customer profile release`,
    );
    const step = steps[index];
    assert.equal(step.required, true);
    assert.equal(step.phase, "BEFORE_PUBLICATION");
    assert.equal(step.trigger, "USER");
    assert.equal(step.dataType, "init");
    assert.equal(step.targetServer, "platformServer");
    assert.equal(step.targetRuntimeRole, "PLATFORM");
  }
  const assignmentIndex = steps.findIndex(
    (step) => step.code === "circa.ewaste:customerParticipationAssignments",
  );
  assert(
    assignmentIndex > profileIndex,
    "Customer participation assignments require existing customer identities",
  );
  assert.equal(steps[assignmentIndex].dataType, "sample");
  assert.equal(steps[assignmentIndex].targetRuntimeRole, "PLATFORM");
  const selectedOwners = [...owners.slice(1), "media"];
  const contentIndex = steps.findIndex(
    (step) => step.code === "circa.ewaste:content",
  );
  assert(contentIndex >= 0);
  for (const owner of selectedOwners) {
    const workflowIndex = steps.findIndex(
      (step) => step.code === `${owner}:${owner}PublicationWorkflow`,
    );
    assert(
      workflowIndex >= 0 && workflowIndex < contentIndex,
      "Required Process definitions must precede website content alongside other owner prerequisites",
    );
  }
  assert.deepEqual(
    steps
      .filter((step) => step.targetRuntimeRole === "PROCESS")
      .map((step) => step.code),
    selectedOwners.map((owner) => `${owner}:${owner}PublicationWorkflow`),
  );
  await projection.resolve({ projectRoot, frameworkRoot, environment: "kickoffLocal", server: "processServer", environmentVariables: {} });
  const imports = SERVICE.DefaultDataReleaseService;
  for (const owner of selectedOwners) {
    const code = `${owner}:${owner}PublicationWorkflow`;
    const step = steps.find((item) => item.code === code);
    assert.equal(step.required, true);
    assert.equal(step.dataType, "init");
    assert.equal(step.targetServer, "process");
    assert.equal(step.targetRuntimeRole, "PROCESS");
    assert.equal(step.trigger, "USER");
    const manifest = JSON.parse(
      fs.readFileSync(
        path.join(ownerRoot(owner), "data/manifest.json"),
        "utf8",
      ),
    );
    const release = manifest.sections[`${owner}PublicationWorkflow`];
    assert.equal(release.destinationRole, "PROCESS");
    assert.equal(release.selectionPolicy, "EXPLICIT");
    assert.equal(release.installer, "PROCESS_DEFINITION");
    const effective = imports.discoverManifestRelease({
      moduleName: owner, sectionCode: `${owner}PublicationWorkflow`,
    }, "init");
    assert.equal(effective.releaseCode, code);
    assert.equal(effective.selectionPolicy, "EXPLICIT");
    assert.equal(effective.installer, "PROCESS_DEFINITION");
    assert.equal(imports.validateDestination(effective), true);
    assert(
      Object.keys(release.files).every(
        (file) =>
          file.includes("/records/process/") &&
          !/grant|permission|accessGroup/i.test(file),
      ),
    );
  }
  const nexusSteps = service.preparationSteps(applicationProfile(platform, "nexus"));
  assert.deepEqual(
    nexusSteps
      .filter((step) => step.targetRuntimeRole === "PROCESS")
      .map((step) => step.code),
    ["media:mediaPublicationWorkflow", "nexus.web:nexusEngagementOperational"],
  );
  const engagement = nexusSteps.find(
    (step) => step.code === "nexus.web:nexusEngagementOperational",
  );
  assert.equal(engagement.targetServer, "processServer");
});
test("Local selected publication providers match the workflow prerequisites, not module-name inference", () => {
  const commerce = loadRuntime("commerceStagedServer", "kickoffLocal", {});
  const media = loadRuntime("wcmsStagedServer", "kickoffLocal", {});
  for (const owner of owners.filter((owner) => owner !== "media"))
    assert.equal(
      commerce.publish.providers.workflowProviders[owner],
      "DefaultPublicationApprovalWorkflowService",
    );
  assert.equal(
    media.publish.providers.workflowProviders.media,
    "DefaultPublicationApprovalWorkflowService",
  );
});

test("native Circa preparation selects additive staff access without credential-bearing operations replay", () => {
  const platform = loadRuntime("platformServer", "kickoffLocal", {});
  const service = require(
    path.join(
      frameworkRoot,
      "nodics.platform/modules/backoffice/src/service/defaultBackofficeApplicationInitializationService",
    ),
  );
  const steps = service.preparationSteps(
    applicationProfile(platform, "circa"),
  );
  for (const [code, dataType] of [
    ["product:accessGroups", "init"],
    ["publish:accessGroups", "init"],
    ["promotion:accessGroups", "init"],
    ["order:accessGroups", "init"],
    ["circa.ewaste:circaMerchantOutletAccess", "sample"],
    ["circa.ewaste:circaCommerceStaffAssignments", "sample"],
  ]) {
    const step = steps.find((row) => row.code === code);
    assert(step, code);
    assert.equal(step.required, true);
    assert.equal(step.phase, "BEFORE_PUBLICATION");
    assert.equal(step.trigger, "USER");
    assert.equal(step.dataType, dataType);
    assert.equal(step.targetRuntimeRole, "PLATFORM");
  }
  assert.equal(
    steps.some((row) => row.code === "profile:commerceRefundReviewerRole"),
    false,
    "Axis reviewer includes its own permissions and needs no second HTTP role pack",
  );
});

test("fresh preparation separates dependent staff batches after their source imports", () => {
  const platform = loadRuntime("platformServer", "kickoffLocal", {});
  const profile = applicationProfile(platform, "circa");
  const service = require(
    path.join(
      frameworkRoot,
      "nodics.platform/modules/backoffice/src/service/defaultBackofficeApplicationInitializationService",
    ),
  );
  const steps = service
    .preparationSteps(profile)
    .filter((step) => step.phase === "BEFORE_PUBLICATION");
  const sorted = steps.slice().sort((a, b) => a.order - b.order);
  const groups = service.preparationGroups(
    profile,
    { authData: { principalId: "reviewed-operator" } },
    steps,
  );
  for (const [dependent, prerequisites] of [
    [
      "circa.ewaste:circaCommerceStaffAssignments",
      [
        "circa.ewaste:operations",
        "product:accessGroups",
        "publish:accessGroups",
        "promotion:accessGroups",
        "order:accessGroups",
      ],
    ],
  ]) {
    const position = sorted.findIndex((step) => step.code === dependent);
    const groupIndex = groups.findIndex((group) =>
      group.steps.some((step) => step.code === dependent),
    );
    assert(position >= 0 && groupIndex >= 0, dependent);
    assert.deepEqual(
      groups[groupIndex].steps.map((step) => step.code),
      [dependent],
      "dependent import is isolated from nImport intra-batch release sorting",
    );
    for (const prerequisite of prerequisites) {
      const prerequisitePosition = sorted.findIndex(
        (step) => step.code === prerequisite,
      );
      const prerequisiteGroup = groups.findIndex((group) =>
        group.steps.some((step) => step.code === prerequisite),
      );
      assert(
        prerequisitePosition >= 0 && prerequisitePosition < position,
        prerequisite,
      );
      assert(
        prerequisiteGroup >= 0 && prerequisiteGroup < groupIndex,
        prerequisite,
      );
    }
  }
});

test("required baseline catalogue uses original authority and versions without duplicate patch selections", () => {
  const platform = loadRuntime("platformServer", "kickoffLocal", {});
  const service = require(
    path.join(
      frameworkRoot,
      "nodics.platform/modules/backoffice/src/service/defaultBackofficeApplicationInitializationService",
    ),
  );
  const steps = service.preparationSteps(
    applicationProfile(platform, "circa"),
  );
  const dataRoot = path.resolve(__dirname, "../modules/circa.ewaste/data");
  const base = path.join(dataRoot, "sample-v001");
  const manifest = require(path.join(dataRoot, "manifest.json"));
  const original = require(
    path.join(base, "publication/catalogue/records/publicationPlan.json"),
  );
  const required = steps.filter(
    (step) => step.required && step.type === "GOVERNED_PUBLICATIONS",
  );
  const current = required.find(
    (step) => step.code === "circa.ewaste:circaCataloguePublicationPlan",
  );
  assert(current);
  assert.equal(current.operatorEnterpriseCode, "GREENPERKS_ONLINE");
  assert.equal(current.publicationPlan.items.length, 46);
  assert.equal(required.length, 7);
  assert.equal(
    required.flatMap((step) => step.publicationPlan.items).length,
    98,
  );
  const outletPlans = ["greenperks", "renewworks", "loopcycle"].map((issuer) =>
    require(
      path.join(
        base,
        "merchant-outlets",
        issuer,
        "publication/records/publicationPlan.json",
      ),
    ),
  );
  for (const plan of outletPlans) {
    assert(
      required.some(
        (step) => JSON.stringify(step.publicationPlan) === JSON.stringify(plan),
      ),
    );
  }
  const reviewedSection = manifest.sections.circaReviewedCataloguePreparation;
  const [[reviewedPath, checksum]] = Object.entries(reviewedSection.files);
  const reviewedBytes = fs.readFileSync(path.join(dataRoot, reviewedPath));
  const independentlySealedBytes = fs.readFileSync(path.join(projectRoot, "modules/circa.ewaste/test/evidence/setup-observation/circa-native-reviewed-catalogue.json"));
  assert.equal(createHash("sha256").update(reviewedBytes).digest("hex"), checksum);
  assert.equal(checksum, "58833871e8a8e922666a3f0b341a9efe6ba709450ea32ae0dcad24ee8242af80");
  assert.deepEqual(reviewedBytes, independentlySealedBytes);
  assert.deepEqual(current.publicationPlan, JSON.parse(reviewedBytes));
  assert.notDeepEqual(current.publicationPlan, original);
  assert.equal(current.phase, "AFTER_PUBLICATION");
  const products = original.items.filter((item) => item.domain === "product");
  assert.equal(products.length, 43);
  assert(
    products.every(
      (item) => item.sourceVersion === "1" && item.input.versionId === 0,
    ),
  );
  for (const section of [
    "circaAssetClassification",
    "circaAssetClassificationPublicationPlan",
    "circaCatalogueCurrentPublicationPlan",
    "circaProductMediaReferences",
    "circaProductMediaPublicationPlan",
    "circaCatalogueMediaCurrentPublicationPlan",
  ]) {
    assert.equal(manifest.sections[section], undefined, section);
    assert.equal(
      steps.some((step) => step.code === "circa.ewaste:" + section),
      false,
      section,
    );
  }
});
