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
 * @module kickoff/test/moduleConfigurationOwnership @description Checks owner inheritance and retained project composition without introducing runtime defaults or live side effects. @layer test @owner nodics.kickoff */
const assert = require("node:assert/strict");
const test = require("node:test");
const path = require("node:path");
const { existsSync } = require("node:fs");
const { pathToFileURL } = require("node:url");
const dockerLocalPresent = existsSync(path.join(__dirname, "../envs/kickoffDockerLocal/package.json"));
const environments = dockerLocalPresent ? ["kickoffLocal", "kickoffDockerLocal"] : ["kickoffLocal"];

const {
  frameworkRoot,
  loadRuntime,
  activeModuleNames,
  assertNoKickoffCoreData,
} = require("./helpers/configuration");
const binding = require(
  path.join(
    frameworkRoot,
    "nodics.foundation/modules/nConfig/src/service/defaultConfigurationBindingService",
  ),
);
const core = require("../modules/kickoffCore/config/properties");
const circa = require("../modules/circa.ewaste/config/properties");
const backoffice = require(
  path.join(
    frameworkRoot,
    "nodics.platform/modules/backoffice/config/properties",
  ),
);
const ewaste = require(
  path.join(
    frameworkRoot,
    "nodics.accelerators/modules/waste/modules/eWaste/config/properties",
  ),
);

test("root project command forwarders resolve to the existing nTooling registry", () => {
  const root = path.resolve(__dirname, "..");
  const tooling = require(path.join(
    frameworkRoot,
    "nodics.foundation/modules/nTooling/src/service/command/defaultProjectCommandService",
  ));
  const commands = tooling.resolveCommands(root);
  for (const [name, script] of Object.entries(require("../package.json").scripts)) {
    const forwarder = /^nodics project:run ([a-z][a-z0-9:-]*)(?:\s|$)/.exec(script);
    if (forwarder)
      assert(Object.hasOwn(commands, forwarder[1]), name + " forwards to an unavailable command");
  }
});

test("Commerce inherits Product locales and Process inherits retry bounds without widening activation", () => {
  const product = require(
    path.join(
      frameworkRoot,
      "nodics.commerce/modules/baseCommerce/modules/product/config/properties",
    ),
  ).product;
  const workflow = require(
    path.join(
      frameworkRoot,
      "nodics.process/modules/workflow/config/properties",
    ),
  ).process;
  for (const environment of environments) {
    const source = require(`../envs/${environment}/config/properties`);
    for (const server of ["commerceServer", "commerceStagedServer"]) {
      assert.equal(require(`../envs/${environment}/${server}/config/properties`).product?.localization, undefined);
    }
    for (const server of ["commerceServer", "commerceStagedServer"]) {
      for (const selection of ["all", "none"]) {
        const runtime = loadRuntime(server, environment, {
          NODICS_AGORA_DOMAINS: selection,
        });
        assert(activeModuleNames(runtime).includes("product"));
        assert.deepEqual(runtime.product.localization, product.localization);
      }
    }

    const waste = loadRuntime("wasteServer", environment);
    assert.equal(activeModuleNames(waste).includes("product"), false);
    assert.equal(waste.product?.localization, undefined);
    assert.equal(
      waste.eWaste.outcomeCommunication.detailLinks.IN_APP.parameter,
      "submission",
    );
    const process = loadRuntime("processServer", environment);
    assert(activeModuleNames(process).includes("workflow"));
    if (environment === "kickoffLocal") {
      const processMetadata = require("../envs/kickoffLocal/processServer/package.json").nodics;
      for (const name of ["workflow", "cronjob", "publish"]) {
        assert.equal(processMetadata.activeModules.modules.includes(name), false, name);
        assert(activeModuleNames(process).includes(name), name);
      }
      const platformMetadata = require("../envs/kickoffLocal/platformServer/package.json").nodics;
      const platform = loadRuntime("platformServer", environment);
      assert.equal(platformMetadata.activeModules.modules.includes("axis"), false);
      assert(activeModuleNames(platform).includes("axis"));
      for (const name of ["profile", "publish", "import"]) {
        assert.equal(platformMetadata.runtimeConfigurationContributions.some(({ moduleName, namespace }) =>
          moduleName === name && namespace === "backofficeApplicationInitialization"), false, name);
      }
    }
    assert.equal(
      process.process.runtime.deadLetterRequeue.maximumRequeues,
      workflow.runtime.deadLetterRequeue.maximumRequeues,
    );
    const authoredRequeue = require(`../envs/${environment}/processServer/config/properties`).process?.runtime?.deadLetterRequeue;
    assert.equal(authoredRequeue?.maximumRequeues, undefined);
    if (environment === "kickoffLocal") {
      assert.equal(authoredRequeue?.enabled, undefined);
      assert.equal(process.process.runtime.deadLetterRequeue.enabled, null);
      assertNoKickoffCoreData();
      assert.equal(activeModuleNames(process).includes("workflow"), true);
    } else assert.equal(process.process.runtime.deadLetterRequeue.enabled, false);
  }
});

