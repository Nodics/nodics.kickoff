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
 * @module kickoff/test/projectAcceptanceFixtures @description Customer bootstrap, documentation and deployment selections only. @owner nodics.kickoff @layer test */
const { ownerArtifact } = require('nodics.foundation/modules/nTooling/test/helpers/projectConfiguration');
const assert = require("node:assert/strict");
const path = require("node:path");
const {
  frameworkRoot,
  activeModuleNames,
  loadRuntime,
  loadEnvironment,
} = require("./helpers/configuration");
const projectRoot = path.resolve(__dirname, "..");
const commandInputs = require(ownerArtifact(frameworkRoot, 'nTooling', 'defaultProjectEnvironmentConfigurationService.mjs'));
const declaredInputs = require("./fixtures/acceptance.json");
const acceptanceFor = (server, environment = "kickoffLocal", variables = {}) =>
  commandInputs.projectRuntimeAcceptance(projectRoot, loadEnvironment(environment), { server }, variables);
const apparelPromotionRoots = [
  "agoraStylePass5PercentRule",
  "agoraCapsuleEdit10PercentRule",
  "agoraPrivateSale20PercentRule",
];
const apparelPromotions = Object.values(
  require("../modules/agora.apparel/data/sample-v001/commerce/records/agoraApparelPromotionData"),
);
const circaPromotionRoots = ["greenperks", "renewworks", "loopcycle"].flatMap(
  (issuer) =>
    require(
      "../modules/circa.ewaste/data/sample-v001/publication/" +
        issuer +
        "/records/publicationPlan.json",
    ).items.map((row) => row.rootCode),
);
const outletProposal = require("../modules/circa.ewaste/test/fixtures/circaMonetaryOutletProposal.json");
const outletStores = outletProposal.outletGoods.map((row) => row.storeCode);
// Compare the historical rollout with the retained demo inputs. Axis owns no implicit selection.
const { policies, tenant: rolloutTenant } = require("./evidence/owner-sample-replay/publicationDeliveryPolicies-v2.json");
function outletRoots(domain) {
  if (domain === "promotion") return {};
  return Object.fromEntries(
    outletProposal.outletGoods.map((good) => {
      const issuer = outletProposal.issuerPacks.find(
        (row) => row.issuerEnterpriseCode === good.issuerEnterpriseCode,
      );
      return [
        good.storeCode,
        [
          domain === "pricing"
            ? issuer.priceBookCode
            : domain === "tax"
              ? issuer.taxPolicyCode
              : good.warehouseCode,
        ],
      ];
    }),
  );
}
assert.equal(circaPromotionRoots.length, 38);
assert.equal(new Set(circaPromotionRoots).size, 38);
const fixedExpiryRoots =
  require("../modules/circa.ewaste/test/fixtures/circaFixedExpiryOperationalSelection.json").records.map(
    (row) => row.promotionCode,
  );
assert.equal(fixedExpiryRoots.length, 35);
const remainingExpiryRoots =
  require("../modules/circa.ewaste/test/fixtures/circaRemainingFixedExpiryOperationalSelection.json").records.map(
    (row) => row.promotionCode,
  );
assert.deepEqual(
  remainingExpiryRoots,
  circaPromotionRoots.slice(35).map((code) => code + "_FIXED20261108"),
);
const e07PromotionRoots =
  require("../modules/circa.ewaste/test/fixtures/circaE07OperationalSelection.json").records.map(
    (row) => row.promotionCode,
  );
