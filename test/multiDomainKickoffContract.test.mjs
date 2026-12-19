/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @module nodics.kickoff/test/multiDomainKickoffContract.test
 * @description Checks that project configuration stays minimal while metadata, domains, and data packs remain with their owners.
 * @layer test
 * @owner nodics.kickoff
 * @override Extend the owner’s test scenarios with project-specific cases and retain the existing assertions.
 */
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const root = path.resolve(import.meta.dirname, "..");
const { frameworkRoot, loadRuntime } = require("./helpers/configuration");
const { resolveDomainComposition } = require(
  path.join(
    frameworkRoot,
    "nodics.foundation/modules/nTooling/src/service/project/defaultProjectEnvironmentConfigurationService.mjs",
  ),
);
const apparel = {
  framework: "agora",
  pack: "agora.apparel",
  prefix: "agoraApparel",
  productFile: "agoraApparelProductData.js",
  profileFile: "agoraApparelStyleData.js",
  catalogVersion: "agoraApparelStaged",
  contentCatalog: "agoraApparelContentCatalog",
  rendererKeys: [
    "agora.apparel.product-card",
    "agora.apparel.page.home",
    "agora.apparel.page.collections",
    "agora.apparel.page.productListing",
    "agora.collectionIndex",
  ],
};

const digest = (file) =>
  crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");

function resolvedAgoraComposition() {
  return loadRuntime("commerceServer").activeModules.compositions.agora;
}

test("project configuration stays minimal while metadata, domains, and data packs remain with their owners", () => {
  const projectPackage = require(path.join(root, "package.json"));
  const composition = resolveDomainComposition(resolvedAgoraComposition(), "all");
  const manifest = require(path.join(root, "modules", apparel.pack, "data", "manifest.json"));

  assert.equal(
    fs.existsSync(path.join(root, "config", "agora-domain-composition.js")),
    false,
  );
  assert.equal(fs.existsSync(path.join(root, "nodics.project.json")), false);
  assert.equal(projectPackage.name, "nodics.kickoff");
  assert.equal(
    require(path.join(root, "config", "properties.js")).project,
    undefined,
  );
  assert.equal(projectPackage.nodics.displayName, "Nodics Kickoff");
  assert.equal(projectPackage.nodics.kind, "application");
  assert.deepEqual(composition.domains, ["apparel"]);
  assert.equal(manifest.module, "agora.apparel");
  assert.deepEqual(composition.projectPacks, [manifest.module]);
});

test("the Apparel customer pack extends Agora without installing runtime source", () => {
  assert.equal(
    fs.existsSync(path.join(root, "modules", "agora.common")),
    false,
  );
  const groupRoot = path.join(root, "modules", apparel.pack);
  assert.deepEqual(
    require(path.join(groupRoot, "package.json")).nodics.extends,
    [apparel.framework, "agoraCore", "agoraWeb"],
  );
  const metadata = require(path.join(groupRoot, "package.json")).nodics;
  assert.equal(metadata.kind, "content-pack");
  assert.deepEqual(metadata.owns, [
    "composition",
    "configuration",
    "data",
    "test",
    "documentation",
    "llm",
  ]);
  assert.equal(fs.existsSync(path.join(groupRoot, "src")), false);
});

test("Apparel owns the selected Product version and WCMS catalogue with their respective records", () => {
  const manifest = require(
    path.join(root, "modules", apparel.pack, "data", "manifest.json"),
  );
  const commerceRelease =
    manifest.sections[`${apparel.prefix}CommerceCatalog`];
  const contentRelease = manifest.sections[apparel.contentCatalog];
  const commerceRoot = path.join(
    root,
    "modules",
    apparel.pack,
    "data",
    commerceRelease.sourceRoot,
    "commerce",
    "records",
  );
  const contentRoot = path.join(
    root,
    "modules",
    apparel.pack,
    "data",
    contentRelease.sourceRoot,
    "content",
    "records",
  );
  const products = require(path.join(commerceRoot, apparel.productFile));
  const profiles = require(path.join(commerceRoot, apparel.profileFile));
  const content = require(
    path.join(contentRoot, `${apparel.prefix}ContentCatalogData.js`),
  );
  const site = require(
    path.join(contentRoot, `${apparel.prefix}SiteData.js`),
  );
  const page = require(
    path.join(contentRoot, `${apparel.prefix}PageData.js`),
  );
  const route = require(
    path.join(contentRoot, `${apparel.prefix}RouteData.js`),
  );
  const renderers = require(
    path.join(contentRoot, `${apparel.prefix}RendererData.js`),
  );
  const media = require(
    path.join(contentRoot, `${apparel.prefix}SharedMediaData.js`),
  );
  const mediaReferences = require(
    path.join(contentRoot, `${apparel.prefix}SharedMediaReferenceData.js`),
  );
  const mediaAssetManifest = require(
    path.join(
      root,
      "modules",
      apparel.pack,
      "data",
      contentRelease.sourceRoot,
      "content",
      "assets",
      "agora-cms-media",
      "assetManifest.js",
    ),
  );
  const mediaCodes = new Set(
    mediaAssetManifest.map((asset) => asset.mediaCode),
  );
  assert(Object.keys(products).length >= 2);
  assert(Object.keys(profiles).length >= 2);
  Object.values(products).forEach((product) =>
    assert.equal(product.catalogVersion, apparel.catalogVersion),
  );
  assert.equal(Object.keys(media).length, mediaAssetManifest.length);
  Object.values(media).forEach((item) => {
    assert.equal(mediaCodes.has(item.code), true);
    assert.match(
      item.asset.sourceFile,
      /^content\/assets\/agora-cms-media\/files\/[A-Za-z0-9._-]+$/,
    );
    assert.equal(
      fs.existsSync(
        path.join(
          root,
          "modules",
          apparel.pack,
          "data",
          contentRelease.sourceRoot,
          item.asset.sourceFile,
        ),
      ),
      true,
    );
  });
  Object.values(mediaReferences).forEach((reference) =>
    assert.equal(mediaCodes.has(reference.mediaCode), true),
  );
  assert.equal(content.record0.code, apparel.contentCatalog);
  assert.equal(site.record0.catalog, apparel.contentCatalog);
  assert.equal(page.record0.cmsSite[0], site.record0.code);
  assert.equal(route.record0.site, site.record0.code);
  assert.deepEqual(
    Object.values(renderers).map((item) => item.renderer),
    apparel.rendererKeys,
  );
});

