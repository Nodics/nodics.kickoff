/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @override Extend the owner’s test scenarios with project-specific cases and retain the existing assertions.
 * @module test/circaEndToEndAcceptanceCoordinator
 * @description Verifies the project-only Circa coordinator's consent, evidence and ownership boundaries.
 * @layer test
 * @owner nodics.kickoff
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import {
  ACCEPTANCE_STATUSES,
  CIRCA_SCENARIOS,
  OWNER_OPERATIONS,
  executeOwnerOperation,
  helpText,
  main,
  parseArguments,
  redactText,
  resolveExecutionRoots,
  runCircaEndToEndAcceptance,
} from "../scripts/acceptance/defaultProjectCircaEndToEndAcceptanceService.mjs";
import { inspectCircaDigitalBundlePublicationPrerequisite } from "../scripts/acceptance/prerequisites/circaDigitalBundlePublicationPrerequisite.mjs";
import { restartCircaCommunicationRuntime } from "../scripts/acceptance/adapters/circaCommunicationRuntimeRestartAdapter.mjs";

const roots = { projectRoot: "/project", frameworkRoot: "/framework" };
const require = createRequire(import.meta.url);

test("the coordinator and its adapters honor a Framework root relative to the selected project", async t => {
  const project = fs.mkdtempSync(path.join(os.tmpdir(), "circa-selected-framework-"));
  t.after(() => fs.rmSync(project, { recursive: true, force: true }));
  const selected = path.join(project, "selected");
  fs.mkdirSync(path.join(selected, "nodics.foundation"), { recursive: true });
  fs.writeFileSync(path.join(selected, "package.json"), JSON.stringify({ name: "nodics.ai" }));
  fs.writeFileSync(path.join(selected, "nodics.foundation/package.json"), JSON.stringify({ name: "nodics.foundation" }));
  const environment = { NODICS_PROJECT_ROOT: project, NODICS_FRAMEWORK_ROOT: "selected" };
  const roots = resolveExecutionRoots(environment);
  assert.deepEqual(roots, { projectRoot: project, frameworkRoot: selected });

  // Neither owner module is installed in this selected checkout.
  const missingSelectedOwner = error =>
    error.code === "ERR_MODULE_NOT_FOUND" && error.message.includes(selected);
  const { advanceRepublish } = await import("../scripts/acceptance/adapters/circaBiddingRepublishAdapter.mjs");
  await assert.rejects(advanceRepublish({}, { environment }), missingSelectedOwner);
  await assert.rejects(restartCircaCommunicationRuntime(roots), missingSelectedOwner);
});

const projectRoot = fileURLToPath(new URL("..", import.meta.url));
const frameworkRoot = require("./helpers/configuration").frameworkRoot;
const foundationRoot = path.join(frameworkRoot, "nodics.foundation");
const sourceRoots = { projectRoot, frameworkRoot };

test("dry run covers E01-E17 without executing owner operations", async () => {
  let calls = 0;
  const parsed = parseArguments([]);
  const report = await runCircaEndToEndAcceptance(parsed, {
    roots,
    executeOperation: async () => {
      calls += 1;
    },
  });
  assert.deepEqual(parsed.scenarios, Object.keys(CIRCA_SCENARIOS));
  assert.equal(calls, 0);
  assert.equal(report.environment, "kickoffLocal");
  assert.equal(report.mode, "DRY_RUN");
  assert.deepEqual(new Set(report.operations.map(row => row.code)), new Set(Object.keys(OWNER_OPERATIONS)));
  assert.equal(report.operations.length, 25);
  assert(!Object.values(OWNER_OPERATIONS).some(operation => operation.sourcePrerequisite));
  assert.equal(report.summary[ACCEPTANCE_STATUSES.NOT_RUN], 17);
  assert(
    report.operations.every(
      (operation) => operation.status === ACCEPTANCE_STATUSES.NOT_RUN,
    ),
  );
});

test("help is inert and documents execute plus per-operation approval", async () => {
  let calls = 0;
  const result = await main(["--help"], {
    roots,
    executeOperation: async () => {
      calls += 1;
    },
  });
  assert.equal(result.exitCode, 0);
  assert.match(result.help, /--execute/);
  assert.match(result.help, /--approve=<operation>/);
  assert.match(helpText(), /E12/);
  assert.match(helpText(), /E11 is report-only/);
  assert.doesNotMatch(helpText(), /Scenarios with owner operations: .*E11|profile-runtime-grant-observation/);
  assert.match(helpText(), /separately approved topology restart/);
  assert.equal(calls, 0);
});

function createIsolatedProfileProject(t) {
  const temporaryRoot = fs.realpathSync(fs.mkdtempSync(
    path.join(os.tmpdir(), "circa-selected-profile-"),
  ));
  t.after(() => fs.rmSync(temporaryRoot, { recursive: true, force: true }));
  fs.mkdirSync(path.join(temporaryRoot, "test/fixtures"), { recursive: true });
  // Run the real projection on isolated copies of the declared module graph.
  // Only the release manifests and recipes are needed outside the Circa source pack.
  fs.copyFileSync(path.join(projectRoot, "package.json"), path.join(temporaryRoot, "package.json"));
  const projectionFiles = new Set(["package.json", "nodics.js", "properties.js", "manifest.json", "recipe.json"]);
  for (const folder of ["config", "envs", "modules"]) {
    fs.cpSync(path.join(projectRoot, folder), path.join(temporaryRoot, folder), {
      recursive: true,
      filter(source) {
        const name = path.basename(source);
        if (name.startsWith(".") || ["node_modules", "generated", "gen", "llm", "test"].includes(name)) return false;
        return fs.lstatSync(source).isDirectory() || projectionFiles.has(name);
      },
    });
  }
  return temporaryRoot;
}

test("read-only Commerce scenarios use selected fixtures and retain the owner verdict", async t => {
  const { frameworkRoot } = require("./helpers/configuration.js");
  const isolated = createIsolatedProfileProject(t);
  const configuration = {
    environment: "kickoffLocal",
    topology: { groups: { backends: [{ server: "commerceServer", role: "COMMERCE" }] } },
  };
  const operations = ["commerce-search-ranking", "commercial-agreement"];
  const args = parseArguments([
    "--execute", "--run-id=read-only-profile-check", "--scenario=E10,E14",
    ...operations.map(code => "--approve=" + code),
  ]);
  const calls = [];
  const inspect = () => runCircaEndToEndAcceptance(args, {
    roots: { projectRoot: isolated, frameworkRoot, configuration },
    executeOperation: async operation => {
      calls.push(operation.command);
      return { exitCode: 1, stderr: "Owner evidence is missing" };
    },
  });
  const missing = await inspect();
  for (const row of missing.operations) {
    assert.equal(row.status, ACCEPTANCE_STATUSES.BLOCKED);
    assert.equal(row.reason, "ACCEPTANCE_PROFILE_REQUIRED");
    assert.deepEqual(Object.keys(row.prerequisiteEvidence), ["profile"]);
  }
  assert.deepEqual(calls, []);

  fs.writeFileSync(path.join(isolated, "test/fixtures/acceptance.json"),
    JSON.stringify({ circaCommerceSearchRanking: { contractVersion: 1 } }));
  const selected = await inspect();
  assert.deepEqual(calls, ["acceptance:commerce-search-ranking"]);
  assert.deepEqual(selected.scenarios.map(row => row.status),
    [ACCEPTANCE_STATUSES.FAIL, ACCEPTANCE_STATUSES.BLOCKED]);
});

