/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";
/**
 * @module circa.ewaste/test/enterpriseRoleBaselineFixture
 * @description Test-only discovery of sealed owner identity dependencies, not a runtime role resolver.
 * @owner circa.ewaste
 * @layer test
 * @override Place a project-specific fixture in the project test tree and import it from the tests that require it.
 */
const { ownerArtifact } = require('nodics.foundation/modules/nTooling/test/helpers/projectConfiguration');
const fs = require("node:fs"), path = require("node:path"), crypto = require("node:crypto");
const { frameworkRoot } = require("../../../test/helpers/configuration");
const modules = require(ownerArtifact(frameworkRoot, 'nTooling', 'defaultModuleLlmContextUtilsService')).scanModules(frameworkRoot);
const roots = Object.fromEntries(modules.map(m => [m.name, m.path]));
roots["circa.ewaste"] = path.resolve(__dirname, "..");
const importRoot = roots.import;
const releasePolicy = require(path.join(importRoot, "config/properties")).data.dataReleases;
const releaseReader = {
  ...require(path.join(importRoot, "src/service/release/defaultDataReleaseService")),
  configuration: () => releasePolicy,
};
const hash = value => crypto.createHash("sha256").update(value).digest("hex");
const releases = new Map(), roles = {}, groups = {}, permissions = {};
function visit(owner, code) {
  const key = owner + ":" + code;
  if (releases.has(key)) return releases.get(key);
  const section = require(path.join(roots[owner], "data/manifest.json")).sections[code];
  if (!section) throw Error("Missing release " + key);
  const prerequisites = releaseReader.validatePrerequisites(section.prerequisites);
  const checksum = releaseReader.releaseFileChecksum(section.files, prerequisites);
  const release = {owner, code, section, checksum};
  releases.set(key, release);
  for (const ref of prerequisites) {
    const target = visit(ref.moduleName, ref.sectionCode);
    if (ref.version !== target.section.version || ref.checksum !== target.checksum) throw Error("Drifted prerequisite " + key + " -> " + ref.moduleName + ":" + ref.sectionCode);
  }
  for (const [file, expected] of Object.entries(section.files)) {
    const absolute = path.join(roots[owner], "data", file);
    if (hash(fs.readFileSync(absolute)) !== expected) throw Error("Drifted file " + absolute);
    if (!file.includes("/headers/") || !file.endsWith(".js")) continue;
    for (const header of Object.values(require(absolute).profile || {})) {
      const {schemaName, dataFilePrefix} = header.options;
      const target = {enterpriseRole:roles, userGroup:groups, permission:permissions}[schemaName];
      if (!target) continue;
      const recordFile = Object.keys(section.files).find(f => path.basename(f) === dataFilePrefix + ".js");
      if (!recordFile) throw Error("Missing identity records " + dataFilePrefix);
      for (const row of Object.values(require(path.join(roots[owner], "data", recordFile)))) {
        if (target[row.code]) throw Error("Duplicate destination identity " + row.code);
        target[row.code] = row;
      }
    }
  }
  return release;
}
// Match the current release pins and independently preserve the original role-stage scope.
const original = require("./evidence/setup-observation/circa-native-reviewed-revision-25.json").stages.slice(50, 76);
const selected = require("../config/properties").publish.setup.observation.plans["circa-native-reviewed"];
const bytes = fs.readFileSync(path.join(roots["circa.ewaste"], selected.path));
if (hash(bytes) !== selected.checksum) throw Error("Changed setup observation");
const setup = JSON.parse(bytes).stages.slice(50, 76);
const scope = ({ release, ...stage }) => ({ ...stage, releaseCode: release.releaseCode, owner: release.moduleName, section: release.sectionCode });
require("node:assert/strict").deepEqual(setup.map(scope), original.map(scope));
if (setup.length !== 26 || setup[0].code !== "digitalCore:enterpriseParticipationAccess" ||
    setup.at(-1).code !== "digitalCore:enterpriseRoles") throw Error("Sealed role scope changed");
for (const stage of setup) {
  const reference = stage.release;
  const actual = visit(reference.moduleName, reference.sectionCode);
  if (stage.code !== actual.owner + ":" + actual.code || reference.releaseCode !== stage.code ||
      actual.section.version !== reference.version || actual.checksum !== reference.checksum) {
    throw Error("Drifted sealed role release " + stage.code);
  }
}
visit("circa.ewaste", "circaCommerceStaffAssignments");
// Existing native Waste administrator ancestry is part of the demo employee composition.
visit("wasteCore", "accessGroups");
function effective(groupCodes, visited = new Set()) {
  const result = new Set();
  for (const code of groupCodes) {
    if (visited.has(code)) continue;
    visited.add(code);
    const group = groups[code];
    if (!group || group.active !== true) throw Error("Missing active group " + code);
    for (const permission of [...(group.permissions || []), ...effective(group.parentGroups || [], visited)]) result.add(permission);
  }
  return [...result].sort();
}
module.exports = {roles, groups, permissions, releases, effective, roots};
