/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @module kickoff/test/runtimeAssignmentDataPack
 * @description Checks the canonical Kickoff placement graph against each runtime's actual token request without installing data or starting servers.
 * @owner nodics.kickoff
 * @layer test
 * @override Exercise project-specific behavior in the contributing module’s tests and retain the nodics.kickoff owner checks.
 */
const { ownerArtifact } = require('nodics.foundation/modules/nTooling/test/helpers/projectConfiguration');
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { assertNoKickoffCoreData, frameworkRoot, loadRuntime, activeModuleNames} = require('./helpers/configuration');
const projectRoot = path.resolve(__dirname, '..');
const probe = require(ownerArtifact(frameworkRoot, 'config', 'defaultDeploymentConfigurationProjectionService'));
const graph = require(ownerArtifact(frameworkRoot, 'config', 'defaultDeploymentModuleOwnershipService'));
const provider = require(ownerArtifact(frameworkRoot, 'nService', 'defaultInternalAuthenticationProviderService'));
test('each enabled native runtime requests its installed placement without a Kickoff grant pack', async () => {
    assertNoKickoffCoreData();
    await probe.resolve({projectRoot, frameworkRoot, environment:'kickoffLocal', server:'platformServer'});
    const placements = graph.runtimePlacements();
    assert.equal(placements.length, 7);
    for (const placement of placements) {
        const runtime = loadRuntime(placement.serverCode);
        global.CONFIG = {get: key => runtime[key]};
        global.NODICS = {getActiveModules: () => activeModuleNames(runtime), getServerName: () => placement.serverCode,
            getSelectedEnvironmentName: () => 'kickoffLocal', getEnvironmentName: () => 'nodics.kickoff'};
        const headers = provider.buildRuntimeIdentityHeaders('default');
        assert.equal(headers['x-nodics-runtime-instance'], placement.instanceCode);
        assert.deepEqual(new Set(headers['x-nodics-modules'].split(',')), new Set(placement.modules), placement.serverCode);
    }
});

