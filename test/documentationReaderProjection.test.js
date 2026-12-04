/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";

/**
 * @module nodics.kickoff/test/documentationReaderProjection.test
 * @layer test
 * @owner nodics.kickoff
 * @override Extend the owner’s test scenarios with project-specific cases and retain the existing assertions.
 * @description Verifies effective reader bindings against optional installed-source manifests, without running imports. */
const assert = require("node:assert/strict");
const path = require("node:path");
const { beforeEach, test } = require("node:test");
const { frameworkRoot, loadRuntime } = require("./helpers/configuration");

beforeEach(t => {
  const originals = new Map(["CONFIG", "NODICS", "SERVICE", "_"].map(
    name => [name, Object.getOwnPropertyDescriptor(global, name)],
  ));
  t.after(() => {
    for (const [name, descriptor] of originals) {
      if (descriptor) Object.defineProperty(global, name, descriptor);
      else delete global[name];
    }
  });
});

test("every selected documentation profile has its own reachable reader binding", () => {
  const config = loadRuntime("platformServer", "kickoffLocal");
  const modules = path.join(frameworkRoot, "nodics.platform/modules");
  const backoffice = path.join(modules, "backoffice/src/service");
  const registry = require(path.join(backoffice, "registry/defaultBackofficeRegistryService"));
  const validator = require(path.join(backoffice, "contract/defaultBackofficeContractService"));
  const catalogue = {
    backoffice: require(path.join(backoffice, "defaultBackofficeBackofficeCapabilityService")).getCapability(),
    axis: require(path.join(modules, "axis/src/service/defaultAxisBackofficeCapabilityService")).getCapability(),
  };
  const initialization = config.backofficeApplicationInitialization;
  const documentation = Object.fromEntries(Object.entries(initialization.profiles).filter(([, profile]) =>
    profile.type === "DOCUMENTATION_BUNDLE"));
  global.CONFIG = { get: key => key === "backofficeApplicationInitialization"
    ? { ...initialization, profiles: documentation } : config[key] };
  global._ = require("node:module").createRequire(path.join(frameworkRoot, "package.json"))("lodash");
  global.NODICS = {
    getEnvironmentPath: () => path.resolve(__dirname, ".."),
    getNodicsHome: () => path.join(frameworkRoot, "nodics.foundation"),
  };
  const importer = require(path.join(frameworkRoot, "nodics.foundation/modules/nData/nImport/import/src/service/contentPack/defaultContentPackService"));
  global.SERVICE = { DefaultBackofficeContractService: validator, DefaultContentPackService: importer };
  const setup = require(path.join(backoffice, "defaultBackofficeApplicationInitializationService"));
  const profile = initialization.profiles.kickoffdocs;
  const baseline = config.cms.publication.baselines.kickoffdocs;
  assert.equal(profile.siteCode, undefined);
  assert.equal(profile.baselineCode, undefined);
  assert.equal(profile.contentPackCode, undefined);
  const resolved = setup.resolveProfileIdentity(profile, "kickoffdocs");
  assert.equal(resolved.contentPackCode, baseline.contentPackCode);
  assert.equal(importer.resolvePackContext(resolved.contentPackCode).enabled, false);
  assert.deepEqual(importer.inspectRelease(importer.resolvePackContext(resolved.contentPackCode)), { available: false });
  assert.equal(importer.documentationBaselineSite(baseline), "kickoffDocumentationSite");
  assert.throws(() => importer.documentationBaselineSite({ ...baseline, rootCode: "unselectedSite" }),
    { code: "ERR_IMP_00003" });
  assert.equal(importer.documentationBaselineSite({ ...baseline, releaseVersion: "0.0.0" }), "kickoffDocumentationSite");
  assert.throws(() => importer.documentationBaselineSite({ ...baseline, releaseVersion: "0.0.3" }),
    { code: "ERR_IMP_00003" });
  assert.deepEqual(setup.resolveProfileIdentity({ ...profile, siteCode: "partnerSite", baselineCode: "partnerBaseline" }, "kickoffdocs"),
    { ...profile, siteCode: "partnerSite", baselineCode: "partnerBaseline", code: "kickoffdocs" });
  assert.equal(setup.resolveProfileIdentity({ ...profile, contentPackCode: null }, "kickoffdocs").baselineCode, undefined);
  const profiles = setup.profiles()
    .filter(profile => profile.type === "DOCUMENTATION_BUNDLE");
  const registered = registry.buildDocumentationSources(catalogue, {});
  const sources = registry.documentationReaderSources(registered, profiles, catalogue);
  assert.equal(profiles.length, 65);
  const selected = new Set(profiles.map(profile => profile.code));
  const unbound = entries => entries.filter(source => !selected.has(source.initializationProfile))
    .map(source => source.id).sort();
  assert.deepEqual(unbound(sources), unbound(registered));
  assert.deepEqual(new Set(sources.filter(source => source.guide === "project").map(s => s.projectId)), new Set(["kickoff"]));
  const project = sources.find(source => source.guide === "project");
  assert.equal(profile.reader, true);
  assert.equal(profile.presentation.title, undefined);
  assert.equal(project.projectLabel, "Kickoff");
  assert.equal(project.label, "Nodics Kickoff Documentation");
  assert.equal(project.route, "/docs/nodics-kickoff");
  assert.deepEqual(project.channelReferences, [
    { sourceId: "circadocs", channelId: "circa", channelLabel: "Circa" },
    { sourceId: "docs-apparelproduct", channelId: "agora", channelLabel: "Agora" },
    { sourceId: "docs-nexus-web", channelId: "nexus", channelLabel: "Nexus" },
  ]);
  for (const ref of project.channelReferences)
    assert.equal(sources.find(s => s.id === ref.sourceId)?.guide, "framework");
  const filtered = registry.documentationReaderSources(registered, profiles.filter(p => p.code !== "circadocs"), catalogue);
  assert.ok(!filtered.find(source => source.id === project.id).channelReferences.some(ref => ref.sourceId === "circadocs"));
  documentation.kickoffdocs = { ...profile, reader: false };
  assert.ok(!registry.documentationReaderSources(registered, profiles, catalogue).some(source => source.id === project.id));
  documentation.kickoffdocs = { ...profile, reader: { route: "/docs/partner-guide" } };
  assert.equal(registry.documentationReaderSources(registered, profiles, catalogue).find(source => source.id === project.id).route,
    "/docs/partner-guide");
  documentation.kickoffdocs = profile;
  const staged = loadRuntime("wcmsStagedServer", "kickoffLocal");
  const platform = global.CONFIG;
  try {
    global.CONFIG = { get: key => staged[key] };
    for (const profile of profiles) {
      const matches = sources.filter(s => s.initializationProfile === profile.code);
      assert.equal(matches.length, 1, profile.code);
      const [source] = matches;
      assert.equal(source.site, profile.siteCode);
      assert.equal(source.packCode, profile.contentPackCode);
      const release = importer.inspectRelease(importer.resolvePackContext(source.packCode));
      assert.equal(release.available, true, source.packCode);
      const paths = Object.keys(release.manifest.generatedHashes).filter(file => file.endsWith("RouteData.js"))
        .flatMap(file => Object.values(require(path.join(release.fileRoot, file))))
        .filter(record => record.site === source.site && record.active !== false)
        .map(record => record.path);
      assert.ok(paths.includes(source.route), profile.code + " missing landing route");
      for (const route of source.articleRoutes || []) assert.ok(paths.includes(route), route);
      for (const route of paths.filter(p => !["/docs", "/docs/framework"].includes(p)))
        assert.ok(route === source.route || route.startsWith(source.route + "/") ||
          source.articleRoutes?.includes(route), profile.code + " unreachable " + route);
    }
  } finally {
    global.CONFIG = platform;
  }
  const referenceTargets = ["framework", "nodics-axis", project.id, "unavailable"];
  const configuredRefs = referenceTargets.map(sourceId => ({ sourceId, channelId: "test", channelLabel: "Test" }));
  const customProject = { ...project, channelReferences: configuredRefs };
  const authorized = registry.documentationReaderSources([...registered, customProject], [], catalogue);
  assert.deepEqual(authorized.find(s => s.id === project.id).channelReferences.map(ref => ref.sourceId),
    ["framework", "nodics-axis"]);
  assert.deepEqual(registry.documentationReaderSources([], profiles, catalogue), []);
});

