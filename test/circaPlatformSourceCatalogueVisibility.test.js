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
 * @module test/circaPlatformSourceCatalogueVisibility @description Verifies Local Platform consumes exact framework-owned Circa prerequisite sources without capability activation. @layer test @owner nodics.kickoff */
const { ownerArtifact } = require('nodics.foundation/modules/nTooling/test/helpers/projectConfiguration');
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { applicationProfile, frameworkRoot, loadRuntime } = require("./helpers/configuration");
const projection = require(ownerArtifact(frameworkRoot, 'config', 'defaultDeploymentConfigurationProjectionService'));
const projectRoot = path.resolve(__dirname, "..");

const expected = [
  { moduleName: "product", sections: ["accessGroups"] },
  { moduleName: "promotion", sections: ["accessGroups"] },
  { moduleName: "order", sections: ["accessGroups"] },
  { moduleName: "inventory", sections: ["specialAccessRoles"] },
  {
    moduleName: "loyaltyWallet",
    sections: ["specialAccessRoles", "participantAccessGroups"],
  },
  {
    moduleName: "digitalCore",
    sections: ["bundleParticipantPermissions", "participantAccessGroups"],
  },
];

test("Circa preparation selects Platform access data without activating Commerce or Loyalty on Platform", async () => {
  const platform = await projection.resolve({ projectRoot, frameworkRoot, environment: "kickoffLocal", server: "platformServer", includeApplicationProfiles: true });
  const { preparation } = platform.applicationProfiles.circa;
  const platformSteps = preparation.prerequisites.filter(
    step => step.targetRuntimeRole === "PLATFORM" && step.targetServer === "platformServer",
  );
  const profile = SERVICE.DefaultDataReleaseService.initializationProfiles().circaIdentityAuthority;
  const selected = new Set([
    ...platformSteps.map(step => step.code),
    ...profile.steps.flatMap(step => step.releaseCodes),
  ]);
  const active = new Set(platform.ownershipEvidence.registrations.map(entry => entry.moduleName));

  for (const { moduleName, sections } of expected) {
    assert.equal(active.has(moduleName), false, moduleName);
    for (const section of sections) {
      const code = moduleName + ":" + section;
      assert(selected.has(code), "Circa preparation must select " + code);
    }
  }
});

test("native receivers discover and admit Circa Init sources and their exact prerequisites", async () => {
  const platform = loadRuntime("platformServer", "kickoffLocal");
  const profile = applicationProfile(platform, "circa");
  const backoffice = require(ownerArtifact(frameworkRoot, 'backoffice', 'defaultBackofficeApplicationInitializationService'));
  const steps = backoffice.preparationSteps(profile).filter(step => step.required && step.dataType === "init");
  for (const [server, role] of [["platformServer", "PLATFORM"], ["processServer", "PROCESS"]]) {
    await projection.resolve({ projectRoot, frameworkRoot, environment: "kickoffLocal", server });
    const imports = SERVICE.DefaultDataReleaseService;
    const catalogue = imports.discoverReleases("init");
    const checked = new Set();
    function check(code, pin, visited = checked) {
      const matches = catalogue.filter(release => release.releaseCode === code);
      assert.equal(matches.length, 1, server + "/" + code);
      const [release] = matches;
      assert(!release.invalidManifest, code);
      if (pin) {
        assert.equal(release.version, pin.version, code);
        assert.equal(release.checksum, pin.checksum, code);
      }
      if (visited.has(code)) return;
      visited.add(code);
      assert.equal(imports.validateDestination(release), true, code);
      for (const prerequisite of release.prerequisites)
        check(prerequisite.moduleName + ":" + prerequisite.sectionCode, prerequisite, visited);
    }
    const selected = steps.filter(step => step.targetRuntimeRole === role);
    assert(selected.length > 0, server);
    for (const step of selected) check(step.code);
    if (role === "PLATFORM") {
      check("pricing:administrativeAuthoringPermission");
      check("pricing:administrativePublicationPermission");
      check("loyaltyWallet:transferPermissions");
      check("loyaltyWallet:permissionCatalogue");
      const guided = imports.initializationProfiles().circaIdentityAuthority;
      const guidedClosure = new Set();
      for (const step of guided.steps)
        for (const code of step.releaseCodes) check(code, undefined, guidedClosure);
      // Store, Axis, Profile and nConfig no longer require the two unrelated permission catalogues.
      assert.equal(guidedClosure.size, 90);
      for (const removed of ["catalog:permissionCatalogue", "wcmsExperience:permissionCatalogue"])
        assert.equal(guidedClosure.has(removed), false, removed);
      assert.deepEqual(guided.steps.flatMap(step => step.releaseCodes).filter(code => !checked.has(code)),
        ["order:specialAccessGroups", "order:specialAccessRoles"]);
    } else {
      assert.equal(imports.initializationProfiles().circaIdentityAuthority, undefined);
    }
  }
});
