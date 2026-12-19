/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @module test/agoraDataOwnershipContract
 * @description Verifies application-owned sample assets and reference closure across every retained Agora content root.
 * @layer test
 * @owner nodics.kickoff
 * @override Customer packs may add their own media and components while preserving application ownership and complete references.
 */
"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const root = path.resolve(__dirname, "..");
const kickoffCoreProperties = require(path.join(root, "modules", "kickoffCore", "config", "properties.js"));

test("project baseline adopts framework validation for v001 files, checksums and dependency pins", () => {
  const { frameworkRoot } = require("./helpers/configuration");
  const owner = require(path.join(frameworkRoot, "nodics.foundation/modules/nTooling/src/service/project/defaultProjectDataManifestService"));
  const result = owner.validateUnreleasedBaseline({ projectRoot: root, dependencyRoots: [frameworkRoot] });
  assert.equal(result.effects, false);
  for (const section of result.sections) assert.equal(section.version, '0.0.0', section.module + ':' + section.section);
  assert(result.sections.length > 10);
});



test("Native Platform consumes the Apparel Sample without activating its domain services", () => {
  const { loadRuntime, activeModuleNames, applicationProfile } = require("./helpers/configuration");
  const platform = loadRuntime("platformServer");
  const modules = activeModuleNames(platform);
  const metadata = require("../modules/agora.apparel/package.json");
  assert(modules.includes(metadata.name));
  for (const serviceModule of ["agora", "agoraCore", "agoraCatalog", "agoraWeb"]) {
    assert(!modules.includes(serviceModule), serviceModule + " must stay outside the administration runtime");
  }
  const profile = applicationProfile(platform, "agoraapparel");
  const media = profile.dataPackages.find(step => step.type === "MEDIA_ASSET_MANIFEST");
  assert.equal(media.manifestModule, metadata.name);
  assert.deepEqual(metadata.nodics.extends, ["agora", "agoraCore", "agoraWeb"]);
  assert.equal(metadata.nodics.salesChannelApplication.sourceModule, "agoraCore");
  assert(Number(metadata.index) > 1000, "Application properties retain customer-layer precedence");
  assert.equal(applicationProfile(platform, "frameworkdocs").enabled, true);
  assert(!activeModuleNames(loadRuntime("wcmsOnlineServer")).some(name => name.startsWith("agora.")));
});

/** Visits string leaves without treating labels or array positions as media identities. */
function visitStrings(value, inspect, key = "") {
  if (typeof value === "string") inspect(value, key);
  else if (value && typeof value === "object") {
    for (const [childKey, child] of Object.entries(value))
      visitStrings(child, inspect, childKey);
  }
}

