/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @override Extend the owner’s test scenarios with project-specific cases and retain the existing assertions.
 * @module test/nexusAcceleratorIntegrationContract @description Observes accelerator ownership and runtime isolation through nConfig without starting services or importing data. @layer test @owner nodics.kickoff */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { loadRuntime, activeModuleNames, frameworkRoot } = require('./helpers/configuration');
const projectRoot = path.resolve(__dirname, '..');
assert.equal(fs.existsSync(path.join(projectRoot, 'modules/nexus.web')), false, 'There must be one content owner');
const staged = activeModuleNames(loadRuntime('wcmsStagedServer', 'kickoffLocal'));
assert(staged.includes('nexus'));
assert.deepEqual(require(path.join(frameworkRoot, 'nodics.accelerators/modules/nexus/package.json')).requiredModules, ['nexusCore']);
assert(require('../envs/kickoffLocal/wcmsStagedServer/package.json').nodics.activeModules.modules.includes('web'));
assert(staged.includes('nexus.web'));

const platform = activeModuleNames(loadRuntime('platformServer', 'kickoffLocal'));
assert(platform.includes('nexusCore'));
assert.equal(platform.includes('nexus.web'), false);
assert.equal(platform.includes('cms'), false);

const processModules = activeModuleNames(loadRuntime('processServer', 'kickoffLocal'));
assert(processModules.includes('nexus.web'));
assert.equal(processModules.includes('cms'), false, 'Operational content must not activate WCMS');
console.log('Nexus accelerator mapping and independent runtime composition validated');
