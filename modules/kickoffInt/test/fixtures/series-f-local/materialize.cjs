/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @module kickoffInt/test/fixtures/series-f-local/materialize
 * @description Reconstructs the original selected and retained Series F sources for offline nImport replay in a disposable directory.
 * @owner kickoffInt
 * @layer test
 * @override Preserve the historical manifest and add separate fixtures for new releases.
 */
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const exact = require('../../../../../test/helpers/exactFixtureSource');
const entries = require('../../../../../test/fixtures/ownerSourceReplay.json');
const project = path.resolve(__dirname, '../../../../..');

/** @returns {string} A new temporary fixture root. The caller removes it after verification. */
module.exports = function materializeSeriesF() {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'nodics-series-f-source-'));
    try {
        const source = path.join(__dirname, 'data');
        fs.cpSync(source, path.join(root, 'data'), { recursive: true });
        for (const [name, record] of Object.entries(entries)) {
            const file = path.join(project, name);
            const relative = path.relative(source, file);
            if (relative.startsWith('..' + path.sep) || path.isAbsolute(relative)) continue;
            fs.writeFileSync(path.join(root, 'data', relative), exact(file, record.originalSha256));
        }
        return root;
    } catch (error) {
        fs.rmSync(root, { recursive: true, force: true });
        throw error;
    }
};
