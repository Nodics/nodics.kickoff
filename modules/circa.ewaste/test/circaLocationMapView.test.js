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

const test = require('node:test');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { readFileSync } = require('node:fs');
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
    const projection = require(path.join(frameworkRoot,
        'nodics.foundation/modules/nConfig/src/service/defaultDeploymentConfigurationProjectionService'));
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
    global.UTILS = { ...global.UTILS, ...require(path.join(frameworkRoot,
        'nodics.foundation/modules/nDatabase/database/src/utils/utils')) };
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
    const data = path.resolve(__dirname, '../data');
    const manifest = require('../data/manifest.json');
    const release = sectionCode => {
        const selected = imports.discoverManifestRelease({ moduleName: manifest.module, sectionCode }, 'sample');
        assert.equal(selected.selectionPolicy, 'EXPLICIT');
        assert.equal(selected.owningDomain, 'locationMap');
        assert.equal(selected.destinationRole, 'WASTE');
        assert.equal(imports.validateDestination(selected), true);
        for (const [file, checksum] of Object.entries(manifest.sections[sectionCode].files))
            assert.equal(createHash('sha256').update(readFileSync(path.join(data, file))).digest('hex'), checksum, file);
        return selected;
    };
    const tenantPin = await imports.readContributionPayload(release('locationPublicSurfaceTenantPin'),
        'LOCATION_MAP_USAGE_TENANT_PIN', 'locationMapUsageTenantPin.json');
    release('locationPublicSurface');
    const { circaLocationPublicSurface } = require('../data/sample-v001/location-public-surface/records/circaLocationPublicSurfaceData');
    const { record0 } = require(path.join(frameworkRoot,
        'nodics.location/modules/locationMap/data/core-v001/records/location/locationMapUsageData'));
    assert.equal(tenantPin.referenceChecksum, createHash('sha256').update(JSON.stringify(record0)).digest('hex'));
    assert.equal(tenantPin.usageCode, record0.code);
    assert.equal(tenantPin.tenant, circaLocationPublicSurface.tenant);
    assert.equal(CONFIG.get('locationMapConfiguration').publicSurfaceCodes, null);
    const usageCode = 'COLLECTION_CENTRE_MAP';
    const usage = { ...record0, ...circaLocationPublicSurface };
    SERVICE.DefaultLocationMapUsageService = {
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
    assert.deepEqual(await publicView(usage.tenant, 'CIRCA'), fresh);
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