test("execution requires a stable run id and validates scenario and approval names", () => {
  assert.throws(
    () => parseArguments(["--execute"]),
    /requires a stable --run-id/,
  );
  assert.throws(
    () => parseArguments(["--scenario=E18"]),
    /Unknown Circa E2E scenario/,
  );
  assert.throws(
    () => parseArguments(["--approve=made-up"]),
    /Unknown Circa owner operation approval/,
  );
  assert.throws(
    () => parseArguments(["--token=secret"]),
    /Unknown Circa E2E coordinator option/,
  );
});

test("unapproved operations stay blocked and are never invoked", async () => {
  let calls = 0;
  const report = await runCircaEndToEndAcceptance(
    parseArguments(["--execute", "--run-id=run-1", "--scenario=E01"]),
    {
      roots,
      executeOperation: async () => {
        calls += 1;
      },
    },
  );
  assert.equal(calls, 0);
  assert.equal(report.operations[0].status, ACCEPTANCE_STATUSES.BLOCKED);
  assert.equal(report.scenarios[0].status, ACCEPTANCE_STATUSES.BLOCKED);
});

test("owner execution delegates through the framework bridge with kickoffLocal correlation", () => {
  let invocation;
  const result = executeOwnerOperation(
    OWNER_OPERATIONS["waste-backoffice-observation"],
    {
      projectRoot: "/project",
      frameworkRoot: "/framework",
      runId: "run-bridge",
      operationKey: "operation-key",
    },
    (command, args, options) => {
      invocation = { command, args, options };
      return { status: 0, stdout: "pass", stderr: "" };
    },
  );
  assert.equal(result.exitCode, 0);
  assert.equal(invocation.command, process.execPath);
  assert.deepEqual(invocation.args, [
    "/framework/nodics.foundation/modules/nTooling/bin/nodics-project.js",
    "project:run",
    "acceptance:waste-backoffice",
  ]);
  assert.equal(invocation.options.cwd, "/project");
  assert.equal(invocation.options.env.ENV, "kickoffLocal");
  assert.equal(invocation.options.env.NODICS_ENVIRONMENT, "kickoffLocal");
  assert.equal(
    invocation.options.env.NODICS_ACCEPTANCE_COORDINATOR_OPERATION_KEY,
    "operation-key",
  );
});

test("Circa publication delegates to Product with the named project-owned acceptance profile", () => {
  let invocation;
  executeOwnerOperation(
    OWNER_OPERATIONS["commerce-publication"],
    {
      projectRoot: "/project",
      frameworkRoot: "/framework",
      runId: "run-publication",
      operationKey: "publication-operation-key",
    },
    (command, args, options) => {
      invocation = { command, args, options };
      return { status: 0, stdout: "pass", stderr: "" };
    },
  );
  assert.deepEqual(invocation.args, [
    "/framework/nodics.foundation/modules/nTooling/bin/nodics-project.js",
    "project:run",
    "acceptance:commerce-publication",
    "--execute",
    "--approve-publications",
    "--acceptance=circaCommercePublication",
  ]);
});

test("Circa checkout delegates to Loyalty with the named project-owned acceptance profile", () => {
  assert.deepEqual(CIRCA_SCENARIOS.E05.operations, ["loyalty-reward-checkout", "digital-fixed-bundle-sale"]);
  assert.throws(() => parseArguments(["--scenario=E05", "--approve=commerce-journey"]),
    /Unknown Circa owner operation approval/);
  let invocation;
  executeOwnerOperation(
    OWNER_OPERATIONS["loyalty-reward-checkout"],
    {
      projectRoot: "/project",
      frameworkRoot: "/framework",
      runId: "run-loyalty-checkout",
      operationKey: "loyalty-checkout-operation-key",
    },
    (command, args, options) => {
      invocation = { command, args, options };
      return { status: 0, stdout: "pass", stderr: "" };
    },
  );
  assert.deepEqual(invocation.args, [
    "/framework/nodics.foundation/modules/nTooling/bin/nodics-project.js",
    "project:run",
    "acceptance:loyalty-reward-checkout",
    "--execute",
    "--acceptance=circaLoyaltyRewardCheckout",
  ]);
});

test("new Circa owner operations retain project selections outside framework defaults", () => {
  assert.deepEqual(OWNER_OPERATIONS["enterprise-actor-owner"].arguments, [
    "--execute",
    "--selection=scripts/acceptance/fixtures/circa-enterprise-actor-owner.json",
  ]);
  assert.equal(
    OWNER_OPERATIONS["enterprise-actor-owner"].command,
    "acceptance:enterprise-actor-owner",
  );
  assert.equal(
    OWNER_OPERATIONS["enterprise-actor-owner"].mutation,
    "OWNER_API_WRITE",
  );
  assert.deepEqual(OWNER_OPERATIONS["loyalty-participant-transfer"].arguments, [
    "--execute",
    "--selection=scripts/acceptance/fixtures/circa-loyalty-participant-transfer.json",
  ]);
  assert.deepEqual(OWNER_OPERATIONS["bidding-auction"].arguments, [
    "--execute",
    "--selection=scripts/acceptance/fixtures/circa-bidding-auction.json",
    "--republish-adapter=scripts/acceptance/adapters/circaBiddingRepublishAdapter.mjs",
  ]);
  assert.equal(
    OWNER_OPERATIONS["digital-whole-bundle-gift"].command,
    "acceptance:digital-whole-bundle-gift",
  );
  assert.equal(
    OWNER_OPERATIONS["digital-fixed-bundle-sale"].command,
    "acceptance:digital-fixed-bundle-sale",
  );
  assert.deepEqual(OWNER_OPERATIONS["digital-bundle-publication"].arguments, [
    "--execute",
    "--acceptance=circaDigitalBundlePublication",
  ]);
  assert.equal(
    OWNER_OPERATIONS["commerce-search-ranking"].mutation,
    "READ_ONLY",
  );
  assert.equal(OWNER_OPERATIONS["commercial-agreement"].mutation, "READ_ONLY");
  assert.deepEqual(OWNER_OPERATIONS["coupon-offer-lifecycle"].arguments, [
    "--execute",
    "--acceptance=circaCouponOfferLifecycle",
  ]);
  assert.deepEqual(
    OWNER_OPERATIONS["coupon-catalogue-availability"].arguments,
    ["--execute", "--acceptance=circaCouponCatalogueAvailability"],
  );
  assert.equal(
    OWNER_OPERATIONS["coupon-offer-lifecycle"].mutation,
    "OWNER_API_WRITE",
  );
  assert.equal(
    OWNER_OPERATIONS["coupon-catalogue-availability"].mutation,
    "READ_ONLY",
  );
  assert.deepEqual(OWNER_OPERATIONS["coupon-acquisition"].arguments, [
    "--execute",
    "--acceptance=circaCouponAcquisition",
  ]);
  assert.deepEqual(OWNER_OPERATIONS["coupon-redemption"].arguments, [
    "--execute",
    "--acceptance=circaCouponRedemption",
  ]);
  assert.equal(
    OWNER_OPERATIONS["coupon-acquisition"].command,
    "acceptance:coupon-acquisition",
  );
  assert.equal(
    OWNER_OPERATIONS["coupon-redemption"].command,
    "acceptance:coupon-redemption",
  );
  assert.equal(
    OWNER_OPERATIONS["coupon-acquisition"].mutation,
    "OWNER_API_WRITE",
  );
  assert.equal(
    OWNER_OPERATIONS["coupon-redemption"].mutation,
    "OWNER_API_WRITE",
  );
});

