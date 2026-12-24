/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @override Extend the owner’s test scenarios with project-specific cases and retain the existing assertions.
 * @module circa.ewaste/test/circaTelegramLaunch @description Checks deployment channel bindings select eWaste and Profile with no project host adapter. @owner circa.ewaste @layer test */
const { ownerArtifact } = require('nodics.foundation/modules/nTooling/test/helpers/projectConfiguration');
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { createHash } = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { loadRuntime, corsOrigins, frameworkRoot } = require("../../../test/helpers/configuration");
const channel = require(ownerArtifact(frameworkRoot, 'eWaste', 'defaultEWasteChannelAuthenticationService'));
const manifest = require("../data/manifest.json");

test("Local Circa channel and Profile enrollment reuse the same application metadata", async t => {
  const waste = loadRuntime("wasteServer");
  const platform = loadRuntime("platformServer");
  const application = waste.eWaste.application;
  assert.equal(manifest.module, application.projectModuleName);
  assert.equal(manifest.module, platform.eWaste.application.projectModuleName);
  assert.deepEqual(waste.eWaste.channelAuthentication.channels, {});
  const { circaJourneyPolicy } = require("../data/sample-v001/journey-policy/records/circaEWasteJourneyPolicyData");
  const { circaJourneyChannelPolicy } = require("../data/sample-v001/journey-channel-policy/records/circaEWasteJourneyChannelPolicyData");
  const { enterpriseCode } = require("../../../test/evidence/owner-sample-replay/owner-settings/circa.ewaste/data/sample-v001/external-application-enrollment/records/externalApplicationEnrollment.json");
  const previous = { CONFIG: global.CONFIG, SERVICE: global.SERVICE };
  t.after(() => Object.assign(global, previous));
  global.CONFIG = { get: key => waste[key] };
  global.SERVICE = {
    DefaultEWasteJourneyService: {
      readPolicy: async (request) => {
        assert.equal(request.tenant, "default");
        assert.equal(request.enterpriseCode, enterpriseCode);
        return { ...circaJourneyPolicy, ...circaJourneyChannelPolicy };
      },
    },
  };
  assert.equal((await channel.policy({ tenant: "default", enterpriseCode }, "TELEGRAM")).applicationCode, manifest.module);
  assert.deepEqual(application.telegramIdentity, { provider: "TELEGRAM", requireBrowserHandoff: true });
  assert.equal(platform.profileExternalIdentity?.applications?.[manifest.module], undefined);
  assert.equal(fs.existsSync(path.join(__dirname, "../src")), false);
});

test("Circa retires the explicit Local Profile Sample and keeps the bot token outside the manifest", () => {
  assert.equal(manifest.sections.circaTelegramExternalApplication, undefined);
  const release = require("../../../test/evidence/owner-sample-replay/owner-settings/circa.ewaste/data/manifest.json").sections.circaTelegramExternalApplication;
  assert.equal(release.sourceRoot, "sample-v001");
  assert.equal(release.version, "0.0.0");
  assert.equal(release.selectionPolicy, "EXPLICIT");
  assert.deepEqual(release.environmentScope, ["LOCAL"]);
  assert.equal(release.owningDomain, "profile");
  assert.equal(release.destinationRole, "PLATFORM");
  assert.equal(release.installer, "EXTERNAL_APPLICATION_ENROLLMENT");
  const files = Object.entries(release.files);
  assert.equal(files.length, 1);
  const [file, checksum] = files[0];
  const input = fs.readFileSync(path.join(__dirname, "../../../test/evidence/owner-sample-replay/owner-settings/circa.ewaste/data", file));
  assert.equal(createHash("sha256").update(input).digest("hex"), checksum);
  assert.deepEqual(JSON.parse(input), { enterpriseCode: "default", credentialReference: "telegram.bot.circa" });
});

test("Circa browser signup is an independent approved Profile Sample using current deployment aliases", () => {
  assert.equal(manifest.sections.circaCustomerBrowserSignup, undefined);
  const release = require("../../../test/evidence/owner-sample-replay/owner-settings/circa.ewaste/data/manifest.json").sections.circaCustomerBrowserSignup;
  assert.equal(release.version, "0.0.0");
  assert.equal(release.sourceRoot, "sample-v001");
  assert.equal(release.selectionPolicy, "EXPLICIT");
  assert.deepEqual(release.environmentScope, ["LOCAL"]);
  assert.equal(release.owningDomain, "profile");
  assert.equal(release.destinationRole, "PLATFORM");
  assert.equal(release.installer, "CUSTOMER_BROWSER_SIGNUP_ADMISSION");
  const [[file, checksum]] = Object.entries(release.files);
  const input = fs.readFileSync(path.join(__dirname, "../../../test/evidence/owner-sample-replay/owner-settings/circa.ewaste/data", file));
  assert.equal(createHash("sha256").update(input).digest("hex"), checksum);
  const selection = JSON.parse(input);
  assert.deepEqual(selection, { enterpriseCode: "default", endpointCodes: ["circa", "circaTelegram"] });
  const platform = loadRuntime("platformServer");
  assert.equal(platform.profileCustomerRegistrationForm.browser.enabled, undefined);
  for (const endpoint of selection.endpointCodes)
    assert.equal(platform.httpHardening.cors.originEndpointOverrides[endpoint], true, endpoint);
  const admitted = corsOrigins(platform).allowedOrigins;
  assert(admitted.includes("http://localhost:3600"));
  assert(admitted.includes("https://telegram-circa-local.nodics.dev"));
});
