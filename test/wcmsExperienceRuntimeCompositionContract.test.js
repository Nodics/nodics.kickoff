/*
 *  Copyright (c) 2026 Nodics All rights reserved.
 *
 *  This source code is licensed under the license found in the
 *  LICENSE file in the root directory of this source tree.
 */

'use strict';

const { ownerArtifact } = require('nodics.foundation/modules/nTooling/test/helpers/projectConfiguration');
const assert = require('node:assert/strict');
const path = require('node:path');
const test = require('node:test');
const configuration = require('./helpers/configuration');

/**
 * @override Extend the owner’s test scenarios with project-specific cases and retain the existing assertions.
 * @module kickoff/test/wcmsExperienceRuntimeCompositionContract
 * @description Verifies Local WCMS runtimes activate WCMS Experience with Discovery-backed delivery.
 * @layer test
 * @owner nodics.kickoff
 */

const projectRoot = path.resolve(__dirname, '..');

const runtimeDefinitions = [
    {
        server: 'wcmsStagedServer',
        role: 'WCMS_STAGED',
        authorityContext: 'wcms.staged',
        expectedDomainPacks: true
    },
    {
        server: 'wcmsOnlineServer',
        role: 'WCMS_ONLINE',
        authorityContext: 'wcms.online',
        expectedDomainPacks: false
    }
];

const discoveryModules = [
    'discoveryConfig',
    'discoveryMapping',
    'discoveryProjection',
    'discoveryPublication',
    'discoveryQuery',
    'discoveryRanking',
    'discoveryRuntime',
    'discoverySource'
];

const loadPackage = server => require(path.join(projectRoot, 'envs/kickoffLocal', server, 'package.json'));
const loadProperties = server => configuration.loadRuntime(server);
const projectConfiguration = require(ownerArtifact(configuration.frameworkRoot, 'nTooling', 'defaultProjectConfigurationProbeService'));

test('Local WCMS runtimes load WCMS Experience with its Discovery dependencies', () => {
    for (const definition of runtimeDefinitions) {
        const packageJson = loadPackage(definition.server);
        assert.equal(packageJson.nodics.kind, 'server');
        assert.deepEqual(packageJson.nodics.extends, [
            { functionalModule: 'wcms' },
            ...(definition.role === 'WCMS_STAGED' ? ['docs'] : [])
        ]);

        const properties = loadProperties(definition.server);
        assert.equal(properties.runtimeRole.code, definition.role);
    const active = configuration.activeModuleNames(properties);
    for (const moduleName of ['nodics.wcms', 'wcms', 'nodics.discovery', 'wcmsExperience', 'search', 'elastic', ...discoveryModules])
      assert(active.includes(moduleName), moduleName);
    for (const moduleName of ['search', 'elastic', ...discoveryModules])
      assert(!properties.activeModules.modules.includes(moduleName), moduleName + ' inherits canonical dependencies');
    assert.equal(configuration.searchConfiguration(properties, 'discoveryProjection').options.engine, 'elastic');
        assert.equal(properties.search.discoveryProjection.options.enabled, true);
    assert.equal(configuration.searchConfiguration(properties, 'wcmsExperience').options.engine, 'elastic');
        assert.equal(properties.search.wcmsExperience.options.enabled, true);
    }
});

test('WCMS owner metadata preserves the exact publication authority contexts', () => {
    for (const definition of runtimeDefinitions) {
        const authored = require(path.join(projectRoot, 'envs/kickoffLocal', definition.server, 'config/properties'));
        assert.equal(authored.runtimeAuthorityContexts, undefined);
        const { properties, ownershipEvidence } = projectConfiguration.read({
            projectRoot, frameworkRoot: configuration.frameworkRoot, environment: 'kickoffLocal', server: definition.server,
        });
        assert.deepEqual(properties.runtimeAuthorityContexts, { default: null, modules: {}, schemas: {} });
        const registrations = ownershipEvidence.registrations;
        for (const moduleName of ['cms', 'media', 'editorial', 'wcmsExperience', 'publish', ...discoveryModules]) {
            const claims = registrations.find(entry => entry.moduleName === moduleName)?.authorityClaims || [];
            if (['discoveryQuery', 'discoveryRuntime'].includes(moduleName)) assert.deepEqual(claims, []);
            else {
                assert.ok(claims.length > 0, moduleName + ' supplies registry claims');
                for (const claim of claims) assert.equal(claim.authorityContext, definition.authorityContext);
            }
        }
        for (const moduleName of ['discoveryQuery', 'discoveryRuntime'])
            assert.notEqual(properties.servers[moduleName]?.remoteOnly, true, moduleName + ' stays co-located');
    }
});

test('Staged WCMS keeps customer content packs local while Online remains delivery-only', () => {
    const staged = loadProperties('wcmsStagedServer');
    const online = loadProperties('wcmsOnlineServer');

    assert(configuration.activeModuleNames(staged).includes('agora.apparel'));
    assert(configuration.activeModuleNames(staged).includes('nexus.web'));
    assert.equal(staged.runtimeRole.publication, 'STAGED');

    assert.equal(configuration.activeModuleNames(online).includes('agora.apparel'), false);
    assert.equal(configuration.activeModuleNames(online).includes('nexus.web'), false);
    assert.equal(online.runtimeRole.publication, 'ONLINE');
    assert.equal(Object.hasOwn(online.data.dataReleases, 'allowedDestinationRoles'), false,
        'Retired role-keyed import policy must not be restored; explicit owner admission applies');
});

// Runtime proof is deployment-owned; omission must never inherit the shared sample key.
test('All seven Local runtimes resolve distinct retained proof without sample fallback', () => {
    const helper = require('./helpers/configuration');
    const selections = [
        'platformServer',
        'processServer',
        'wcmsStagedServer',
        'wcmsOnlineServer',
        'commerceServer',
        'commerceStagedServer',
        'wasteServer'
    ];
    const instances = new Set();
    for (const server of selections) {
        const missing = helper.loadRuntime(server);
        assert.equal(missing.defaultAuthDetail.apiKey, null);
        assert.equal(missing.authSecurity.securityStamp.failClosed, true);
        assert.equal(missing.authSecurity.securityStamp.cacheModuleName, 'auth');
        assert.equal(missing.cache.auth.channels.auth.engine, 'redis');
        assert.equal(missing.cache.auth.channels.auth.fallback, false);
        assert(helper.activeModuleNames(missing).includes('redisCache'));
        instances.add(missing.runtimeIdentity.instanceCode);
        const supplied = helper.loadRuntime(server, 'kickoffLocal', { NODICS_API_KEY: 'isolated-proof-binding-check' });
        assert.equal(supplied.defaultAuthDetail.apiKey, 'isolated-proof-binding-check');
        assert.equal(supplied.defaultAuthDetail.entCode, 'default');
    }
    assert.equal(instances.size, selections.length);
    const unselected = helper.loadRuntime('commerceServer');
    assert.equal(helper.activeModuleNames(unselected).includes('redisCache'), true);
    assert.equal(unselected.authSecurity.securityStamp.cacheModuleName, 'auth');
});
