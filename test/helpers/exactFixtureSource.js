/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @module nodics.kickoff/test/helpers/exactFixtureSource
 * @description Recovers original test-fixture bytes against the checksum selected by the owning historical release.
 * @owner nodics.kickoff
 * @layer test
 * @override Extend the fixture receipts when a newly documented source must reproduce earlier reviewed bytes.
 */
const fs = require('node:fs');
const path = require('node:path');
const { frameworkRoot } = require('./configuration');
const recover = require(path.join(frameworkRoot, 'nodics.foundation/modules/nTooling/test/helpers/readFrozenFixtureSource'));
const receipts = require('../fixtures/ownerSourceReplay.json');
const projectRoot = path.join(__dirname, '../..');

/**
 * @param {string} file Absolute path selected by the owning test.
 * @param {string} [expected] Checksum from its original manifest or the explicit fixture receipt.
 * @returns {Buffer} Verified original member bytes.
 */
module.exports = function exactFixtureSource(file, expected) {
    const key = path.relative(projectRoot, file).split(path.sep).join('/');
    const receipt = receipts[key];
    const original = recover(fs.readFileSync(file), expected || receipt?.originalSha256, receipt);
    if (!original) throw new Error('Cannot recover historical fixture member ' + key);
    return original;
};
