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
 * @module circa.ewaste/test/circaPublicationPlan @description Verifies Circa source publication coverage and consumes canonical Product/digital owners with isolated ports; not installed activation or supply qualification. @layer test @owner circa.ewaste */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { test } = require("node:test");
const {
  importedPriceRows,
  applicationProfile,
  frameworkRoot,
  loadRuntime,
} = require("../../../test/helpers/configuration");
const dataRoot = path.resolve(__dirname, "../data");
const manifest = require("../data/manifest.json");
const plan = require("../data/sample-v001/publication/records/publicationPlan.json");
const rows = (name) =>
  Object.values(
    require(`../data/sample-v001/commerce/records/circa${name}Data`),
  );
const owner = (domain, service) =>
  require(
    path.join(
      frameworkRoot,
      `nodics.commerce/modules/baseCommerce/modules/${domain}/src/service/${service}`,
    ),
  );
const scope = { tenant: "default", enterpriseCode: "GREENPERKS_ONLINE" };

test("Circa pins every active Product and financial root exactly once in its v001 publication pack", () => {
  assert.equal(plan.contractVersion, 1);
  assert.equal(plan.items.length, 84);
  assert.equal(
    new Set(plan.items.map((item) => item.code)).size,
    plan.items.length,
  );
  const products = rows("Product").filter((row) => row.status === "ACTIVE");
  const intents = plan.items.filter((item) => item.domain === "product");
  assert.equal(intents.length, products.length);
  assert.equal(intents.length, 43);
  assert.deepEqual(
    new Set(intents.map((item) => item.rootCode)),
    new Set(products.map((row) => row.code)),
  );
  for (const item of intents) {
    const product = products.find((row) => row.code === item.rootCode);
    assert.equal(item.rootType, "product");
    assert.equal(item.sourceVersion, String(product.revision));
    assert.deepEqual(item.input, {
      publicationCode: item.code,
      productCode: product.code,
      storeCode: "circaMainStore",
      versionId: 0,
    });
  }
  for (const [domain, rootType, name] of [
    ["pricing", "priceBook", "PriceBook"],
    ["inventory", "warehouse", "Warehouse"],
    ["tax", "taxPolicy", "TaxPolicy"],
    ["promotion", "promotion", "Promotion"],
  ]) {
    const roots = rows(name);
    const items = plan.items.filter((item) => item.domain === domain);
    assert.equal(items.length, roots.length);
    assert.deepEqual(
      new Set(items.map((item) => item.rootCode)),
      new Set(roots.map((row) => row.code)),
    );
    for (const item of items) {
      const expected = [
        { schema: rootType, code: item.rootCode, versionId: 0 },
      ];
      if (domain === "pricing")
        expected.push(
          ...rows("PriceRow")
            .filter((row) => row.priceBookCode === item.rootCode)
            .map((row) => ({
              schema: "priceRow",
              code: row.code,
              versionId: 0,
            })),
        );
      expected.sort((a, b) =>
        (a.schema + ":" + a.code).localeCompare(b.schema + ":" + b.code),
      );
      assert.equal(item.rootType, rootType);
      assert.deepEqual(item.input, {
        publicationCode: item.code,
        rootType,
        rootCode: item.rootCode,
        references: expected,
      });
      assert.match(item.sourceVersion, /^[a-f0-9]{64}$/);
    }
  }
  const section = manifest.sections.circaPublicationPlan;
  assert.equal(section.kind, "DATA_RELEASE");
  assert.equal(section.dataType, "sample");
  assert.equal(section.sourceRoot, "sample-v001");
  assert.equal(section.version, "0.0.0");
  assert.equal(section.destinationRole, "COMMERCE_STAGED");
  assert.equal(section.selectionPolicy, "EXPLICIT");
  assert.equal(section.versioningPolicy, "IMMUTABLE");
  assert.equal(section.publicationPolicy, "REQUIRED");
  assert.equal(section.initialPublicationPolicy, "ADMIN_INITIATED");
  assert.deepEqual(Object.keys(section.files), [
    "sample-v001/publication/records/publicationPlan.json",
  ]);
  for (const [file, hash] of Object.entries(section.files))
    assert.equal(
      crypto
        .createHash("sha256")
        .update(fs.readFileSync(path.join(dataRoot, file)))
        .digest("hex"),
      hash,
    );
});

