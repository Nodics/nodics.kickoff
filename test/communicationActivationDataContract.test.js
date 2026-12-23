/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @module nodics.kickoff/test/communicationActivationDataContract.test
 * @description Checks that native Platform inherits owner Communication activation packages.
 * @layer test
 * @owner nodics.kickoff
 * @override Extend the owner’s test scenarios with project-specific cases and retain the existing assertions.
 */


"use strict";

const assert = require("assert");
const path = require("node:path");
const test = require("node:test");
const { loadRuntime, frameworkRoot, reviewedReceiverApproval, reviewedCommunicationTemplates } = require("./helpers/configuration");
const agent = require(
  path.join(
    frameworkRoot,
    "nodics.foundation/modules/nService/src/service/module/defaultModuleRegistrationAgentService",
  ),
);
const catalogue = require(
  path.join(
    frameworkRoot,
    "nodics.platform/modules/backoffice/src/service/registry/defaultFunctionalModuleCatalogueService",
  ),
);
test("Native Platform inherits owner Communication activation packages", t => {
  const properties = loadRuntime("platformServer", "kickoffLocal");
  const globals = { CONFIG: global.CONFIG, NODICS: global.NODICS };
  t.after(() => Object.assign(global, globals));
  global.CONFIG = { get: (key) => properties[key] };
  global.NODICS = { getServerName: () => "processServer" };
  const ownerPackages = agent.buildActivationDataPackages("commsCore", {
    path: path.join(frameworkRoot, "nodics.communication/modules/commsCore"),
  });
  const packages = catalogue.getActivationDataPackages("nodics.communication", {
    activationDataPackages: ownerPackages,
  });
  assert(packages.length > 0, "Selected environment must adopt owner activation packages");
  assert(packages.every((item) => item.targetServer === "processServer"));
  assert.equal(properties.backofficeFunctionalModuleActivationData.modules["nodics.communication"], undefined);
});

/** Project-specific SMTP adoption checks use the existing effective-runtime harness. */
async function selectedSmtpTransport(runtime) {
  const delivery = require(path.join(frameworkRoot,
    "nodics.communication/modules/commsCore/src/service/defaultCommunicationRuntimeService"));
  const decision = reviewedReceiverApproval("processCommunicationDeliverySelections")
    .policies.find(policy => policy.scopeCode === "employeeSmtpDelivery");
  const globals = { CONFIG: global.CONFIG, NODICS: global.NODICS, SERVICE: global.SERVICE };
  global.CONFIG = { get: key => runtime[key] };
  global.NODICS = { getModule: name => name === "commsSchema" ? {} : undefined };
  global.SERVICE = {
    DefaultCommsSchemaOperationControlService: { get: async () => ({ code: "SUC_FIND_00000", count: 0, result: [] }) },
      DefaultIdentityGovernanceService: { getSystemAuthData: () => ({}) },
      DefaultRuntimeReceiverApprovalService: {
      digest: () => 'absent',
      scope: (tenant, owner, operation) => {
        assert.deepEqual([tenant, owner, operation], ["default", "commsSchema", "employeeSmtpDelivery"]);
        return { tenant, receiver: { moduleName: owner }, scopeCode: operation, code: operation };
      },
      read: async () => ({ status: "APPROVED", entries: decision.entries }),
    },
  };
  try {
    return await delivery.channelSelection("default", runtime.communication, "EMAIL");
  } finally {
    Object.assign(global, globals);
  }
}

