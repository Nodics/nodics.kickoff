/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @module nodics.kickoff/test/documentationContract.test
 * @description Verifies the Kickoff CMS pack, historical navigation, source digests and employee reader projection.
 * @layer test
 * @owner nodics.kickoff
 * @override Extend the owner’s test scenarios with project-specific cases and retain the existing assertions.
 */


const { ownerArtifact } = require('nodics.foundation/modules/nTooling/test/helpers/projectConfiguration');
const assert = require("assert");
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const projectProperties = require("../config/properties");
const kickoffCoreProperties = require("../modules/kickoffCore/config/properties");
const manifestEnvelope = require("../data/manifest.json");
const manifest = manifestEnvelope.sections.documentation;
const configuration = require("./helpers/configuration");
const frameworkRoot = configuration.frameworkRoot;
const documentationContract = require(
  ownerArtifact(frameworkRoot, 'nTooling', 'defaultApplicationDocumentationContractService'),
);
const catalogue = documentationContract.validateDataRelease(root);
assert.equal(manifest.contentPath, "docs-v001");
const referenceCatalogues = [
    catalogue,
    documentationContract.readDataCatalogue(
      path.join(
        frameworkRoot,
        "nodics.accelerators/modules/waste/modules/eWaste",
      ),
      "referenceDocumentation",
    ),
    documentationContract.readDataCatalogue(
      path.join(frameworkRoot, "nodics.docs"),
    ),
  ];
assert.equal(
  documentationContract.validateReferenceGraph(referenceCatalogues).documents,
  referenceCatalogues.reduce((count, reference) => count + reference.documents.length, 0),
);
assert.equal(
  catalogue.documents.length,
  9,
  "Cross-framework references validate without importing framework article copies",
);
const selectedRecords = (suffix) =>
  documentationContract.readDataRecords(
    root,
    Object.keys(manifest.generatedHashes),
    suffix,
  ).records;
const siteRecords = selectedRecords("Site");
const pageRecords = selectedRecords("Page");
const routeRecords = selectedRecords("Route");
const productRecords = selectedRecords("Product");
const navigationRecords = selectedRecords("Navigation");
const nodeRecords = selectedRecords("Node");
const dashboardRecords = selectedRecords("Dashboard");
const pageMetadataRecords = selectedRecords("PageMetadata");
const accessPolicyRecords = selectedRecords("AccessPolicy");
const componentRecords = selectedRecords("Component");
const searchMetadataRecords = selectedRecords("SearchMetadata");

// Kickoff's onboarding path must work both before installation and in its CMS pack.
const documentsById = new Map(
  catalogue.documents.map((document) => [document.id, document]),
);
const readingPath = [
  ["kickoff.overview", "kickoff.local-setup-to-live"],
  ["kickoff.overview", "kickoff.local-acceptance"],
  ["kickoff.local-setup-to-live", "kickoff.local-acceptance"],
  ["kickoff.local-acceptance", "kickoff.local-setup-to-live"],
  ["kickoff.local-acceptance", "kickoff.configuration-inheritance"],
  ["kickoff.local-acceptance", "kickoff.local-publishing-operations"],
  ["kickoff.local-acceptance", "kickoff.deployment-qualification"],
  ["kickoff.deployment-qualification", "kickoff.local-acceptance"],
];
for (const [source, target] of readingPath) {
  assert(
    documentsById.get(source).relatedPages.includes(target),
    source + " must link to " + target,
  );
  assert(
    pageMetadataRecords
      .find((page) => page.documentId === source)
      .relatedPages.includes(target),
    source + " must publish its related-page link to " + target,
  );
}
const checklist = documentsById.get("kickoff.local-acceptance");
assert.strictEqual(checklist.navigationSectionCode, "run-kickoff-locally");
assert.strictEqual(
  checklist.navigationGroupCode,
  "acceptance-and-verification",
);
for (const audience of [
  "developer",
  "administrator",
  "operator",
  "qa",
  "architect",
]) {
  assert(checklist.audience.includes(audience));
}
for (const id of [
  "kickoff.local-setup-to-live",
  "kickoff.local-acceptance",
  "kickoff.deployment-qualification",
]) {
  assert(
    fs
      .readFileSync(path.join(root, "README.md"), "utf8")
      .includes("](" + documentsById.get(id).content + ")"),
  );
}
assert(
  catalogue.documents.every(
    (document) => !document.content.startsWith("docs/evidence/"),
  ),
  "Dated extraction evidence must not be presented as a current setup page",
);
assert(
  catalogue.documents.every(
    (document) => !document.sourceEvidence.includes("nodics.project.json"),
  ),
);