test("financial pins match real owner exact-version capture and retention with isolated source ports", async (t) => {
  const globals = ["CONFIG", "SERVICE", "NODICS", "UTILS"];
  const prior = new Map(globals.map(name => [name, Object.getOwnPropertyDescriptor(global, name)]));
  t.after(() => {
    for (const name of globals) {
      if (prior.get(name)) Object.defineProperty(global, name, prior.get(name));
      else delete global[name];
    }
  });
  const read = (records, request) => {
    assert.equal(request.tenant, scope.tenant);
    const result = records.filter(row => Object.entries(request.query).every(([key, value]) => row[key] === value));
    return { code: "SUC_FIND_00000", result: structuredClone(result), count: result.length };
  };
  global.CONFIG = {
    get: () => ({
      couponOffers: require(path.join(frameworkRoot, "nodics.commerce/modules/baseCommerce/modules/promotion/config/properties")).promotion.couponOffers,
      publication: { runtimeRole: "STAGED", sourceVersioningQualified: true },
    }),
  };
  global.UTILS = { createModelName: (name) => name };
  for (const [domain, rootType, name] of [
    ["pricing", "priceBook", "PriceBook"],
    ["inventory", "warehouse", "Warehouse"],
    ["tax", "taxPolicy", "TaxPolicy"],
    ["promotion", "promotion", "Promotion"],
  ]) {
    const title = domain[0].toUpperCase() + domain.slice(1);
    const publication = owner(domain, `default${title}PublicationService`);
    // The retired, fixed November source is still the subject of the historical 84-root plan.
    const sources = { [rootType]: domain === "promotion"
      ? Object.values(require("./fixtures/history/revision-30/circaPromotionData"))
      : rows(name) };
    if (domain === "pricing") sources.priceRow = await importedPriceRows(sources.priceBook, rows("PriceRow"), scope.tenant);
    const models = Object.fromEntries(
      Object.keys(sources).map((schema) => [
        schema,
        { versioned: true, rawSchema: { versionedReadMode: "CURRENT" } },
      ]),
    );
    global.NODICS = { getModels: () => models };
    const retained = new Map();
    const persistence = {
      get: async request => read([...retained.values()], request),
      save: async request => {
        assert.equal(request.tenant, scope.tenant);
        assert.equal(request.model.tenant, request.tenant);
        assert.equal(retained.has(request.model.code), false);
        const record = structuredClone(request.model);
        retained.set(record.code, record);
        return { code: "SUC_SAVE_00000", result: structuredClone(record) };
      },
      update: async () => {
        throw new Error("Retention must remain insert-only");
      },
    };
    global.SERVICE = Object.fromEntries(
      ["Release", "Pointer", "Receipt"].map((suffix) => [
        `Default${title}Policy${suffix}Service`,
        persistence,
      ]),
    );
    SERVICE.DefaultCouponOfferService = owner("promotion", "defaultCouponOfferService");
    for (const [schema, data] of Object.entries(sources)) {
      const serviceName = `Default${schema[0].toUpperCase() + schema.slice(1)}Service`;
      global.SERVICE[serviceName] = {
        get: async request => read(data.map(row => ({ ...row, versionId: 0 })), request),
      };
    }
    for (const item of plan.items.filter((item) => item.domain === domain)) {
      const row = sources[rootType].find((row) => row.code === item.rootCode);
      const ownerScope = { ...scope, enterpriseCode: row.enterpriseCode };
      const capture = await publication.capture(ownerScope, item.input);
      assert.equal(capture.code, item.sourceVersion);
      assert.equal(capture.rootCode, item.rootCode);
      assert.deepEqual(
        await publication.capture(ownerScope, item.input),
        capture,
      );
      await assert.rejects(
        publication.capture(ownerScope, {
          ...item.input,
          references: item.input.references.map((ref) => ({
            ...ref,
            versionId: 1,
          })),
        }),
        /Exact policy version unavailable/,
      );
    }
    assert.equal(
      retained.size,
      plan.items.filter((item) => item.domain === domain).length,
    );
    if (domain === "promotion") {
      const clock = "2027-01-02T12:30:00.000Z";
      const fresh = rows(name).map(row => SERVICE.DefaultCouponOfferService.prepareSampleRow(row, clock));
      sources.promotion.splice(0, sources.promotion.length, ...fresh);
      for (const row of fresh) {
        const item = plan.items.find(entry => entry.domain === domain && entry.rootCode === row.code);
        const issuer = { ...scope, enterpriseCode: row.enterpriseCode };
        const current = await publication.capture(issuer, item.input);
        assert.notEqual(current.code, item.sourceVersion);
        const fixed = current.payload.records[0].policy.couponOffer.expiry;
        assert.deepEqual(fixed, { mode: "FIXED", at: "2027-03-03T12:30:00.000Z" });
        assert.deepEqual(await publication.capture(issuer, item.input), current);
        const selected = ["GreenPerks", "RenewWorks", "LoopCycle"].flatMap(title => {
          const section = manifest.sections["circa" + title + "PublicationPlan"];
          return JSON.parse(fs.readFileSync(path.join(dataRoot, Object.keys(section.files)[0]), "utf8")).items;
        }).find(entry => entry.rootCode === row.code);
        const exact = { ...selected, sourceVersion: current.code };
        assert.equal(await publication.validateSetup(exact, issuer, selected), current.code);
        SERVICE.DefaultPublicationLifecycleService = { create: async input => input.publication };
        assert.equal((await publication.prepareSetup(issuer, selected)).sourceVersion, current.code);
        assert.throws(() => publication.assertSetupSelection(current, selected, { ...issuer, enterpriseCode: "other" }));
        const wrong = { ...selected, sourceVersion: "sample." + "0".repeat(64) };
        await assert.rejects(publication.prepareSetup(issuer, wrong));
        await assert.rejects(publication.validateSetup(exact, issuer, wrong));
        assert.equal((await publication.retainedVersion(item.sourceVersion, issuer)).code, item.sourceVersion);
      }
      assert.equal(retained.size, 76);
    }
  }
});