test("domain manifests isolate Commerce and WCMS releases and verify every immutable hash", () => {
  const packRoot = path.join(root, "modules", apparel.pack);
  const manifest = require(path.join(packRoot, "data", "manifest.json"));
  assert.equal(manifest.contractVersion, 2);
  assert.equal(manifest.module, apparel.pack);
  const sections = Object.values(manifest.sections);
  const releases = sections.filter((section) => section.kind === "DATA_RELEASE");
  const [recipe] = sections.filter((section) => section.kind === "SOURCE_CONTRIBUTION");
  assert.equal(sections.length, releases.length + 1);
  const { profiles } = require(path.join(packRoot, "config", "properties.js")).backofficeApplicationInitialization;
  const [profileCode] = Object.keys(profiles);
  assert.equal(Object.keys(profiles).length, 1);
  assert(recipe);
  assert.equal(recipe, manifest.sections[profileCode + "PreparationRecipe"]);
  assert.equal(recipe.destinationRole, undefined);
  assert.equal(recipe.selectionPolicy, undefined);
  assert.deepEqual(Object.keys(recipe.files), [recipe.sourceRoot + "/application-preparation/recipe.json"]);
  assert.deepEqual(
    new Set(releases.map((section) => section.destinationRole)),
    new Set([
      "COMMERCE_STAGED",
      "WCMS_STAGED",
      "COMMERCE",
    ]),
  );
  for (const section of releases.filter(
    (item) => item.destinationRole === "COMMERCE",
  )) {
    assert.equal(section.selectionPolicy, "EXPLICIT");
    if (section.owningDomain === "store") {
      assert.equal(section.lifecycle, "REFERENCE");
      assert.equal(section.installer, undefined);
      assert.deepEqual(Object.keys(section.files).sort(), [
        `sample-v001/store/headers/${apparel.prefix}StoreReferenceHeader.js`,
        ...["PointOfService", "SalesChannel", "Store"].map(schema =>
          `sample-v001/store/records/${apparel.prefix}${schema}Data.js`),
      ]);
    } else if (section.owningDomain === "fulfillmentCore") {
      assert.equal(section.lifecycle, "REFERENCE");
      assert.equal(section.installer, undefined);
      assert.deepEqual(Object.keys(section.files).sort(), [
        "sample-v001/fulfillment/headers/agoraApparelDeliveryHeader.js",
        "sample-v001/fulfillment/records/agoraApparelDeliveryData.js",
      ]);
    } else {
      assert.equal(section.lifecycle, "OPERATIONAL_VERSIONED");
      assert(
        ["INVENTORY_OPENING_RECEIPTS", "PROMOTION_CAMPAIGN_ISSUANCE"].includes(
          section.installer,
        ),
      );
      assert(
        Object.keys(section.files).every((file) =>
          /^sample-v001\/operations\/records\/.+\.json$/.test(file),
        ),
      );
    }
  }
  const wcmsSection = manifest.sections.agoraApparelContentCatalog;
  assert.equal(wcmsSection.destinationRole, "WCMS_STAGED");
  const commerceSections = releases.filter(section => section.destinationRole === "COMMERCE_STAGED");
  assert(commerceSections.includes(manifest.sections.agoraApparelCommerceCatalog));
  assert(commerceSections.includes(manifest.sections.agoraApparelPublicationPlan));
  assert(
    Object.keys(wcmsSection.files).some((relative) =>
      /SharedComponentData/.test(relative),
    ),
    `${apparel.pack} shared CMS component records must publish through the WCMS release`,
  );
  assert(
    Object.keys(wcmsSection.files).some((relative) =>
      /SharedMediaData/.test(relative),
    ),
    `${apparel.pack} WCMS release must create media objects before component-media bindings`,
  );
  assert(
    commerceSections.every(section => Object.keys(section.files).every(relative =>
      !relative.startsWith(section.sourceRoot + "/content/"))),
    `${apparel.pack} Commerce releases must retain the Commerce/CMS ownership boundary`,
  );
  for (const section of sections)
    for (const [relative, expected] of Object.entries(section.files)) {
      assert.equal(
        digest(path.join(packRoot, "data", relative)),
        expected,
        `${apparel.pack}:${relative}`,
      );
    }
  const runtimeFiles = [];
  const collect = (dir) =>
    fs.readdirSync(dir, { withFileTypes: true }).forEach((entry) => {
      if (entry.name === ".DS_Store") return;
      const child = path.join(dir, entry.name);
      if (entry.isDirectory()) collect(child);
      else
        runtimeFiles.push(path.relative(path.join(packRoot, "data"), child));
    });
  const sourceFolders = new Set(
    releases.map((section) =>
      path.join(
        packRoot,
        "data",
        section.sourceRoot,
        section.destinationRole === "WCMS_STAGED"
          ? "content"
          : section.destinationRole === "COMMERCE"
            ? section.owningDomain === "store"
              ? "store"
              : section.owningDomain === "fulfillmentCore" ? "fulfillment" : "operations"
            : Object.keys(section.files).every((file) =>
                  file.startsWith(section.sourceRoot + "/publication/"),
                )
              ? "publication"
              : "commerce",
      ),
    ),
  );
  sourceFolders.add(path.join(packRoot, "data", recipe.sourceRoot, "application-preparation"));
  for (const folder of sourceFolders) collect(folder);
  runtimeFiles.sort();
  const claimedFiles = sections.flatMap((section) =>
    Object.keys(section.files),
  );
  assert.equal(
    new Set(claimedFiles).size,
    claimedFiles.length,
    "Each source belongs to exactly one manifest section",
  );
  assert.deepEqual(claimedFiles.sort(), runtimeFiles);
});