assert.equal(e07PromotionRoots.length, 2);
const renewedPromotionRoots = circaPromotionRoots.map((code) => code + "_L08_20261110");
const localCircaPromotionRoots = [
  ...renewedPromotionRoots,
  ...circaPromotionRoots.slice(0, 35),
  ...fixedExpiryRoots,
  ...remainingExpiryRoots,
  ...e07PromotionRoots,
];
assert.equal(
  new Set([...circaPromotionRoots.slice(0, 35), ...fixedExpiryRoots]).size,
  70,
);
assert(
  circaPromotionRoots
    .slice(35)
    .every((code) => !localCircaPromotionRoots.includes(code)),
);
assert.equal(new Set(localCircaPromotionRoots).size, 113);
assert.deepEqual(
  apparelPromotions
    .filter((row) => row.active === true && row.status === "ACTIVE")
    .map((row) => row.code),
  apparelPromotionRoots,
  "Selected Apparel promotion roots must match the canonical source campaigns",
);
const policyRoots = [
  ["pricing", ["circaPointsPriceBook"], ["agoraApparelRetailUsd"]],
  ["inventory", ["circaDigitalRegistry"], ["agoraApparelWarehouse"]],
  ["tax", ["circaSamplePointsPolicy"], ["agoraAeVatPolicy"]],
  ["promotion", localCircaPromotionRoots, apparelPromotionRoots],
];
for (const [selection, apparelSelected] of [
  ["all", true], ["none", false], ["apparel", true], ["commerce", false],
]) {
  const variables = { NODICS_AGORA_DOMAINS: selection };
  const runtime = loadRuntime("commerceServer", "kickoffLocal", variables);
  const catalogActive = activeModuleNames(runtime).includes("agoraCatalog");
  assert.equal(catalogActive, apparelSelected);
  const profile = loadEnvironment("kickoffLocal");
  const platform = commandInputs.projectRuntime(profile, { role: "PLATFORM" });
  const inputs = commandInputs.readProjectAcceptanceInputs(projectRoot, profile, platform, {}, {}, variables, ["commerceLive"]);
  assert.deepEqual(inputs.commerceLive.releaseModules, catalogActive ? ["agora.apparel"] : []);

  const storesFor = (domain) => policies.find(policy => policy.ownerModule === domain && rolloutTenant === "default")
    .stores.filter(({ composition }) => {
      if (!composition) return true;
      assert.deepEqual(composition, { name: "agora", member: "apparel" });
      return catalogActive;
    });
  for (const [domain, circaRoots, apparelRoots] of policyRoots) {
    const stores = storesFor(domain);
    const roots = outletRoots(domain);
    assert.deepEqual(stores.map(store => store.storeCode), ["circaMainStore", ...Object.keys(roots),
      ...(apparelSelected ? ["agoraApparelStore"] : [])]);
    assert.deepEqual(Object.fromEntries(stores.map(store => [store.storeCode, store.rootCodes])), {
      circaMainStore: circaRoots,
      ...roots,
      ...(apparelSelected ? { agoraApparelStore: apparelRoots } : {}),
    });
  }
  assert.deepEqual(storesFor("product").map(store => store.storeCode), ["circaMainStore", ...outletStores,
    ...(apparelSelected ? ["agoraApparelStore"] : [])],
  "Apparel Product delivery must follow the selected application");
  assert.equal(runtime.pricing.publication.delivery?.rowReleases, undefined);
}
assert.equal(
  require(
    ownerArtifact(frameworkRoot, "pricing", "properties", "config"),
  ).pricing.publication.delivery?.rowReleases,
  undefined,
);

const retiredResetScope = require("./fixtures/nativeLiveResetScopeBeforeRetirement.json");
for (const role of ["COMMERCE", "COMMERCE_STAGED"]) {
  assert.deepEqual(
    retiredResetScope.nativeScopes.find(scope => scope.role.code === role).searchIndexes,
    [
      { moduleName: "product", indexName: "productLocalized" },
      { moduleName: "product", indexName: "productSearchProjection" },
      {
        moduleName: "commerceSearchCore",
        indexName: "commerceSearchRuleProjection",
      },
    ],
    role +
      " retains the former logical index scope as evidence without granting deletion",
  );
}

{
  const selection = acceptanceFor("platformServer").applicationBootstrap;
  assert.equal(
    selection.platformInitializationProfile,
    "platformFoundation",
  );
  assert.equal(
    selection.locationInitializationProfile,
    "locationFoundation",
  );
  assert.equal(selection.verifyDefaultLocationMap, true);
  assert.equal(selection.publicOriginKey, "nexus");
  assert.deepEqual(selection.applicationBundles, [
    {
      profileCode: "nexus",
      deliveryProbe: { site: "nexusCorporateSite", path: "/" },
    },
    { profileCode: "circa", deliveryProbe: { site: "circaSite", path: "/" } },
  ]);
  assert.equal(selection.applicationUpdates, undefined);
  assert.deepEqual(selection.requiredCapabilities, [
    "nodics.process",
    "nodics.communication",
    "nodics.location",
    "nodics.waste",
    "nodics.loyalty",
    "nodics.commerce",
    "nodics.discovery",
  ]);
  assert.deepEqual(selection.rollbackDocumentationProfiles, [
    "frameworkdocs",
    "axisdocs",
  ]);
  assert.equal(selection.journeyCommands, undefined);
  assert.deepEqual(selection.documentationPackCodes, [
    "nodicsDocumentation",
    "axisDocumentation",
    "kickoffDocumentation",
  ]);
  assert.deepEqual(selection.documentationPacks.kickoffDocumentation, {
    profileCode: "kickoffdocs",
    site: "kickoffDocumentationSite",
    path: "/docs/nodics-kickoff",
  });
}