test("all Circa variants and both locales retain digital classification without manufacturing asset delivery", () => {
  const products = rows("Product"),
    variants = rows("ProductVariant");
  assert.equal(variants.length, 43);
  for (const variant of variants) {
    const product = products.find((row) => row.code === variant.productCode);
    assert.equal(variant.productType, product.productType);
    assert.equal(variant.fulfillmentStrategy, product.fulfillmentStrategy);
    assert.equal(variant.digitalDeliveryType, product.digitalDeliveryType);
  }
  for (const name of [
    "ProductVariant",
    "ProductLocalization",
    "ProductVariantLocalization",
  ]) {
    const records = rows(name);
    assert.equal(records.length, name === "ProductVariant" ? 43 : 86);
    for (const row of records) {
      const product = products.find((item) => item.code === row.productCode);
      assert.equal(row.attributes.productType, "DIGITAL");
      assert.equal(row.attributes.fulfillmentStrategy, "DIGITAL_COMMERCE");
      assert.equal(
        row.attributes.digitalDeliveryType,
        product.digitalDeliveryType,
      );
      assert.equal(
        row.attributes.inventoryStrategy,
        product.digitalDeliveryType === "COUPON_CODE"
          ? "COUPON_CODE_POOL"
          : "DIGITAL_COMMERCE",
      );
    }
  }
});

