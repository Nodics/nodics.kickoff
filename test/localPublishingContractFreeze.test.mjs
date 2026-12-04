/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @module nodics.kickoff/test/localPublishingContractFreeze.test
 * @description Verifies the receiver, admission and recovery contracts for Native Staged and Online publishing.
 * @layer test
 * @owner nodics.kickoff
 * @override Extend the owner’s test scenarios with project-specific cases and retain the existing assertions.
 */

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import configuration from "./helpers/configuration.js";

const projectRoot = fileURLToPath(new URL("..", import.meta.url));
const readJson = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const frameworkRoot = configuration.frameworkRoot;
const require = createRequire(import.meta.url);
const probe = require(
  path.join(
    frameworkRoot,
    "nodics.foundation/modules/nTooling/src/service/project/defaultProjectConfigurationProbeService.js",
  ),
);
const contentPacks = require(
  path.join(
    frameworkRoot,
    "nodics.foundation/modules/nData/nImport/import/src/service/contentPack/defaultContentPackService.js",
  ),
);
const baselines = require(
  path.join(
    frameworkRoot,
    "nodics.wcms/modules/cms/src/service/publication/defaultCmsPublicationBaselineService.js",
  ),
);
const releases = [
  {
    pack: "axisDocumentation",
    file: path.join(frameworkRoot, "nodics.platform/modules/axis/data/manifest.json"),
    section: "documentation",
  },
  {
    pack: "nodicsDocumentation",
    file: path.join(frameworkRoot, "nodics.docs/data/manifest.json"),
    section: "documentation",
  },
  {
    pack: "kickoffDocumentation",
    file: path.join(projectRoot, "data/manifest.json"),
    section: "documentation",
  },
  {
    baseline: "nexus",
    file: path.join(
      frameworkRoot,
      "nodics.accelerators/modules/nexus/modules/nexus.web/data/manifest.json",
    ),
    section: "nexusCorporateSite",
  },
  {
    baseline: "axis",
    file: path.join(
      frameworkRoot,
      "nodics.platform/modules/axis/data/manifest.json",
    ),
    section: "axisBaseline",
  },
  {
    baseline: "agoraapparel",
    file: path.join(projectRoot, "modules/agora.apparel/data/manifest.json"),
    section: "agoraApparelContentCatalog",
  },
  {
    baseline: "circa",
    file: path.join(projectRoot, "modules/circa.ewaste/data/manifest.json"),
    section: "content",
  },
];

const projection = require(path.join(frameworkRoot,
  "nodics.foundation/modules/nConfig/src/service/defaultDeploymentConfigurationProjectionService"));
const supportedEnvironments = ["kickoffLocal", "kickoffDockerLocal"]
  .filter(environment => environment === "kickoffLocal" || fs.existsSync(path.join(projectRoot, "envs", environment, "package.json")));
const environmentArgument = process.argv.slice(2);
assert.ok(environmentArgument.length <= 1, "Pass at most one --environment selection");
const selectedEnvironment = environmentArgument[0]?.replace(/^--environment=/, "");
if (selectedEnvironment) {
  assert.ok(environmentArgument[0].startsWith("--environment=") &&
    supportedEnvironments.includes(selectedEnvironment), "Unknown publication-check environment");
}
for (const environment of selectedEnvironment ? [selectedEnvironment] : supportedEnvironments) {
  const { properties: staged } = await projection.resolve({
    projectRoot, frameworkRoot, environment, server: "wcmsStagedServer",
    variables: { NODICS_AGORA_DOMAINS: "all" },
  });
  const online = configuration.loadRuntime("wcmsOnlineServer", environment);
  assert.equal(staged.cms.publication.runtimeRole, "STAGED");
  assert.equal(staged.cms.publication.baselines.axisassistant, undefined);
  assert.equal(online.cms.publication.runtimeRole, "ONLINE");
  assert.equal(staged.publishEnabled, true);
  assert.equal(online.publishEnabled, false);
  assert.throws(() => baselines.assertStaged.call({ settings: () => online.cms.publication }),
    /CMS_BASELINE_SOURCE_ROLE_INVALID/, "Online refuses customer documentation baseline execution");
  assert.equal(online.apiExposure.categories.dataImport.enabled, false);
  assert.notEqual(
    staged.database.default.mongodb.master.databaseName,
    online.database.default.mongodb.master.databaseName,
  );
  assert.equal(
    configuration.loadRuntime("processServer", environment).runtimeRole.code,
    "PROCESS",
  );
  const profiles = probe.read({ projectRoot, frameworkRoot, environment,
    server: "wcmsStagedServer" }).initializationProfiles;
  assert.deepEqual(profiles.find(profile => profile.code === "wcmsFoundation"),
    { code: "wcmsFoundation", template: "wcmsFoundation" });
  for (const release of releases) {
    const manifest = readJson(release.file);
    const baselineCode = release.baseline || Object.keys(staged.cms.publication.baselines).find(
      code => staged.cms.publication.baselines[code].contentPackCode === release.pack,
    );
    const baseline = baselines.descriptor(baselineCode);
    assert.equal(
      baseline?.releaseVersion,
      manifest.sections[release.section].version,
      environment +
        " " +
        (release.pack || release.baseline) +
        " baseline must match its selected immutable release",
    );
    if (release.baseline) {
      assert.equal(baseline.releaseCode, manifest.module + ":" + release.section,
        baselineCode + " must select its own content source");
    }
    if (release.pack) {
      // Inspect actual source files and hashes without importing or querying runtime state.
      const available = contentPacks.inspectRelease(contentPacks.resolvePackContext(release.pack));
      assert.equal(available.available, true, environment + " " + release.pack + " source must be available");
      assert.equal(available.version, baseline.releaseVersion);
      assert.equal(available.manifest.destinationRole, "WCMS_STAGED");
      assert.equal(available.manifest.lifecycle, "PUBLISHABLE");
      assert.equal(available.manifest.initialPublicationPolicy, "ADMIN_INITIATED");
      assert.ok(available.manifest.sites.includes(baseline.rootCode));
      assert.equal(available.contentPath, path.resolve(path.dirname(release.file), available.manifest.contentPath),
        "The configured pack must resolve its current manifest-owned content root");
    }
  }
}

console.log("Kickoff publication choices and release pins validated");