const approvedLocalCaptureRecipients = [
  "first@selected-capture.test",
  "second@selected-capture.local",
  "missing@selected-capture.test",
];
test("Local employee email remains disabled and credential-free until explicit runtime input", () => {
  const runtime = loadRuntime("processServer", "kickoffLocal", {});
  assert.equal(runtime.smtpCommsProvider.enabled, false);
  assert.equal(runtime.smtpCommsProvider.mode, "SANDBOX");
  assert.equal(runtime.smtpCommsProvider.sandboxOnly, true);
  assert.equal(runtime.smtpCommsProvider.testOnly, true);
  assert.equal(runtime.smtpCommsProvider.liveQualified, false);
  assert.equal(runtime.smtpCommsProvider.senderReference, "employeeMail");
  assert.equal(runtime.smtpCommsProvider.credentialReference, "employeeMail");
  assert.deepEqual(
    runtime.smtpCommsProvider.allowedRecipients,
    [],
  );
  assert.equal(
    runtime.runtimeConfiguration.credentials.employeeMail.pass,
    null,
  );
  assert.equal(runtime.communication.senders.employeeMail.address, null);
  assert.equal(
    runtime.communication.providerTypes.SMTP.service,
    "DefaultSmtpCommunicationProviderService",
  );
  assert.deepEqual(runtime.communication.providers, {});
  const smtp = reviewedReceiverApproval("processCommunicationDeliverySelections")
    .policies.find(policy => policy.scopeCode === "employeeSmtpDelivery");
  assert.deepEqual(smtp.entries, [{ type: "SMTP", mode: "SMTP", sandboxOnly: false }]);
});
test("Local employee SMTP overrides bind in the sending runtime and inherit secure defaults", () => {
  const runtime = loadRuntime("processServer", "kickoffLocal", {
    NODICS_EMPLOYEE_SMTP_ENABLED: "true",
    NODICS_EMPLOYEE_EMAIL_SENDER: "sender@example.test",
    NODICS_EMPLOYEE_EMAIL_TEST_RECIPIENT: "recipient@example.test",
    NODICS_EMPLOYEE_SMTP_HOST: "smtp.example.test",
    NODICS_EMPLOYEE_EMAIL_TEST_RECIPIENT_2: "other@example.test",
    NODICS_EMPLOYEE_EMAIL_TEST_RECIPIENT_3: "another@example.test",
    NODICS_EMPLOYEE_SMTP_PASSWORD: "fixture-only-not-a-live-credential",
  });
  assert.equal(runtime.smtpCommsProvider.enabled, true);
  assert.deepEqual(
    runtime.smtpCommsProvider.allowedRecipients,
    ["recipient@example.test", "other@example.test", "another@example.test"],
    "Only the explicit private deployment recipient inputs are selected",
  );
  assert.equal(runtime.smtpCommsProvider.smtp.host, "smtp.example.test");
  assert.equal(runtime.smtpCommsProvider.smtp.port, 587);
  assert.equal(runtime.smtpCommsProvider.smtp.secure, false);
  assert.equal(runtime.smtpCommsProvider.smtp.requireTLS, true);
  assert.equal(
    runtime.runtimeConfiguration.credentials.employeeMail.user,
    "sender@example.test",
  );
});
test("Employee email binding keeps its credentials out of Native Platform", () => {
  const variables = {
    NODICS_EMPLOYEE_SMTP_ENABLED: "true",
    NODICS_EMPLOYEE_EMAIL_SENDER: "sender@example.test",
    NODICS_EMPLOYEE_SMTP_PASSWORD: "fixture-only",
  };
  const runtime = loadRuntime("platformServer", "kickoffLocal", variables);
  assert.equal(
    runtime.runtimeConfiguration?.credentials?.employeeMail,
    undefined,
  );
  assert.equal(
    runtime.communication?.senders?.employeeMail,
    undefined,
  );
  assert.notEqual(runtime.smtpCommsProvider?.enabled, true);
});
test("Employee SMTP uses typed environment bindings and refuses malformed enablement", () => {
  assert.throws(
    () =>
      loadRuntime("processServer", "kickoffLocal", {
        NODICS_EMPLOYEE_SMTP_ENABLED: "yes",
      }),
    /Configuration projection failed for kickoffLocal\/processServer: CHILD_FAILED/,
  );
  assert.throws(
    () =>
      loadRuntime("processServer", "kickoffLocal", {
        NODICS_EMPLOYEE_SMTP_PORT: "not-a-port",
      }),
    /Configuration projection failed for kickoffLocal\/processServer: CHILD_FAILED/,
  );
});
test("Implicit TLS may be explicitly selected without weakening inherited certificate policy", () => {
  const runtime = loadRuntime("processServer", "kickoffLocal", {
    NODICS_EMPLOYEE_SMTP_PORT: "465",
    NODICS_EMPLOYEE_SMTP_SECURE: "true",
  });
  assert.equal(runtime.smtpCommsProvider.smtp.port, 465);
  assert.equal(runtime.smtpCommsProvider.smtp.secure, true);
  assert.equal(runtime.smtpCommsProvider.smtp.allowInsecureLoopback, false);
  assert.equal(runtime.smtpCommsProvider.enabled, false);
});
test("Approved Local capture uses the existing SMTP owner with only approved test recipients and loopback-only plaintext", async () => {
  const runtime = loadRuntime("processServer", "kickoffLocal", {
    NODICS_EMPLOYEE_SMTP_ENABLED: "true",
    NODICS_EMPLOYEE_EMAIL_SENDER: "noreply@nodics-local.test",
    NODICS_EMPLOYEE_EMAIL_TEST_RECIPIENT:
      approvedLocalCaptureRecipients[0],
    NODICS_EMPLOYEE_EMAIL_TEST_RECIPIENT_2:
      approvedLocalCaptureRecipients[1],
    NODICS_EMPLOYEE_EMAIL_TEST_RECIPIENT_3:
      approvedLocalCaptureRecipients[2],
    NODICS_EMPLOYEE_SMTP_HOST: "127.0.0.1",
    NODICS_EMPLOYEE_SMTP_PORT: "2525",
    NODICS_EMPLOYEE_SMTP_SECURE: "false",
    NODICS_EMPLOYEE_SMTP_REQUIRE_TLS: "false",
    NODICS_EMPLOYEE_SMTP_ALLOW_INSECURE_LOOPBACK: "true",
    NODICS_EMPLOYEE_SMTP_PASSWORD: "isolated-capture-fixture-only",
  });
  assert.deepEqual(
    runtime.smtpCommsProvider.allowedRecipients,
    approvedLocalCaptureRecipients,
  );
  const provider = require(
    path.join(
      frameworkRoot,
      "nodics.communication/modules/smtpCommsProvider/src/service/defaultSmtpCommunicationProviderService",
    ),
  );
  const selected = { ...runtime.smtpCommsProvider, ...await selectedSmtpTransport(runtime) };
  const options = provider.smtpOptions(selected, runtime.runtimeConfiguration.credentials.employeeMail);
  assert.equal(options.host, "127.0.0.1");
  assert.equal(options.requireTLS, false);
  assert.equal(options.auth.user, "noreply@nodics-local.test");
  assert.equal(options.tls.rejectUnauthorized, true);
  assert.equal(options.logger, false);
  assert.equal(options.debug, false);
  assert.throws(
    () =>
      provider.smtpOptions(
        {
          ...selected,
          smtp: {
            ...selected.smtp,
            host: "smtp.example.test",
          },
        },
        options.auth,
      ),
    (error) => error.code === "ERR_COMMS_SMTP_CONFIGURATION",
  );
  assert.equal(runtime.communicationVerification.stored.enabled, false);
});
test("Local stored verification selects only Profile without granting qualification or sending", () => {
  const local = loadRuntime("processServer", "kickoffLocal", {});
  assert.equal(local.communicationVerification.stored.enabled, false);
  assert.equal(local.communicationVerification.stored.trustedSourceModules, undefined);
  const { policies } = reviewedReceiverApproval("processCommunicationApprovals");
  const approved = policies.find(policy => policy.scopeCode === "verificationSources");
  assert.equal(approved.moduleName, "commsSchema");
  assert.deepEqual(approved.entries, ["profile"]);
  assert.equal(local.log.requestPrivacy.qualified, false);
  const selected = loadRuntime("processServer", "kickoffLocal", {
    NODICS_EMPLOYEE_VERIFICATION_STORE_ENABLED: "true",
  });
  assert.equal(selected.communicationVerification.stored.enabled, true);
  assert.equal(selected.smtpCommsProvider.enabled, false);
});
test("Resolved Kickoff email settings are accepted by the existing provider without opening transport", async () => {
  const runtime = loadRuntime("processServer", "kickoffLocal", {
    NODICS_EMPLOYEE_SMTP_ENABLED: "true",
    NODICS_EMPLOYEE_EMAIL_SENDER: "sender@example.test",
    NODICS_EMPLOYEE_EMAIL_TEST_RECIPIENT: "recipient@example.test",
    NODICS_EMPLOYEE_SMTP_HOST: "smtp.example.test",
    NODICS_EMPLOYEE_SMTP_PASSWORD: "fixture-only-not-a-live-credential",
  });
  const saved = global.CONFIG;
  global.CONFIG = { get: (key) => runtime[key] };
  try {
    const provider = require(
      path.join(
        frameworkRoot,
        "nodics.communication/modules/smtpCommsProvider/src/service/defaultSmtpCommunicationProviderService",
      ),
    );
    const owner = {
      ...provider,
      createSmtpTransport: () => {
        throw new Error("Configuration test must never send");
      },
    };
    const health = await owner.health(undefined, await selectedSmtpTransport(runtime));
    assert.equal(health.status, "CONFIGURED");
    assert.equal(health.transportVerified, false);
    assert.equal(health.liveQualified, false);
  } finally {
    global.CONFIG = saved;
  }
});
test("Enabling employee SMTP without required inputs does not claim readiness", async () => {
  const runtime = loadRuntime("processServer", "kickoffLocal", {
    NODICS_EMPLOYEE_SMTP_ENABLED: "true",
  });
  const saved = global.CONFIG;
  global.CONFIG = { get: (key) => runtime[key] };
  try {
    const provider = require(
      path.join(
        frameworkRoot,
        "nodics.communication/modules/smtpCommsProvider/src/service/defaultSmtpCommunicationProviderService",
      ),
    );
    assert.equal((await provider.health(undefined, await selectedSmtpTransport(runtime))).status, "UNCONFIGURED");
  } finally {
    global.CONFIG = saved;
  }
});
/** Actual nConfig discovery is required for resource adoption, not a duplicated path resolver. */
function employeeTemplateRuntime() {
  const probe = require(
    path.join(
      frameworkRoot,
      "nodics.foundation/modules/nTooling/src/service/project/defaultProjectConfigurationProbeService",
    ),
  );
  return probe.resolve({
    projectRoot: path.resolve(__dirname, ".."),
    frameworkRoot,
    server: "processServer",
    environment: "kickoffLocal",
  });
}
test("Local deployment adopts Profile resource defaults without activating Profile services", async () => {
  const previous = { NODICS: global.NODICS, CONFIG: global.CONFIG };
  try {
    const runtime = await employeeTemplateRuntime();
    const templates = require(
      path.join(
        frameworkRoot,
        "nodics.communication/modules/commsCore/src/service/defaultCommunicationTemplateService",
      ),
    );
    const profile = require(
      path.join(
        frameworkRoot,
        "nodics.platform/modules/profile/config/properties",
      ),
    );
    const declarations = [
      profile.enterpriseManagement.registration.mail,
      profile.profileEmployeeRecovery.mail,
      profile.profileEmployeeRecovery.confirmation,
      profile.enterpriseManagement.applications.review.mail,
    ];
    assert.equal(runtime.modules.includes("profile"), false);
    for (const declaration of declarations) {
      assert.equal(
        runtime.properties.communication.templates[declaration.templateCode],
        undefined,
      );
      const template = templates.resolve(
        {
          templateCode: declaration.templateCode,
          channel: "EMAIL",
          locale: "en",
        },
        runtime.properties.communication,
      );
      assert.equal(template.purpose, declaration.purpose);
      assert.deepEqual(template.sourceModules, ["profile"]);
      assert.equal(template.ownerModule, "profile");
      assert.equal(template.status, "ACTIVE");
      assert.ok(template.htmlTemplate.includes("<html"));
    }
    const policy = runtime.properties.communication;
    assert.equal(policy.trustedSourceModules, undefined);
    assert.equal(
      policy.templates.WASTE_REVIEW_OUTCOME_V1,
      undefined,
    );
    const reviewed = reviewedCommunicationTemplates();
    assert.equal(reviewed.templates.length, 2);
    assert.equal(reviewed.versions.length, 3);
    for (const reference of reviewed.versions) {
      const parent = reviewed.templates.find(row => row.code === reference.templateCode);
      const { templateCode, channel, locale, resourceCode } = reference;
      const command = { templateCode, channel, locale };
      assert.equal(reference.status, "ACTIVE");
      assert.equal(parent.status, "ACTIVE");
      assert.equal(parent.currentVersion, reference.version);
      assert.equal(resourceCode, templateCode);
      assert(parent.channels.includes(channel));
      assert.equal(templates.resolve(command, policy), undefined);
      const selected = { ...policy, templateResources: {
        ...policy.templateResources,
        selections: { ...policy.templateResources.selections, [resourceCode]: true },
      } };
      const [owner] = parent.sourceModules;
      assert.equal(templates.resolve(command, policy, owner), undefined);
      assert.equal(templates.resolve(command, selected), undefined);
      const denied = {
        ...selected,
        templateResources: {
          ...selected.templateResources,
          modules: { ...selected.templateResources.modules, [owner]: false },
        },
      };
      assert.equal(templates.resolve(command, denied, owner), undefined);
      const outcome = templates.resolve(command, selected, owner);
      assert.equal(outcome.version, reference.version);
      assert.equal(outcome.ownerModule, parent.sourceModules[0]);
      assert.equal(outcome.purpose, parent.purpose);
      assert.equal(outcome.resourceIdentity.checksum, reference.checksum);
    }
    assert.deepEqual(runtime.properties.communication.providers, {});
    const outbound = reviewedReceiverApproval("processCommunicationDeliverySelections")
      .policies.find(policy => policy.scopeCode === "telegramOutboundDelivery");
    assert.deepEqual(outbound.entries, [{ type: "TELEGRAM", credentialReference: "telegram.bot.circa" }]);
    assert.equal(runtime.properties.smtpCommsProvider.enabled, false);
    const platform = loadRuntime("platformServer", "kickoffLocal", {});
    assert.equal(platform.enterpriseManagement.registration.enabled, false);
    assert.equal(platform.profileEmployeeRecovery.enabled, false);
  } finally {
    Object.assign(global, previous);
  }
});
test("Local employee verification resources render HTML/text without credential variables", async () => {
  const previous = { NODICS: global.NODICS, CONFIG: global.CONFIG };
  try {
    const runtime = (await employeeTemplateRuntime()).properties.communication;
    const templates = require(
      path.join(
        frameworkRoot,
        "nodics.communication/modules/commsCore/src/service/defaultCommunicationTemplateService",
      ),
    );
    for (const code of [
      "profile.employee.emailVerification",
      "profileEmployeeRecoveryCode",
    ]) {
      const template = templates.resolve(
        { templateCode: code, channel: "EMAIL", locale: "en" },
        runtime,
      );
      const rendered = templates.render(
        template,
        { verificationCode: "TEST-CODE", expiresAt: "2026-09-30T08:00:00Z" },
        runtime,
      );
      assert.ok(rendered.body.includes("TEST-CODE"));
      assert.ok(rendered.html.includes("TEST-CODE"));
      assert.throws(
        () => templates.render(template, { password: "forbidden" }, runtime),
        /not declared/,
      );
    }
  } finally {
    Object.assign(global, previous);
  }
});
test("Local resources retain source/purpose/channel authorization before any intent write", async () => {
  const previous = {
    NODICS: global.NODICS,
    CONFIG: global.CONFIG,
    SERVICE: global.SERVICE,
  };
  try {
    await employeeTemplateRuntime();
    const runtime = require(
      path.join(
        frameworkRoot,
        "nodics.communication/modules/commsCore/src/service/defaultCommunicationRuntimeService",
      ),
    );
    const { entries: admittedSources } = reviewedReceiverApproval("processCommunicationApprovals").policies
      .find(({ scopeCode }) => scopeCode === "intentSources");
    global.SERVICE = {
      DefaultRuntimeReceiverApprovalService: {
        open: async (request, moduleName, scopeCode) => {
          assert.equal(request.tenant, "fixture");
          assert.equal(moduleName, "commsSchema");
          assert.equal(scopeCode, "intentSources");
          return { entries: [...admittedSources] };
        },
        assertCurrent: async (proof, request, moduleName, scopeCode) => {
          assert.equal(request.tenant, "fixture");
          assert.equal(moduleName, "commsSchema");
          assert.equal(scopeCode, "intentSources");
          assert.deepEqual(proof.entries, admittedSources);
          return true;
        },
      },
      DefaultCommunicationCoreService: require(
        path.join(
          frameworkRoot,
          "nodics.communication/modules/commsCore/src/service/defaultCommunicationCoreService",
        ),
      ),
      DefaultCommunicationTemplateService: require(
        path.join(
          frameworkRoot,
          "nodics.communication/modules/commsCore/src/service/defaultCommunicationTemplateService",
        ),
      ),
    };
    const owner = {
      ...runtime,
      read: async () => undefined,
      list: async () => [],
      create: async () => {
        throw new Error("Must not write");
      },
    };
    const command = {
      sourceModule: "profile",
      sourceType: "TEST",
      sourceCode: "fixture",
      templateCode: "profile.employee.emailVerification",
      recipientId: "fixture",
      recipientAddressReference: "recipient@example.test",
      purpose: "EMPLOYEE_EMAIL_VERIFICATION",
      channel: "EMAIL",
      locale: "en",
      idempotencyKey: "fixture",
    };
    await assert.rejects(
      owner.request({ tenant: "fixture" }, { ...command, sourceModule: "unlisted" }),
      /Communication source is not configured/,
    );
    for (const change of [
      { sourceModule: "eWaste" },
      { purpose: "OTHER" },
      { channel: "TELEGRAM" },
    ])
      await assert.rejects(
        owner.request({ tenant: "fixture" }, { ...command, ...change }),
        /template is unavailable/,
      );
  } finally {
    Object.assign(global, previous);
  }
});
test("Employee resource adoption remains explicit and isolated from other deployments", () => {
  const server = require("../envs/kickoffLocal/processServer/config/properties");
  assert.equal(server.communication, undefined);
  assert.equal(
    server.activeModules.compositions.employeeMail.selection,
    "employee",
  );
  assert.equal(require("../config/properties").activeModules, undefined);
  const project = require("../modules/kickoffCore/config/properties");
  assert.equal(project.communication, undefined);
  assert.equal(project.activeModules?.compositions?.employeeMail, undefined);
  const selected = loadRuntime("processServer", "kickoffLocal", {});
  assert.equal(selected.communication.templateResources.modules.profile, true);
  const runtime = loadRuntime("platformServer", "kickoffLocal", {});
  assert.notEqual(
    runtime.communication?.templateResources?.modules?.profile,
    true,
  );
  assert.notEqual(runtime.smtpCommsProvider?.enabled, true);
});