test("E12 composes Digital, Cron and Communication in owner-contract order", () => {
  assert.deepEqual(CIRCA_SCENARIOS.E12.operations, [
    "digital-coupon-reminder-source",
    "coupon-reminder-cron-execution",
    "coupon-reminder-communication-exercise",
    "coupon-reminder-communication-restart",
    "coupon-reminder-communication-inspect",
  ]);
  assert.deepEqual(
    OWNER_OPERATIONS["coupon-reminder-cron-execution"].arguments,
    ["--execute", "--acceptance=circaCouponExpiryReminderCron"],
  );
  assert.deepEqual(
    OWNER_OPERATIONS["coupon-reminder-communication-exercise"].arguments,
    [
      "--execute",
      "--acceptance=circaCouponExpiryReminderCommunication",
      "--phase=exercise",
    ],
  );
  assert.equal(
    OWNER_OPERATIONS["coupon-reminder-communication-restart"].adapter,
    "scripts/acceptance/adapters/circaCommunicationRuntimeRestartAdapter.mjs",
  );
  assert.deepEqual(
    OWNER_OPERATIONS["coupon-reminder-communication-inspect"].arguments,
    [
      "--execute",
      "--acceptance=circaCouponExpiryReminderCommunication",
      "--phase=inspect",
    ],
  );
});

test("E12 owner commands resolve from their framework modules", () => {
  const commands = require(
    path.join(
      foundationRoot,
      "modules/nTooling/src/service/command/defaultProjectCommandService",
    ),
  ).resolveCommands(projectRoot);
  for (const command of [
    "acceptance:digital-coupon-reminder-source",
    "acceptance:cronjob-execution",
    "acceptance:communication-source-delivery",
  ]) {
    assert.equal(commands[command].type, "frameworkCommand", command);
    assert.equal(commands[command].home, "project", command);
    assert.equal(commands[command].command, command);
  }
});

test("E17 composes the canonical nTooling recovery coordinator after baseline evidence", () => {
  assert.deepEqual(CIRCA_SCENARIOS.E17.operations, [
    "capability-registry",
    "functional-journey",
    "write-recovery-resilience",
  ]);
  const operation = OWNER_OPERATIONS["write-recovery-resilience"];
  assert.equal(operation.command, "acceptance:write-recovery-resilience");
  assert.equal(operation.prerequisite, "write-recovery-resilience");
  assert.equal(operation.approvedOperations, undefined);
  assert.deepEqual(operation.arguments, [
    "--execute",
    "--selection=scripts/acceptance/fixtures/circa-write-recovery-resilience.json",
    "--run-id={runId}",
  ]);
});

test("E17 owner command resolves from nTooling and receives the stable coordinator run id", () => {
  const commands = require(
    path.join(
      foundationRoot,
      "modules/nTooling/src/service/command/defaultProjectCommandService",
    ),
  ).resolveCommands(projectRoot);
  assert.equal(
    commands["acceptance:write-recovery-resilience"].type,
    "frameworkCommand",
  );
  assert.equal(
    commands["acceptance:write-recovery-resilience"].home,
    "project",
  );

  let invocation;
  executeOwnerOperation(
    OWNER_OPERATIONS["write-recovery-resilience"],
    {
      projectRoot: "/project",
      frameworkRoot: "/framework",
      runId: "circa-e17-run",
      operationKey: "coordinator-key",
    },
    (command, args, options) => {
      invocation = { command, args, options };
      return { status: 0, stdout: "pass", stderr: "" };
    },
  );
  assert.deepEqual(invocation.args, [
    "/framework/nodics.foundation/modules/nTooling/bin/nodics-project.js",
    "project:run",
    "acceptance:write-recovery-resilience",
    "--execute",
    "--selection=scripts/acceptance/fixtures/circa-write-recovery-resilience.json",
    "--run-id=circa-e17-run",
  ]);
});

test("E17 remains source-blocked without fabricating owner fault contracts or adapters", async () => {
  const { frameworkRoot } = require("./helpers/configuration.js");
  assert.match(CIRCA_SCENARIOS.E17.gap, /all write journeys, session refresh/u);

  const calls = [];
  const report = await runCircaEndToEndAcceptance(
    parseArguments([
      "--execute",
      "--run-id=e17-source-prerequisite",
      "--scenario=E17",
      ...CIRCA_SCENARIOS.E17.operations.map((code) => `--approve=${code}`),
    ]),
    {
      roots: { projectRoot, frameworkRoot },
      executeOperation: async (operation) => {
        calls.push(operation.command);
        return { exitCode: 0, stdout: "owner pass", stderr: "" };
      },
    },
  );
  assert.deepEqual(calls, []);
  assert(
    report.operations
      .slice(0, 2)
      .every(
        (operation) =>
          operation.reason ===
          "Scenario preflight blocked before owner mutation: write-recovery-resilience.",
      ),
  );
  const recovery = report.operations.find(
    (operation) => operation.code === "write-recovery-resilience",
  );
  assert.equal(recovery.status, ACCEPTANCE_STATUSES.BLOCKED);
  const evidence = recovery.prerequisiteEvidence;
  assert.equal(evidence.selectionPresent, false);
  assert.equal(evidence.selectedOperationCount, 0);
  assert.equal(evidence.checkpointAdapterCount, 0);
  assert.equal(evidence.qualifiedOwnerCommandCount, 0);
  assert.equal(evidence.boundedRestartAvailable, true);
  assert.equal(
    recovery.reason,
    "WRITE_RECOVERY_SELECTION_REQUIRED",
  );
  assert.equal(report.scenarios[0].status, ACCEPTANCE_STATUSES.BLOCKED);
});