test("reference roles omit unconsumed locales and retired refund selections", () => {
  for (const environment of environments) {
    const source = require(`../envs/${environment}/config/properties`);
    assert.equal(source.order?.refunds?.defaultOwnerPort, undefined);
    for (const server of [
      "platformServer",
      "wasteServer",
      "processServer",
      "wcmsStagedServer",
      "wcmsOnlineServer",
      "locationServer",
      "loyaltyServer",
      "engagementServer",
    ]) {
      if (environment === "kickoffLocal" && ["locationServer", "loyaltyServer", "engagementServer"].includes(server)) continue;
      const runtime = loadRuntime(server, environment);
      assert.equal(activeModuleNames(runtime).includes("product"), false);
      assert.equal(runtime.product?.localization, undefined);
      assert.equal(runtime.order?.refunds?.defaultOwnerPort, undefined);
    }
    for (const server of ["commerceServer", "commerceStagedServer"]) {
      for (const selection of ["all", "none"]) {
        const runtime = loadRuntime(server, environment, {
          NODICS_AGORA_DOMAINS: selection,
        });
        assert.equal(runtime.order.refunds.defaultOwnerPort, undefined);
        assert.equal(runtime.order.refunds.ownerPorts.eWaste, undefined);
        if (environment === "kickoffLocal") {
          const authored = require(`../envs/${environment}/${server}/config/properties`).order;
          assert.equal(authored?.disputes?.orderCodePrefixes, undefined);
          assert.equal(authored?.disputes?.storeCodes, undefined);
          assert.equal(authored?.refunds?.orderCodePrefixes, undefined);
          assert.equal(authored?.refunds?.storeCodes, undefined);
          assert.equal(authored?.refunds?.ownerByStore, undefined);
          assert.equal(runtime.order.disputes.orderCodePrefixes, undefined);
          assert.deepEqual(runtime.order.disputes.storeCodes, {});
          assert.equal(runtime.order.refunds.orderCodePrefixes, undefined);
          assert.deepEqual(runtime.order.refunds.storeCodes, {});
          assert.deepEqual(runtime.order.refunds.ownerByStore, {});
          assert.equal(runtime.order.disputes.enabled, undefined);
          assert.equal(runtime.order.refunds.enabled, undefined);
        } else {
          assert.equal(runtime.order.refunds.ownerByStore.agoraApparelStore,
            server === "commerceServer" && selection === "all" ? "fulfillmentCore" : undefined);
        }
      }
    }
  }
  const operational = require("./evidence/owner-sample-replay/axis-administration/kickoffCore/data/sample-v001/order/records/operational/orderReviewPolicy.json");
  const staged = require("./evidence/owner-sample-replay/axis-administration/kickoffCore/data/sample-v001/order/records/staged/orderReviewPolicy.json");
  assert.equal(operational.placement, undefined);
  assert.equal(staged.placement, undefined);
  const applicationStores = [{ applicationCode: "CIRCA_EWASTE", storeCode: "circaMainStore" }];
  assert.deepEqual(operational.decisions, {
    DISPUTE: { applicationStores, stores: [{ storeCode: "agoraApparelStore", moduleName: "agora" }] },
    REFUND: { applicationStores, stores: [{ storeCode: "agoraApparelStore", moduleName: "agora", ownerPort: "fulfillmentCore" }] },
  });
  assert.deepEqual(staged.decisions, { DISPUTE: { applicationStores, stores: [] } });
});

