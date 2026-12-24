/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @module nodics.kickoff/test/wasteHttpRuntimeSmoke.test
 * @description Verifies the expected Native Waste HTTP receiver responses and signed access boundaries.
 * @layer test
 * @owner nodics.kickoff
 * @override Extend the owner’s test scenarios with project-specific cases and retain the existing assertions.
 */

import { ownerArtifact } from 'nodics.foundation/modules/nTooling/test/helpers/projectConfiguration.js';
import assert from 'node:assert/strict';
import configuration from './helpers/configuration.js';
import { fileURLToPath, pathToFileURL } from 'node:url';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));
const { frameworkRoot } = configuration;
process.chdir(projectRoot);
const service = name => import(pathToFileURL(ownerArtifact(frameworkRoot, 'nTooling', name)));
const { projectRuntime, readProjectEnvironmentConfiguration } = await service('defaultProjectEnvironmentConfigurationService.mjs');
const profile = readProjectEnvironmentConfiguration(projectRoot, process.env.NODICS_ENVIRONMENT || process.env.ENV || '');
process.env.ENV = profile.environment;
const { assertTopologyReadiness } = await service('defaultProjectTopologyService.mjs');

// Live observation only. The operator owns topology startup and shutdown.
const receivers = ['PLATFORM', 'WASTE'].map(role => projectRuntime(profile, { role }).code);
const results = await assertTopologyReadiness(receivers);
assert.deepEqual(results.map(result => result.code), receivers);
console.log(profile.environment + ' Platform/Waste supervised HTTP readiness validated');
