/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @override Extend the owner’s test scenarios with project-specific cases and retain the existing assertions.
 * @module test/runtimeConfigurationOwnerSelection @description Reference runtimes observe complete owner declarations and retain credential selectors only in actual consumers. @owner nodics.kickoff @layer test */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { loadRuntime, activeModuleNames, frameworkRoot } = require('./helpers/configuration');
const schemaOwner = require(path.join(frameworkRoot, 'nodics.foundation/modules/nSystem/src/service/config/defaultRuntimeConfigurationSchemaService'));
const selectorOwners = {
    DefaultExternalIdentityService: require(path.join(frameworkRoot,
        'nodics.platform/modules/profile/src/service/identity/defaultExternalIdentityService')),
    DefaultCommunicationRuntimeService: require(path.join(frameworkRoot,
        'nodics.communication/modules/commsCore/src/service/defaultCommunicationRuntimeService'))
};
const routerOwner = require(path.join(frameworkRoot,
    'nodics.foundation/modules/nRouter/src/service/request/defaultRequestHandlerPipelineService'));
const browserOwner = require(path.join(frameworkRoot,
    'nodics.platform/modules/profile/src/service/authentication/defaultBrowserSessionService'));
const publicationSources = [
    'productPublicationSource',
    'pricingPublicationAuthoring',
    'taxPublicationAuthoring',
    'inventoryPublicationAuthoring',
    'promotionPublicationAuthoring',
];

for (const server of ['platformServer', 'wcmsStagedServer', 'wcmsOnlineServer', 'processServer', 'wasteServer', 'commerceStagedServer', 'commerceServer']) {
    test('kickoffLocal/' + server + ' observes only complete selected runtime configuration owners', async (t) => {
        const runtime = loadRuntime(server, 'kickoffLocal');
        const modules = activeModuleNames(runtime);
        assert.equal(runtime.runtimePropertyGovernance?.persistence?.enabled === true, modules.includes('dynamo'));
        if (modules.includes('dynamo')) {
            const authored = require(path.join('..', 'envs', 'kickoffLocal', server, 'config', 'properties'));
            assert.equal(authored.runtimePropertyGovernance?.persistence?.enabled, undefined);
        }
        const registry = runtime.runtimeConfigurationSchemas || {};
        const identity = registry.telegramExternalIdentity;
        if (modules.includes('profile')) {
            assert.equal(identity.ownerModule, 'profile');
            assert.equal(identity.fields[0].code, 'botToken');
            assert.equal(identity.fields[0].sensitive, true);
            assert.equal(identity.fields[0].credentialReference, undefined);
            assert.equal(identity.fields[0].credentialReferenceResolver, 'DefaultExternalIdentityService');
        } else {
            assert.equal(identity, undefined, 'An inactive owner contributes no schema');
        }
        const prior = { CONFIG: global.CONFIG, SERVICE: global.SERVICE };
        t.after(() => Object.assign(global, prior));
        global.CONFIG = { get: key => runtime[key] };
        global.SERVICE = { ...selectorOwners, DefaultRequestHandlerPipelineService: routerOwner };
        for (const category of publicationSources) {
            const selected = server === 'commerceStagedServer';
            const admission = { requireAdmission: true };
            assert.equal(runtime.apiExposure?.categories?.[category]?.receiverSelected === true, selected, category);
            assert.equal(routerOwner.isApiExposureEnabled(category, admission), selected, category);
            if (selected) {
                const categories = runtime.apiExposure.categories;
                assert.equal(categories[category].enabled, undefined, category);
                const original = categories[category];
                try {
                    categories[category] = { ...original, enabled: false };
                    assert.equal(routerOwner.isApiExposureEnabled(category, admission), false, category);
                } finally {
                    categories[category] = original;
                }
            }
        }
        for (const [principalType, category] of [
            ['Employee', 'profileEmployeeBrowserSession'],
            ['Customer', 'profileCustomerBrowserSession'],
        ]) {
            const selected = server === 'platformServer';
            assert.equal(runtime.apiExposure?.categories?.[category]?.receiverSelected === true, selected);
            if (modules.includes('profile')) assert.equal(routerOwner.isApiExposureEnabled(category, { requireAdmission: true }), selected);
            if (selected) {
                const policy = browserOwner.config({
                    browserSessionPrincipalType: principalType,
                    httpRequest: { headers: { origin: 'https://localhost' } },
                });
                assert.equal(policy.enabled, undefined);
                assert.equal(policy.sameSite, 'Strict');
                assert.equal(policy.secure, true);
                assert.equal(policy.allowInsecureLoopback, false);
            }
        }
        const privateSelected = server === 'platformServer';
        assert.equal(runtime.apiExposure?.categories?.profileInternal?.receiverSelected === true, privateSelected);
        assert.equal(routerOwner.isApiExposureEnabled('profileInternal', { requireAdmission: true }), privateSelected);
        for (const [code, declaration] of Object.entries(registry)) {
            assert.ok(modules.includes(declaration.ownerModule), 'Schema owner is selected in this runtime');
            const schema = await schemaOwner.resolveSchemaCredentials(code, declaration, 'default', { declarationsOnly: true });
            assert.equal(schema.ownerModule, declaration.ownerModule);
        }
    });
}