test("Native composition selects Apparel or Commerce alone and inherits the empty shared module list", () => {
  const composition = resolvedAgoraComposition();
  assert.equal(composition.sharedModules, undefined);
  assert.deepEqual(resolveDomainComposition(composition, "apparel"), {
    domains: ["apparel"],
    frameworkGroups: ["agora"],
    sharedModules: [],
    projectPacks: ["agora.apparel"],
  });
  assert.deepEqual(resolveDomainComposition(composition, "commerce"), {
    domains: [],
    frameworkGroups: [],
    sharedModules: [],
    projectPacks: [],
  });
  assert.deepEqual(resolveDomainComposition(composition, "all").domains, [
    "apparel",
  ]);
  assert.deepEqual(resolveDomainComposition(composition, "all").sharedModules, []);
});

for (const environment of ["kickoffLocal", "kickoffDockerLocal"]) {
  const servers = ["commerceStagedServer", "wcmsStagedServer"];
  test(environment + " staged runtimes consume the selected domain packs", {
    skip: environment === "kickoffDockerLocal" &&
      !servers.every((server) => fs.existsSync(path.join(root, "envs", environment, server, "package.json"))) &&
      "Docker Local Staged is deferred",
  }, () => {
    for (const server of servers) {
      const selected = loadRuntime(server, environment, {
        NODICS_AGORA_DOMAINS: "apparel",
      });
      assert.deepEqual(
        selected.activeModules.modules.filter(
          (code) => typeof code === "string" && code.startsWith("agora."),
        ),
        ["agora.apparel"],
      );
      if (server === "commerceStagedServer") {
        const contributors =
          selected.product.publication.searchEnrichment.domains.contributors;
        assert.equal(
          contributors.apparel.serviceName,
          "DefaultApparelProductSearchEnrichmentService",
        );
        assert.equal(contributors.apparel.required, true);
      }
      const empty = loadRuntime(server, environment, {
        NODICS_AGORA_DOMAINS: "none",
      });
      assert(
        !empty.activeModules.modules.some(
          (code) => typeof code === "string" && code.startsWith("agora."),
        ),
      );
    }
  });
}

test("Commerce server packages declare the accelerator package used by configured groups", () => {
  for (const serverCode of ["commerce", "commerceStaged"]) {
    const serverPackage = require(
      path.join(
        root,
        "envs",
        "kickoffLocal",
        `${serverCode}Server`,
        "package.json",
      ),
    );
    assert(
      serverPackage.nodics.extends.includes("accelerators"),
      `${serverCode} must select the accelerators group`,
    );
  }
});