test("Optional E12 coordinator requires its authored job and profiles despite configured Communication", async () => {
  const { frameworkRoot } = require("./helpers/configuration.js");
  assert.equal(CIRCA_SCENARIOS.E12.gap, null);
  assert(
    CIRCA_SCENARIOS.E12.operations.every(
      (code) =>
        OWNER_OPERATIONS[code].prerequisite ===
        "circa-coupon-reminder-delivery",
    ),
  );

  let calls = 0;
  const report = await runCircaEndToEndAcceptance(
    parseArguments([
      "--execute",
      "--run-id=e12-source-prerequisite",
      "--scenario=E12",
      ...CIRCA_SCENARIOS.E12.operations.map((code) => `--approve=${code}`),
    ]),
    {
      roots: { projectRoot, frameworkRoot },
      executeOperation: async () => {
        calls += 1;
      },
    },
  );
  assert.equal(calls, 0);
  assert(
    report.operations.every(
      (operation) => operation.status === ACCEPTANCE_STATUSES.BLOCKED,
    ),
  );
  assert.equal(
    report.operations[0].reason,
    "COUPON_REMINDER_ACCEPTANCE_PROFILES_REQUIRED",
  );
  assert(
    report.operations.every(
      (operation) =>
        operation.reason === "COUPON_REMINDER_ACCEPTANCE_PROFILES_REQUIRED",
    ),
  );
  const evidence = report.operations[0].prerequisiteEvidence;
  assert.equal(evidence.sourceOnly, true);
  assert.equal(evidence.receiverAdoptionVerified, false);
  assert.equal(evidence.reminderJobCount, 1);
  assert.equal(evidence.digitalConfigured, true);
  assert.equal(evidence.profileConfigured, true);
  assert.equal(evidence.communicationConfigured, true);
  assert.equal(evidence.digitalProfilePresent, false);
  assert.equal(evidence.cronProfilePresent, false);
  assert.equal(evidence.communicationProfilePresent, false);
  assert.equal(report.scenarios[0].status, ACCEPTANCE_STATUSES.BLOCKED);
});

test("E12 restart adapter delegates the restart to canonical topology lifecycle", async () => {
  const events = [];
  let readinessCalls = 0;
  const result = await restartCircaCommunicationRuntime(
    {
      projectRoot,
      frameworkRoot: require("./helpers/configuration.js").frameworkRoot,
      configuration: { topology: { groups: { backends: [
        { code: "platform", role: "PLATFORM", functionalModules: ["profile"] },
        { code: "process", role: "PROCESS", functionalModules: ["commsApi"] },
        { code: "retired", enabled: false, functionalModules: ["commsApi"] },
      ] } } },
      runId: "e12-restart-test",
      operationKey: "e12-restart-operation",
    },
    {
      topology: {},
      assertReady: async () => {
        readinessCalls += 1;
        events.push("ready");
        return [{ code: "platform" }, { code: "process" }];
      },
      stop: async () => {
        events.push("stop");
      },
      start: async () => {
        events.push("start");
        return 12345;
      },
    },
  );
  assert.deepEqual(events, ["ready", "stop", "start", "ready"]);
  assert.equal(readinessCalls, 2);
  assert.equal(result.exitCode, 0);
  assert.deepEqual(JSON.parse(result.stdout), {
    contractVersion: 1,
    state: "PASSED",
    environment: "kickoffLocal",
    restartScope: "kickoffLocal-topology",
    readinessRoles: ["platform", "process"],
    supervisorStarted: true,
  });
});

test("E03 remains source-blocked without a reviewed publication profile", async () => {
  const { frameworkRoot } = require("./helpers/configuration.js");
  assert.match(CIRCA_SCENARIOS.E03.gap, /certificate-only, carbon-only and mixed listings/u);
  assert(CIRCA_SCENARIOS.E03.operations.includes("digital-bundle-publication"));

  const calls = [];
  const report = await runCircaEndToEndAcceptance(
    parseArguments([
      "--execute",
      "--run-id=e03-prerequisite",
      "--scenario=E03",
      ...CIRCA_SCENARIOS.E03.operations.map((code) => `--approve=${code}`),
    ]),
    {
      roots: { projectRoot, frameworkRoot },
      executeOperation: async (operation) => {
        calls.push(operation.command);
        return { exitCode: 0, stdout: "owner pass", stderr: "" };
      },
    },
  );
  assert.deepEqual(
    calls,
    [],
    "a missing late fixture must block the whole scenario before earlier owner writes",
  );
  assert.equal(
    report.operations.find(
      (operation) => operation.code === "digital-bundle-publication",
    )?.status,
    ACCEPTANCE_STATUSES.BLOCKED,
  );
  const digital = report.operations.find(operation => operation.code === "digital-bundle-publication");
  assert.equal(digital.reason, "CIRCA_DIGITAL_BUNDLE_PUBLICATION_PROFILE_REQUIRED");
  const evidence = digital.prerequisiteEvidence;
  assert.equal(evidence.profilePresent, false);
  assert.equal(evidence.certificateRecordCount, 0);
  assert.equal(evidence.realizedCarbonRecordCount, 0);
  assert.equal(report.scenarios[0].status, ACCEPTANCE_STATUSES.BLOCKED);
});