test('fresh Profile Init covers the exact standard operations and honors narrowed and revoked assignments', async () => {
    const profile = path.join(frameworkRoot, 'nodics.platform/modules/profile');
    const identity = name => require(ownerArtifact(frameworkRoot, 'profile', name));
    const auth = identity('defaultRuntimeAuthorizationService');
    const access = identity('defaultDeploymentAccessService');
    const groups = require(path.join(profile, 'data/init-v001/records/identity/profileUserGroupData'));
    const context = { module: { exports: {} }, CONFIG: {}, require: name => {
        assert.equal(name, 'nodics.foundation/modules/nAuth/src/service/security/defaultAuthSecurityService');
        return { validateBootstrapIdentity: () => ({}) };
    } };
    require('node:vm').runInNewContext(require('node:fs').readFileSync(path.join(profile,
        'data/init-v001/records/identityBootstrap/preservedServiceEmployeeData.js'), 'utf8'), context);
    const person = structuredClone(context.module.exports.record1);
    // Match the authenticated Employee result, keeping direct key rights separate.
    person.userGroupPermissions = Object.values(groups).filter(group =>
        group.active && person.userGroups.includes(group.code)).flatMap(group => group.permissions);
    const permissions = [...person.apiKeyScopes];
    const available = new Set([...permissions, ...person.userGroupPermissions]);
    const manifest = require(path.join(profile, 'data/manifest.json')).sections['init-v001'];
    const catalogue = new Set();
    const owner = require(ownerArtifact(frameworkRoot, 'config', 'utils', 'utils'));
    const resolve = owner.createInstalledSourceResolver({ framework: frameworkRoot, project: projectRoot });
    for (const dependency of manifest.prerequisites) {
        const root = resolve(dependency.moduleName).path;
        const section = require(path.join(root, 'data/manifest.json')).sections[dependency.sectionCode];
        for (const file of Object.keys(section.files)) {
            if (!file.includes('/records/identity/') || !file.endsWith('PermissionData.js')) continue;
            for (const row of Object.values(require(path.join(root, 'data', file)))) if (row.active) catalogue.add(row.code);
        }
    }
    for (const selection of ['all', 'none']) {
        await probe.resolve({ projectRoot, frameworkRoot, environment: 'kickoffLocal', server: 'platformServer',
            variables: { NODICS_AGORA_DOMAINS: selection } });
        const grants = access.startupModels('default');
        const topology = graph.runtimeTopology().filter(row => row.instanceCode);
        assert.deepEqual(Object.fromEntries(topology.map(row => [row.serverCode, row.standardIntegrations.length])), {
            commerceServer: 5, commerceStagedServer: 2, platformServer: 3, processServer: 10,
            wasteServer: 8, wcmsOnlineServer: 0, wcmsStagedServer: 1
        });
        assert.equal(grants.length, 7);
        for (const grant of grants) {
            const scope = grant.runtimeScope;
            const row = topology.find(item => item.serverCode === scope.serverCode);
            assert.deepEqual(scope.modules, [...row.modules.filter(m => !row.remoteModules.includes(m)), ...row.remoteModuleGrants].sort());
            assert.deepEqual(scope.permissions, scope.permissions.slice().sort());
            for (const permission of scope.permissions) {
                assert(available.has(permission), 'Missing service permission ' + permission);
                assert(catalogue.has(permission), 'Missing Init permission ' + permission);
            }
            assert(!scope.permissions.includes('profile.tenant.namespace.bind'));
            assert(!scope.permissions.includes('commerce.product.publish'));
            assert(!scope.permissions.includes('process.instance.start.internal'));
            assert(!scope.permissions.includes('process.instance.retire.internal'));
            assert(!scope.permissions.includes('commerce.bid.participate'));
            assert.equal(scope.permissions.includes('publish.setup.observe'), scope.serverCode === 'platformServer');
            if (scope.serverCode === 'wasteServer') {
                assert(scope.modules.includes('bidding') && scope.modules.includes('workflow'));
                assert(!scope.modules.includes('product'));
                for (const missing of ['media.evidence.read',
                    'profile.externalIdentity.prepare', 'profile.sessionContext.validate']) assert(!scope.permissions.includes(missing));
                for (const read of ['profile.enterprise.reference.read', 'profile.address.reference.read',
                    'profile.customer.reference.read']) assert(scope.permissions.includes(read));
            }
            if (scope.serverCode === 'commerceServer') {
                // The selected inactive owner contributes qualification before customer layers.
                // A projection that sees only Digital's local defaults drops transfer but keeps listing.
                assert(scope.permissions.includes('waste.asset.sale.transfer'));
                assert(scope.permissions.includes('waste.asset.marketplace.project'));
                assert(scope.permissions.includes('profile.commerce.notification.recipient.resolve'));
                assert(scope.permissions.includes('profile.enterprise.reference.read'));
                assert(!scope.permissions.includes('profile.address.reference.read'));
            }
            assert.equal(scope.permissions.includes('waste.asset.listing.intent.read'), scope.serverCode === 'commerceStagedServer');
            assert(!scope.permissions.includes('auth.internal.token.read.anyTenant'));
            const request = { tenant: 'default', authData: { tenant: 'default', entCode: grant.enterpriseCode, person, permissions },
                headers: { 'x-nodics-project': scope.projectCode, 'x-nodics-environment': scope.environmentCode,
                    'x-nodics-server': scope.serverCode, 'x-nodics-runtime-instance': scope.instanceCode,
                    'x-nodics-module-selection': 'approved' } };
            const governance = SERVICE.DefaultPrincipalSecurityStampGovernanceService;
            const original = governance.inventory;
            try {
                governance.inventory = async () => {
                    const persisted = structuredClone(grant);
                    persisted.runtimeScope.modules.reverse();
                    persisted.runtimeScope.permissions.reverse();
                    return [persisted];
                };
                const issued = await auth.authorize(request);
                assert.deepEqual(issued.modules, scope.modules);
                assert.deepEqual(issued.userGroups, []);
                assert.deepEqual(issued.permissions, scope.permissions);
                assert.equal(issued.runtimeScope.assignmentCode, grant.code);
                for (const { name } of row.standardIntegrations) {
                    const before = scope.modules;
                    scope.modules = before.filter(target => target !== name);
                    const reduced = await auth.authorize(request);
                    assert.deepEqual(reduced.modules, scope.modules);
                    const retained = new Set(row.standardIntegrations.filter(item => item.name !== name)
                        .flatMap(item => item.permissions));
                    for (const action of row.standardIntegrations.find(item => item.name === name).permissions)
                        if (!retained.has(action)) assert(!reduced.permissions.includes(action));
                    scope.modules = before;
                }
                // A retained assignment is only a ceiling. Disappearing metadata must narrow it even
                // when the stale permission still exists on the principal and its persisted row.
                const topologyRead = graph.runtimeTopology;
                try {
                    for (const removed of [...row.standardIntegrations, null]) {
                        graph.runtimeTopology = () => topologyRead.call(graph).map(item => {
                            if (item.serverCode !== row.serverCode) return item;
                            const active = item.standardIntegrations.filter(target => removed && target.name !== removed.name);
                            const targets = new Set([...item.startupTargets, ...active.map(target => target.name)]);
                            return { ...item, standardIntegrations: active,
                                remoteModuleGrants: item.remoteModuleGrants.filter(name => targets.has(name)) };
                        });
                        const current = access.startupModels('default').find(model => model.code === grant.code).runtimeScope;
                        const narrowed = await auth.authorize(request);
                        assert.deepEqual(narrowed.modules, current.modules);
                        assert.deepEqual(narrowed.permissions, current.permissions);
                    }
                } finally {
                    graph.runtimeTopology = topologyRead;
                }
                assert.deepEqual((await auth.authorize(request)).permissions, scope.permissions);
                // A returning owner cannot restore a withdrawn assignment or permission.
                const previous = scope.permissions;
                scope.permissions = ['auth.internal.token.read'];
                assert.deepEqual((await auth.authorize(request)).permissions, scope.permissions);
                scope.permissions = previous;
                grant.active = false;
                await assert.rejects(auth.authorize(request), { code: 'ERR_AUTH_00003' });
            } finally {
                governance.inventory = original;
            }
        }
    }
});