test("Local Process placement resolves the Framework employee Communication connection", t => {
  const local = loadRuntime("platformServer", "kickoffLocal", {
    NODICS_EMPLOYEE_RECOVERY_ENABLED: "true", NODICS_RECOVERY_INVENTORY_QUALIFIED: "true",
    NODICS_RECOVERY_CREDENTIAL_WRITE_QUALIFIED: "true",
  });
  const previous = global.CONFIG;
  t.after(() => { global.CONFIG = previous; });
  global.CONFIG = { get: key => local[key] };
  const recovery = require(path.join(frameworkRoot, "nodics.platform/modules/profile/src/service/employee/defaultEmployeeRecoveryService"));
  const connection = local.enterpriseManagement.accessAssignments.registrationVerification.connectionName;
  assert.equal(Object.hasOwn(local.profileEmployeeRecovery.mail, "connectionName"), false);
  assert.equal(connection, recovery.policy().mail.connectionName);
  assert.ok(local.servers[connection]);
  assert.deepEqual(local.servers[connection].endpoint, local.servers.processServer.endpoint);
  assert.equal(local.servers[connection].remoteOnly, true);
});

test("Local employee verification inherits Framework challenge and proof lifetimes", () => {
  const defaults = require(path.join(frameworkRoot, "nodics.communication/modules/commsVerification/config/properties")).communicationVerification;
  const selected = require("../envs/kickoffLocal/processServer/config/properties").communicationVerification;
  assert.equal(selected, undefined);
  const local = loadRuntime("processServer", "kickoffLocal", {});
  assert.equal(local.communicationVerification.ttlSeconds, defaults.ttlSeconds);
  assert.equal(local.communicationVerification.stored.proofTtlSeconds, defaults.stored.proofTtlSeconds);
});