test("publication prerequisites require only selected source components, never fabricate carbon", async (t) => {
  const { frameworkRoot } = require("./helpers/configuration.js");
  const temporaryRoot = createIsolatedProfileProject(t);
  const moduleRoot = path.join(temporaryRoot, "modules/circa.ewaste");
  const receiverFile = path.join(temporaryRoot, "envs/kickoffLocal/commerceServer/config/properties.js");
  const receiverSettings = require(receiverFile);
  fs.writeFileSync(receiverFile, "module.exports = " + JSON.stringify({
    ...receiverSettings,
    digitalCore: { ...receiverSettings.digitalCore, bundles: { maximumComponents: 2 } },
  }) + ";");
  const configuration = {
    environment: "kickoffLocal",
    topology: { groups: { backends: [{ server: "commerceServer", role: "COMMERCE" }] } },
  };
  fs.cpSync(
    path.join(projectRoot, "modules/circa.ewaste/data"),
    path.join(moduleRoot, "data"),
    { recursive: true },
  );
  const selected = {
    contractVersion: 1,
    approvalReference: "isolated-test",
    localDemo: true,
    isolatedPartition: true,
    tenant: "default",
    runCode: "test-publication",
    owner: {
      ownerRef: {
        module: "profile",
        schema: "customer",
        code: "circa-customer",
      },
      enterpriseCode: "participant",
    },
    manifest: {
      idempotencyKey: "manifest-test",
      components: [
        {
          kind: "CERTIFICATE",
          reference: {
            module: "wasteCore",
            schema: "wasteAsset",
            code: "EWA-1042",
          },
          quantity: "1",
          expectedRevision: 0,
        },
      ],
    },
    listing: {
      idempotencyKey: "listing-test",
      listingContextRef: { code: "context", revision: 0 },
      storeEnterpriseCode: "merchant",
      name: "Test",
      categoryCodes: ["category"],
      storeCode: "store",
      saleMode: "FIXED",
      amount: "1",
      currency: "POINTS",
      priceBookCode: "book",
      reward: { programCode: "program", rewardTypeCode: "points", scale: 0 },
      startsAt: null,
      endsAt: null,
    },
  };
  const inspect = async options => {
    fs.writeFileSync(
      path.join(temporaryRoot, "test/fixtures/acceptance.json"),
      JSON.stringify({ circaDigitalBundlePublication: selected }),
    );
    return inspectCircaDigitalBundlePublicationPrerequisite({
      projectRoot: temporaryRoot,
      frameworkRoot,
      configuration,
    }, options);
  };
  const certificateOnly = await inspect();
  assert.equal(certificateOnly.ready, true);
  assert(certificateOnly.evidence.certificateRecordCount > 0);
  assert.equal(certificateOnly.evidence.realizedCarbonRecordCount, 0);
  const certificate = selected.manifest.components[0];
  selected.manifest.components.push(...["EWA-1043", "EWA-1044"].map(code => ({
    ...certificate, reference: { ...certificate.reference, code },
  })));
  assert.equal((await inspect()).reasonCode, "REVIEWED_BUNDLE_PUBLICATION_MANIFEST_REQUIRED");
  selected.manifest.components.splice(1);
  selected.manifest.components[0].reference.code = "missing-certificate";
  assert.equal(
    (await inspect()).reasonCode,
    "CIRCA_CERTIFICATE_OWNER_RECORD_REQUIRED",
  );
  selected.manifest.components = [
    {
      kind: "REALIZED_CARBON",
      reference: {
        module: "wasteCarbon",
        schema: "wasteCarbonLot",
        code: "missing-carbon",
      },
      quantity: "1",
      expectedRevision: 0,
      unitOfMeasure: "KG_CO2E",
    },
  ];
  assert.equal(
    (await inspect()).reasonCode,
    "CIRCA_REALIZED_CARBON_OWNER_RECORD_REQUIRED",
  );
  configuration.topology.groups.backends.push({ server: "wasteServer", functionalModules: ["wasteCarbon"], httpsPort: 8888 });
  const reads = [];
  const options = { execute: true, environment: { NODICS_DIGITAL_BUNDLE_PUBLICATION_PARTICIPANT_TOKEN: "isolated" },
    fetch: async (url, request) => {
      reads.push([String(url), request.headers.Authorization, request.headers.tenant, request.headers["x-enterprise-code"]]);
      return Response.json({ data: { ownerRef: selected.owner.ownerRef, page: 1, total: 1, items: [
        { lotCode: "selected-carbon", revision: 0, state: "REALIZED", synthetic: false, scale: 0, available: "1", unitOfMeasure: "KG_CO2E" },
      ] } });
    } };
  selected.manifest.components[0].reference.code = "selected-carbon";
  assert.equal((await inspect({ ...options, execute: false })).ready, false);
  assert.deepEqual(reads, []);
  const carbonOnly = await inspect(options);
  assert.equal(carbonOnly.ready, true);
  assert.equal(carbonOnly.evidence.certificateRecordCount, 0);
  assert.equal(carbonOnly.evidence.realizedCarbonRecordCount, 1);
  assert.equal(carbonOnly.evidence.registryQualified, false);
  assert.deepEqual(reads, [["https://localhost:8888/nodics/wasteCarbon/v0/carbon/holdings", "Bearer isolated", "default", "participant"]]);
  selected.manifest.components.push({ ...certificate, reference: { ...certificate.reference, code: "EWA-1042" } });
  const mixed = await inspect(options);
  assert.equal(mixed.ready, true);
  assert(mixed.evidence.certificateRecordCount > 0);
  assert.equal(mixed.evidence.realizedCarbonRecordCount, 1);
  selected.manifest.components[0].expectedRevision = 1;
  assert.equal((await inspect(options)).ready, false);
  selected.manifest.components = [];
  assert.equal((await inspect()).ready, false);
});

test("E01 and E08 owner commands resolve from framework modules", () => {
  const commands = require(
    path.join(
      foundationRoot,
      "modules/nTooling/src/service/command/defaultProjectCommandService",
    ),
  ).resolveCommands(projectRoot);
  for (const command of [
    "acceptance:enterprise-actor-owner",
    "acceptance:coupon-offer-lifecycle",
    "acceptance:coupon-catalogue-availability",
  ]) {
    assert.equal(commands[command].type, "frameworkCommand", command);
    assert.equal(commands[command].home, "project", command);
    assert.equal(commands[command].command, command);
  }
});

test("E07 and E09 resolve their exact Checkout Core owner commands", () => {
  const commands = require(
    path.join(
      foundationRoot,
      "modules/nTooling/src/service/command/defaultProjectCommandService",
    ),
  ).resolveCommands(projectRoot);
  for (const command of [
    "acceptance:coupon-acquisition",
    "acceptance:coupon-redemption",
  ]) {
    assert.equal(commands[command].type, "frameworkCommand", command);
    assert.equal(commands[command].home, "project", command);
    assert.equal(commands[command].command, command);
  }
});