test("root config and empty extension hooks retain explicit project boundaries", () => {
  assert(
    require("../package.json")
      .scripts["test:qualification"].split(/\s+/)
      .includes("test/moduleConfigurationOwnership.test.js"),
    "Configuration ownership adoption must remain reachable through qualification",
  );
  const rootSelections = require("../config/properties");
  assert.deepEqual(rootSelections, {}, "Kickoff inherits reset policy and derives topology from the Framework");
  assert.equal(rootSelections.circaLoyaltyImportTarget, undefined);
  assert.equal(rootSelections.circaLocationImportTarget, undefined);
  assert.deepEqual(require("../modules/config/properties"), {});
  const group = require("../modules/package.json").nodics;
  assert.equal(group.kind, "group");
  assert.equal(group.runtimeModule, false);
  assert.equal(group.loadableByNodicsModuleLoader, false);
  assert.deepEqual(group.runtime, {
    router: false,
    publish: false,
    web: false,
  });
  assert.deepEqual(require("../modules/kickoffApi/config/properties"), {});
  assert.deepEqual(require("../modules/kickoffInt/config/properties"), {},
    "Integration template does not duplicate the Editorial-owned workflow adapter");
  const boundaries = [
    "",
    "modules",
    ...[
      "kickoffCore",
      "kickoffApi",
      "kickoffInt",
      "agora.apparel",
      "circa.ewaste",
    ].map((name) => "modules/" + name),
  ];
  for (const boundary of boundaries)
    for (const hook of ["prescripts", "postscripts"]) {
      assert.deepEqual(
        require(
          path.resolve(__dirname, "..", boundary, "config", hook + ".js"),
        ),
        {},
        boundary + "/" + hook,
      );
    }
});

test("project declarations omit extracted mechanics while retaining deployment and sample selections", () => {
  const platform = require("../envs/kickoffLocal/platformServer/config/properties").copilot;
  assert.equal(platform.core?.environment, undefined);
  assert.equal(platform.workbench, undefined);
  assert.equal(platform.knowledge, undefined);
  assert.equal(platform.api.enabled, true);
  assert.equal(platform.providers, undefined);
  assert.equal(
    core.backofficeApplicationInitialization
      .projectRoot,
    undefined,
  );
  assert.equal(
    core.backofficeApplicationInitialization
      .projectCode,
    undefined,
  );
  assert.equal(circa.eWaste.application.frameworkModuleName, undefined);
  assert.equal(circa.eWaste.application.backendModuleName, undefined);
  assert.deepEqual(circa.eWaste.application.requiredScenarioModules, [
    { $config: "ref", module: "eWaste", path: "eWaste.application.requiredScenarioModules", spread: true },
  ]);
  assert.equal(circa.eWaste.application.code, "CIRCA_EWASTE");
  assert.equal(circa.eWaste.presentation, undefined);
  assert.equal(require("../modules/circa.ewaste/data/sample-v001/experience/records/presentation.json").brandName, "Circa");
  assert.equal(core.data?.dataReleases?.initializationProfiles?.nativeRuntimeAuthority, undefined);
  for (const [name, ownerRoot] of [
    ["backoffice", "nodics.platform/modules/backoffice"],
    ["copilotWorkbench", "nodics.copilot/modules/copilotWorkbench"],
    ["copilotCore", "nodics.copilot/modules/copilotCore"],
    ["eWaste", "nodics.accelerators/modules/waste/modules/eWaste"],
  ]) {
    const owner = require(path.join(frameworkRoot, ownerRoot, "package.json"));
    assert.equal(owner.name, name);
    const initializer = require(path.join(frameworkRoot, "nodics.foundation/modules/nConfig/src/service/DefaultFrameworkInitializerService"));
    const project = require("../modules/kickoffCore/package.json");
    assert.deepEqual(initializer.sortModules([project.index, owner.index]), [owner.index, project.index]);
  }
});

test("customer capabilities load before every environment receiver", () => {
  const initializer = require(path.join(frameworkRoot, "nodics.foundation/modules/nConfig/src/service/DefaultFrameworkInitializerService"));
  const project = require("../modules/kickoffCore/package.json");
  for (const server of require("node:fs").readdirSync(path.join(__dirname, "../envs/kickoffLocal")).filter(name => name.endsWith("Server"))) {
    const indexes = [project.index, require("../modules/agora.apparel/package.json").index,
      require("../modules/circa.ewaste/package.json").index, require("../envs/kickoffLocal/package.json").index,
      require("../envs/kickoffLocal/" + server + "/package.json").index];
    assert.deepEqual(initializer.sortModules([...indexes].reverse()), indexes);
  }
});

