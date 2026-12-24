/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @module nodics.kickoff/test/acceptanceInfrastructureContract.test
 * @description Checks that project verification includes its configuration, Commerce and Circa adoption tests.
 * @layer test
 * @owner nodics.kickoff
 * @override Extend the owner’s test scenarios with project-specific cases and retain the existing assertions.
 */

import { ownerArtifact } from 'nodics.foundation/modules/nTooling/test/helpers/projectConfiguration.js';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const root = fileURLToPath(new URL('..', import.meta.url));
const require = createRequire(import.meta.url);
const scripts = require('../package.json').scripts;
const { frameworkRoot } = require("./helpers/configuration");
const registry = require(ownerArtifact(frameworkRoot, 'nTooling', 'defaultToolingCommandService')).loadCommands(root);
const commands = require(ownerArtifact(frameworkRoot, 'nTooling', 'defaultProjectCommandService')).resolveCommands(root);
const suites = require(ownerArtifact(frameworkRoot, 'nTooling', 'defaultTestSuiteCommandService'));

test('project verification includes its configuration, Commerce and Circa adoption tests', () => {
  assert.deepEqual(scripts, {
    test: 'nodics test:suite --suite=project:full',
    'test:native-local': 'nodics test:suite --suite=project:native-local',
    'test:waste-http': 'node test/wasteHttpRuntimeSmoke.test.mjs',
  });
  const full = suites.projectPlan(root, 'full');
  const native = suites.projectPlan(root, 'native-local');
  const tools = plan => plan.filter(step => step.tool).map(step => step.tool);
  assert.deepEqual(tools(full), [['quality:ownership'], ['project:run', 'docs:check']]);
  assert.deepEqual(tools(native), [['project:validate', '--environment=kickoffLocal'], ['quality:ownership'],
    ['project:run', 'docs:check', '--environment=kickoffLocal']]);
  assert.deepEqual(full.at(-1), { node: 'test/runtime-prepare.test.js' });
  assert.deepEqual(native.at(-1), full.at(-1));
  const qualification = suites.projectPlan(root, 'qualification');
  assert.equal(qualification[0].concurrency, 2);
  assert.deepEqual(qualification.slice(1).map(step => step.node), [
    'test/dataLifecycleClassificationContract.test.mjs', 'test/guidedInitializationProfilesContract.test.js',
    'test/localPublishingContractFreeze.test.mjs', 'test/localTopologyLifecycle.test.mjs',
  ]);
  assert(qualification[0].files.includes('test/configurationInheritanceContract.test.js'));
  const selected = suites.projectTestFiles(root, 'full');
  for (const file of [
    'test/applicationConfigurationOwnershipContract.test.js',
    'test/localPublishingRouteSecurityMatrix.test.js',
    'test/communicationActivationDataContract.test.js',
    'test/loyaltyRuntimeCompositionContract.test.js',
    'test/wasteRuntimeCompositionContract.test.js',
    'test/circaPublicationPreparationPrerequisites.test.js',
    'test/localResetCoverageContract.test.js',
    'test/locationRuntimeTopologyContract.test.js',
    'test/nativeLocalProviderIsolation.test.js',
    'test/nexusAcceleratorIntegrationContract.test.js',
    'test/runtimeDeliverySchemaAdoption.test.js',
    'test/wasteManagementAcceptanceCommandContract.test.js',
    'test/wcmsExperienceRuntimeCompositionContract.test.js',
    'modules/kickoffInt/test/editorialProcessAdapterContract.test.mjs',
  ]) assert(qualification[0].files.includes(file), file);
  for (const [suite, files] of Object.entries({
    'test:agora-commerce': ['test/agoraDemoSellingContextContract.test.js', 'test/agoraWcmsExperienceDataContract.test.js'],
    'test:identity-authority': ['test/circaMonetaryNativeAdoption.test.js',
      'test/commerceOwnershipEvidenceAdoption.test.js', 'test/runtimeEnterpriseResolutionAdoption.test.js'],
  })) {
    const subset = suites.projectTestFiles(root, suite.slice('test:'.length));
    for (const file of files) assert(subset.includes(file) && selected.includes(file), file);
  }
  assert.equal(require('../modules/circa.ewaste/package.json').scripts, undefined,
    'The reference data pack has no executable lifecycle; project validation owns its tests');
  const workflow = fs.readFileSync(path.join(root, '.github/workflows/verification.yml'), 'utf8');
  assert(workflow.includes('ref: ${{ steps.framework.outputs.sha }}'));
  assert(workflow.includes('NODICS_FRAMEWORK_SHA: ${{ vars.NODICS_FRAMEWORK_SHA }}'));
  assert(workflow.includes('[[ ! "$NODICS_FRAMEWORK_SHA" =~ ^[0-9a-fA-F]{40}$ ]]'));
  assert(workflow.indexOf('name: Select exact Framework revision') >= 0);
  assert(workflow.indexOf('name: Select exact Framework revision') < workflow.indexOf('name: Checkout selected Nodics framework commit'));
  assert(workflow.includes('nodics.kickoff/.github/native-local-framework.sha'));
  assert(workflow.includes('run: npm run test:native-local'));
  assert(workflow.includes('run: npm test'));
  assert(!workflow.includes('ref: feature/'));
});

