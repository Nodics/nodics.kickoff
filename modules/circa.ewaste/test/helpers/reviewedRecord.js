/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";
/**
 * @module circa.ewaste/test/helpers/reviewedRecord
 * @description Reads checksum-verified reference data from the named module, receiver and EXPLICIT owner release.
 * @owner circa.ewaste
 * @layer test
 * @override Place a project-specific fixture in the project test tree and import it from the tests that require it.
 */
const assert = require("node:assert/strict");
const { createHash } = require("node:crypto");
const { readFileSync } = require("node:fs");
const path = require("node:path");

function reviewedRecord(moduleName, section, owner, destinationRole, recordName) {
  const data = path.resolve(__dirname, "../../..", moduleName, "data");
  const release = require(path.join(data, "manifest.json")).sections[section];
  assert.equal(release.selectionPolicy, "EXPLICIT", section);
  assert.equal(release.owningDomain, owner, section);
  assert.ok(destinationRole, "Expected a receiver for " + section);
  assert.equal(release.destinationRole, destinationRole, section);
  for (const [file, checksum] of Object.entries(release.files))
    assert.equal(createHash("sha256").update(readFileSync(path.join(data, file))).digest("hex"), checksum, file);
  const records = Object.keys(release.files).filter(file =>
    !file.includes("/headers/") && (!recordName || path.basename(file) === recordName));
  assert.equal(records.length, 1, section);
  return require(path.join(data, records[0]));
}
module.exports = { reviewedRecord };