test("Copilot context defaults are inherited by the selected customer deployment", () => {
  const platform = loadRuntime("platformServer", "kickoffLocal", {
    NODICS_COPILOT_KNOWLEDGE_ENABLED: "true",
    NODICS_COPILOT_KNOWLEDGE_INGEST_ON_START: "true",
  });
  const selected = platform.copilot;
  assert.equal(selected.core.environment, "kickoffLocal");
  assert.equal(Object.hasOwn(selected.core, "customerProject"), false);
  const orchestration = require(path.join(frameworkRoot,
    "nodics.copilot/modules/copilotCore/src/service/defaultCopilotOrchestrationService"));
  const previousConfig = global.CONFIG;
  try {
    global.CONFIG = { get: key => platform[key] };
    assert.equal(orchestration.securityContext({}, selected).customerProject, platform.runtimeIdentity.projectCode);
  } finally {
    if (previousConfig === undefined) delete global.CONFIG;
    else global.CONFIG = previousConfig;
  }
  assert.equal(selected.knowledge.ingestion.startup.logSummary, false);
  assert.equal(selected.api.enabled, true);
  assert.equal(selected.providers.enabled, null);
  const provider = require(path.join(frameworkRoot, "nodics.copilot/modules/copilotProviders/modules/copilotProvider/src/service/defaultCopilotProviderService"));
  assert.equal(selected.providers.default.adapter, undefined);
  assert.equal(provider.selectDefaultAdapter(selected.providers), "ollama");
  assert.equal(selected.providers.adapters.ollama.enabled, true);
  const knowledge = require(path.join(frameworkRoot, "nodics.copilot/modules/copilotKnowledge/src/service/defaultCopilotKnowledgeRuntimeService"));
  const authored = require("../envs/kickoffLocal/platformServer/config/properties").copilot.knowledge;
  assert.equal(authored, undefined);
  assert.equal(selected.knowledge.ingestion.enabled, false);
  assert.equal(selected.knowledge.ingestion.ingestOnStart, false);
  assert.deepEqual(selected.knowledge.sourceRegistry.definitions, []);
  assert.equal(knowledge.retrievalEnabled(selected), false);
  assert.equal(selected.workbench.target.productModule, "product");
  assert.equal(selected.workbench.target.pricingModule, "pricing");
  assert.equal(selected.workbench.target.targetAuthority, undefined);
});

test("BackOffice context bindings retain customer descriptor ownership", () => {
  const setup = require(path.join(frameworkRoot,
    "nodics.platform/modules/backoffice/src/service/defaultBackofficeApplicationInitializationService"));
  const previous = global.CONFIG;
  const profileIdentity = properties => {
    try {
      global.CONFIG = { get: key => properties[key] };
      return setup.resolveProfileIdentity(properties.backofficeApplicationInitialization.profiles.kickoffdocs, "kickoffdocs");
    } finally {
      global.CONFIG = previous;
    }
  };
  for (const projectCode of ["nodics.kickoff", "example.independent"]) {
    const context = { projectCode, roots: { project: path.resolve("/workspace", projectCode) }, environmentVariables: {} };
    const source = {
      cms: core.cms,
      backofficeApplicationInitialization: binding.merge(backoffice.backofficeApplicationInitialization,
        core.backofficeApplicationInitialization),
    };
    const effective = binding.resolve(source, {}, context);
    const selected = effective.backofficeApplicationInitialization;
    assert.equal(selected.projectCode, projectCode);
    assert.equal(selected.projectRoot, context.roots.project);
    assert.equal(selected.profiles.kickoffdocs.owner, projectCode);
    assert.equal(selected.profiles.kickoffdocs.contentPackCode, undefined);
    assert.equal(profileIdentity(effective).contentPackCode, core.cms.publication.baselines.kickoffdocs.contentPackCode);
    const override = structuredClone(source);
    override.cms.publication.baselines.kickoffdocs.contentPackCode = "reviewedIndependentPack";
    assert.equal(profileIdentity(binding.resolve(override, {}, context)).contentPackCode,
      "reviewedIndependentPack");
  }
});