// Rendered guidance and search projections must preserve Waste acceptance evidence limits.
const wasteVerificationCopies = [
  documentsById.get("kickoff.local-runtime").body,
  ...componentRecords.flatMap((component) => [
    component.properties?.searchText,
    ...(component.properties?.items || []).map((item) => item.searchText),
  ]),
  ...searchMetadataRecords.map((record) => record.searchText),
].filter(
  (text) =>
    typeof text === "string" && text.includes("`circaWastePolicyContract.test.js` proves"),
);
assert.strictEqual(
  wasteVerificationCopies.length,
  5,
  "Waste verification must remain consistent in the article, component, navigation, node and page search projections",
);
for (const text of wasteVerificationCopies) {
  assert(
    !text.includes(
      "installs the schema-driven accelerator and application policy releases",
    ),
    "Generic Waste acceptance must not claim release installation or persisted-record validation",
  );
  for (const clause of [
    "prints a plan without API calls",
    "npm exec -- nodics project:run acceptance:waste-management --execute",
    "authorized employee",
    "NODICS_WASTE_IMPACT_SERVICE_TOKEN",
    "service-only `waste.impact.calculate`",
    "SECURED_WASTE_API_CONTRACT",
    "persistenceVerified: false",
    "importVerified: false",
    "full Circa business E2E remain separate qualification gates",
  ])
    assert(text.includes(clause), "Waste verification must explain: " + clause);
}
// The shipped partner guide and its public search copies must point to current owner inputs.
for (const document of catalogue.documents) {
  for (const pointer of document.sourceEvidence) {
    assert(fs.existsSync(path.resolve(root, pointer)), document.id + " source evidence: " + pointer);
  }
}
for (const code of ["kickoff.overview", "kickoff.local-runtime", "kickoff.local-setup-to-live",
  "kickoff.deployment-qualification", "kickoff.functional-journeys"]) {
  const page = documentsById.get(code);
  const article = componentRecords.find(row => row.properties?.code === code);
  const metadata = pageMetadataRecords.find(row => row.documentId === code);
  const navigation = componentRecords.flatMap(row => row.properties?.items || []).find(item => item.code === code);
  const copies = searchMetadataRecords.filter(row => row.title === page.title);
  assert.equal(copies.length, 2, code + " must have page and navigation search records");
  assert.deepEqual(copies.map(row => row.searchText), [page.body, page.body]);
  assert.equal(navigation.searchText, page.title + " " + page.summary + " " + page.body);
  assert.equal(article.properties.searchText, page.body);
  assert.equal(metadata.sourceChecksum, documentationContract.sha256(page.body));
  assert.equal(metadata.sourceWordCount, documentationContract.countWords(page.body));
}
for (const code of ["kickoff.local-runtime", "kickoff.local-setup-to-live", "kickoff.functional-journeys"]) {
  const page = documentsById.get(code);
  assert.match(page.body, /https:\/\/localhost:3100/);
  assert.doesNotMatch(page.body, /http:\/\/localhost:(?:3100|3600|4340)\b|^Password\s*:/im);
}
const inheritanceGuide = documentsById.get("kickoff.configuration-inheritance");
const deploymentGuide = documentsById.get("kickoff.local-runtime");
const retiredAdvice = [
  /allowInsecureLoopback\s*:\s*true/,
  /profileTenantProvisioning\.localRuntimeRemoteModuleExtensions/,
  /NODICS_LOCAL_(?:PRIVATE_CAPTURE_QUALIFIED|REGISTRATION_(?:INVENTORY|CLAIM_INDEX)_QUALIFIED)/,
  /npm run docker-local:/,
];
for (const page of [inheritanceGuide, deploymentGuide, documentsById.get("kickoff.local-publishing-operations")]) {
  const article = componentRecords.find((entry) => entry.properties?.code === page.id);
  const navigation = componentRecords.flatMap((entry) => entry.properties?.items || []).find((item) => item.code === page.id);
  const searches = searchMetadataRecords.filter((entry) => entry.title === page.title);
  assert.equal(searches.length, 2);
  assert.deepEqual(searches.map((entry) => entry.searchText), [page.body, page.body]);
  assert.equal(article.properties.searchText, page.body);
  assert.equal(article.properties.source.checksum, documentationContract.sha256(page.body));
  assert.equal(article.properties.source.wordCount, documentationContract.countWords(page.body));
  assert.equal(navigation.searchText, page.title + " " + page.summary + " " + page.body);
  for (const obsolete of retiredAdvice) assert.doesNotMatch(page.body, obsolete);
}
const overview = documentsById.get("kickoff.overview").body;
const agoraGroup = require(path.join(frameworkRoot, "nodics.accelerators/modules/agora/package.json"));
for (const member of agoraGroup.requiredModules) assert.ok(overview.includes(member), member);
const nativeRuntime = documentsById.get("kickoff.local-runtime").body;
assert.ok(nativeRuntime.includes("seven backend runtimes"));
assert.equal(configuration.loadEnvironment("kickoffLocal").topology.groups.backends.length, 7);
assert.doesNotMatch(nativeRuntime, /Current native source declares ten|all ten selected (?:ports|backends)/i);
assert.doesNotMatch(nativeRuntime, /envs\/kickoffLocal\/src\/search\/indexes\.js/);
const setup = documentsById.get("kickoff.local-setup-to-live").body;
assert.ok(setup.includes("npm exec -- nodics project:validate --environment=kickoffLocal"));
assert.doesNotMatch(setup, /npm exec -- nodics project:run docs:check\s*\n\s*npm exec -- nodics project:run docs:check/);
const runtimeDocument = documentsById.get("kickoff.local-runtime");
const runtimeMetadata = pageMetadataRecords.find(
  (page) => page.documentId === runtimeDocument.id,
);
assert.strictEqual(
  runtimeMetadata.sourceChecksum,
  documentationContract.sha256(runtimeDocument.body),
);
assert.strictEqual(
  runtimeMetadata.sourceWordCount,
  documentationContract.countWords(runtimeDocument.body),
);
assert.strictEqual(runtimeMetadata.wordCount, runtimeMetadata.sourceWordCount);

