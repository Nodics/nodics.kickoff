/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @layer test
 * @owner nodics.kickoff
 * @override Extend the owner’s test scenarios with project-specific cases and retain the existing assertions.
 * @module nodics.kickoff/test/LocalPublishingRouteSecurityMatrix
 * @description Freezes the Local browser/runtime security boundary without making Kickoff the framework security authority.
 */
const { ownerArtifact } = require('nodics.foundation/modules/nTooling/test/helpers/projectConfiguration');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const helpers = require('./helpers/configuration');
const router = require(ownerArtifact(helpers.frameworkRoot, 'router', 'defaultRequestHandlerPipelineService'));

const axis = 'http://localhost:3100';
const nexus = 'http://localhost:3200';
const apparel = 'http://localhost:3300';
const circa = 'http://localhost:3600';
const telegram = 'https://telegram-circa-local.nodics.dev';
const storefronts = [
    ['platformServer', [apparel, circa, telegram], 'allow'],
    ['processServer', [apparel, circa, telegram], 'scoped'],
    ['commerceServer', [apparel, circa, telegram]],
    ['commerceStagedServer', []],
    ['wasteServer', [circa, telegram]],
    ['wcmsOnlineServer', [apparel, circa, telegram], 'allow'],
    ['wcmsStagedServer', [circa, telegram], 'deny'],
];
const receivers = {
    productPublicationTarget: 'commerceServer',
    storePlacementRead: 'commerceServer',
    commerceSellerAuthorizationManagement: 'commerceServer',
    commerceMerchantPricing: 'commerceServer',
    commerceOwnershipEvidence: 'commerceServer',
    commerceCouponAcquisitionEvidence: 'commerceServer',
    profileInternal: 'platformServer',
    profileEmployeeBrowserSession: 'platformServer',
    profileCustomerBrowserSession: 'platformServer',
    dataExport: 'wcmsStagedServer',
};
const onlineDenials = ['schemaApi', 'schemaMaintenance', 'dataImport', 'mediaManagement'];

function assertOrigins(resolved, server, apps, nexusPolicy) {
    const allowed = nexusPolicy === 'allow' ? [axis, nexus, ...apps] : [axis, ...apps];
    assert.deepEqual(resolved.allowedOrigins.slice().sort(), allowed.sort(), server + ' allowed origins');
    assert.deepEqual(resolved.deniedOrigins, nexusPolicy === 'deny' ? [nexus] : [], server + ' denied origins');
}

function assertExposure(properties, server) {
    const previous = Object.getOwnPropertyDescriptor(global, 'CONFIG');
    global.CONFIG = { get: key => properties[key] };
    try {
        for (const [category, receiver] of Object.entries(receivers)) {
            assert.equal(router.isApiExposureEnabled(category, { requireAdmission: true }), receiver === server,
                server + ' receiver admission for ' + category);
        }
        for (const category of onlineDenials) {
            assert.equal(router.isApiExposureEnabled(category), server !== 'wcmsOnlineServer',
                server + ' Online delivery boundary for ' + category);
        }
        assert.equal(router.isApiExposureEnabled('dataExportStatus'), true, server + ' safe export status');
    } finally {
        if (previous) Object.defineProperty(global, 'CONFIG', previous);
        else delete global.CONFIG;
    }
}

for (const [server, apps, nexusPolicy] of storefronts) {
    const properties = helpers.loadRuntime(server, 'kickoffLocal', { NODICS_AGORA_DOMAINS: 'all' });
    assertExposure(properties, server);
    if (nexusPolicy === 'scoped') assert.deepEqual(helpers.corsPolicy(properties).originEndpointPublicRoutes.nexus.slice().sort(), [
        'engagementapi_publicforms_getactiveform', 'engagementapi_publicforms_listtestimonials',
        'engagementapi_publicforms_submitcontact', 'engagementapi_publicforms_submittestimonialcandidate'
    ]);
    const cors = helpers.corsPolicy(properties);
    assert.equal(cors.enabled, true, server);
    assert.equal(cors.allowCredentials, true, server);
    assertOrigins(helpers.corsOrigins(properties), server, apps, nexusPolicy);

    const authored = require('../envs/kickoffLocal/' + server + '/config/properties').httpHardening?.cors;
    for (const code of ['axis', 'agora', 'circa', 'circaTelegram']) {
        assert.equal(authored?.originEndpoints?.[code], undefined, server + ' authored ' + code);
        assert.equal(authored?.originEndpointOverrides?.[code], undefined, server + ' authored ' + code);
    }
    assert.equal(authored?.originEndpoints?.nexus, undefined, server + ' authored Nexus address');
    assert.equal(authored?.originEndpointOverrides?.nexus, nexusPolicy === 'deny' ? false : undefined,
        server + ' intentional Nexus override');
}

