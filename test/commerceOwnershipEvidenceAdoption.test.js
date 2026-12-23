/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";
// Frozen reviewed fixture, not deployed authority or configuration-derived access.
const { permissions: runtimePermissions, targets: remoteTargets } = require("./helpers/runtimeAssignments");

/**
 * @override Extend the owner’s test scenarios with project-specific cases and retain the existing assertions.
 * @module kickoff/test/commerceOwnershipEvidenceAdoption
 * @description Verifies Local exact owner selections against resolved deployment/configuration sources, not installed qualification.
 * @owner nodics.kickoff @layer test
 */
const test = require("node:test"),
  assert = require("node:assert/strict"),
  path = require("node:path");
const { createHash } = require("node:crypto");
const { readFileSync } = require("node:fs");
const {
  loadRuntime,
  frameworkRoot,
  activeModuleNames,
  reviewedReceiverApproval,
  assertNoKickoffCoreData,
} = require("./helpers/configuration");
class FixtureNodicsError extends Error {
  constructor(code, message = code) {
    super(message);
    this.code = code;
  }
}

const bootstrap = require(
  path.join(
    frameworkRoot,
    "nodics.platform/modules/profile/src/service/identity/defaultMandatoryIdentityBootstrapService",
  ),
);
const startup = require(
  path.join(
    frameworkRoot,
    "nodics.foundation/modules/nTooling/src/service/project/defaultProjectRuntimeStartService",
  ),
);
function localRuntimeIdentity(server) {
  const declared = require("../envs/kickoffLocal/" + server + "/package.json")
    .nodics.runtimeIdentity;
  return {
    ...declared,
    remoteModules: remoteTargets[server],
    projectCode: startup.resolveProjectCode(path.resolve(__dirname, "..")),
    environmentCode: "kickoffLocal",
    serverCode: server,
  };
}
const selected = {
  commerce: loadRuntime("commerceServer", "kickoffLocal"),
  waste: loadRuntime("wasteServer", "kickoffLocal"),
};
const digitalOwnershipDefaults = require(path.join(frameworkRoot,
  "nodics.commerce/modules/digitalCommerce/modules/digitalCore/config/properties"))
  .digitalCore.digitalOwnership;

test("Local capabilities keep reviewed deployment selection and inherit the Store destination", () => {
  const commerce = require("../envs/kickoffLocal/commerceServer/config/properties");
  const staged = loadRuntime("commerceStagedServer", "kickoffLocal");
  assert.equal(commerce.apiExposure?.categories?.storePlacementRead, undefined);
  assert.equal(selected.commerce.apiExposure.categories.storePlacementRead.receiverSelected, true);
  assert.equal(staged.product.marketplaceAuthoring.storeSource.connectionName, null);
  assert.equal(staged.product.marketplaceAuthoring.intentSource.connectionName, null);
  assert.equal(staged.product.marketplaceAuthoring.catalogVersion, null);
});

/** Read the original fully bound Store snapshot only from checksum-pinned replay evidence. */
function historicalStore() {
  const release = require("./evidence/owner-sample-replay/retiredOperatorReleases.json").storePlacementReceiverApprovals;
  const [member] = Object.keys(release.section.files);
  const pin = require("./evidence/owner-sample-replay/caller-placement-v3-checksums.json")[member];
  const bytes = require("./helpers/exactFixtureSource")(path.resolve(__dirname, "../modules/kickoffCore/data", member), pin);
  return JSON.parse(bytes);
}

test("retired direct catalogue assignments retain only their exact signed Enterprise", () => {
  assertNoKickoffCoreData();
  const approval = require(path.join(frameworkRoot,
    "nodics.foundation/modules/nAuth/src/service/identity/defaultRuntimeReceiverApprovalService"));
  const samples = {
    productDirectListingCatalogueDefault: "default",
    productDirectListingCatalogueAxisSeriesF: "AXIS_SERIES_F_ACCEPTANCE",
    productDirectListingCatalogueCircaOnboarding: "CIRCA_SAMPLE_ONBOARDING",
    productDirectListingCatalogueCircaActivation: "CIRCA_SAMPLE_ACTIVATION",
    productDirectListingCatalogueAxisOperations149: "axis-operations-149",
  };
  for (const [sectionCode, tenant] of Object.entries(samples)) {
    const release = require("./evidence/owner-sample-replay/retiredOperatorReleases.json")[sectionCode];
    const payload = require("./evidence/owner-sample-replay/" + sectionCode + ".json");
    assert.equal(release.section.destinationRole, "COMMERCE_STAGED");
    assert.equal(payload.tenant, tenant);
    const entries = [{ enterpriseCode: tenant, catalogVersion: "circaStaged" }];
    assert.deepEqual(payload.policies, [{
      moduleName: "product", scopeCode: "directListingCatalogue", action: "ADOPT",
      digest: approval.digest(entries), entries,
    }]);
  }
});

test("governed receiver scopes retain the exact signed runtime identities without property mirrors", () => {
  const scopePaths = {
    "store.placementRead": "store.placementRead.callers",
    "digitalCore.couponAcquisitionSource": "digitalCore.couponAcquisition.sourceProof.callers",
    "digitalCore.sourceCallers": "digitalCore.couponReminders.sourceCallers",
    "digitalCore.sweepCallers": "digitalCore.couponReminders.sweepCallers",
    "digitalCore.dispatchCallers": "digitalCore.couponReminders.dispatchCallers",
    "digitalCore.ownershipEvidence": "digitalCore.ownershipEvidence.callers",
    "pricing.publicationSource": "pricing.publication.sourceAuthority.callers",
    "pricing.merchantEvidence": "pricing.merchantEvidence.businessCallers.callers",
    "pricing.publicationTarget": "pricing.publication.target.callers",
    "promotion.acquisitionRefresh": "promotion.acquisitionReporting.refresh.callers",
    "loyaltyWallet.reservationDecisions": "loyalty.reservationDecisions.callers",
    "loyaltyWallet.readEvidence": "loyalty.api.readEvidence.callers",
    "eWaste.digitalOwnership": "eWaste.marketplace.digitalOwnership.businessCallers",
  };
  const auth = require(path.join(frameworkRoot,
    "nodics.foundation/modules/nAuth/src/service/identity/defaultRuntimeReceiverApprovalService"));
  let tuples = 0;
  const seen = new Set();
  for (const [section, server] of [["storePlacementReceiverApprovals", "commerceServer"], ["commerceReceiverApprovals", "commerceServer"],
    ["commerceStagedReceiverApprovals", "commerceStagedServer"], ["wasteReceiverApprovals", "wasteServer"]]) {
    const { policies } = section === "storePlacementReceiverApprovals" ? historicalStore() :
      reviewedReceiverApproval(section, loadRuntime(server).runtimeRole.code);
    const settings = require("../envs/kickoffLocal/" + server + "/config/properties");
    for (const { moduleName, scopeCode, entries, digest } of policies) {
      const key = moduleName + "." + scopeCode;
      assert(scopePaths[key]);
      assert.equal(scopePaths[key].split(".").reduce((value, name) => value?.[name], settings), undefined);
      assert.equal(auth.digest(entries), digest);
      assert(!seen.has(key));
      seen.add(key);
      for (const caller of entries) {
        const identity = localRuntimeIdentity(caller.serverCode);
        for (const field of ["projectCode", "environmentCode", "serverCode", "instanceCode"])
          assert.equal(caller[field], identity[field]);
        assert.equal(caller.assignmentCode, bootstrap.runtimeDeploymentGrantCode(identity.environmentCode, identity.serverCode));
        tuples++;
      }
    }
  }
  assert.equal(seen.size, Object.keys(scopePaths).length);
  assert.equal(tuples, 21);
  const commerce = require("../envs/kickoffLocal/commerceServer/config/properties");
  assert.equal(commerce.promotion?.acquisitionReporting, undefined,
    "Promotion derives manual refresh admission from its adopted owner record");
});