const importDefaults = require(
  ownerArtifact(frameworkRoot, "import", "properties", "config"),
);
const contentPackService = documentationContract.documentationSourceService(root);
const documentationService = require(
  ownerArtifact(frameworkRoot, 'cms', 'defaultCmsDocumentationGovernanceService'),
);
const initializationService = require(
  ownerArtifact(frameworkRoot, 'backoffice', 'defaultBackofficeApplicationInitializationService'),
);
const effective = configuration.merge(
  {},
  importDefaults,
  projectProperties,
  kickoffCoreProperties,
);
let contentPack, release;
const previousConfig = global.CONFIG;
try {
  global.CONFIG = { get: (key) => effective[key] };
  effective.data.contentPacks.enabled = true; // Isolated authorized-runtime selection for read-only inspection.
  const context = contentPackService.resolvePackContext("kickoffDocumentation");
  contentPack = context.pack;
  release = contentPackService.inspectRelease(context);
} finally {
  global.CONFIG = previousConfig;
}

documentationContract.validateCatalogue({
  ownerRoot: root,
  catalogue,
  allowExternalReferences: documentationContract.validateReferenceCatalogues(
    root,
    manifest,
    catalogue,
  ),
  requireNavigationSections: true,
  requireEnterpriseMetadata: true,
  validateContentQuality: true,
});
const customizationGuide = catalogue.documents.find(
  (document) => document.id === "kickoff.customization",
).body;
assert(
  !customizationGuide.includes("nodics.environment.json"),
  "Use existing deployment properties, not a retired descriptor",
);
const circaReadme = fs.readFileSync(
  path.join(root, "modules/circa.ewaste/README.md"),
  "utf8",
);
assert(
  circaReadme.includes(
    "Accuracy is optional observation metadata, never an arrival gate",
  ),
);
const circaContract = fs.readFileSync(
  path.join(root, "modules/circa.ewaste/llm/contracts/circa-application.md"),
  "utf8",
);
assert(circaContract.includes("It does own Circa branding"));

