/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @module circa.ewaste/test/helpers/deploymentPolicy
 * @description Reads the actual reference deployment policy for isolated domain tests; no runtime listeners or policy copies.
 * @owner circa.ewaste
 * @layer test
 * @override Place a project-specific fixture in the project test tree and import it from the tests that require it.
 */
const { loadRuntime } = require('../../../../test/helpers/configuration');
const cache = new Map();
module.exports = {
    /**
     * Clone a cached runtime projection so a test cannot mutate the next caller's view.
     * @param {string} [server] Server package to inspect.
     * @param {string} [environment] Environment containing the server.
     * @returns {Object} Independent projection for the selected receiver.
     */
    runtime(server = 'wasteServer', environment = 'kickoffLocal') {
        const key = environment + '/' + server;
        if (!cache.has(key)) cache.set(key, loadRuntime(server, environment));
        return structuredClone(cache.get(key));
    }
};