test('the full pipeline selects every offline file once and keeps the HTTP probe opt-in', () => {
  const files = patterns => patterns.flatMap(pattern => fs.globSync(pattern, { cwd: root }))
    .map(file => file.split(path.sep).join('/')).sort();
  const authored = files(['test/**/*.test.{js,mjs}', 'modules/*/test/**/*.test.{js,mjs}']);
  const probe = 'test/wasteHttpRuntimeSmoke.test.mjs';
  const selected = suites.projectTestFiles(root, 'full').sort();
  assert.deepEqual(selected, authored.filter(file => file !== probe));
  assert.equal(scripts['test:waste-http'], 'node ' + probe);
  const native = suites.projectTestFiles(root, 'native-local');
  assert(native.length > 0 && native.length < selected.length);
  assert(native.every(file => selected.includes(file)));
  const moduleSelection = require('../modules/kickoffInt/package.json').scripts.test.split(' ').slice(2);
  assert.deepEqual(files(moduleSelection.map(file => 'modules/kickoffInt/' + file)),
    selected.filter(file => file.startsWith('modules/kickoffInt/')));
});

test('reference project adopts complete owner suites without local implementations', () => {
  for (const command of ['acceptance:commerce-journey', 'acceptance:commerce-publication', 'qualification:commerce-live',
    'acceptance:waste-backoffice', 'acceptance:waste-management', 'acceptance:loyalty-reward-checkout',
    'acceptance:local', 'acceptance:functional', 'acceptance:editorial-live', 'acceptance:runtime-grants',
    'acceptance:capability-registry', 'acceptance:guided-initialization', 'qualification:deployment']) {
    assert.equal(registry[command].acceptanceContract, true, command);
    assert(!registry[command].sourcePath.startsWith(root), command);
    assert.equal(commands[command].type, 'frameworkCommand', command);
    assert.equal(commands[command].home, 'project', command);
    assert.equal(commands[command].command, command);
  }
  const directory = path.join(root, 'scripts/acceptance');
  assert.deepEqual(fs.readdirSync(directory).filter(file => file.endsWith('Service.mjs')), []);
  assert.equal(commands['acceptance:circa-end-to-end'].type, 'frameworkCommand');
  assert.equal(commands['acceptance:circa-end-to-end'].home, 'project');
});

test('project uses canonical qualification, fresh-reset and configuration-placement gates', () => {
  for (const key of ['deployment', 'deployment:local', 'publishing-interruption-contracts',
    'publishing-soak', 'publishing-capacity', 'security-boundary']) {
    assert.equal(scripts['qualification:' + key], undefined);
    assert.equal(commands['qualification:' + key].type, 'frameworkCommand');
  }
  assert.deepEqual(commands['qualification:deployment:local'].args, ['--execute-local']);
  assert.equal(commands['acceptance:local:fresh'].command, 'acceptance:local');
  assert.equal(commands['acceptance:local:fresh'].type, 'frameworkCommand');
  assert.deepEqual(commands['acceptance:local:fresh'].args, ['--drop-local-db', '--start-runtimes']);
  assert.equal(fs.existsSync(path.join(root, 'nodics.project.json')), false);
  const failures = [];
  require(ownerArtifact(frameworkRoot, 'nTooling', 'defaultDesignPrincipleAuditService'))
    .auditConfigurationSources(failures, root, { customerProject: true });
  assert.deepEqual(failures, [], failures.join('\n'));
});

test('media and data use Framework commands without project aliases', () => {
  for (const name of ['acceptance:media-seed', 'acceptance:staged-sample-data']) {
    assert.equal(commands[name].type, 'frameworkCommand');
    assert.equal(commands[name].home, 'project');
  }
});
