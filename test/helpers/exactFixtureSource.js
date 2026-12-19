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
const { execFileSync } = require('node:child_process');
const { createHash } = require('node:crypto');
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
    const digest = expected || receipt?.originalSha256;
    // Retired receiver decisions have no importable source. Match the original module, member and pin.
    const retired = Object.entries(require('../evidence/owner-sample-replay/retiredOperatorReleases.json'))
        .find(([, release]) => Object.keys(release.section.files).some(name =>
            key === 'modules/' + release.moduleName + '/data/' + name));
    if (retired) {
        const [name, release] = retired;
        const [[relative, pin]] = Object.entries(release.section.files);
        const bytes = fs.readFileSync(path.join(projectRoot, 'test/evidence/owner-sample-replay', name + '.json'));
        if (createHash('sha256').update(bytes).digest('hex') !== pin ||
            createHash('sha256').update(relative + ':' + pin).digest('hex') !== release.releaseChecksum)
            throw new Error('Retired operator release evidence changed');
        if (digest === pin) return bytes;
    }
    const action = require('../evidence/owner-sample-replay/workflowActionApprovalRelease.json');
    const [member] = Object.keys(action.section.files);
    const archivedAction = key === 'modules/' + action.moduleName + '/data/' + member;
    if (archivedAction && digest === action.section.files[member]) {
        const bytes = fs.readFileSync(path.join(projectRoot, 'test/evidence/owner-sample-replay/workflowActionApprovals.json'));
        if (createHash('sha256').update(bytes).digest('hex') !== digest) throw new Error('Workflow replay member changed');
        return bytes;
    }
    // Six publisher selections used receiver-specific files, then two shared portable members.
    const publishing = Object.values(require('../evidence/owner-sample-replay/retiredPublishingReleases.json'));
    const base = 'modules/kickoffCore/data/';
    const shared = publishing.find(pin => key === base + Object.keys(pin.section.files)[0] ||
        (key === base + pin.previousMember && digest === Object.values(pin.section.files)[0]));
    if (shared) {
        const [[relative, pin]] = Object.entries(shared.section.files);
        const bytes = fs.readFileSync(path.join(projectRoot, 'test/evidence/owner-sample-replay', shared.file));
        if (digest !== pin || createHash('sha256').update(bytes).digest('hex') !== pin ||
            createHash('sha256').update(relative + ':' + pin).digest('hex') !== shared.releaseChecksum)
            throw new Error('Publisher release evidence changed');
        return bytes;
    }
    const archivedPublisher = publishing.some(pin => key === base + pin.previousMember);
    const original = retired || archivedAction || archivedPublisher ? undefined : recover(fs.readFileSync(file), digest, receipt);
    if (original) return original;

    // The earlier Store release retained its channel identity without a verified application.
    if (key === 'modules/agora.apparel/data/sample-v001/store/records/agoraApparelSalesChannelData.js') {
        const retained = file.replace(path.join('agora.apparel', 'data') + path.sep,
            path.join('agora.apparel', 'test', 'fixtures', 'beforeApparelOfferRenewal') + path.sep);
        const verified = recover(fs.readFileSync(retained), digest, receipt);
        if (verified) return verified;
    }

    // A business-data revision can also precede an earlier documentation-only revision.
    if (/^modules\/[A-Za-z0-9_.-]+\/data\//.test(key) && !key.split('/').includes('..') && /^[a-f0-9]{64}$/.test(digest || '')) {
        const archive = fs.readFileSync(path.join(projectRoot, 'test/evidence/owner-sample-replay/previous-release-zero.tar.gz'));
        if (createHash('sha256').update(archive).digest('hex') !==
            'f723f5dfcb60629f99e2c20a6a7846012b21ca7e41f05edc15ea8b47b407673f')
            throw new Error('Historical Sample evidence checksum mismatch');
        let retained;
        try {
            retained = execFileSync('tar', ['-xOzf', '-', key], {
                input: archive, maxBuffer: 8 * 1024 * 1024, stdio: 'pipe'
            });
        } catch (cause) {
            throw new Error('Cannot recover historical fixture member ' + key, { cause });
        }
        const verified = recover(retained, digest, receipt);
        if (verified) return verified;
        const prefix = 'modules/kickoffCore/data/';
        const portablePins = require('../evidence/owner-sample-replay/caller-placement-v3-checksums.json');
        if (key.startsWith(prefix) && portablePins[key.slice(prefix.length)] === digest) {
            const previous = JSON.parse(retained);
            delete previous.receiver;
            previous.contractVersion = 3;
            const portable = Buffer.from(JSON.stringify(previous, null, 2) + '\n');
            if (createHash('sha256').update(portable).digest('hex') === digest) return portable;
        }
    }
    throw new Error('Cannot recover historical fixture member ' + key);
};
