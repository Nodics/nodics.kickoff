/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @override Extend the owner’s test scenarios with project-specific cases and retain the existing assertions.
 * @module test/nativeLocalProviderIsolation
 * @description Observes native Local provider isolation through real nConfig, nCache and nSearch consumers without connecting providers or importing data.
 * @layer test
 * @owner nodics.kickoff
 */
"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { createRequire } = require("node:module");
const {
  frameworkRoot,
  loadRuntime,
  cacheConfiguration,
} = require("./helpers/configuration");
const projectRoot = path.resolve(__dirname, "..");
const retiredScope = require("./fixtures/nativeLiveResetScopeBeforeRetirement.json");
const frameworkRequire = createRequire(
  path.join(frameworkRoot, "nodics.foundation/package.json"),
);
const prepare = require(
  path.join(
    frameworkRoot,
    "nodics.foundation/modules/nTooling/test/helpers/projectRuntimePreparation.cjs",
  ),
);
const foundation = (file) =>
  require(path.join(frameworkRoot, "nodics.foundation/modules", file));
const servers = [
  "platformServer",
  "wcmsStagedServer",
  "wcmsOnlineServer",
  "processServer",
  "commerceServer",
  "commerceStagedServer",
  "wasteServer",
];
const log = { debug() {}, info() {}, warn() {}, error() {} };

test("Local Waste inherits adapter defaults and opts in to OpenAI", async context => {
  const authored = require("../envs/kickoffLocal/wasteServer/config/properties");
  assert.equal(authored.credentials?.["openai.circa"], undefined);
  assert.equal(authored.copilot.providers.enabled, undefined);
  assert.deepEqual(authored.copilot.providers.adapters, { openai: { enabled: true } });

  const providers = path.join(frameworkRoot, "nodics.copilot/modules/copilotProviders/modules");
  const resolver = require(path.join(providers,
    "copilotProvider/src/service/defaultCopilotSecretResolverService"));
  const openaiDefaults = require(path.join(providers, "openAiProvider/config/properties"))
    .copilot.providers.adapters.openai;
  const ollamaDefaults = require(path.join(providers, "ollamaProvider/config/properties"))
    .copilot.providers.adapters.ollama;
  const { copilot, credentials } = loadRuntime("wasteServer", "kickoffLocal", {
    OPENAI_API_KEY: "fixture-only-openai-credential",
  });
  const { openai, ollama } = copilot.providers.adapters;
  assert.equal(copilot.providers.enabled, null);
  assert.equal(copilot.api?.enabled, undefined);
  assert.equal(credentials?.["openai.circa"], undefined);
  assert.deepEqual(openai.credential, openaiDefaults.credential);
  assert.equal(openai.enabled, true);
  assert.equal(openai.model.name, openaiDefaults.model.name);
  assert.equal(openai.connection.timeoutMs, openaiDefaults.connection.timeoutMs);
  assert.equal(ollama.model.name, ollamaDefaults.model.name);

  const previousInput = process.env.OPENAI_API_KEY;
  context.after(() => {
    if (previousInput === undefined) delete process.env.OPENAI_API_KEY;
    else process.env.OPENAI_API_KEY = previousInput;
  });
  process.env.OPENAI_API_KEY = "fixture-only-openai-credential";
  assert.equal(await resolver.resolve(openai.credential.secretRef), process.env.OPENAI_API_KEY);
  process.env.OPENAI_API_KEY = "";
  await assert.rejects(resolver.resolve(openai.credential.secretRef), /COPILOT_SECRET_NOT_FOUND/);
});

test("native Local auth and Profile refresh keep the derived Redis namespace", async () => {
  const declared = require("../envs/kickoffLocal/config/properties");
  assert.equal(declared.cache, undefined);
  const storage = foundation(
    "nCache/cache/src/service/config/defaultCacheConfigurationService",
  );
  for (const server of servers) {
    const properties = loadRuntime(server);
    for (const moduleName of server === "platformServer"
      ? ["auth", "profile"]
      : ["auth"]) {
      const cache = await cacheConfiguration(properties, moduleName);
      const channel = cache.channels.auth;
      assert.equal(channel.engine, "redis");
      assert.equal(channel.fallback, false);
      const engineOptions = cache.engines[channel.engine];
      assert.equal(engineOptions.options.prefix, "kickoffLocalRuntimeAuth");
      assert.equal(
        storage.createStoragePrefix({
          channel: { channelName: "auth", engineOptions },
        }),
        "auth_kickoffLocalRuntimeAuth_",
      );
    }
  }
});

