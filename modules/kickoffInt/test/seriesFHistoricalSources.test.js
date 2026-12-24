/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @module kickoffInt/test/seriesFHistoricalSources
 * @description Verifies the original Series F data selection using nImport's manifest inspector and checks every documented project fixture against its recorded bytes.
 * @owner kickoffInt
 * @layer test
 * @override Register new owner fixtures separately and retain both historical release identities.
 */
const { ownerArtifact } = require('nodics.foundation/modules/nTooling/test/helpers/projectConfiguration');
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { frameworkRoot } = require('../../../test/helpers/configuration');
const exact = require('../../../test/helpers/exactFixtureSource');
const members = require('../../../test/fixtures/ownerSourceReplay.json');
const materialize = require('./fixtures/series-f-local/materialize.cjs');
const importRoot = path.join(frameworkRoot, 'nodics.foundation/modules/nData/nImport/import');
const owner = Object.create(require(ownerArtifact(frameworkRoot, 'import', 'defaultDataReleaseService')));
owner.configuration = () => require(path.join(importRoot, 'config/properties')).data.dataReleases;
owner.error = (code, message) => Object.assign(new Error(message), { code });
const project = path.resolve(__dirname, '../../..');
const hash = bytes => crypto.createHash('sha256').update(bytes).digest('hex');

test('original owner fixtures retain their exact bytes and Series F source identities', t => {
    for (const [name, entry] of Object.entries(members)) {
        const file = path.join(project, name);
        const documented = exact(file, entry.documentedSha256);
        assert.equal(hash(documented), entry.documentedSha256, name);
        assert.equal(hash(exact(file, entry.originalSha256)), entry.originalSha256, name);
        assert.throws(() => exact(file, '0'.repeat(64)), /Cannot recover/);
        if (entry.originalText !== undefined) {
            const restore = require(path.join(frameworkRoot, 'nodics.foundation/modules/nTooling/test/helpers/readFrozenFixtureSource'));
            const source = documented;
            assert.equal(restore(source, entry.originalSha256, { ...entry, originalText: entry.originalText + '\n' }), undefined);
            assert.equal(restore(source, entry.originalSha256, { ...entry, originalText: {} }), undefined);
        }
    }
    const root = materialize();
    t.after(() => fs.rmSync(root, { recursive: true, force: true }));
    const manifestPath = path.join(root, 'data/manifest.json');
    const manifest = JSON.parse(fs.readFileSync(manifestPath));
    assert.deepEqual(fs.readFileSync(manifestPath), fs.readFileSync(path.join(__dirname, 'fixtures/series-f-local/data/manifest.json')));
    for (const [code, section] of Object.entries(manifest.sections)) {
        const selected = owner.inspectSourceManifest({ name: manifest.module, path: root }, manifestPath, section, code);
        assert.equal(selected.version, section.version);
        assert.equal(selected.releaseCode, manifest.module + ':' + code);
    }
});