assert.strictEqual(catalogue.pack, "nodics.kickoff");
assert.strictEqual(manifestEnvelope.contractVersion, 2);
assert.strictEqual(manifestEnvelope.module, "nodics.kickoff");
assert.strictEqual(manifest.pack, "nodics.kickoff");
assert.strictEqual(manifest.version, "0.0.0");
assert.strictEqual(manifest.version, catalogue.version);
assert(catalogue.documents.every((document) => document.version === manifest.version));
assert.strictEqual(
  manifest.sourceAuthority,
  "data/docs-v001/records/documentation",
);
assert.strictEqual(manifest.sourceMode, "cms-records");
assert.strictEqual(manifest.installationPolicy, "OPTIONAL_AXIS_INITIATED");
assert.deepStrictEqual(manifest.sites, ["kickoffDocumentationSite"]);
assert.strictEqual(manifest.pages, catalogue.documents.length);
assert.strictEqual(contentPack.enabled, true);
assert.equal(release.available, true);
assert.equal(release.manifest.pack, catalogue.pack);
assert.equal(release.version, manifest.version);
assert.equal(release.checksum, manifest.releaseChecksum);
assert.equal(
  release.contentPath,
  path.join(root, "data", manifest.contentPath),
);
assert.equal(contentPack.source.type, "LOCAL_PROJECT");
assert.equal(contentPack.source.manifestPath, "data/manifest.json");
assert.equal(contentPack.source.manifestSection, "documentation");
assert.equal(contentPack.presentation.title, "Nodics Kickoff documentation");
assert.equal(
  projectProperties.backofficeCapabilities,
  undefined,
  "Retired capability configuration must not duplicate CMS-owned documentation",
);
assert.equal(
  kickoffCoreProperties.backofficeCapabilities,
  undefined,
  "Retired capability configuration must not duplicate CMS-owned documentation",
);
// CMS records own documentation identity/navigation; BackOffice discovers setup profiles.
assert.strictEqual(catalogue.publication.sectionCode, "nodics-kickoff");
assert.strictEqual(catalogue.publication.routeRoot, "/docs/nodics-kickoff");
assert.strictEqual(productRecords[0].code, "kickoffDocumentationProduct");
assert.strictEqual(
  productRecords[0].publicRootPath,
  catalogue.publication.publicRootPath,
);
assert.strictEqual(
  productRecords[0].publicRootPath,
  catalogue.publication.routeRoot,
  "Kickoff canonical CMS product discovery must resolve its published landing route",
);
assert.strictEqual(
  navigationRecords[0].code,
  "kickoffDocumentationNavigationTree",
);
const landingRoute = routeRecords.find(
  (route) => route.path === catalogue.publication.routeRoot,
);
assert(
  landingRoute,
  "The project documentation landing route must remain published in its CMS pack",
);
assert.strictEqual(landingRoute.site, "kickoffDocumentationSite");
assert(pageRecords.some((page) => page.code === landingRoute.page));