test("reference publication catalogue inherits the existing Product pagination consumer without changing its requests", async () => {
  const consumer = await import(
    pathToFileURL(
      path.join(
        frameworkRoot,
        "nodics.commerce/modules/baseCommerce/modules/product/src/service/acceptance/defaultCommercePublicationAcceptanceService.mjs",
      ),
    ).href
  );
  const projectRoot = path.resolve(__dirname, "..");
  const configuration = require("./helpers/configuration").loadEnvironment("kickoffLocal");
  const tooling = require(path.join(frameworkRoot,
    "nodics.foundation/modules/nTooling/src/service/project/defaultProjectEnvironmentConfigurationService.mjs"));
  const selection = tooling.projectRuntimeAcceptance(projectRoot, configuration, { role: "COMMERCE_STAGED" });
  const [catalog] = consumer.resolveCommercePublicationFixtures(selection.commercePublication, {
    projectRoot, configuration,
  }).catalogs;
  assert.equal(catalog.discoveryPagination, undefined);
  const observe = async (selection) => {
    const requests = [];
    await consumer.readCommercePublicationCatalogue(
      selection,
      async (role, url) => {
        requests.push({ role, url });
        return {
          products: [],
          total: 0,
          discovery: { source: "SEARCH_INDEX" },
        };
      },
      {},
    );
    return requests;
  };
  assert.deepEqual(
    await observe(catalog),
    await observe({
      ...catalog,
      discoveryPagination: { pageSize: 24, maximumProducts: 1000 },
    }),
  );
  const [customized] = await observe({
    ...catalog,
    discoveryPagination: { pageSize: 12, maximumProducts: 1000 },
  });
  assert.equal(
    new URL("https://example.invalid" + customized.url).searchParams.get(
      "pageSize",
    ),
    "12",
  );
});

test("Local Enterprise test funding and provisioning inherit Wallet's governed admission", () => {
  const loyalty = loadRuntime("commerceServer", "kickoffLocal").loyalty;
  const local = loyalty.enterpriseTestCredits;
  const owner = require(path.join(
    frameworkRoot, "nodics.loyalty/modules/loyaltyWallet/config/properties",
  )).loyalty.enterpriseTestCredits;
  assert.deepEqual(local, { ...owner, platformAdministratorEvidencePath: loyalty.transfers.platformAdministratorEvidencePath });
  assert.equal(local.enabled, null);
  assert.equal(local.provisioningEnabled, null);
  assert.equal(local.allowedEnvironments, null);
  const selected = require("../envs/kickoffLocal/commerceServer/config/properties.js");
  assert.equal(selected.loyalty?.enterpriseTestCredits, undefined);
});

test("Native owner graph supplies defaults without widening optional capabilities", () => {
  const environment = "kickoffLocal";
  const platform = loadRuntime("platformServer", environment);
  const active = activeModuleNames(platform);
  assert(active.includes("backoffice"));
  for (const owner of [
    "copilotCore",
    "copilotWorkbench",
    "copilotKnowledge",
  ]) {
    assert.ok(active.includes(owner), owner);
  }
  assert.equal(
    platform.backofficeApplicationInitialization.projectRoot,
    path.resolve(__dirname, ".."),
  );
  assert.equal(
    platform.backofficeApplicationInitialization.projectCode,
    require("../package.json").name,
  );
  assert.equal(
    platform.copilot.core.environment,
    environment,
  );
  assert.equal(
    platform.copilot.workbench?.target?.productModule,
    "product",
  );
  assert.equal(
    platform.copilot.workbench?.target?.pricingModule,
    "pricing",
  );
  assert.equal(
    platform.copilot.knowledge.ingestion.indexTenant,
    "default",
  );
  const waste = loadRuntime("wasteServer", environment);
  assert(activeModuleNames(waste).includes("eWaste"));
  assert.equal(
    waste.eWaste.application.backendModuleName,
    ewaste.eWaste.application.backendModuleName,
  );
  assert.equal(
    waste.eWaste.application.frameworkModuleName,
    ewaste.eWaste.application.frameworkModuleName,
  );
  assert.deepEqual(
    waste.eWaste.application.requiredScenarioModules,
    [ewaste.eWaste.application.backendModuleName],
  );
});