test.describe("Agora Apparel Sample", () => {
  const prefix = "agoraApparel";
  const packRoot = path.join(root, "modules", "agora.apparel");
  const dataRoot = path.join(packRoot, "data");
  const manifest = require(path.join(dataRoot, "manifest.json"));
  const productRoot = path.join(
    dataRoot,
    manifest.sections.agoraApparelCommerceCatalog.sourceRoot,
    "commerce",
    "records",
  );
  const productCodes = new Set(
    Object.values(
      require(path.join(productRoot, prefix + "ProductData.js")),
    ).map((x) => x.code),
  );
  const contentRoots = fs
    .readdirSync(dataRoot)
    .filter(
      (name) =>
        /^sample-v\d+$/.test(name) &&
        fs.existsSync(path.join(dataRoot, name, "content")),
    );

  test("every release file has a manifest owner", () => {
    const { frameworkRoot } = require("./helpers/configuration");
    const releasePolicy = require(path.join(frameworkRoot, "nodics.foundation/modules/nData/nImport/import/src/service/release/defaultDataReleaseService"));
    const retainedRoots = releasePolicy.validateRetainedRoots(dataRoot, manifest);
    const declared = new Set(
      Object.values(manifest.sections).flatMap((section) =>
        Object.keys(section.files),
      ),
    );
    for (const sourceRoot of retainedRoots) {
      for (const file of Object.keys(manifest.retainedRoots[sourceRoot].files)) declared.add(file);
    }
    const files = [];
    const descriptors = new Set(Object.values(manifest.sections).map(section => path.join(dataRoot, section.sourceRoot, "release.descriptor.json")));
    const collect = (directory) => {
      for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
        const file = path.join(directory, entry.name);
        if (entry.name === ".DS_Store" || descriptors.has(file)) continue;
        if (entry.isDirectory()) collect(file);
        else if (file !== path.join(dataRoot, "manifest.json"))
          files.push(path.relative(dataRoot, file));
      }
    };
    collect(dataRoot);
    assert.deepEqual(
      new Set(files),
      declared,
      "Every source file must be claimed by a current release or validated historical retention",
    );
  });

  test("dashboard artwork references application Media", () => {
    const visual = require(path.join(dataRoot, "sample-v001/application-preparation/recipe.json")).presentation.visual;
    const section = manifest.sections.agoraApparelContentCatalog;
    const records = require(path.join(dataRoot, section.sourceRoot, "content", "records", prefix + "SharedMediaData.js"));
    assert.deepEqual(Object.keys(visual).sort(), ["alt", "mediaCode"]);
    const media = Object.values(records).find(item => item.code === visual.mediaCode);
    assert(media, "Preview must resolve to this application's actual Media record");
    assert(fs.existsSync(path.join(dataRoot, section.sourceRoot, media.asset.sourceFile)));
  });

  test("BackOffice selects the customer module profile", () => {
    const profileCode = "agoraapparel";
    const properties = require(path.join(packRoot, "config", "properties.js"));
    assert.deepEqual(properties, { backofficeApplicationInitialization: { profiles: { [profileCode]: {} } } });
    const { applicationProfile, loadRuntime } = require("./helpers/configuration");
    const platform = loadRuntime("platformServer", "kickoffLocal", { NODICS_AGORA_DOMAINS: "apparel" });
    const profile = applicationProfile(platform, profileCode);
    assert.equal(profile.owner,
      require(path.join(packRoot, "package.json")).name);
    const recipe = require(path.join(dataRoot, "sample-v001/application-preparation/recipe.json"));
    assert.equal(manifest.sections.agoraapparelPreparationRecipe.kind, "SOURCE_CONTRIBUTION");
    assert.equal(profile.baselineCode, profileCode);
    assert.equal(profile.applicationCode, recipe.applicationCode);
    assert.deepEqual(profile.presentation.visual, recipe.presentation.visual);
    assert.equal(
      kickoffCoreProperties.backofficeApplicationInitialization
        .profiles[profileCode],
      undefined,
      "Project core must not own application-specific profiles",
    );
  });

  for (const sourceRoot of contentRoots) {
    test(`${sourceRoot} contains only application media and complete CMS references`, () => {
      const contentRoot = path.join(dataRoot, sourceRoot, "content");
      const assetRoot = path.join(contentRoot, "assets", "agora-cms-media");
      const assets = require(path.join(assetRoot, "assetManifest.js"));
      const records = (suffix) =>
        require(path.join(contentRoot, "records", prefix + suffix + ".js"));
      const components = Object.values(records("SharedComponentData"));
      const componentCodes = new Set(components.map((x) => x.code));
      const mediaCodes = new Set(assets.map((x) => x.mediaCode));
      const header = require(path.join(contentRoot, "headers", prefix + "ContentHeader.js"));
      const intake = header.media.sharedMediaReferences.options;
      assert.equal(intake.schemaName, "mediaReference");
      assert.equal(intake.operation, "saveAll");
      const references = Object.keys(manifest.sections.agoraApparelContentCatalog.files)
        .filter((file) => file.startsWith(sourceRoot + "/content/records/" + intake.dataFilePrefix))
        .flatMap((file) => Object.values(require(path.join(dataRoot, file))));
      const referenceCodes = new Set(references.map((x) => x.code));
      assert.equal(referenceCodes.size, references.length);
      const products = Object.values(require(path.join(productRoot, prefix + "ProductData.js")));
      const localized = Object.values(require(path.join(productRoot, prefix + "ProductLocalizationData.js")));
      const productUses = references.filter((item) => item.ownerSchema === "product");
      assert.equal(productUses.length, products.length * 2);
      for (const product of products) {
        const images = [product.media.primaryImage.mediaCode, product.media.secondaryImage.mediaCode];
        const translations = localized.filter((item) => item.productCode === product.code);
        assert.deepEqual(translations.map((item) => item.locale).sort(), ["ar", "en"]);
        for (const item of [product, ...translations]) {
          assert.deepEqual([item.media.primaryImage.mediaCode, item.media.secondaryImage.mediaCode], images);
          assert.deepEqual(item.media.gallery.map((image) => image.mediaCode), images);
        }
        for (const [index, code] of images.entries()) {
          const matches = productUses.filter((item) => item.ownerCode === product.code && item.mediaCode === code);
          assert.equal(matches.length, 1, product.code + " / " + code);
          const [use] = matches;
          assert.equal(use.ownerModule, "product");
          assert.equal(use.tenant, product.tenant);
          assert.equal(use.relationType, index === 0 ? "PRIMARY_IMAGE" : "GALLERY");
          assert.equal(use.status, "INACTIVE");
          assert.equal(use.evidence.approvalStatus, "PENDING_ASSET_INTAKE");
          assert.equal(use.evidence.rightsStatus, "REPLACEMENT_REQUIRED");
          assert.equal(use.evidence.productionUseAllowed, false);
          assert.equal(use.evidence.checksumRequired, true);
          assert.equal(use.evidence.reviewerRequired, true);
        }
      }
      const bindings = Object.values(records("SharedComponentMediaData"));

      assert.equal(
        mediaCodes.size,
        assets.length,
        "Media codes must be unique within a pack",
      );
      assert.deepEqual(
        fs.readdirSync(path.join(assetRoot, "files")).sort(),
        [...new Set(assets.map((x) => x.fileName))].sort(),
        "Physical media files and declared assets must match exactly",
      );
      for (const asset of assets) {
        const owners =
          asset.ownerType === "PRODUCT" ? productCodes : componentCodes;
        assert.ok(
          owners.has(asset.ownerCode),
          `Missing asset owner ${asset.ownerCode}`,
        );
      }
      assert.deepEqual(
        new Set(Object.values(records("SharedMediaData")).map((x) => x.code)),
        mediaCodes,
        "Imported Media records must exactly follow the owned asset manifest",
      );
      for (const reference of references) {
        assert.ok(
          mediaCodes.has(reference.mediaCode),
          `Dangling media reference ${reference.code}`,
        );
        const owners =
          reference.ownerSchema === "product" ? productCodes : componentCodes;
        assert.ok(
          owners.has(reference.ownerCode),
          `Missing reference owner ${reference.ownerCode}`,
        );
      }
      const componentUses = references.filter((item) => item.ownerSchema === "cmsComponent");
      assert.equal(componentUses.length, bindings.length);
      for (const binding of bindings) {
        const uses = componentUses.filter((item) => item.ownerModule === "cms" &&
          item.ownerCode === binding.componentCode && item.mediaCode === binding.mediaCode);
        assert.equal(uses.length, 1, binding.code);
        const [use] = uses;
        assert.equal(use.tenant, binding.tenant);
        assert.equal(use.relationType, "COMPONENT_MEDIA");
        assert.equal(use.status, "INACTIVE");
        assert.equal(use.evidence.approvalStatus, "PENDING_ASSET_INTAKE");
        assert.equal(use.evidence.rightsStatus, "REPLACEMENT_REQUIRED");
        assert.equal(use.evidence.productionUseAllowed, false);
        assert.equal(use.evidence.checksumRequired, true);
        assert.equal(use.evidence.reviewerRequired, true);
        assert.ok(
          mediaCodes.has(binding.mediaCode),
          `Dangling component media ${binding.mediaCode}`,
        );
        assert.ok(
          componentCodes.has(binding.componentCode),
          `Missing binding owner ${binding.componentCode}`,
        );
      }
      for (const product of Object.values(
        require(path.join(productRoot, prefix + "ProductData.js")),
      )) {
        visitStrings(product.media, (value) => {
          if (value.startsWith("agora-owned-"))
            assert.ok(mediaCodes.has(value), `Unknown product media ${value}`);
        });
      }
      for (const component of components) {
        visitStrings(component.properties, (value, key) => {
          if (/mediaCode$/i.test(key))
            assert.ok(
              mediaCodes.has(value),
              `Unknown component media ${value}`,
            );
          if (key === "mediaReferenceCode")
            assert.ok(referenceCodes.has(value), `Unknown reference ${value}`);
        });

      }
      for (const page of Object.values(records("PageData"))) {
        for (const placement of page.cmsComponents) {
          assert.ok(
            componentCodes.has(placement.target),
            `${page.code} references absent component ${placement.target}`,
          );
        }
      }
      const hero = components.find(
        (x) => x.code === prefix + "HomeHeroExperience",
      );
      const heroBindings = bindings
        .filter((x) => x.componentCode === hero.code)
        .sort((a, b) => a.position - b.position);
      assert.deepEqual(
        heroBindings.map((x) => x.mediaCode),
        hero.properties.slides.map((x) => x.mediaCode),
        "Published hero bindings must match the application-specific slide images",
      );
    });
  }
});