const sourceProjectionRecords = {
  products: productRecords,
  navigation: navigationRecords,
  nodes: nodeRecords,
  dashboards: dashboardRecords,
  pages: pageMetadataRecords,
  accessPolicies: accessPolicyRecords,
};
const unpublished = documentationService.renderProjection({
  documentation: {
    channel: "EMPLOYEE",
    principal: { authenticated: true },
    records: sourceProjectionRecords,
  },
});
assert.equal(
  unpublished.pages.length,
  0,
  "Unapproved successor records are not published documentation",
);
// Isolated rendering fixture only; this does not approve or publish the source pack.
const approvedProjectionRecords = Object.fromEntries(
  Object.entries(sourceProjectionRecords).map(([key, rows]) => [
    key,
    rows.map((row) => ({ ...row, lifecycleState: "ONLINE" })),
  ]),
);
const baselineIdentities = require("./fixtures/kickoffDocumentationBaselineIdentities.json");
for (const family of ["Page", "Route", "Component", "Media", "PageMetadata"]) {
  assert.deepEqual(
    selectedRecords(family)
      .map((record) => record.code)
      .sort(),
    baselineIdentities[family],
    "Consolidated baseline retains stable " + family + " references",
  );
}
const stagedTargets = new Map([
  ...productRecords, ...navigationRecords, ...accessPolicyRecords,
  ...nodeRecords, ...dashboardRecords, ...pageMetadataRecords, ...searchMetadataRecords,
].map((record) => [record.code, record]));
for (const record of selectedRecords("PublicationState")) {
  const target = stagedTargets.get(record.targetCode);
  assert(target, "Publication target must be in the source pack: " + record.targetCode);
  assert.equal(record.checksum, documentationContract.sha256(JSON.stringify(target)), record.targetCode);
  assert.equal(record.stagedVersion, manifest.version);
  assert.equal(record.lifecycleState, "STAGED");
  for (const key of [
    "onlineVersion",
    "actor",
    "reviewer",
    "approver",
    "publisher",
    "approvedAt",
    "publishedAt",
  ]) {
    assert.equal(record[key], undefined, "Source must not fabricate " + key);
  }
}
const inlineReplay = require("./fixtures/kickoffDocumentationInlineReplay.json");
const recoverSource = require(path.join(frameworkRoot, "nodics.foundation/modules/nTooling/test/helpers/readFrozenFixtureSource"));
function verifiedOriginal(file, checksum) {
  const prior = path.join(__dirname, "fixtures/preproductionDocumentationReview", path.basename(file) + ".gz");
  const member = fs.existsSync(prior)
    ? require("node:zlib").gunzipSync(fs.readFileSync(prior)) : fs.readFileSync(path.join(root, file));
  if (inlineReplay.members[file])
    assert.equal(documentationContract.sha256(member), inlineReplay.members[file].documentedSha256, file);
  const recovered = recoverSource(member, checksum, inlineReplay.members[file]);
  assert.ok(recovered, file + " must retain the original release bytes");
  return recovered;
}
const originalMembers = {};
for (const [file, current] of Object.entries(manifest.generatedHashes)) {
  const member = "data/" + file;
  assert.equal(documentationContract.sha256(fs.readFileSync(path.join(root, member))), current, member);
  const original = inlineReplay.members[member]?.originalSha256 || current;
  originalMembers[file] = documentationContract.sha256(verifiedOriginal(member, original));
}
assert.equal(documentationContract.releaseChecksum(originalMembers), inlineReplay.originalReleaseChecksum);
const priorHashes = Object.fromEntries(Object.entries(manifest.generatedHashes)
  .map(([file, hash]) => [file, inlineReplay.members["data/" + file]?.documentedSha256 || hash]));
assert.equal(documentationContract.releaseChecksum(priorHashes), inlineReplay.currentReleaseChecksum);
assert.equal(manifest.releaseChecksum, "fa4ca15cf72992c6e2e8e00f4178eba35b7d9de6d979ff520437f4408d5ad1e0");
const scripts = require("../package.json").scripts;
const projectCommands = require(ownerArtifact(frameworkRoot, 'nTooling', 'defaultProjectCommandService')).resolveCommands(root);
for (const document of catalogue.documents) {
  for (const match of document.body.matchAll(/npm exec -- nodics project:run ([a-z][a-z0-9-]*:[a-z0-9:-]+)/gu))
    assert.ok(Object.hasOwn(projectCommands, match[1]), document.id + " must reference an available command: " + match[1]);
  for (const match of document.body.matchAll(/npm run ([a-z][a-z0-9-]*:[a-z0-9:-]+)/gu))
    assert.ok(Object.hasOwn(scripts, match[1]), document.id + " must reference an available project script: " + match[1]);
}
assert.ok(checklist.body.includes("npm exec -- nodics project:run qualification:commerce-live --execute --approve-publications"));
assert.ok(documentsById.get("kickoff.functional-journeys").body.includes("npm exec -- nodics project:run acceptance:functional --execute"));
const predecessor = require("./fixtures/kickoffDocumentationRelease001.json").sections.documentation;
const oldCleanup = "docs-v001/records/documentation/kickoffDocumentationLegacyNavigationCleanupData.js";
assert.equal(
  documentationContract.sha256(verifiedOriginal("test/fixtures/" + path.basename(oldCleanup), predecessor.generatedHashes[oldCleanup])),
  predecessor.generatedHashes[oldCleanup],
);
const shippingHeader = Object.keys(manifest.generatedHashes).find((name) => name.includes("/headers/"));
const navigationImports = Object.values(require(path.join(root, "data", shippingHeader)).cms)
  .filter((entry) => entry.options.schemaName === "cmsDocumentationNode");