const acceptance = commandInputs.projectRuntimeAcceptance(
  projectRoot,
  loadEnvironment("kickoffLocal"),
  { role: "PLATFORM" },
);
const packs = acceptance.applicationBootstrap;
assert.deepEqual(
  packs.documentationPackCodes.map(
    (code) => packs.documentationPacks[code].path,
  ),
  ["/docs/framework", "/docs/nodics-axis", "/docs/nodics-kickoff"],
);
assert(
  acceptance.guidedInitialization.publicationProfiles.includes("agoraapparel"),
);
const customer = declaredInputs.applicationBootstrap;
assert.deepEqual(Object.keys(customer.documentationPacks), [
  "kickoffDocumentation",
]);
const publicationCatalogs = declaredInputs.commercePublication.catalogs.value;
assert.equal(publicationCatalogs.length, 1);
const [selectedCatalogue] = publicationCatalogs;
assert.deepEqual(
  [selectedCatalogue.$config, selectedCatalogue.name, selectedCatalogue.field, selectedCatalogue.includes],
  ["selected", "agora", "domains", "apparel"],
);
const apparelCatalogue = selectedCatalogue.value;
assert.equal(apparelCatalogue.catalogVersion, "agoraApparelStaged");
assert.equal(apparelCatalogue.storeCode, "agoraApparelStore");
assert.deepEqual(apparelCatalogue.mediaModules, ["agora.apparel"]);
assert.deepEqual(Object.keys(apparelCatalogue.publications).sort(), ["inventory", "media", "pricing", "product", "promotion", "tax"]);
const apparelProducts = Object.values(
  require("../modules/agora.apparel/data/sample-v001/commerce/records/agoraApparelProductData"),
).filter(
  (product) =>
    product.status === "ACTIVE" &&
    product.active === true &&
    product.catalogVersion === apparelCatalogue.catalogVersion,
);
assert.equal(
  apparelProducts.length,
  61,
  "Apparel acceptance must include all 58 physical and 3 digital products",
);
assert.equal(Object.hasOwn(apparelCatalogue, "productCodes"), false);
assert.equal(
  apparelCatalogue.discoveryPagination,
  undefined,
  "Inherit Product-owned acceptance pagination defaults",
);
const targetBindings = {};
for (const [domain, receipt] of Object.entries(apparelCatalogue.publications)) {
  if (domain === "product") {
    assert.deepEqual(receipt, { $config: "replace", value: [] }, "Full Product publication needs its original evidence");
    continue;
  }
  const prefix = "NODICS_AGORA_APPAREL_" + domain.toUpperCase() + "_PUBLICATION_";
  for (const [field, suffix] of Object.entries({
    code: "CODE",
    rootCode: "ROOT_CODE",
    sourceVersion: "SOURCE_VERSION",
    targetVersion: "TARGET_VERSION",
  })) {
    assert.deepEqual(receipt[field], { $config: "env", name: prefix + suffix, fallback: "" }, domain + " " + field);
  }
  targetBindings[prefix + "TARGET_VERSION"] = "isolated-apparel-target-" + domain;
}
const source = acceptanceFor("commerceStagedServer").commercePublication;
assert.deepEqual(source.catalogs.map(row => row.catalogVersion), ["agoraApparelStaged"]);
assert.deepEqual(acceptanceFor("commerceStagedServer", "kickoffLocal", { NODICS_AGORA_DOMAINS: "none" }).commercePublication.catalogs, []);
const customized = acceptanceFor("commerceStagedServer", "kickoffLocal", targetBindings).commercePublication.catalogs;
assert.deepEqual(customized.map(row => row.catalogVersion), ["agoraApparelStaged"]);
require("node:test")("Native resolves the saleable Apparel catalogue in release order", async () => {
  const ownerPath = ownerArtifact(frameworkRoot, 'product', 'defaultCommercePublicationAcceptanceService.mjs');
  const { resolveCommercePublicationFixtures } = await import(require("node:url").pathToFileURL(ownerPath));
  const { catalogs } = resolveCommercePublicationFixtures(source, {
    projectRoot, configuration: loadEnvironment("kickoffLocal"),
  });
  const [apparel] = catalogs;
  assert.deepEqual(apparel.productCodes, apparelProducts.map(product => product.code));
});
for (const [domain, receipt] of Object.entries(source.catalogs[0].publications)) {
  const overridden = customized[0].publications[domain];
  if (domain === "product") {
    assert.deepEqual(receipt, []);
    assert.deepEqual(overridden, []);
    continue;
  }
  assert.equal(receipt.targetVersion, "", "Absent owner evidence must remain unqualified");
  assert.deepEqual(overridden, { ...receipt, targetVersion: "isolated-apparel-target-" + domain });
}
const staged = loadRuntime("wcmsStagedServer", "kickoffLocal");
assert.equal(staged.cms.publication.workflow.target.connectionName, null);
assert.equal(staged.cms.publication.workflow.target.publication, "OPERATIONAL");
assert.equal(staged.cms.publication.target.connectionName, null);
assert.equal(staged.cms.publication.target.publication, "ONLINE");
assert.equal(staged.editorial.publication.target.moduleName, "editorial");
const comms = loadRuntime("processServer", "kickoffLocal").communication;
// Activation and the permitted credential slot come from an adopted receiver decision.
assert.equal(comms.providers?.TELEGRAM, undefined);
assert.equal(comms.providerTypes.TELEGRAM.credentialReferences, undefined);
console.log("Kickoff application fixtures and deployment selections validated");