test("E01 and E08 use their exact framework owners without claiming absent Circa fixtures", async t => {
  assert.deepEqual(CIRCA_SCENARIOS.E01.operations, ["enterprise-actor-owner"]);
  assert.deepEqual(CIRCA_SCENARIOS.E08.operations, [
    "coupon-offer-lifecycle",
    "coupon-catalogue-availability",
  ]);
  assert.equal(CIRCA_SCENARIOS.E01.gap, null);
  assert.equal(CIRCA_SCENARIOS.E08.gap, null);

  let calls = 0;
  const project = createIsolatedProfileProject(t);
  const configuration = { environment: "kickoffLocal",
    topology: { groups: { backends: [{ server: "commerceServer", role: "COMMERCE" }] } } };
  const inspect = () => runCircaEndToEndAcceptance(
    parseArguments([
      "--execute",
      "--run-id=source-prerequisite-check",
      "--scenario=E01,E08",
      "--approve=enterprise-actor-owner",
      "--approve=coupon-offer-lifecycle",
      "--approve=coupon-catalogue-availability",
    ]),
    {
      roots: { projectRoot: project, frameworkRoot, configuration },
      executeOperation: async () => {
        calls += 1;
      },
    },
  );
  const report = await inspect();
  assert.equal(calls, 0);
  assert(
    report.operations.every(
      (operation) => operation.status === ACCEPTANCE_STATUSES.BLOCKED,
    ),
  );
  assert(
    report.operations.every((operation) =>
      operation.reason === (operation.code === "enterprise-actor-owner"
        ? "OWNER_SELECTION_REQUIRED" : "ACCEPTANCE_PROFILE_REQUIRED"),
    ),
  );
  assert(
    report.scenarios.every(
      (item) => item.status === ACCEPTANCE_STATUSES.BLOCKED,
    ),
  );
  fs.writeFileSync(path.join(project, "test/fixtures/acceptance.json"),
    JSON.stringify({ circaCouponCatalogueAvailability: { contractVersion: 1 } }));
  const selected = await inspect();
  const catalogue = selected.operations.find(operation => operation.code === "coupon-catalogue-availability");
  assert.equal(catalogue.status, ACCEPTANCE_STATUSES.BLOCKED);
  assert.match(catalogue.reason, /Scenario preflight blocked before owner mutation: coupon-offer-lifecycle/);
  assert.equal(calls, 0);
  const pathToSelection = path.join(project, "scripts/acceptance/fixtures/circa-enterprise-actor-owner.json");
  fs.mkdirSync(path.dirname(pathToSelection), { recursive: true });
  fs.writeFileSync(pathToSelection, "{}");
  const invalid = await runCircaEndToEndAcceptance(parseArguments([
    "--execute", "--run-id=invalid-actor", "--scenario=E01", "--approve=enterprise-actor-owner",
  ]), { roots: { projectRoot: project, frameworkRoot }, executeOperation: () => assert.fail("Invalid actor must stay blocked") });
  assert.equal(invalid.operations[0].reason, "OWNER_SELECTION_INVALID");
  fs.writeFileSync(pathToSelection, JSON.stringify({
    contractVersion: 1, approvalReference: "isolated-test", runCode: "isolated-case",
    owner: { tenantCode: "tenant", enterpriseCode: "owner", membershipAssignmentCode: "admin",
      requiredScopes: [{ scopeType: "ENTERPRISE", scopeCode: "owner" }] },
    relatedEnterprise: { enterpriseCode: "related", grantCode: "test-grant", sourceEnterpriseCode: "owner" },
    unrelatedEnterpriseCode: "other", foreignTenantCode: "foreign",
    revocation: { assignmentCode: "disposable", enterpriseCode: "owner", revision: 1, operationId: "isolated_test_revoke_001" },
  }));
  const ownerRefusal = await runCircaEndToEndAcceptance(parseArguments([
    "--execute", "--run-id=isolated-actor", "--scenario=E01", "--approve=enterprise-actor-owner",
  ]), { roots: { projectRoot: project, frameworkRoot }, executeOperation: async operation => {
    assert.equal(operation.command, "acceptance:enterprise-actor-owner");
    return { exitCode: 1, stderr: "missing current Profile evidence" };
  } });
  assert.equal(ownerRefusal.scenarios[0].status, "FAIL");
  assert.equal(ownerRefusal.operations[0].stderr, "missing current Profile evidence");
});

test("E04, E05, E07, E09 and E13 check selected profiles before any owner mutation", async () => {
  assert.deepEqual(CIRCA_SCENARIOS.E07.operations, ["coupon-acquisition"]);
  assert.deepEqual(CIRCA_SCENARIOS.E09.operations, ["coupon-redemption"]);
  assert.equal(CIRCA_SCENARIOS.E07.gap, null);
  assert.equal(CIRCA_SCENARIOS.E09.gap, null);

  const properties = require(
    path.join(projectRoot, "modules/circa.ewaste/config/properties.js"),
  );
  assert.equal(properties.tooling?.acceptance?.circaCouponAcquisition, undefined);
  assert.equal(properties.tooling?.acceptance?.circaCouponRedemption, undefined);

  let calls = 0;
  const report = await runCircaEndToEndAcceptance(
    parseArguments([
      "--execute",
      "--run-id=coupon-source-prerequisite",
      "--scenario=E07,E09,E04,E05,E13",
      "--approve=coupon-acquisition",
      "--approve=coupon-redemption",
      "--approve=digital-whole-bundle-gift",
      "--approve=loyalty-reward-checkout",
      "--approve=digital-fixed-bundle-sale",
      "--approve=coupon-acquisition-report",
    ]),
    {
      roots: sourceRoots,
      executeOperation: async () => {
        calls += 1;
      },
    },
  );
  assert.equal(calls, 0);
  assert(
    report.operations.every(
      (operation) => operation.status === ACCEPTANCE_STATUSES.BLOCKED,
    ),
  );
  assert.deepEqual(report.operations.filter(row => row.prerequisiteEvidence).map(row => [row.reason, row.prerequisiteEvidence.profile]), [
    ["ACCEPTANCE_PROFILE_REQUIRED", "circaCouponAcquisition"],
    ["ACCEPTANCE_PROFILE_REQUIRED", "circaCouponRedemption"],
    ["ACCEPTANCE_PROFILE_REQUIRED", "circaDigitalWholeBundleGift"],
    ["ACCEPTANCE_PROFILE_REQUIRED", "circaDigitalFixedBundleSale"],
    ["ACCEPTANCE_PROFILE_REQUIRED", "circaCouponAcquisitionReport"],
  ]);
  assert.match(report.operations.find(row => row.code === "loyalty-reward-checkout").reason,
    /Scenario preflight blocked before owner mutation: digital-fixed-bundle-sale/);
  assert(
    report.scenarios.every(
      (item) => item.status === ACCEPTANCE_STATUSES.BLOCKED,
    ),
  );
});