test("real Product projections expose malformed digital metadata as unavailable while direct owner and provider refusals remain strict", async (t) => {
  const prior = { CONFIG: global.CONFIG, SERVICE: global.SERVICE };
  t.after(() => Object.assign(global, prior));
  const builder = owner(
    "product",
    "defaultProductLocalizedProjectionBuilderService",
  );
  const enrichment = owner("product", "defaultProductSearchEnrichmentService");
  const localization = owner(
    "product",
    "defaultProductLocalizationPolicyService",
  );
  const digital = require(
    path.join(
      frameworkRoot,
      "nodics.commerce/modules/digitalCommerce/modules/digitalCore/src/service/defaultDigitalCommerceCheckoutService",
    ),
  );
  const calls = [];
  global.CONFIG = {
    get: (key) =>
      key === "digitalCore"
        ? { maximumCouponUnitsPerCheckout: 100 }
        : key === "product"
          ? {
              localization: {
                ...require(path.join(frameworkRoot, "nodics.commerce/modules/baseCommerce/modules/product/config/properties")).product.localization,
                supportedLocales: ["en", "ar"],
              },
              publication: {
                searchEnrichment: { inventory: { enabled: true } },
              },
            }
          : {},
  };
  global.SERVICE = {
    DefaultProductLocalizationPolicyService: localization,
    DefaultCouponOfferService: require(
      path.join(
        frameworkRoot,
        "nodics.commerce/modules/baseCommerce/modules/promotion/src/service/defaultCouponOfferService",
      ),
    ),
    DefaultDigitalCommerceCheckoutService: digital,
    DefaultPromotionOperationService: {
      couponPoolAvailability: async (request) => {
        calls.push(request);
        return {
          available: false,
          inventoryStrategy: "COUPON_CODE_POOL",
          privateOwnerEvidence: "not-customer-data",
        };
      },
    },
    DefaultCustomerAvailabilitySummaryService: {
      summarize: async () => {
        throw new Error("Unexpected physical stock fallback");
      },
    },
  };
  for (const locale of ["en", "ar"]) {
    const request = { ...scope, locale, storeCode: "circaMainStore" };
    const projections = rows("Product").map((product) => {
      const variants = rows("ProductVariant").filter(
        (row) => row.productCode === product.code,
      );
      return builder.build(request, {
        product,
        locale,
        storeCode: request.storeCode,
        localizations: rows("ProductLocalization").filter(
          (row) => row.productCode === product.code,
        ),
        variants,
        variantCodes: variants.map((row) => row.code),
      });
    });
    const coupons = projections.filter((row) =>
      row.productCode.startsWith("CIRCA_COUPON_"),
    );
    assert.equal(coupons.length, 38);
    const result = await enrichment.consumerAvailability(request, coupons);
    assert.equal(Object.keys(result).length, 38);
    for (const value of Object.values(result))
      assert.deepEqual(value, {
        available: false,
        status: "OUT_OF_STOCK",
        acquisitionRequirements: null,
        expiry: null,
      });
    for (const projection of projections.filter((row) =>
      row.productCode.startsWith("CIRCA_ASSET_"),
    )) {
      const malformed = structuredClone(projection);
      delete malformed.payload.localizedAttributes.digitalDeliveryType;
      delete malformed.payload.localizedAttributes.inventoryStrategy;
      assert.deepEqual(
        await enrichment.consumerAvailability(request, [malformed]),
        {
          [projection.productCode]: {
            available: false,
            status: "OUT_OF_STOCK",
          },
        },
      );
      await assert.rejects(
        digital.availabilityFromProjection(
          { ...request, productCode: projection.productCode, quantity: "1" },
          malformed,
        ),
        (error) => error.code === "ERR_DIGITAL_AVAILABILITY_METADATA",
      );
      await assert.rejects(
        enrichment.consumerAvailability(request, [projection]),
        (error) =>
          error.code !== "ERR_DIGITAL_AVAILABILITY_METADATA" &&
          /Unsupported digital ownership availability/.test(error.message),
      );
    }
    const projection = coupons[0];
    await assert.rejects(
      digital.availabilityFromProjection(
        {
          ...request,
          productCode: projection.productCode,
          quantity: "1",
          variantCode: projection.payload.variantCodes[0],
          sku: "foreign-sku",
        },
        projection,
      ),
      /Digital Product SKU is unavailable/,
    );
  }
  assert.equal(calls.length, 76);
  assert(
    calls.every(
      (call) =>
        call.tenant === scope.tenant &&
        call.enterpriseCode === scope.enterpriseCode &&
        call.storeCode === "circaMainStore" &&
        call.quantity === "1",
    ),
  );
  const product = rows("Product").find((row) =>
    row.code.startsWith("CIRCA_COUPON_"),
  );
  const variants = rows("ProductVariant").filter(
    (row) => row.productCode === product.code,
  );
  const request = { ...scope, locale: "en", storeCode: "circaMainStore" };
  const projection = builder.build(request, {
    product,
    locale: "en",
    storeCode: request.storeCode,
    localizations: rows("ProductLocalization").filter(
      (row) => row.productCode === product.code,
    ),
    variants,
    variantCodes: variants.map((row) => row.code),
  });
  for (const error of [
    new Error("Owner unavailable"),
    Object.assign(new Error("Owner authorization refused"), {
      code: "ERR_OWNER_SCOPE",
    }),
  ]) {
    SERVICE.DefaultPromotionOperationService.couponPoolAvailability =
      async () => {
        throw error;
      };
    await assert.rejects(
      enrichment.consumerAvailability(request, [projection]),
      (actual) => actual === error,
    );
  }
});