test("Local Commerce selects reviewed sale admission separately from financial acceptance", () => {
  const p = selected.commerce,
    policy = p.digitalCore.ownershipEvidence;
  assert.equal(
    p.apiExposure.categories.commerceOwnershipEvidence.receiverSelected,
    true,
  );
  assert.equal(policy.enabled, undefined);
  assert.equal(policy.runtimeRole, undefined);
  assert.equal(policy.callers, undefined);
  assert.equal(policy.bindingAdmission.moduleName, "eWaste");
  assert.deepEqual(p.digitalCore.digitalOwnership, {
    ...digitalOwnershipDefaults,
    enabled: null,
    qualified: null,
    owner: {
      ...digitalOwnershipDefaults.owner,
      moduleName: "eWaste",
      targetAuthority: { publication: "OPERATIONAL" },
      apiPrefix: "/internal/digital-sales",
    },
  });
  assert.equal(selected.waste.eWaste.marketplace.digitalOwnership.enabled, null);
  assert.equal(selected.waste.eWaste.marketplace.digitalOwnership.qualified, null);
  const entries = reviewedReceiverApproval("commerceReceiverApprovals").policies
    .find(item => item.scopeCode === "ownershipEvidence").entries;
  assert.equal(entries.length, 2);
  const projectCode = startup.resolveProjectCode(path.resolve(__dirname, ".."));
  for (const [serverCode, runtime, kinds] of [
    [
      "wasteServer",
      selected.waste,
      ["LISTING", "BINDING", "PURCHASE", "REFUND"],
    ],
    ["commerceServer", p, ["ADMIT_BINDING"]],
  ]) {
    const grant = entries.find((item) => item.serverCode === serverCode);
    assert.deepEqual(grant, {
      tenant: runtime.defaultTenant,
      principalEnterpriseCode: runtime.defaultEnterprise,
      enterpriseCode: "GREENPERKS_ONLINE",
      serviceId: "apiAdmin",
      projectCode,
      environmentCode: "kickoffLocal",
      serverCode,
      instanceCode: runtime.runtimeIdentity.instanceCode,
      assignmentCode: bootstrap.runtimeDeploymentGrantCode(
        "kickoffLocal",
        serverCode,
      ),
      kinds,
    });
  }
  assert.deepEqual(policy.bindingAdmission, {
    moduleName: "eWaste",
    targetAuthority: {
      publication: "OPERATIONAL",
    },
    apiName: "/internal/digital-listings/plan",
  });
});

test("Local deployment requests retain exact remote owner and permission scopes", () => {
  const commercePermissions = runtimePermissions.commerceServer;
  const wastePermissions = runtimePermissions.wasteServer;
  for (const duty of ["waste.asset.marketplace.project", "waste.asset.sale.transfer",
    "carbon.holdings.finalize", "profile.commerce.notification.recipient.resolve"]) {
    assert(commercePermissions.includes(duty), duty);
    assert(!wastePermissions.includes(duty), duty);
  }
  for (const duty of ["profile.customer.reference.read", "commerce.digital.own.read",
    "loyalty.wallet.read", "loyalty.rewards.earn"]) {
    assert(wastePermissions.includes(duty), duty);
    assert(!commercePermissions.includes(duty), duty);
  }
  for (const duties of [commercePermissions, wastePermissions]) {
    assert(duties.includes("communication.request"));
    for (const absent of ["commerce.promotion.analytics", "commerce.pricing.merchant.evidence",
      "loyalty.rewards.reverse", "profile.externalIdentity.prepare"]) assert(!duties.includes(absent), absent);
  }
  for (const permissions of [commercePermissions, wastePermissions])
    assert.equal(new Set(permissions).size, permissions.length);
  assert.deepEqual(new Set(selected.commerce.runtimeIdentity.remoteModules), new Set([
    "profile",
    "backoffice",
    "eWaste",
    "wasteCarbon",
    "workflow",
    "commsApi",
  ]));
  assert.deepEqual(
    new Set(selected.waste.runtimeIdentity.remoteModules),
    new Set([
      "profile",
      "backoffice",
      "media",
      "loyaltyApi",
      "commsApi",
      "workflow",
      "digitalCore",
      "bidding",
      "pricing",
    ]),
  );
  assert.equal(
    selected.waste.runtimeIdentity.remoteModules.length,
    new Set(selected.waste.runtimeIdentity.remoteModules).size,
  );
  assert.equal(
    activeModuleNames(selected.commerce).includes("eWaste"),
    false,
    "Remote declaration must not activate Waste on Commerce",
  );
  assert.equal(
    activeModuleNames(selected.waste).includes("digitalCore"),
    false,
    "Remote declaration must not activate Commerce on Waste",
  );
  assert.equal(
    activeModuleNames(selected.waste).includes("commsApi"),
    false,
    "Remote declaration must not activate Communication on Waste",
  );
  assert.equal(
    activeModuleNames(selected.waste).includes("pricing"),
    false,
    "Remote declaration must not activate Pricing on Waste",
  );
  for (const server of ["commerceServer", "wasteServer"]) {
    const source = require(
      "../envs/kickoffLocal/" + server + "/config/properties",
    );
    assert.equal(
      source.identityGovernance?.migration?.runtimeDeploymentGrantPermissions,
      undefined,
    );
  }
  assert.equal(
    require("../envs/kickoffLocal/commerceServer/config/properties").digitalCore
      ?.ownershipEvidence,
    undefined,
  );
});