test("native Local's real layered search loader isolates every enabled static index while retaining logical consumers", async (context) => {
  const previousLodash = Object.getOwnPropertyDescriptor(global, "_");
  global._ = frameworkRequire("lodash");
  context.after(() => {
    if (previousLodash) Object.defineProperty(global, "_", previousLodash);
    else delete global._;
  });
  const helpers = [
    "toUpperCaseFirstChar",
    "toLowerCaseFirstChar",
    "toUpperCaseEachWord",
    "toLowerCaseEachWord",
    "replaceAll",
  ];
  const prior = helpers.map((name) =>
    Object.getOwnPropertyDescriptor(String.prototype, name),
  );
  foundation("nConfig/config/prescripts").addStringCamelCaseFunction();
  context.after(() =>
    helpers.forEach((name, index) => {
      if (prior[index])
        Object.defineProperty(String.prototype, name, prior[index]);
      else delete String.prototype[name];
    }),
  );
  const files = foundation("nConfig/src/service/defaultFilesLoaderService");
  files.LOG = log;
  const schemaLoader = {
    ...foundation(
      "nSearch/search/src/service/schema/defaultSearchSchemaHandlerService",
    ),
    LOG: log,
  };
  const elasticSchema = {
    ...foundation(
      "nSearch/elastic/src/service/schema/defaultElasticSearchSchemaHandlerService",
    ),
    LOG: log,
  };
  const searchOwner = foundation(
    "nSearch/search/src/service/config/defaultSearchConfigurationService",
  );
  const physicalNames = {
    discoveryDocumentProjection: "kickofflocal_discoverydocumentprojection",
    productLocalized: "kickofflocal_productlocalized",
    productSearchProjection: "kickofflocal_productsearchprojection",
    commerceSearchRuleProjection: "kickofflocal_commercesearchruleprojection",
  };
  for (const server of servers) {
    const runtime = await prepare({
      projectRoot,
      frameworkRoot,
      environment: "kickoffLocal",
      server,
    });
    const tenant = CONFIG.get("defaultTenant");
    assert.equal(typeof tenant, "string");
    assert(tenant.length > 0);
    // The project probe stops before database.postInit registers the bootstrap tenant.
    NODICS.addActiveTenant(tenant);
    global.ENUMS = {};
    foundation("nConfig/src/service/defaultEnumService").loadEnums();
    global.UTILS = require(
      path.join(
        frameworkRoot,
        "nodics.foundation/modules/nConfig/src/utils/utils",
      ),
    );
    global.CLASSES = { SearchError: Error };
    const schemas = files.loadFiles("/src/schemas/schemas.js");
    const modules = Object.fromEntries(
      runtime.modules.map((name) => [name, { rawSchema: schemas[name] || {} }]),
    );
    NODICS.setModules(modules);
    // Only persistence handles are substituted; schema/index discovery uses actual owners.
    NODICS.getModels = () => ({});
    const search = { ...searchOwner, searchSchema: {} };
    search.getTenantSearchEngine = (moduleName, tenantCode) => {
      if (!CONFIG.get("search", tenantCode)) return undefined;
      const { options } = search.getSearchConfiguration(moduleName, tenantCode);
      return options.enabled ? { getOptions: () => options } : undefined;
    };
    global.SERVICE = {
      DefaultFilesLoaderService: files,
      DefaultSearchConfigurationService: search,
      DefaultElasticSearchSchemaHandlerService: elasticSchema,
    };
    schemaLoader.loadSearchSchemaFromSchema([tenant]);
    schemaLoader.loadSearchSchema([tenant]);
    const selected = search.getAllRawSearchSchema();
    for (const [moduleName, tenants] of Object.entries(selected)) {
      for (const [logicalName, definition] of Object.entries(tenants[tenant])) {
        assert.equal(definition.typeName, logicalName);
        assert.equal(
          definition.indexName,
          physicalNames[logicalName],
          `${server}: unexpected enabled index ${moduleName}/${logicalName}`,
        );
        assert.match(definition.indexName, /^kickofflocal_/);
        assert.equal(definition.enabled, true);
      }
    }
    const commerce = ["commerceServer", "commerceStagedServer"].includes(server);
    const expected = commerce
      ? ["commerceSearchCore/commerceSearchRuleProjection", "product/productLocalized", "product/productSearchProjection"]
      : server === "processServer" ? [] : ["discoveryProjection/discoveryDocumentProjection"];
    const actual = Object.entries(selected).flatMap(([moduleName, tenants]) =>
      Object.keys(tenants[tenant]).map((name) => moduleName + "/" + name)).sort();
    assert.deepEqual(actual, expected, server);
    if (CONFIG.get("search")) {
      const offline = search.readLocalResetBindings({ environment: "kickoffLocal", tenant });
      assert.deepEqual(offline.map(({ moduleName, logicalName }) =>
        moduleName + "/" + logicalName).sort(), actual, server);
      for (const { index, logicalName, cacheIndexName } of offline) {
        assert.equal(index, physicalNames[logicalName], server);
        assert.equal(cacheIndexName, physicalNames[logicalName], server);
      }
    }
    const prior = retiredScope.nativeScopes.find(scope => scope.server === server);
    assert(prior, server + ": retained reference scope must exist");
    const expectedIndexes = prior.searchIndexes.map(
      ({ moduleName, indexName }) => moduleName + "/" + indexName,
    ).sort();
    assert.deepEqual(expectedIndexes, actual, server + ": index configuration retains the reviewed scope");
    const reset = foundation(
      "nSystem/src/service/operations/defaultLocalResetProviderService",
    ).policy();
    assert.deepEqual(reset.searchIndexes, [], server + ": live reset has no selected index scope");
    if (server.startsWith("wcms")) {
      assert.equal(
        CONFIG.get("wcmsExperience").projection.indexName,
        "discoveryDocumentProjection",
      );
      assert.equal(
        modules.wcmsExperience.rawSchema.cmsExperiencePlacement.search.enabled,
        false,
      );
      assert.equal(selected.wcmsExperience, undefined);
    }
  }
});
