/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @module circa.ewaste/test/circaLocationMapView.test
 * @description Checks that circa uses its sealed viewport reference without adding an initialization stage.
 * @layer test
 * @owner circa.ewaste
 * @override Extend the owner’s test scenarios with project-specific cases and retain the existing assertions.
 */
'use strict';

const { ownerArtifact } = require('nodics.foundation/modules/nTooling/test/helpers/projectConfiguration');
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const config = require('../config/properties');
const { applicationProfile, frameworkRoot, loadRuntime } = require('../../../test/helpers/configuration');

test('Circa uses its sealed viewport reference without adding an initialization stage', () => {
    assert.equal(config.locationMapConfiguration, undefined);
    const properties = loadRuntime('platformServer');
    const packages = applicationProfile(properties, 'circa').dataPackages;
    assert.deepEqual(packages.filter(entry => entry.code.startsWith('locationMap:')).map(entry => entry.code), ['locationMap:core-map-reference']);
    assert(!packages.some(entry => entry.code === 'circa.ewaste:locationMapViewports'));
});

test('Circa reads the Sample viewport through LocationMap with tenant-owned providers and saved overrides', async t => {
    const projection = require(ownerArtifact(frameworkRoot, 'config', 'defaultDeploymentConfigurationProjectionService'));
    await projection.resolve({
        projectRoot: path.resolve(__dirname, '../../..'), frameworkRoot, environment: 'kickoffLocal', server: 'wasteServer',
    });
    const originalServices = global.SERVICE;
    const originalUtils = Object.getOwnPropertyDescriptor(global, 'UTILS');
    t.after(() => {
        global.SERVICE = originalServices;
        if (originalUtils) Object.defineProperty(global, 'UTILS', originalUtils);
        else delete global.UTILS;
    });
    global.SERVICE = Object.create(originalServices);
    global.UTILS = { ...global.UTILS, ...require(ownerArtifact(frameworkRoot, 'database', 'utils', 'utils')) };
    const found = result => ({ code: 'SUC_FIND_00000', count: result.length, result });
    const map = SERVICE.DefaultLocationMapConfigurationOperationService;
    const imports = SERVICE.DefaultDataReleaseService;
    const experience = SERVICE.DefaultEWasteExperienceService;
    const settings = CONFIG.get('eWaste');
    const presentation = require('../data/sample-v001/experience/records/presentation.json');
    assert.deepEqual(experience.presentation(settings), presentation);
    assert.deepEqual(experience.presentation({ ...settings, presentation: { walletLabels: { points: 'My points' } } }),
        { ...presentation, walletLabels: { points: 'My points', circaCarbon: 'Carbon units' } });
    const rows = new Map();
    SERVICE.DefaultLocationMapProviderConfigurationService = {
        get: async ({ tenant, query }) => found((rows.get(tenant) || [])
            .filter(record => record.tenant === tenant && record.usageCode === query.usageCode)),
    };
    SERVICE.DefaultLocationMapProviderService = { get: async () => found([]) };
    const manifest = require('../data/manifest.json');
    for (const sectionCode of ['locationPublicSurfaceTenantPin', 'locationPublicSurface']) {
        assert.equal(manifest.sections[sectionCode], undefined);
        assert.throws(() => imports.discoverManifestRelease({ moduleName: manifest.module, sectionCode }, 'sample'));
    }
    const { record0 } = require(path.join(frameworkRoot,
        'nodics.location/modules/locationMap/data/core-v001/records/location/locationMapUsageData'));
    const model = structuredClone(record0);
    const tenant = CONFIG.get('defaultTenant');
    const write = { tenant, authData: { tenant }, model };
    assert.equal(map.pinUsage(write), true);
    assert.equal(model.tenant, tenant);
    assert.throws(() => map.pinUsage({ ...write, authData: { tenant: 'foreign' } }));
    assert.throws(() => map.pinUsage({ ...write, model: { ...model, tenant: 'foreign' } }));
    assert.throws(() => map.pinUsage({ ...write, authData: {} }));
    assert.equal(CONFIG.get('locationMapConfiguration').publicSurfaceCodes, null);
    const usageCode = 'COLLECTION_CENTRE_MAP';
    const usage = { ...model };
    let allowed = true;
    SERVICE.DefaultSecuredRequestPipelineService = {
        getGrantedPermissions: () => allowed ? ['location.map.surface.review'] : ['system.schema.manage'],
        isPermissionGranted: (permission, permissions) => permissions.includes(permission),
    };
    const command = (action, preview) => map.reviewSurface({ tenant, authData: { tenant, loginId: 'operator',
        principalType: 'human', tokenType: 'access', entCode: 'default' },
        httpRequest: { body: { usageCode, surfaceCode: 'CIRCA', action, ...(preview && { preview }) } } });
    SERVICE.DefaultLocationMapUsageService = {
        update: async ({ query, model }) => {
            assert.equal(query.revision, usage.revision);
            assert.equal(query.tenant, tenant);
            assert.equal(query.code, usageCode);
            assert.deepEqual(query.publicApplicationSurfaceCodes, usage.publicApplicationSurfaceCodes ?? { $exists: false });
            Object.assign(usage, model.$set);
            return { code: 'SUC_UPD_00000', result: { matchedCount: 1, modifiedCount: 1 } };
        },
        get: async ({ tenant, query }) => {
            assert.deepEqual(query, { tenant, code: usageCode });
            return found(tenant === usage.tenant ? [usage] : []);
        },
    };
    const viewport = [{ surfaceCode: 'CIRCA', usageCode, defaultCenterLatitude: 25.2048,
        defaultCenterLongitude: 55.2708, defaultZoom: 9 }];
    assert.deepEqual(imports.activeContentPackSampleSource('circa.ewaste', 'locationMapViewports'), viewport);
    const read = (tenant, surfaceCode) => map.getEffectiveConfiguration({ tenant, query: { usageCode, surfaceCode } });
    const fresh = await read('fresh', 'CIRCA');
    assert.deepEqual(fresh.defaultCenter, { latitude: 25.2048, longitude: 55.2708 });
    assert.equal(fresh.defaultZoom, 9);
    assert.equal(fresh.providerCode, 'OSM');
    assert.equal(fresh.configurationScope, 'APPLICATION');
    assert.equal(fresh.providerScope, 'FRAMEWORK');
    const publicView = (tenant, surfaceCode) => map.getPublicConfiguration({ tenant, query: { usageCode, surfaceCode } });
    const denied = { code: 'ERR_LOCATION_MAP_PUBLIC_USAGE_DENIED' };
    await assert.rejects(publicView(tenant, 'CIRCA'), denied);
    const first = await command('enable');
    assert.match(first.preview, /^[a-f0-9]{64}$/);
    allowed = false;
    await assert.rejects(command('enable', first.preview), denied);
    allowed = true;
    await command('enable', first.preview);
    assert.deepEqual(await publicView(tenant, 'CIRCA'), fresh);
    await assert.rejects(command('enable', first.preview));
    await command('disable', (await command('disable')).preview);
    await assert.rejects(publicView(tenant, 'CIRCA'), denied);
    await assert.rejects(command('enable', first.preview));
    await command('enable', (await command('enable')).preview);
    await assert.rejects(publicView(usage.tenant, 'AXIS'), denied);
    await assert.rejects(publicView('dedicated', 'CIRCA'), denied);
    const otherSurface = await read('fresh', 'SHARED');
    assert.equal(otherSurface.defaultZoom, 2);
    assert.deepEqual(await publicView(usage.tenant, 'SHARED'), otherSurface);

    const shared = { tenant: 'dedicated', code: 'SHARED_COLLECTION_CENTRE_MAP', surfaceCode: 'SHARED', usageCode,
        providerCode: 'MAPBOX', styleUrl: 'mapbox://styles/mapbox/streets-v12',
        publicAccessToken: 'pk.example', setupStatus: 'ACTIVE', status: 'ACTIVE',
        defaultCenterLatitude: 10, defaultCenterLongitude: 11, defaultZoom: 5 };
    rows.set('dedicated', [shared]);
    const dedicated = await read('dedicated', 'CIRCA');
    assert.equal(dedicated.providerCode, 'MAPBOX');
    assert.equal(dedicated.providerScope, 'PROJECT');
    assert.equal(dedicated.configured, true);
    assert.deepEqual(dedicated.defaultCenter, fresh.defaultCenter);
    assert.equal(dedicated.defaultZoom, fresh.defaultZoom);
    assert.equal((await read('fresh', 'CIRCA')).providerCode, 'OSM');
    assert.equal((await read('dedicated', 'SHARED')).defaultZoom, 5);

    Object.assign(shared, { providerCode: 'OSM', styleUrl: 'https://a.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png',
        publicAccessToken: '' });
    assert.equal((await read('dedicated', 'CIRCA')).providerCode, 'OSM');
    rows.get('dedicated').push({ ...shared, code: 'CIRCA_COLLECTION_CENTRE_MAP', surfaceCode: 'APP:CIRCA', defaultZoom: 13 });
    assert.equal((await read('dedicated', 'CIRCA')).defaultZoom, 13);
    assert.equal((await read('fresh', 'CIRCA')).defaultZoom, 9);

    const registry = NODICS;
    const active = registry.getActiveModules.bind(registry);
    t.mock.method(registry, 'getActiveModules', () => active().filter(name => name !== 'circa.ewaste'));
    assert.equal(imports.activeContentPackSampleSource('circa.ewaste', 'locationMapViewports'), undefined);
    assert.deepEqual(experience.presentation(settings), {});
    assert.equal((await read('fresh', 'CIRCA')).defaultZoom, 2);
    await assert.rejects(publicView(usage.tenant, 'CIRCA'), denied);
    assert.equal((await read('dedicated', 'CIRCA')).defaultZoom, 13);
});