test("evidence policy and permissions remain confined to native Local owner deployments", () => {
  for (const server of ["commerceStagedServer", "platformServer"]) {
    const p = loadRuntime(server, "kickoffLocal");
    assert.notEqual(
      p.apiExposure.categories.commerceOwnershipEvidence?.receiverSelected,
      true,
      server,
    );
    assert.notEqual(
      p.digitalCore?.ownershipEvidence?.enabled,
      true,
      server,
    );
    assert.notEqual(
      p.digitalCore?.digitalOwnership?.enabled,
      true,
      server,
    );
    assert.notEqual(
      p.eWaste?.marketplace?.digitalOwnership?.enabled,
      true,
      server,
    );
    const permissions = runtimePermissions[server];
    assert.equal(permissions.includes("commerce.digital.own.read"), false);
    assert.equal(
      permissions.includes("waste.asset.marketplace.project"),
      false,
    );
    assert.equal(
      permissions.includes("profile.customer.reference.read"),
      false,
    );
    for (const permission of [
      "waste.asset.sale.transfer",
      "loyalty.rewards.earn",
      "loyalty.rewards.reverse",
    ])
      assert.equal(
        permissions.includes(permission),
        false,
        server + ": " + permission,
      );
  }
});

test("native asset sale grants preserve signed deployment identities with receiver-owned qualification", async t => {
  for (const [server, runtime, additions] of [
    ["commerceServer", selected.commerce, ["waste.asset.sale.transfer"]],
    [
      "wasteServer",
      selected.waste,
      ["loyalty.rewards.earn", "loyalty.wallet.read"],
    ],
  ]) {
    assert.deepEqual(runtime.runtimeIdentity, localRuntimeIdentity(server));
    for (const permission of additions)
      assert.equal(
        runtimePermissions[server].filter((value) => value === permission)
          .length,
        1,
      );
  }
  assert.equal(
    runtimePermissions.commerceServer.includes("loyalty.rewards.earn"),
    false,
  );
  assert.equal(
    runtimePermissions.wasteServer.includes("waste.asset.sale.transfer"),
    false,
  );
  assert.equal(require("../envs/kickoffLocal/commerceServer/config/properties").digitalCore?.digitalOwnership, undefined);
  assert.equal(selected.commerce.digitalCore.digitalOwnership.qualified, null);
  assert.equal(selected.waste.eWaste.marketplace.digitalOwnership.qualified, null);

  const previous = { NODICS: global.NODICS, CONFIG: global.CONFIG, _: global._,
    SERVICE: global.SERVICE, CLASSES: global.CLASSES, UTILS: global.UTILS };
  t.after(() => Object.assign(global, previous));
  const nConfig = path.join(frameworkRoot, "nodics.foundation/modules/nConfig/src/service");
  const probe = require(path.join(nConfig, "defaultDeploymentConfigurationProjectionService"));
  const adapter = require(path.join(frameworkRoot,
    "nodics.commerce/modules/digitalCommerce/modules/digitalCore/src/service/defaultDigitalCommerceOwnershipService"));
  await probe.resolve({ projectRoot: path.resolve(__dirname, ".."), frameworkRoot,
    environment: "kickoffLocal", server: "commerceServer" });
  const original = adapter.settings();
  assert.equal(original.enabled, true);
  assert.deepEqual(original.owner, {
    moduleName: "eWaste", apiPrefix: "/internal/digital-sales", connectionName: "waste",
    targetAuthority: { publication: "OPERATIONAL", server: "wasteServer", environment: "kickoffLocal" },
  });
  const effective = CONFIG.get("digitalCore").digitalOwnership;
  const prefix = effective.owner.apiPrefix;
  try {
    effective.owner.apiPrefix = "/internal/unrelated";
    assert.throws(() => adapter.settings(), /owner is not qualified/);
  } finally {
    effective.owner.apiPrefix = prefix;
  }
});

test("Local Staged listing proof adds intent read alone to the startup duties", () => {
  const staged = loadRuntime("commerceStagedServer", "kickoffLocal");
  assert.deepEqual(
    runtimePermissions.commerceStagedServer,
    ["auth.internal.token.read", "profile.enterprise.search", "waste.asset.listing.intent.read"],
  );
  assert.equal(
    runtimePermissions.commerceStagedServer.includes(
      "waste.asset.marketplace.project",
    ),
    false,
  );
  assert.equal(activeModuleNames(staged).includes("eWaste"), false);
  assert.deepEqual(new Set(staged.runtimeIdentity.remoteModules), new Set([
    "profile",
    "backoffice",
    "eWaste",
    "workflow",
  ]));
  assert.equal(
    staged.runtimeIdentity.instanceCode,
    "kickoff-local-commerce-staged-1",
  );
  assert.deepEqual(
    staged.profile.tenantProvisioning.runtimeRemoteModuleExtensions,
    undefined,
  );
  const callers =
    reviewedReceiverApproval("wasteReceiverApprovals").policies[0].entries;
  assert.equal(callers.length, 3);
  assert.deepEqual(callers.filter(c => c.enterpriseCode === "GREENPERKS_RETAIL"), [{
    tenant: "default", principalEnterpriseCode: "default", enterpriseCode: "GREENPERKS_RETAIL",
    serviceId: "apiAdmin", projectCode: "nodics.kickoff", environmentCode: "kickoffLocal",
    serverCode: "commerceServer", instanceCode: "kickoff-local-commerce-1",
    assignmentCode: "kickoff-local-commerce-runtime-deployment", permissions: ["waste.asset.sale.transfer"],
  }]);
  assert.deepEqual(
    callers.find((c) => c.serverCode === "commerceStagedServer"),
    {
      tenant: "default",
      principalEnterpriseCode: "default",
      enterpriseCode: "GREENPERKS_ONLINE",
      serviceId: "apiAdmin",
      projectCode: "nodics.kickoff",
      environmentCode: "kickoffLocal",
      serverCode: "commerceStagedServer",
      instanceCode: "kickoff-local-commerce-staged-1",
      assignmentCode: bootstrap.runtimeDeploymentGrantCode(
        "kickoffLocal",
        "commerceStagedServer",
      ),
      permissions: ["waste.asset.listing.intent.read"],
    },
  );
  assert.deepEqual(
    callers.find((c) => c.serverCode === "commerceServer").permissions,
    ["waste.asset.marketplace.project", "waste.asset.sale.transfer"],
  );
  for (const server of ["commerceServer", "platformServer", "wasteServer"]) {
    const p = loadRuntime(server, "kickoffLocal");
    assert.equal(
      runtimePermissions[server].includes("waste.asset.listing.intent.read"),
      false,
    );
    assert.equal(
      (
        p.profile?.tenantProvisioning?.runtimeRemoteModuleExtensions || []
      ).includes("eWaste"),
      false,
    );
  }
});