assert(navigationImports.some((entry) => entry.options.operation === "saveAll"));
assert(navigationImports.every((entry) => entry.options.operation !== "remove"),
  "The Kickoff documentation import must preserve existing project navigation");
for (const [file, hash] of Object.entries(predecessor.generatedHashes)) {
  if (!file.includes("/assets/")) continue;
  assert.equal(
    documentationContract.sha256(
      verifiedOriginal("data/" + file, hash),
    ),
    hash,
    "Shared asset bytes reproduce the original release: " + file,
  );
  assert.equal(originalMembers[file], hash, "The same asset belongs to both releases");
}
assert(pageMetadataRecords.every((row) => row.lifecycleState === "STAGED"));
const projection = documentationService.renderProjection({
  documentation: {
    channel: "EMPLOYEE",
    principal: { authenticated: true },
    records: approvedProjectionRecords,
  },
});
assert.strictEqual(
  projection.contract,
  "cms.documentation.render-projection/v1",
);
assert.deepStrictEqual(
  projection.navigation.map((node) => node.code),
  ["kickoffDocsNodeRoot"],
);
assert.deepStrictEqual(
  projection.pages.map((page) => page.documentId).sort(),
  catalogue.documents.map((document) => document.id).sort(),
  "CMS must expose every authored project document through its real access-filtered projection",
);
const projectedLinks = projection.navigation.flatMap((rootNode) =>
  rootNode.children.flatMap((section) => section.children),
);
projection.pages.forEach((page) => {
  assert(
    projectedLinks.some(
      (node) =>
        node.targetDocumentationPage === page.code &&
        node.targetRoute === page.targetRoute,
    ),
    page.documentId + " must retain its CMS-owned navigation ID and route",
  );
  assert(
    routeRecords.some(
      (route) =>
        route.code === page.targetRoute && route.page === page.targetPage,
    ),
    page.documentId + " must resolve to its generated CMS page",
  );
});
{
  const runtime = configuration.loadRuntime("platformServer", "kickoffLocal");
  const savedConfig = global.CONFIG, savedNodics = global.NODICS, savedServices = global.SERVICE;
  try {
    const initialization = runtime.backofficeApplicationInitialization;
    const documentation = Object.fromEntries(Object.entries(initialization.profiles).filter(([, profile]) =>
      profile.type === "DOCUMENTATION_BUNDLE"));
    global.CONFIG = { get: key => key === "backofficeApplicationInitialization"
      ? { ...initialization, profiles: documentation } : runtime[key] };
    global.NODICS = { getEnvironmentPath: () => root, getNodicsHome: () => frameworkRoot };
    global.SERVICE = { ...savedServices, DefaultContentPackService: contentPackService };
    const profiles = initializationService
      .profiles()
      .filter((profile) => profile.code === "kickoffdocs");
    assert.strictEqual(
      profiles.length,
      1,
      "Native Platform must discover exactly one project documentation profile",
    );
    const profile = profiles[0];
    assert.strictEqual(profile.type, "DOCUMENTATION_BUNDLE");
    assert.strictEqual(profile.owner, catalogue.pack);
    assert.strictEqual(profile.siteCode, landingRoute.site);
    assert.strictEqual(profile.contentPackCode, "kickoffDocumentation");
    assert(
      profile.dataPackages.some(
        (pack) =>
          pack.code === "kickoffDocumentation" &&
          pack.kind === "CONTENT_PACK" &&
          pack.classification === "DOCUMENTATION_CONTENT_PACK" &&
          pack.trigger === "USER",
      ),
    );
    assert.strictEqual(
      profile.activationPolicy.approvalRequiredForOnline,
      true,
    );
  } finally {
    global.CONFIG = savedConfig;
    global.NODICS = savedNodics;
    global.SERVICE = savedServices;
  }
}
assert.equal(productRecords[0].ownerFunctionalModule, catalogue.pack);
assert.equal(productRecords[0].site, manifest.sites[0]);