test("normal selected documentation packs freeze the imported reader menu into their published page", () => {
  const runtime = loadRuntime("wcmsStagedServer", "kickoffLocal");
  global.CONFIG = { get: key => runtime[key] };
  global.NODICS = {
    getEnvironmentPath: () => path.resolve(__dirname, ".."),
    getNodicsHome: () => path.join(frameworkRoot, "nodics.foundation"),
  };
  const importer = require(path.join(frameworkRoot, "nodics.foundation/modules/nData/nImport/import/src/service/contentPack/defaultContentPackService"));
  global.SERVICE = { DefaultContentPackService: importer };
  const baselines = require(path.join(frameworkRoot, "nodics.wcms/modules/cms/src/service/publication/defaultCmsPublicationBaselineService"));
  const publisher = require(path.join(frameworkRoot, "nodics.wcms/modules/cms/src/service/publication/defaultCmsPublicationManifestOrchestrationService"));
  for (const [profile, pack, guide, title, landing] of [
    ["frameworkdocs", "nodicsDocumentation", "framework", "Nodics Framework", "/docs/framework"],
    ["docs-foundation", "nodicsDocumentationFoundation", "framework", "Nodics Framework", "/docs/framework"],
    ["axisdocs", "axisDocumentation", "axis", "Nodics Axis", "/docs/nodics-axis"],
    ["kickoffdocs", "kickoffDocumentation", "project", "Kickoff", "/docs/nodics-kickoff"],
    ["circadocs", "circaDocumentation", "framework", "Nodics Framework", "/docs/circa-ewaste"],
  ]) {
    const release = importer.inspectRelease(importer.resolvePackContext(pack));
    assert.equal(release.available, true, pack);
    assert.equal(release.manifest.contentPath, "docs-v001");
    const baseline = baselines.descriptor(profile);
    assert.equal(baseline.contentPackCode, pack);
    assert.equal(baseline.releaseVersion, release.version);
    const entries = Object.keys(release.manifest.generatedHashes);
    const records = suffix => Object.values(require(path.join(release.fileRoot, entries.find(f => f.endsWith(suffix + "Data.js")))));
    const componentFile = entries.find(f => f.endsWith("ComponentData.js"));
    const headers = entries.filter(f => f.endsWith("Header.js")).flatMap(f => Object.values(require(path.join(release.fileRoot, f)).cms || {}));
    assert.ok(headers.some(h => h.options.schemaName === "cmsComponent" && h.options.operation === "saveAll" &&
      h.options.dataFilePrefix === path.basename(componentFile, ".js")), pack);
    const route = records("Route").find(r => r.path === landing);
    const page = records("Page").find(p => p.code === route.page);
    const models = { ["cmsPage:" + page.code]: page };
    if (page.template) models["cmsPageTemplate:" + page.template] = records("Template").find(t => t.code === page.template);
    for (const item of page.cmsComponents) {
      const component = records("Component").find(c => c.code === item.target);
      models["cmsComponent:" + component.code] = component;
      models["cmsComponentDetail:" + item.target] = { ...item, source: page.code };
    }
    const snapshot = publisher.buildRouteSnapshot(models, route);
    const metadata = snapshot.page.components.find(c => c.renderer === "documentation.component.navigation").properties.readerGuide;
    assert.deepEqual([metadata.guide, metadata.label], [guide, title]);
    assert.equal(metadata.navigation.route, "/docs?guide=" + guide);
    if (guide === "project") assert.deepEqual(new Set(metadata.channelReferences.map(r => r.channelId)), new Set(["circa", "agora", "nexus"]));
  }
});