test("Local Staged Product intent reads reuse Waste with the exact selected Staged authority", () => {
  const staged = loadRuntime("commerceStagedServer", "kickoffLocal");
  assert.deepEqual(staged.product.marketplaceAuthoring.intentSource, {
    moduleName: "eWaste",
    connectionName: null,
    connectionType: "abstract",
    targetAuthority: { publication: "OPERATIONAL" },
    timeoutMs: 15000,
  });
  assert.ok(
    staged.servers.waste,
    "The intent owner reuses the declared Waste connection",
  );
  assert.equal(
    staged.runtimeIdentity.instanceCode,
    "kickoff-local-commerce-staged-1",
  );
  assert.equal(activeModuleNames(staged).includes("eWaste"), false);
  assert.deepEqual(
    staged.profile.tenantProvisioning.runtimeRemoteModuleExtensions,
    undefined,
  );
  assert.deepEqual(
    runtimePermissions.commerceStagedServer,
    ["auth.internal.token.read", "profile.enterprise.search", "waste.asset.listing.intent.read"],
  );
  for (const server of ["commerceServer", "platformServer", "wasteServer"]) {
    const runtime = loadRuntime(server, "kickoffLocal");
    // Owner descriptors may be visible without selecting this Local transport.
    assert.notEqual(
      runtime.product?.marketplaceAuthoring?.intentSource?.connectionName,
      "waste",
    );
  }
});

test("Local Staged and operational Commerce read only their approved Store placements without generic schema authority or module growth", () => {
  const staged = loadRuntime("commerceStagedServer", "kickoffLocal"),
    online = selected.commerce;
  assert.deepEqual(staged.product.marketplaceAuthoring.storeSource, {
    moduleName: "store",
    connectionName: null,
    connectionType: "abstract",
    targetAuthority: { publication: "OPERATIONAL" },
    timeoutMs: 15000,
  });
  assert.ok(staged.servers.commerce);
  assert.equal(
    activeModuleNames(staged).includes("store"),
    true,
    "Store was already in the original signed graph",
  );
  assert.deepEqual(
    staged.runtimeIdentity,
    localRuntimeIdentity("commerceStagedServer"),
  );
  assert.equal(
    staged.runtimeIdentity.remoteModules.includes("store"),
    false,
    "Do not duplicate the existing module claim",
  );
  assert.deepEqual(
    staged.profile.tenantProvisioning.runtimeRemoteModuleExtensions,
    undefined,
  );
  const permissions = runtimePermissions.commerceStagedServer;
  assert.equal(
    permissions.filter((p) => p === "commerce.store.read").length,
    0,
  );
  for (const permission of [
    "system.schema.view",
    "system.schema.manage",
    "commerce.store.write",
  ])
    assert.equal(permissions.includes(permission), false, permission);
  assert.equal(online.apiExposure.categories.storePlacementRead.receiverSelected, true);
  assert.equal(online.runtimeRole.publication, "OPERATIONAL");
  assert.equal(online.store?.placementRead, undefined);
  assert.deepEqual(historicalStore().policies[0].entries, [
      {
        tenant: staged.defaultTenant,
        principalEnterpriseCode: staged.defaultEnterprise,
        serviceId: "apiAdmin",
        projectCode: startup.resolveProjectCode(path.resolve(__dirname, "..")),
        environmentCode: "kickoffLocal",
        serverCode: "commerceStagedServer",
        instanceCode: staged.runtimeIdentity.instanceCode,
        assignmentCode: bootstrap.runtimeDeploymentGrantCode(
          "kickoffLocal",
          "commerceStagedServer",
        ),
        placements: [
          { storeCode: "circaMainStore", enterpriseCode: "GREENPERKS_ONLINE" },
        ],
      },
      {
        tenant: staged.defaultTenant,
        principalEnterpriseCode: staged.defaultEnterprise,
        serviceId: "apiAdmin",
        projectCode: startup.resolveProjectCode(path.resolve(__dirname, "..")),
        environmentCode: "kickoffLocal",
        serverCode: "commerceServer",
        instanceCode: online.runtimeIdentity.instanceCode,
        assignmentCode: bootstrap.runtimeDeploymentGrantCode(
          "kickoffLocal",
          "commerceServer",
        ),
        placements: [
          { storeCode: "agoraApparelStore", enterpriseCode: "default" },
          { storeCode: "circaMainStore", enterpriseCode: "GREENPERKS_ONLINE" },
          { storeCode: "greenperks-cafe", enterpriseCode: "GREENPERKS_RETAIL" },
        ],
      },
  ]);
  for (const server of ["wasteServer", "platformServer", "commerceStagedServer"]) {
    const runtime = loadRuntime(server, "kickoffLocal");
    assert.notEqual(
      runtime.apiExposure.categories.storePlacementRead?.receiverSelected,
      true,
      server,
    );
    assert.notEqual(
      runtime.store?.placementRead?.enabled,
      true,
      server,
    );
    if (server !== "commerceStagedServer") {
      assert.equal(
        runtimePermissions[server].includes("commerce.store.read"),
        false,
      );
      assert.equal(
        runtime.product?.marketplaceAuthoring?.storeSource?.connectionName ??
          null,
        null,
        "A neutral Store protocol descriptor must not select a deployment connection",
      );
    }
  }
  assert.equal(
    runtimePermissions.commerceServer.includes("commerce.store.read"),
    false,
    "A local Store does not grant remote service access",
  );
});