const apparelOnly = helpers.loadRuntime('commerceServer', 'kickoffLocal', { NODICS_AGORA_DOMAINS: 'apparel' });
assertOrigins(helpers.corsOrigins(apparelOnly), 'Commerce apparel only', [apparel, circa, telegram]);
const alternateTelegram = 'https://circa-preview.example.test';
const alternateCirca = 'http://localhost:3610';
const override = { NODICS_AGORA_DOMAINS: 'none', VITE_CIRCA_PORT: '3610', VITE_CIRCA_TELEGRAM_ORIGIN: alternateTelegram };
// Without an active Agora domain, a Sample pack on another receiver cannot admit Apparel.
for (const [server, apps, nexusPolicy] of storefronts) {
    const properties = helpers.loadRuntime(server, 'kickoffLocal', override);
    const expected = apps.filter(origin => origin !== apparel).map(origin =>
        origin === circa ? alternateCirca : origin === telegram ? alternateTelegram : origin);
    assertOrigins(helpers.corsOrigins(properties), server + ' browser address override', expected, nexusPolicy);
}

const receiverOverride = structuredClone(apparelOnly);
const receiverCors = receiverOverride.httpHardening.cors;
const partnerCirca = 'https://circa.partner.example.test';
receiverCors.originEndpoints.circa = partnerCirca;
assertOrigins(helpers.corsOrigins(receiverOverride), 'Commerce endpoint replacement',
    [apparel, partnerCirca, telegram]);
receiverCors.originEndpointOverrides.circa = false;
const denied = helpers.corsOrigins(receiverOverride);
assert.deepEqual(denied.allowedOrigins.slice().sort(), [axis, apparel, telegram].sort());
assert.deepEqual(denied.deniedOrigins, [partnerCirca]);

/** Runs the normal loader with a narrower Waste selection in an isolated process. */
async function projectWithoutEWaste(projectRoot, frameworkRoot, servers) {
    const assert = require('node:assert/strict');
    const fs = require('node:fs');
    const path = require('node:path');
    const { ownerArtifact } = require(path.join(frameworkRoot, 'nodics.foundation/modules/nTooling/test/helpers/projectConfiguration'));
    const environment = 'kickoffLocal';
    const waste = path.join(projectRoot, 'envs', environment, 'wasteServer');
    assert(fs.existsSync(path.join(frameworkRoot, 'nodics.accelerators/modules/waste/modules/eWaste/package.json')));
    const packageFile = path.join(waste, 'package.json');
    const read = fs.readFileSync.bind(fs);
    const metadata = JSON.parse(read(packageFile, 'utf8'));
    metadata.nodics.activeModules.modules = metadata.nodics.activeModules.modules
        .filter(code => !['waste', 'eWaste'].includes(code));
    require(packageFile);
    require.cache[packageFile].exports = metadata;
    fs.readFileSync = (file, options) => {
        if (file !== packageFile) return read(file, options);
        const content = JSON.stringify(metadata);
        return typeof options === 'string' || options?.encoding ? content : Buffer.from(content);
    };

    const probe = require(ownerArtifact(frameworkRoot, 'config', 'defaultDeploymentConfigurationProjectionService'));
    const result = {};
    for (const server of servers) {
        const projected = await probe.resolve({ projectRoot, frameworkRoot, environment, server,
            variables: { NODICS_AGORA_DOMAINS: 'all' } });
        const modules = projected.ownershipEvidence.registrations.map(row => row.moduleName);
        assert(!modules.includes('eWaste'), server + ' does not run eWaste');
        if (['platformServer', 'wasteServer'].includes(server)) assert(modules.includes('circa.ewaste'));
        if (server === 'wasteServer') {
            assert(modules.includes('wasteCore'));
            assert(modules.includes('locationMap'));
            const profiles = SERVICE.DefaultDataReleaseService.initializationProfiles();
            assert.equal(profiles.wasteFoundation, undefined, 'Circa policy requires the eWaste receiver');
            assert(profiles.locationFoundation, 'Location keeps its independent guided recipe');
        }
        result[server] = SERVICE.DefaultHttpHardeningService.resolveCorsOrigins(projected.properties.httpHardening.cors);
    }
    return result;
}

const projectRoot = path.resolve(__dirname, '..');
const servers = storefronts.map(([server]) => server);
const disabled = spawnSync(process.execPath, ['-e', `(${projectWithoutEWaste.toString()})(...JSON.parse(process.argv[1])).then(
    result => process.stdout.write(JSON.stringify(result), () => process.exit(0)),
    error => { console.error(error); process.exit(1); }
)`, JSON.stringify([projectRoot, helpers.frameworkRoot, servers])], {
    encoding: 'utf8',
    timeout: 60000,
});
assert.equal(disabled.status, 0, disabled.stderr || disabled.error?.message);
const disabledOrigins = JSON.parse(disabled.stdout);
for (const [server, apps, nexusPolicy] of storefronts) {
    assertOrigins(disabledOrigins[server], server + ' without eWaste',
        apps.filter(origin => origin !== circa && origin !== telegram), nexusPolicy);
}

console.log('Local publishing route security matrix validated');