test("Circa participant transfer fixture selects canonical demo owners and the Loyalty owner contract", async () => {
  const fixture = JSON.parse(
    fs.readFileSync(
      path.join(
        projectRoot,
        "scripts/acceptance/fixtures/circa-loyalty-participant-transfer.json",
      ),
      "utf8",
    ),
  );
  const { frameworkRoot } = require("./helpers/configuration.js");
  const loyaltyRoot = path.join(frameworkRoot, "nodics.loyalty");
  const owner = await import(
    pathToFileURL(
      path.join(
        loyaltyRoot,
        "modules/loyaltyWallet/src/service/acceptance/defaultLoyaltyParticipantTransferAcceptanceService.mjs",
      ),
    ).href
  );
  assert.deepEqual(
    owner.validateLoyaltyParticipantTransferAcceptanceSelection(fixture),
    fixture,
  );
  assert.equal(fixture.enterprise.ownerCode, "GREENPERKS_RETAIL");
  assert.equal(fixture.customer.ownerCode, "circa-customer");
  assert.deepEqual(fixture.transfers, {
    customerToEnterprise: { amount: "2.00" },
    enterpriseToCustomer: { amount: "3.00" },
  });
  assert.equal(fixture.expectedFeeAmount, "0.00");
  assert.deepEqual(fixture.enterprisePolicy, {
    feeAmount: "0.00",
    maximumAmount: "10.00",
    maximumDailyAmount: "25.00",
    maximumDailyCount: 4,
    timeZone: "UTC",
  });
  assert.equal(fixture.limitProbeAmount, "10.01");
  assert.equal(
    fixture.runCode,
    "circa-kickoff-local-retail-transfer-20261023-fresh",
  );

  const customerRows = Object.values(
    require(
      path.join(
        projectRoot,
        "modules/circa.ewaste/data/sample-v001/profile/records/circaCustomerData.js",
      ),
    ),
  );
  const enterpriseRows = Object.values(
    require(
      path.join(
        projectRoot,
        "modules/circa.ewaste/data/sample-v001/operations/records/circaEnterpriseData.js",
      ),
    ),
  );
  const programRows = Object.values(
    require(
      path.join(
        projectRoot,
        "modules/circa.ewaste/data/sample-v001/loyalty/records/circaLoyaltyProgramData.js",
      ),
    ),
  );
  const walletRows = Object.values(
    require(
      path.join(
        projectRoot,
        "modules/circa.ewaste/data/sample-v001/loyalty/records/circaLoyaltyWalletData.js",
      ),
    ),
  );
  const balanceRows = Object.values(
    require(
      path.join(
        projectRoot,
        "modules/circa.ewaste/data/sample-v001/loyalty/records/circaLoyaltyWalletRewardBalanceData.js",
      ),
    ),
  );
  const rewardTypeRows = Object.values(
    require(
      path.join(
        loyaltyRoot,
        "modules/loyaltyRewardType/data/core-v001/records/loyalty/loyaltyRewardTypeCoreData.js",
      ),
    ),
  );

  assert(
    customerRows.some(
      (row) => row.code === fixture.customer.ownerCode && row.active === true,
    ),
  );
  assert(
    enterpriseRows.some(
      (row) => row.code === fixture.enterprise.ownerCode && row.active === true,
    ),
  );
  const program = programRows.find((row) => row.code === fixture.programCode);
  assert.equal(program?.defaultRewardTypeCode, fixture.rewardTypeCode);
  const rewardType = rewardTypeRows.find(
    (row) => row.code === fixture.rewardTypeCode,
  );
  assert.equal(rewardType?.precision, fixture.scale);
  const customerWallet = walletRows.find(
    (row) =>
      row.ownerType === "CUSTOMER" &&
      row.ownerCode === fixture.customer.ownerCode &&
      row.status === "OPEN",
  );
  assert(customerWallet);
  assert(
    balanceRows.some(
      (row) =>
        row.walletCode === customerWallet.code &&
        row.programCode === fixture.programCode &&
        row.rewardTypeCode === fixture.rewardTypeCode,
    ),
  );
  assert.doesNotMatch(
    JSON.stringify(fixture),
    /token|password|credential|walletCode|permission/iu,
  );
});

test("E02 requires explicit approval and delegates live admission without provisioning or funding", async () => {
  const calls = [];
  const executeOperation = async (operation) => {
    calls.push(operation);
    return {
      exitCode: 1,
      stdout: "",
      stderr: "Enterprise transfer policy is not enabled",
    };
  };
  const args = [
    "--execute",
    "--run-id=retail-transfer-admission",
    "--scenario=E02",
  ];
  const blocked = await runCircaEndToEndAcceptance(parseArguments(args), {
    roots,
    executeOperation,
  });
  assert.equal(calls.length, 0);
  assert.equal(blocked.operations[0].status, ACCEPTANCE_STATUSES.BLOCKED);
  assert.match(
    blocked.operations[0].reason,
    /Missing explicit --approve=loyalty-participant-transfer/,
  );
  const refused = await runCircaEndToEndAcceptance(
    parseArguments([...args, "--approve=loyalty-participant-transfer"]),
    { roots: sourceRoots, executeOperation },
  );
  assert.equal(calls.length, 1);
  assert.equal(calls[0].command, "acceptance:loyalty-participant-transfer");
  assert.equal(calls[0].mutation, "OWNER_API_WRITE");
  assert.equal(calls[0].sourcePrerequisite, undefined);
  assert.equal(refused.operations[0].status, ACCEPTANCE_STATUSES.FAIL);
  assert.notEqual(refused.scenarios[0].status, ACCEPTANCE_STATUSES.PASS);
  assert.doesNotMatch(
    JSON.stringify(calls),
    /enterprise-test-credits|enterprise-test-wallets|sample\/install/,
  );
});

test("approved shared owner operations execute once with stable correlation", async () => {
  const calls = [];
  const argv = [
    "--execute",
    "--run-id=run-2",
    "--scenario=E15,E16",
    "--approve=waste-management-journey",
  ];
  const executeOperation = async (operation, context) => {
    calls.push({ operation, context });
    return { exitCode: 0, stdout: "owner pass", stderr: "" };
  };
  const first = await runCircaEndToEndAcceptance(parseArguments(argv), {
    roots,
    executeOperation,
  });
  const firstKeys = first.operations.map((operation) => operation.operationKey);
  assert.equal(calls.length, 1);
  assert.equal(new Set(calls.map((call) => call.operation.command)).size, 1);
  assert(
    first.operations.every(
      (operation) => operation.status === ACCEPTANCE_STATUSES.PASS,
    ),
  );
  assert(
    first.scenarios.every(
      (item) => item.status === ACCEPTANCE_STATUSES.BLOCKED,
    ),
  );
  calls.length = 0;
  const second = await runCircaEndToEndAcceptance(parseArguments(argv), {
    roots,
    executeOperation,
  });
  assert.deepEqual(
    second.operations.map((operation) => operation.operationKey),
    firstKeys,
  );
  assert.notDeepEqual(
    (
      await runCircaEndToEndAcceptance(
        parseArguments(
          argv.map((arg) =>
            arg === "--run-id=run-2" ? "--run-id=run-3" : arg,
          ),
        ),
        { roots, executeOperation },
      )
    ).operations.map((operation) => operation.operationKey),
    firstKeys,
  );
});

test("owner failures fail scenarios while external provider claims remain blocked", async () => {
  const failed = await runCircaEndToEndAcceptance(
    parseArguments([
      "--execute",
      "--run-id=run-4",
      "--scenario=E15",
      "--approve=waste-management-journey",
    ]),
    {
      roots,
      executeOperation: async () => ({
        exitCode: 7,
        stdout: "",
        stderr: "failed",
      }),
    },
  );
  assert.equal(failed.scenarios[0].status, ACCEPTANCE_STATUSES.FAIL);

  const external = await runCircaEndToEndAcceptance(
    parseArguments(["--execute", "--run-id=run-5", "--scenario=E11"]),
    {
      roots,
      executeOperation: async () =>
        assert.fail("external provider must not run"),
    },
  );
  assert.equal(external.scenarios[0].status, ACCEPTANCE_STATUSES.BLOCKED);
  assert.equal(
    external.externalProviderQualification,
    "REFUSED_BY_COORDINATOR",
  );
});