test("the canonical Store owner enforces the exact Local placement binding before generated reads", async () => {
  const staged = loadRuntime("commerceStagedServer", "kickoffLocal"),
    online = selected.commerce;
  const owner = require(
    path.join(
      frameworkRoot,
      "nodics.commerce/modules/baseCommerce/modules/store/src/service/defaultStorePlacementService",
    ),
  );
  const entries = historicalStore().policies[0].entries;
  assert.equal(online.store?.placementRead, undefined);
  const pin = entries.find(
    caller => caller.serverCode === "commerceStagedServer",
  );
  const auth = {
    principalType: "service",
    tenant: pin.tenant,
    entCode: pin.principalEnterpriseCode,
    serviceId: pin.serviceId,
    runtimeInstanceId: pin.instanceCode,
    permissions: ["commerce.store.read"],
    runtimeScope: Object.fromEntries(
      [
        "projectCode",
        "environmentCode",
        "serverCode",
        "instanceCode",
        "assignmentCode",
      ].map((k) => [k, pin[k]]),
    ),
  };
  const request = () => ({
    tenant: "default",
    authData: structuredClone(auth),
    router: {},
    payload: { contractVersion: 1, storeCode: "circaMainStore" },
    httpRequest: { headers: {} },
  });
  const previous = Object.fromEntries(
    ["CONFIG", "SERVICE", "UTILS", "CLASSES"].map((key) => [key, global[key]]),
  );
  let reads = 0;
  let readCode = "SUC_FIND_00000";
  global.CLASSES = { NodicsError: FixtureNodicsError };
  global.UTILS = require(path.join(frameworkRoot, "nodics.foundation/modules/nDatabase/database/src/utils/utils"));
  global.CONFIG = { get: (key) => online[key] };
  global.SERVICE = {
    DefaultModuleService: { isLocalModuleActive: (name) => name === "store" },
    DefaultServiceTokenService: { requireRuntimePrincipal: (r) => r.authData },
    DefaultRuntimeReceiverApprovalService: {
      /** Pin the separate merchant decision to the selected Store before generated reads. */
      operationControl: async (_request, moduleName, scopeCode, target) => {
        assert.equal(moduleName, "store");
        assert.equal(scopeCode, "placementRead");
        assert.equal(target.enterpriseCode, "GREENPERKS_ONLINE");
        assert.equal(target.storeCode, "circaMainStore");
        return { revision: 0 };
      },
      /** Simulate the existing receiver decision before any individual change. */
      selectionDecision: async function (...args) {
        const proof = await this.open(...args);
        return { current: {}, entries: proof.entries, adopted: true, verify: () => this.assertCurrent(proof) };
      },
      open: async (_request, moduleName, scopeCode) => {
        assert.equal(moduleName, "store");
        assert.equal(scopeCode, "placementRead");
        return { entries: structuredClone(entries) };
      },
      assertCurrent: async (proof) => assert.deepEqual(proof.entries, entries),
    },
    DefaultLoggerService: { hasPrivateCaptureProtection: () => true },
    DefaultIdentityGovernanceService: {
      getSystemAuthData: () => ({ isSystem: true }),
    },
    DefaultStoreService: {
      get: async (r) => {
        owner.checkPersistenceRead(r);
        reads++;
        // Explicit source fixture, not retained Store data or an installed qualification.
        return {
          code: readCode,
          count: 1,
          result: [
            {
              tenant: "default",
              code: "circaMainStore",
              active: true,
              status: "ACTIVE",
              revision: 1,
              enterpriseRef: { code: "GREENPERKS_ONLINE" },
            },
          ],
        };
      },
    },
  };
  try {
    const dto = await owner.placement(request());
    assert.equal(reads, 2);
    assert.equal(dto.store.enterpriseCode, "GREENPERKS_ONLINE");
    assert.equal(dto.store.code, "circaMainStore");
    for (const mutate of [
      (r) => {
        r.payload.storeCode = "foreignStore";
      },
      (r) => {
        r.authData.runtimeScope.serverCode = "wasteServer";
      },
      (r) => {
        r.authData.runtimeScope.assignmentCode = "foreign-assignment";
      },
      (r) => {
        r.authData.entCode = "GREENPERKS_RETAIL";
      },
      (r) => {
        r.authData.tenant = r.tenant = "foreignTenant";
      },
      (r) => {
        r.authData.permissions = [];
      },
      (r) => {
        r.authData.isSystem = true;
      },
    ]) {
      const r = request();
      mutate(r);
      await assert.rejects(owner.placement(r), { code: "ERR_AUTH_00003" });
      assert.equal(
        reads,
        2,
        "Foreign caller/placement must reject before generated reads",
      );
    }
    const approvals = SERVICE.DefaultRuntimeReceiverApprovalService;
    const originalControl = approvals.operationControl;
    approvals.operationControl = async () => ({ enabled: false, revision: 1, selection: "GREENPERKS_ONLINE" });
    await assert.rejects(owner.placement(request()), { code: "ERR_AUTH_00003" });
    assert.equal(reads, 2);
    approvals.operationControl = originalControl;
    readCode = "SUC_DBS_00000";
    await assert.rejects(owner.placement(request()), {
      code: "ERR_AUTH_00003", message: "Exact active Store placement is unavailable",
    });
    assert.deepEqual(
      staged.runtimeIdentity,
      localRuntimeIdentity("commerceStagedServer"),
    );
  } finally {
    for (const [key, value] of Object.entries(previous))
      if (value === undefined) delete global[key];
      else global[key] = value;
  }
});

test("Local Waste and Commerce Product reads preserve business pins and grant no publication caller mapping", () => {
  const waste = selected.waste;
  assert.equal(waste.runtimeIdentity.instanceCode, "kickoff-local-waste-1");
  assert.deepEqual(
    waste.profile.tenantProvisioning.runtimeRemoteModuleExtensions,
    undefined,
  );
  const authoredMarketplace = require("../envs/kickoffLocal/wasteServer/config/properties").eWaste?.marketplace ?? {};
  for (const key of ["storeCode", "programCode", "rewardTypeCode"]) {
    assert.equal(Object.hasOwn(authoredMarketplace, key), false);
    assert.equal(waste.eWaste.marketplace[key], null);
  }
  const { circaMarketplace } = require("../modules/circa.ewaste/data/sample-v001/marketplace-binding/records/circaEWasteMarketplaceBindingData");
  assert.deepEqual(circaMarketplace, { code: "CIRCA_EWASTE", tenant: "default", storeCode: "circaMainStore",
    programCode: "circa", rewardTypeCode: "points", active: true });
  for (const key of ["priceBookCode", "warehouseCode", "catalogVersion", "transferPolicyCode", "saleMode", "listingPresentation", "autoPublishListings"])
    assert.equal(Object.hasOwn(waste.eWaste.marketplace, key), false, key);
  assert.equal(waste.publish.approvalWorkflow.runtimeEnterpriseScope, undefined);
  assert.equal(Object.hasOwn(authoredMarketplace, "listingHandoff"), false);
  assert.equal(waste.eWaste.marketplace.listingHandoff.enabled, null);
  for (const server of ["wasteServer", "commerceServer"])
    assert(!runtimePermissions[server].includes("commerce.product.read"), server);
  for (const server of ["commerceStagedServer", "platformServer"]) {
    const runtime = loadRuntime(server, "kickoffLocal");
    assert.equal(runtimePermissions[server].includes("commerce.product.read"), false);
    assert.equal(
      (
        runtime.profile?.tenantProvisioning?.runtimeRemoteModuleExtensions || []
      ).includes("pricing"),
      false,
    );
  }
});