test("Native Local selects the reviewed Circa publications and separates issuer operations from documentation", () => {
  const runtime = loadRuntime("platformServer", "kickoffLocal", {});
  const profile = applicationProfile(runtime, "circa");
  const moduleSteps = require("../data/sample-v001/application-preparation/recipe.json").dataPackages;
  const initializer = require(path.join(frameworkRoot, "nodics.foundation/modules/nConfig/src/service/DefaultFrameworkInitializerService"));
  const deployment = initializer.deploymentPropertyContext({
    projectRoot: path.resolve(__dirname, "../../.."),
    frameworkRoot,
    environmentCode: "kickoffLocal",
    serverCode: "platformServer",
  });
  const ownerConfiguration = loadRuntime("wasteServer", "kickoffLocal", {});
  for (const shared of moduleSteps) {
    if (shared.useOwnerRelease) {
      const ownerSteps = ownerConfiguration.backofficeApplicationInitialization.preparationReleases.eWaste[shared.code];
      assert(ownerSteps.length);
      for (const step of ownerSteps) {
        assert.equal(profile.dataPackages.filter(item => item.code === step.code).length, 1, step.code);
      }
      continue;
    }
    const selected = { ...shared };
    const { runtimeTarget, ...expected } = selected;
    if (runtimeTarget !== undefined) {
      if (runtimeTarget === true && !expected.targetServer) {
        const previous = require("../../../test/evidence/owner-sample-replay/owner-settings/circa.ewaste/data/sample-v001/application-preparation/recipe.json").dataPackages;
        expected.targetServer = previous.find(step => step.code === shared.code).targetServer;
      }
      const receiver = runtimeTarget === true ? expected.targetServer : runtimeTarget;
      expected.targetServer ??= deployment.readRuntimeProperty(receiver, ["runtimeIdentity", "serverCode"]);
      expected.targetRuntimeRole = deployment.readRuntimeProperty(receiver, ["runtimeRole", "code"]);
      const section = manifest.sections[shared.code.split(":")[1]];
      if (section?.dataType) expected.dataType = section.dataType;
    }
    const resolved = profile.dataPackages.find(step => step.code === selected.code);
    assert(resolved, shared.code);
    assert.deepEqual(
      resolved,
      expected,
      `Deployment selection must preserve shared package ${shared.code} and target`,
    );
  }
  const initialization = require(
    path.join(
      frameworkRoot,
      "nodics.platform/modules/backoffice/src/service/defaultBackofficeApplicationInitializationService",
    ),
  );
  const prior = global.CLASSES;
  try {
    global.CLASSES = { NodicsError: class extends Error {} };
    const steps = initialization.preparationSteps(profile);
    assert(
      !steps.some((step) =>
        [
          "circa.ewaste:circaPublicationPlan",
          "circa.ewaste:commerce-operational",
        ].includes(step.code),
      ),
    );
    // The original 84-root inventory remains independent of the new outlet packs.
    const allPublications = steps.filter(
      (step) =>
        step.type === "GOVERNED_PUBLICATIONS" &&
        !step.code.includes("Outlet"),
    );
    const publications = allPublications.filter((step) => step.required);
    const operations = steps.filter((step) =>
      /^circa\.ewaste:circa(GreenPerks|RenewWorks|LoopCycle)(L08)?(Budget|Issuance)$/.test(
        step.code,
      ),
    );
    assert.equal(operations.length, 6);
    const issuers = {
      GreenPerks: "GREENPERKS_RETAIL",
      RenewWorks: "RENEWWORKS_REPAIR_REUSE",
      LoopCycle: "LOOPCYCLE_RECYCLING",
    };
    for (const [name, enterprise] of Object.entries(issuers)) {
      for (const stage of ["Budget", "Issuance"]) {
        const step = operations.find(
          (item) => item.code === `circa.ewaste:circa${name}${stage}`,
        );
        assert.equal(step.targetRuntimeRole, "COMMERCE");
        assert.equal(step.operatorEnterpriseCode, enterprise);
      }
    }
    assert.equal(allPublications.length, 4);
    assert.equal(publications.length, 4);
    const optional = allPublications.filter((step) => !step.required);
    assert.equal(optional.length, 0);
    const selectedItems = publications.flatMap(
      (step) => step.publicationPlan.items,
    );
    assert.equal(selectedItems.length, 84);
    assert.equal(new Set(selectedItems.map((item) => item.code)).size, 84);
    // Native's retained deployment selects reviewed catalogue successors;
    // the immutable fresh source pack and the three issuer plans remain separate.
    // circaNativeObservationSelection verifies all 35 exact changes and 11 retained roots.
    const reviewedCatalogue = require("./evidence/setup-observation/circa-native-reviewed-catalogue.json");
    const selectedSourceItems = ["circaCataloguePublicationPlan", "circaGreenPerksPublicationPlan", "circaRenewWorksPublicationPlan", "circaLoopCyclePublicationPlan"]
      .flatMap(section => section === "circaCataloguePublicationPlan"
        ? reviewedCatalogue.items
        : JSON.parse(fs.readFileSync(path.join(dataRoot, Object.keys(manifest.sections[section].files)[0]), "utf8")).items);
    assert.deepEqual(
      selectedItems.slice().sort((a, b) => a.code.localeCompare(b.code)),
      selectedSourceItems.slice().sort((a, b) => a.code.localeCompare(b.code)),
    );
    for (const publication of publications) {
      assert.equal(publication.targetRuntimeRole, "COMMERCE_STAGED");
      assert.equal(publication.targetServer, "commerceStaged");
      const publicationEnterprises = {
        "circa.ewaste:circaCataloguePublicationPlan": "GREENPERKS_ONLINE",
        "circa.ewaste:circaGreenPerksPublicationPlan": issuers.GreenPerks,
        "circa.ewaste:circaRenewWorksPublicationPlan": issuers.RenewWorks,
        "circa.ewaste:circaLoopCyclePublicationPlan": issuers.LoopCycle,
      };
      assert(Object.hasOwn(publicationEnterprises, publication.code));
      assert.equal(
        publication.operatorEnterpriseCode,
        publicationEnterprises[publication.code],
      );
      assert(steps.indexOf(publication) < steps.indexOf(operations[0]));
    }
    const ownership = steps.find(
      (step) => step.code === "circa.ewaste:circaDigitalOwnershipPolicies",
    );
    assert.equal(ownership.targetRuntimeRole, "WASTE");
    assert.equal(ownership.phase, "BEFORE_PUBLICATION");
    assert.equal(ownership.required, true);
    for (const step of [...publications, ...operations]) {
      assert.equal(step.required, true);
      assert.equal(step.trigger, "USER");
      assert.equal(step.phase, "AFTER_PUBLICATION");
    }
    const groups = initialization.preparationGroups(profile, {}, operations);
    assert.equal(
      groups.length,
      6,
      "Independent issuer stages must never share an installer dispatch",
    );
    assert(groups.every((group) => group.steps.length === 1));
    assert(!steps.some((step) => step.dataType === "docs"));
    assert.equal(runtime.profileCustomerEligibility.enabled, false);
    assert.equal(
      runtime.profileCustomerEligibility.enforcementQualified,
      false,
    );
    assert.equal(
      require("../config/properties").profileCustomerEligibility,
      undefined,
    );
    assert.equal(
      require("../config/properties").promotion?.sellerAuthorization,
      undefined,
    );
  } finally {
    global.CLASSES = prior;
  }
});