const siteCodes = new Set(siteRecords.map((site) => site.code));
siteRecords.forEach((site) => {
  assert.strictEqual(
    site.catalog,
    "documentationContentCatalog",
    site.code + " must use the shared documentation content catalog",
  );
});
pageRecords.forEach((page) => {
  const pageSites = Array.isArray(page.cmsSite) ? page.cmsSite : [];
  assert(pageSites.length > 0, page.code + " must declare CMS site ownership");
  pageSites.forEach((siteCode) =>
    assert(
      siteCodes.has(siteCode),
      page.code + " references unknown CMS site " + siteCode,
    ),
  );
});
routeRecords.forEach((route) => {
  assert(
    siteCodes.has(route.site),
    route.code + " references unknown CMS site " + route.site,
  );
});

assert.strictEqual(
  productRecords.length,
  1,
  "Kickoff documentation must generate one documentation product",
);
assert.strictEqual(
  productRecords[0].contentCatalog,
  "documentationContentCatalog",
);
assert.strictEqual(productRecords[0].site, "kickoffDocumentationSite");
assert.strictEqual(
  navigationRecords.length,
  1,
  "Kickoff documentation must generate one documentation navigation tree",
);
assert.strictEqual(navigationRecords[0].product, productRecords[0].code);

const nodeCodes = new Set(nodeRecords.map((node) => node.code));
assert(
  nodeCodes.has("kickoffDocsNodeRoot"),
  "Kickoff documentation must generate a root node",
);
catalogue.navigationSections.forEach((section) => {
  const node = nodeRecords.find(
    (candidate) =>
      candidate.nodeLevel === "SECTION" &&
      candidate.nodeTitle === section.title &&
      candidate.parentNode === "kickoffDocsNodeRoot",
  );
  assert(
    node,
    section.code + " must generate a backend documentation section node",
  );
  assert(
    node.nodeContentArea,
    section.code + " must expose a dashboard-ready content area",
  );
});

const metadataByDocumentId = new Map(
  pageMetadataRecords.map((page) => [page.documentId, page]),
);
catalogue.documents.forEach((document) => {
  const metadata = metadataByDocumentId.get(document.id);
  assert(
    metadata,
    document.id + " must generate cmsDocumentationPage metadata",
  );
  assert.deepStrictEqual(
    metadata.visualRequirements,
    document.visualRequirements,
    document.id + " must preserve declared visual requirements",
  );
  assert.strictEqual(metadata.sourceRepository, "nodics.kickoff");
  assert.strictEqual(metadata.accessMode, document.accessMode);
  const pageLinkNode = nodeRecords.find(
    (node) =>
      node.nodeLevel === "PAGE_LINK" &&
      node.targetDocumentationPage === metadata.code &&
      node.targetPage === metadata.targetPage &&
      node.targetRoute === metadata.targetRoute,
  );
  assert(
    pageLinkNode,
    document.id +
      " must generate a page-link node linked to CMS page and route",
  );
  assert(
    nodeRecords.some(
      (node) =>
        node.nodeLevel === "SECTION" && node.code === pageLinkNode.parentNode,
    ),
    document.id +
      " page-link node must sit directly under a documentation section",
  );
});

assert(
  nodeRecords.every(
    (node) => !["GROUP", "SUBGROUP", "TOPIC"].includes(node.nodeLevel),
  ),
  "Kickoff documentation navigation must stay at two visible levels: section and page link",
);

catalogue.documents.forEach((document) => {
  assert(
    document.content.startsWith("data/docs-v001/records/documentation/"),
    document.id + " must use the module-owned CMS data boundary",
  );
});
assert.strictEqual(
  fs.existsSync(
    path.join(root, "data", manifest.contentPath, "source/documentation"),
  ),
  false,
  "legacy documentation source must not remain under the generated data tree",
);

["AGENTS.md", "README.md", "modules/AGENTS.md"].forEach((relativePath) => {
  const content = fs.readFileSync(path.join(root, relativePath), "utf8");
  ["AI tool", "repository", "AGENTS.md"].forEach((clause) => {
    assert(
      content.includes(clause),
      relativePath + " must preserve AI tool entry guidance: " + clause,
    );
  });
});

console.log("Kickoff documentation contract validated");