test("Local listing handoff reads the exact adopted Waste Store without executing a command", async t => {
  const data = path.resolve(__dirname, "../modules/circa.ewaste/data");
  const release = require(path.join(data, "manifest.json")).sections.marketplaceOperationPolicy;
  assert.equal(release.selectionPolicy, "EXPLICIT");
  assert.equal(release.owningDomain, "eWaste");
  assert.equal(release.destinationRole, "WASTE");
  assert.deepEqual(release.environmentScope, ["LOCAL"]);
  assert.equal(release.version, "0.0.0");
  for (const [file, checksum] of Object.entries(release.files))
    assert.equal(createHash("sha256").update(readFileSync(path.join(data, file))).digest("hex"), checksum, file);
  const { circaMarketplace } = require(path.join(data,
    "sample-v001/marketplace-binding/records/circaEWasteMarketplaceBindingData"));
  const { circaMarketplaceOperationPolicy } = require(path.join(data,
    "sample-v001/marketplace-operation-policy/records/circaEWasteMarketplaceOperationPolicyData"));
  assert.equal(circaMarketplaceOperationPolicy.listingHandoffEnabled, true);
  const owner = file => require(path.join(frameworkRoot,
    "nodics.accelerators/modules/waste/modules/eWaste/src/service", file));
  const listing = owner("defaultEWasteListingHandoffService");
  const digital = owner("defaultEWasteDigitalSaleService");
  const previous = { CONFIG: global.CONFIG, SERVICE: global.SERVICE };
  t.after(() => Object.assign(global, previous));
  global.CONFIG = { get: key => selected.waste[key] };
  let binding = circaMarketplace;
  global.SERVICE = {
    DefaultEWasteExperienceService: owner("defaultEWasteExperienceService"),
    DefaultEWasteMarketplaceService: owner("defaultEWasteMarketplaceService"),
    DefaultWastePersistenceService: {
      context: ({ tenant }) => ({ tenant }),
      fail: require(path.join(frameworkRoot,
        "nodics.waste/modules/wasteCore/src/service/defaultWastePersistenceService")).fail,
    },
    DefaultEWasteMarketplaceBindingService: {
      get: async ({ tenant, query }) => {
        assert.deepEqual(query, { code: "CIRCA_EWASTE", tenant });
        const result = tenant === "default" ? [binding] : [];
        return { code: "SUC_FIND_00000", count: result.length, result };
      },
    },
  };
  const denied = { code: "ERR_EWASTE_LISTING_OWNER_UNAVAILABLE" };
  const authority = { tenant: "default", authData: { tenant: "default", enterpriseCode: "GREENPERKS_RETAIL" } };
  const scope = await digital.saleIntegration(authority);
  assert.deepEqual(scope, { storeCode: "circaMainStore", enabled: null, qualified: null });
  await assert.rejects(listing.marketplaceStore({ tenant: "default" }), denied);
  binding = { ...circaMarketplace, ...circaMarketplaceOperationPolicy };
  assert.equal(await listing.marketplaceStore({ tenant: "default" }), "circaMainStore");
  assert.deepEqual(await digital.saleIntegration(authority), {
    storeCode: "circaMainStore", enabled: true, qualified: true,
  });
  await assert.rejects(listing.marketplaceStore({ tenant: "FOREIGN" }), denied);
  assert.deepEqual(await digital.saleIntegration({ tenant: "FOREIGN" }), {
    storeCode: null, enabled: null, qualified: null,
  });
  for (const server of ["commerceServer", "commerceStagedServer", "platformServer"]) {
    const runtime = loadRuntime(server, "kickoffLocal");
    assert.notEqual(runtime.eWaste?.marketplace?.listingHandoff?.enabled, true);
  }
});

for (const [server, remoteModule] of [
  ["platformServer", "commsApi"],
  ["commerceStagedServer", "eWaste"],
  ["wasteServer", "pricing"],
]) {
  test(`${server} retains approved remote scope and denies additions to frozen tenant scope`, () => {
    const runtime = loadRuntime(server, "kickoffLocal");
    const owner = require(
      path.join(
        frameworkRoot,
        "nodics.platform/modules/profile/src/service/enterprise/defaultEnterpriseTenantProvisioningService",
      ),
    );
    const identity = localRuntimeIdentity(server);
    const activeModules = activeModuleNames(runtime);
    assert.deepEqual(runtime.runtimeIdentity, identity);
    assert.ok(identity.remoteModules.includes(remoteModule));
    assert.equal(activeModules.includes(remoteModule), false);
    assert.deepEqual(
      runtime.profile.tenantProvisioning.runtimeRemoteModuleExtensions,
      activeModules.includes("profile") ? [] : undefined,
    );
    const modules = [...new Set([...activeModules, ...identity.remoteModules])];
    const original = Object.freeze([...modules]);
    const older = Object.freeze(original.filter(name => name !== remoteModule));
    const scope = Object.freeze({
      projectCode: identity.projectCode,
      environmentCode: identity.environmentCode,
      serverCode: identity.serverCode,
      instanceCode: identity.instanceCode,
      modules: Object.freeze(modules),
    });

    const previous = Object.fromEntries(
      ["SERVICE", "NODICS", "CLASSES"].map(key => [key, global[key]]),
    );
    global.CLASSES = { NodicsError: FixtureNodicsError };
    global.NODICS = {
      getEnvironmentName: () => identity.projectCode,
      getSelectedEnvironmentName: () => identity.environmentCode,
    };
    let deploymentReads = 0;
    global.SERVICE = {
      DefaultMandatoryIdentityBootstrapService: {
        isRuntimeDeploymentBootstrapEnabled: () => true,
        getProjectRoot: () => path.resolve(__dirname, ".."),
        readResolvedRuntimeDeployment: selection => {
          assert.equal(selection.serverCode, server);
          deploymentReads++;
          return { properties: runtime, modules: activeModules };
        },
      },
    };
    try {
      owner.assertRuntimeRemoteModuleExtensions(scope, original);
      assert.equal(deploymentReads, 0, "An unchanged ceiling needs no extension");
      assert.throws(
        () => owner.assertRuntimeRemoteModuleExtensions(scope, older),
        { code: "ERR_PROFILE_TENANT_PROVISIONING_HELD" },
      );
      assert.throws(
        () => owner.assertRuntimeRemoteModuleExtensions(
          { ...scope, modules: [...modules, "unapprovedModule"] },
          original,
        ),
        { code: "ERR_PROFILE_TENANT_PROVISIONING_HELD" },
      );
      assert.equal(deploymentReads, 2);
    } finally {
      for (const [key, value] of Object.entries(previous))
        if (value === undefined) delete global[key];
        else global[key] = value;
    }
  });
}