test("Native Local publication selection inherits all five selected owners and their Process prerequisites", async () => {
  const platform = loadRuntime("platformServer", "kickoffLocal", {});
  const staged = loadRuntime("commerceStagedServer", "kickoffLocal", {});
  const projection = require(path.join(frameworkRoot,
    "nodics.foundation/modules/nConfig/src/service/defaultDeploymentConfigurationProjectionService"));
  await projection.resolve({
    projectRoot: path.resolve(__dirname, "../../.."),
    frameworkRoot,
    environment: "kickoffLocal",
    server: "processServer",
  });
  const imports = SERVICE.DefaultDataReleaseService;
  const releases = imports.discoverReleases("init");
  const { prerequisites } = applicationProfile(platform, "circa").preparation;
  for (const domain of [
    "product",
    "pricing",
    "tax",
    "inventory",
    "promotion",
  ]) {
    assert.equal(
      staged.publish.providers.workflowProviders[domain],
      "DefaultPublicationApprovalWorkflowService",
    );
    assert(staged.publish.providers.domainAdapters[domain]);
    assert(staged.publish.providers.versionProviders[domain]);
    assert(
      prerequisites.some(
        (step) =>
          step.code === `${domain}:${domain}PublicationWorkflow` &&
          step.required === true,
      ),
    );
    const selected = releases.find(item => item.releaseCode === `${domain}:${domain}PublicationWorkflow`);
    assert.ok(selected);
    assert.equal(selected.selectionPolicy, "EXPLICIT");
    assert.equal(imports.validateDestination(selected), true);
    if (domain !== "product") {
      assert.equal(staged[domain].publication.runtimeRole, "STAGED");
      assert.equal(staged[domain].publication.sourceVersioningQualified, null);
      assert.deepEqual(staged.apiExposure.categories[`${domain}PublicationAuthoring`], {
        receiverSelectable: true,
        receiverSelected: true,
      });
    }
  }
  const raw = require("../data/sample-v001/application-preparation/recipe.json").dataPackages;
  assert(
    !raw.some((step) => step.type === "GOVERNED_PUBLICATIONS"),
    "Unselected deployments inherit no publication selection",
  );
});