test("redaction removes common secret forms and bounds evidence", () => {
  const redacted = redactText(
    "Authorization: Bearer abc.def password=hunter2 api_key=qwerty " +
      '\"authToken\":\"json-secret\" https://user:pass@example.test ' +
      "x".repeat(5000),
    300,
  );
  for (const secret of [
    "abc.def",
    "hunter2",
    "qwerty",
    "json-secret",
    "user:pass",
  ])
    assert(!redacted.includes(secret));
  assert.match(redacted, /\[REDACTED\]/);
  assert.match(redacted, /\[TRUNCATED\]$/);
});

test("all Circa operations use owner commands or the explicit topology restart", () => {
  assert.equal(
    Object.values(OWNER_OPERATIONS).every(
      (operation) =>
        operation.command?.startsWith("acceptance:") ||
        operation.adapter ===
          "scripts/acceptance/adapters/circaCommunicationRuntimeRestartAdapter.mjs",
    ),
    true,
  );
});

test("E17 never infers fault, restart or checkpoint approval from a selected plan", async t => {
  const isolated = fs.mkdtempSync(path.join(os.tmpdir(), "circa-recovery-test-"));
  t.after(() => fs.rmSync(isolated, { recursive: true, force: true }));
  for (const dir of ["scripts/acceptance/adapters", "scripts/acceptance/fixtures", "envs/kickoffLocal/config"])
    fs.mkdirSync(path.join(isolated, dir), { recursive: true });
  fs.writeFileSync(path.join(isolated, "envs/kickoffLocal/config/properties.js"), "module.exports = {};");
  const operations = [["first", "acceptance:enterprise-actor-owner"], ["second", "acceptance:loyalty-participant-transfer"]]
    .map(([code, ownerCommand]) => {
      const checkpointAdapter = "scripts/acceptance/adapters/" + code + ".mjs";
      fs.writeFileSync(path.join(isolated, checkpointAdapter), 'throw new Error("offline test must never load an adapter");');
      return { code, ownerCommand, checkpointAdapter, runtimeCodes: ["platform"], faultPhase: "AFTER_WRITE_BEFORE_ACK" };
    });
  fs.writeFileSync(path.join(isolated, "scripts/acceptance/fixtures/circa-write-recovery-resilience.json"),
    JSON.stringify({ contractVersion: 1, code: "isolated-test", operations }));
  const argv = ["--execute", "--run-id=recovery-case", "--scenario=E17",
    ...CIRCA_SCENARIOS.E17.operations.map(code => "--approve=" + code)];
  assert.throws(() => parseArguments(["--scenario=E01", "--approve-restarts"]), /Recovery approvals require/);
  const calls = [];
  const inspect = controls => runCircaEndToEndAcceptance(parseArguments([...argv, ...controls]), {
    roots: { projectRoot: isolated, frameworkRoot },
    executeOperation: async operation => { calls.push(operation); return { exitCode: 0 }; },
  });
  const approvals = ["--approve-operation=first", "--approve-operation=second"];
  assert.equal((await inspect([])).operations.at(-1).reason, "WRITE_RECOVERY_OPERATION_APPROVALS_REQUIRED");
  for (const flag of ["--approve-fault-injection", "--approve-restarts"]) {
    assert.equal((await inspect([...approvals, flag])).operations.at(-1).reason, "WRITE_RECOVERY_EXPLICIT_APPROVALS_REQUIRED");
  }
  assert.deepEqual(calls, []);
  const controls = [...approvals, "--approve-fault-injection", "--approve-restarts"];
  const report = await inspect(controls);
  assert.equal(calls.length, 3);
  assert.deepEqual(calls.at(-1).arguments.slice(3), controls);
  assert.equal(report.scenarios[0].status, "BLOCKED");
});

test("E06 compares the reviewed wait to the actual selected Bidding policy before owner dispatch", async t => {
  const calls = [];
  const configuration = { environment: "kickoffLocal",
    topology: { groups: { backends: [{ server: "commerceServer", role: "COMMERCE" }] } } };
  const inspect = root => runCircaEndToEndAcceptance(parseArguments([
    "--execute", "--run-id=isolated-auction", "--scenario=E06", "--approve=bidding-auction",
  ]), {
    roots: { projectRoot: root, frameworkRoot, configuration },
    executeOperation: async operation => { calls.push(operation.command); return { exitCode: 1, stderr: "owner refused publication" }; },
  });
  const blocked = await inspect(projectRoot);
  assert.equal(blocked.operations[0].reason, "AUCTION_GRACE_OUTSIDE_REVIEWED_WAIT");
  assert.deepEqual(blocked.operations[0].prerequisiteEvidence, {
    graceHours: 24, maximumWaitMs: 3600000, holdTiming: "RESERVE_ON_BID",
  });
  assert.deepEqual(calls, []);
  const isolated = createIsolatedProfileProject(t);
  fs.mkdirSync(path.join(isolated, "node_modules"));
  fs.symlinkSync(foundationRoot, path.join(isolated, "node_modules/nodics.foundation"), "dir");
  for (const folder of ["scripts/acceptance", "modules/circa.ewaste/data"]) {
    fs.cpSync(path.join(projectRoot, folder), path.join(isolated, folder), { recursive: true });
  }
  const file = path.join(isolated, "envs/kickoffLocal/commerceServer/config/properties.js");
  const receiver = require(file);
  fs.writeFileSync(file, "module.exports = " + JSON.stringify({ ...receiver,
    bidding: { ...receiver.bidding, auction: { ...receiver.bidding?.auction, graceHours: 0.5 } },
  }) + ";");
  const selected = await inspect(isolated);
  assert.deepEqual(calls, ["acceptance:bidding-auction"]);
  assert.equal(selected.scenarios[0].status, "FAIL");
});

test("E03's missing approval blocks the shared Waste write regardless of scenario order", async () => {
  for (const scenarios of ["E03,E15,E16", "E16,E15,E03"]) {
    const report = await runCircaEndToEndAcceptance(parseArguments([
      "--execute", "--run-id=shared-preflight", "--scenario=" + scenarios, "--approve=waste-management-journey",
    ]), { roots, executeOperation: () => assert.fail("No partially approved writes") });
    assert.equal(report.summary.BLOCKED, 3);
    assert(report.operations.every(operation => operation.status === "BLOCKED"));
    assert.equal(report.operations.filter(row => row.code === "waste-management-journey").length, 1);
  }
});