test("Local Pricing writer approvals retain exact qualified Staged/Online identities and deny Waste", async () => {
  const staged = loadRuntime("commerceStagedServer", "kickoffLocal"),
    online = selected.commerce;
  const owner = require(
    path.join(
      frameworkRoot,
      "nodics.commerce/modules/baseCommerce/modules/pricing/src/service/defaultPricingPublicationService",
    ),
  );
  const sourceReadiness = require(path.join(frameworkRoot,
    "nodics.foundation/modules/nPublish/src/service/defaultPublicationSourceReadinessService"));
  const routerExposure = require(path.join(frameworkRoot,
    "nodics.foundation/modules/nRouter/src/service/request/defaultRequestHandlerPipelineService"));
  const caller = (runtime, serverCode) => ({
    tenant: runtime.defaultTenant,
    principalEnterpriseCode: runtime.defaultEnterprise,
    serviceId: "apiAdmin",
    projectCode: startup.resolveProjectCode(path.resolve(__dirname, "..")),
    environmentCode: "kickoffLocal",
    serverCode,
    instanceCode: runtime.runtimeIdentity.instanceCode,
    assignmentCode: bootstrap.runtimeDeploymentGrantCode(
      "kickoffLocal",
      serverCode,
    ),
  });
  const previous = Object.fromEntries(
    ["CONFIG", "SERVICE"].map((key) => [key, global[key]]),
  );
  try {
    for (const [
      runtime,
      bindingKey,
      connectionName,
      publication,
      admittedRuntime,
      admittedServer,
      operations,
    ] of [
      [
        online,
        "sourceAuthority",
        "commerceStaged",
        "STAGED",
        staged,
        "commerceStagedServer",
        ["prepare", "activate", "reconcile"],
      ],
      [
        staged,
        "target",
        "commerce",
        "OPERATIONAL",
        online,
        "commerceServer",
        ["authorize"],
      ],
    ]) {
      const expected = caller(admittedRuntime, admittedServer),
        binding = runtime.pricing.publication[bindingKey];
      const section = bindingKey === "sourceAuthority" ? "commerceReceiverApprovals" : "commerceStagedReceiverApprovals";
      const scope = bindingKey === "sourceAuthority" ? "publicationSource" : "publicationTarget";
      const entries = reviewedReceiverApproval(section).policies.find(item => item.scopeCode === scope).entries;
      assert.deepEqual(entries, [expected]);
      assert.equal(binding.moduleName, "pricing");
      assert.equal(binding.connectionName, null);
      assert.equal(Object.hasOwn(binding, "connectionType"), false);
      assert.equal(binding.nodeId, undefined);
      assert.equal(binding.publication, publication);
      assert.equal(binding.callers, undefined);
      let settings = structuredClone(runtime);
      let retained = entries;
      global.CONFIG = { get: (key) => settings[key] };
      global.SERVICE = {
        DefaultPublicationSourceReadinessService: sourceReadiness,
        DefaultRequestHandlerPipelineService: routerExposure,
        DefaultModuleService: { isLocalModuleActive: moduleName => activeModuleNames(runtime).includes(moduleName) },
        DefaultServiceTokenService: {
          requireRuntimePrincipal: (request, moduleName) => {
            assert.equal(moduleName, "pricing");
            return request.authData;
          },
        },
        DefaultDeploymentModuleOwnershipService: {
          staticModuleReceiver: (moduleName, selector) => moduleName === "pricing" && selector.publication === publication
            ? { connectionName, projectCode: expected.projectCode, environment: expected.environmentCode, server: expected.serverCode }
            : undefined,
        },
        DefaultRuntimeReceiverApprovalService: {
          open: async (_request, moduleName, scopeCode) => {
            assert.equal(moduleName, "pricing");
            assert.equal(scopeCode, scope);
            return { entries: structuredClone(retained) };
          },
          assertCurrent: async (proof) => assert.deepEqual(proof.entries, retained),
        },
      };
      const request = (pin) => ({
        tenant: pin.tenant,
        authData: {
          principalType: "service",
          tenant: pin.tenant,
          entCode: pin.principalEnterpriseCode,
          serviceId: pin.serviceId,
          runtimeInstanceId: pin.instanceCode,
          runtimeScope: Object.fromEntries(
            [
              "projectCode",
              "environmentCode",
              "serverCode",
              "instanceCode",
              "assignmentCode",
            ].map((key) => [key, pin[key]]),
          ),
        },
      });
      for (const operation of operations) {
        const check = await owner.requirePublicationCaller(request(expected), operation);
        await check();
        await assert.rejects(owner.requirePublicationCaller(request(caller(selected.waste, "wasteServer")), operation));
        for (const key of Object.keys(expected))
          await assert.rejects(owner.requirePublicationCaller(request({ ...expected, [key]: "different" }), operation), undefined, key);
        settings.pricing.publication[bindingKey].publication =
          publication === "STAGED" ? "OPERATIONAL" : "STAGED";
        await assert.rejects(check(), "Reversed publication authority must fail closed");
        settings = structuredClone(runtime);
        retained = [];
        await assert.rejects(check(), "Equivalent transport without its governed writer approval must fail closed");
        retained = entries;
      }
    }
  } finally {
    for (const [key, value] of Object.entries(previous))
      if (value === undefined) delete global[key];
      else global[key] = value;
  }
});


test("Local Bidding Circa merchant and exact policy match the retained Operational receipt", () => {
  const stores = require("../modules/circa.ewaste/data/sample-v001/store/records/circaStoreData");
  const store = Object.values(stores).find(row => row.code === "circaMainStore");
  const { auctionStorePolicy: release } = require("./evidence/owner-sample-replay/axis-administration/kickoffCore/data/manifest.json").sections;
  const selection = require("./evidence/owner-sample-replay/axis-administration/kickoffCore/data/sample-v001/bidding/records/auctionStorePolicy.json");
  assert.equal(release.selectionPolicy, "EXPLICIT");
  assert.equal(release.destinationRole, "COMMERCE");
  assert.equal(selection.tenant, store.tenant);
  assert.deepEqual(selection.stores, [{
    storeCode: store.code,
    enterpriseCode: store.enterpriseRef.code,
    currency: "POINTS",
    orderCodePrefix: "CIRCA_ORDER_BID_",
    allowOwnerReference: true,
    taxRootCode: "circaSamplePointsPolicy",
  }]);
  assert.equal(selected.commerce.bidding.stores?.[store.code], undefined);
});

test("Bidding negotiation Sample augments the exact approved Store without replacing its original", async t => {
  const keys = ["NODICS", "CONFIG", "SERVICE", "CLASSES", "_", "UTILS"];
  const before = Object.fromEntries(keys.map(key => [key, global[key]]));
  t.after(() => {
    for (const key of keys) {
      if (before[key] === undefined) delete global[key];
      else global[key] = before[key];
    }
  });
  const projection = require(path.join(frameworkRoot,
    "nodics.foundation/modules/nConfig/src/service/defaultDeploymentConfigurationProjectionService"));
  await projection.resolve({
    projectRoot: path.resolve(__dirname, ".."), frameworkRoot, environment: "kickoffLocal", server: "commerceServer",
  });
  const importer = SERVICE.DefaultDataReleaseService;
  const historicalKeys = ["auctionStorePolicy", "auctionNegotiationTerms"];
  assert(!importer.discoverReleases("sample").some(item => item.moduleName === "kickoffCore" && historicalKeys.includes(item.sectionCode)));
  const folder = path.resolve(__dirname, "evidence/owner-sample-replay/axis-administration/kickoffCore");
  const file = path.join(folder, "data/manifest.json");
  const sourceModule = NODICS.getRawModule("kickoffCore");
  const releases = historicalKeys.map(key => importer.inspectManifest({ ...sourceModule, path: folder }, "sample",
    file, require(file).sections[key], key, true));
  // Inspect both archived receipts without presenting either as an active import source.
  for (const release of releases) {
    assert.equal(importer.validateDestination(release), true);
    assert.throws(() => importer.discoverManifestRelease(release, "sample"), { code: "ERR_IMP_00004" });
  }
  t.mock.method(importer, "readContributionPayload", async (contribution, installer, name) => {
    const pinned = releases.find(item => item.releaseCode === contribution.releaseCode);
    assert.deepEqual(contribution, pinned);
    assert.equal(installer, pinned.installer);
    const section = require(file).sections[pinned.sectionCode];
    const [[member, digest]] = Object.entries(section.files);
    assert.equal(path.basename(member), name);
    const bytes = readFileSync(path.join(folder, "data", member));
    assert.equal(createHash("sha256").update(bytes).digest("hex"), digest);
    assert.equal(importer.releaseFileChecksum(section.files, section.prerequisites || []), pinned.checksum);
    return JSON.parse(bytes);
  });
  const original = releases.find(release => release.releaseCode === "kickoffCore:auctionStorePolicy");
  const addition = releases.find(release => release.releaseCode === "kickoffCore:auctionNegotiationTerms");
  assert.equal(addition.destinationRole, "COMMERCE");
  assert.equal(addition.selectionPolicy, "EXPLICIT");
  const selection = await importer.readContributionPayload(original, original.installer, "auctionStorePolicy.json");
  const source = Object.fromEntries(["moduleName", "releaseCode", "version", "checksum"].map(key => [key, original[key]]));
  const base = { code: "auctionStores", tenant: selection.tenant, active: true, stores: selection.stores, source };
  const owner = SERVICE.DefaultBiddingStorePolicyService, rows = new Map([[base.code, structuredClone(base)]]);
  Object.assign(SERVICE, {
    DefaultIdentityGovernanceService: { getSystemAuthData: () => ({ principalType: "service", isSystem: true }) },
    DefaultSecuredRequestPipelineService: {
      hasPlatformFullAccess: input => input.authData.loginId === "reviewer",
      getAuthorizationView(request) {
          return { permissions: this.getGrantedPermissions(request), platform: this.hasPlatformFullAccess(request) };
      },
      getGrantedPermissions: input => input.authData.permissions,
      isPermissionGranted: (permission, granted) => granted.includes(permission),
    },
    DefaultStoreContextService: { resolveMerchantStore: async (input, enterpriseCode) => ({
      code: input.storeCode, enterpriseCode, revision: 1,
    }) },
    DefaultBiddingStoreSelectionService: {
      get: async input => {
        owner.selectionRead(input);
        assert.equal(input.tenant, selection.tenant);
        return { code: "SUC_FIND_00000", result: [], count: 0 };
      },
    },
    DefaultBiddingAuctionStorePolicyService: {
      get: async ({ tenant, query }) => {
        const row = rows.get(query.code);
        const result = row?.tenant === tenant ? [structuredClone(row)] : [];
        return { code: "SUC_FIND_00000", result, count: result.length };
      },
      save: async input => {
        owner.guardSave(input);
        assert(!rows.has(input.model.code));
        const stored = { ...structuredClone(input.model), _id: input.model.code };
        rows.set(stored.code, stored);
        return { code: "SUC_SAVE_00000", result: structuredClone(stored) };
      },
    },
  });
  const input = {
    tenant: selection.tenant, contribution: addition,
    authData: { tenant: selection.tenant, principalType: "human", tokenType: "access", loginId: "reviewer",
      entCode: "default", permissions: ["import.sample.run", "commerce.bid.manage"] },
  };
  await assert.rejects(owner.preflightContribution({ ...input, tenant: "another" }));
  await assert.rejects(owner.preflightContribution({ ...input, authData: { ...input.authData, permissions: ["import.sample.run"] } }));
  const code = selection.stores[0].storeCode;
  assert.equal((await owner.stores(input))[code].negotiation, undefined);
  assert.equal((await owner.preflightContribution(input)).data.status, "READY");
  assert.equal((await owner.installContribution(input)).data.status, "INSTALLED");
  assert.equal((await owner.installContribution(input)).data.status, "CURRENT");
  assert.deepEqual(rows.get(base.code), base);
  const expected = await importer.readContributionPayload(addition, addition.installer, "auctionStorePolicy.json");
  assert.equal(expected.baseChecksum, original.checksum);
  assert.deepEqual((await owner.stores(input))[code].negotiation, expected.stores[0].negotiation);
  const authored = require("../envs/kickoffLocal/commerceServer/config/properties").bidding || {};
  const defaults = require(path.join(frameworkRoot, "nodics.commerce/modules/bidding/config/properties")).bidding;
  for (const key of ["amountScale", "maximumAmount", "policyVersion"]) {
    assert.equal(Object.hasOwn(authored, key), false);
    assert.equal(selected.commerce.bidding[key], defaults[key]);
  }
  rows.get(base.code).source.checksum = "a".repeat(64);
  await assert.rejects(owner.stores(input), /unavailable or changed/);
});
