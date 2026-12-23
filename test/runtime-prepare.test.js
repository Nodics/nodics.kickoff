/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @module nodics.kickoff/test/runtime-prepare.test
 * @description Checks the project runtime preparation entry point, prepared artifacts and isolation boundaries.
 * @layer test
 * @owner nodics.kickoff
 * @override Extend the owner’s test scenarios with project-specific cases and retain the existing assertions.
 */


'use strict';

const assert = require('node:assert/strict');
const path = require('node:path');

const projectRoot = path.resolve(__dirname, '..');

const { frameworkRoot } = require('./helpers/configuration');
// Configuration-only projection: no runtime start, lifecycle hooks or providers.
const prepareRuntime = require(path.join(frameworkRoot, 'nodics.foundation/modules/nTooling/test/helpers/projectRuntimePreparation.cjs'));

const scenarios = Object.freeze([
    Object.freeze({
        server: 'commerceServer',
        expectedModules: Object.freeze([
            'nodics.foundation', 'search', 'elastic', 'store',
            'product', 'pricing', 'tax', 'promotion', 'inventory',
            'commerceSearchCore', 'commerceSearch', 'baseCommerce', 'checkoutCore', 'cart', 'order',
            'checkout', 'paymentCore', 'cardPayment', 'walletPayment',
            'cashOnDeliveryPayment', 'bankTransferPayment', 'paymentMethods',
            'paymentProviderCore', 'stripeProvider', 'paypalProvider',
            'cyberSourceProvider', 'visaProvider', 'paymentProviders', 'payment',
            'fulfillmentCore', 'fulfillment', 'nodics.commerce',
            'agoraCore', 'agoraCatalog', 'agoraWeb', 'agora', 'nodics.kickoff',
            'kickoffLocal',
            'commerceServer'
        ]),
        expectedApiExposure: Object.freeze(['serviceRegistry', 'commerceCustomer']),
        verify: function (coreRoot) {
            assert.equal(CONFIG.get('database').default.mongodb.master.databaseName, 'kickoffLocalCommerce');
            assert.equal(CONFIG.get('runtimeRole').code, 'COMMERCE');
            assert.equal(CONFIG.get('stripeProvider'), undefined);
            assert.equal(CONFIG.get('commerce').payment.providerSelection.CARD, 'stripe-sandbox');
            assert.equal(CONFIG.get('commerce').payment.providerSelection.WALLET, undefined);
            assert.equal(CONFIG.get('search').product.options.enabled, true);
            assert.equal(require('./helpers/configuration').searchConfiguration(CONFIG.getProperties(), 'product').options.engine, 'elastic');
            assert.equal(NODICS.isModuleActive('discoveryProjection'), false);
            assert.equal(NODICS.isModuleActive('nodics.discovery'), false);
            assert.equal(NODICS.isModuleActive('search'), true);
            assert.equal(NODICS.isModuleActive('elastic'), true);
            assert.equal(NODICS.isModuleActive('agora.apparel'), false);
            assert.equal(NODICS.isModuleActive('workflow'), false);
        }
    }),
    Object.freeze({
        server: 'commerceStagedServer',
        expectedModules: Object.freeze([
            'nodics.foundation', 'search', 'elastic', 'store',
            'product', 'pricing', 'tax', 'promotion', 'inventory',
            'commerceSearchCore', 'commerceSearch', 'baseCommerce', 'checkoutCore', 'cart', 'order',
            'checkout', 'paymentCore', 'cardPayment', 'walletPayment',
            'cashOnDeliveryPayment', 'bankTransferPayment', 'paymentMethods',
            'paymentProviderCore', 'stripeProvider', 'paypalProvider',
            'cyberSourceProvider', 'visaProvider', 'paymentProviders', 'payment',
            'fulfillmentCore', 'fulfillment', 'nodics.commerce',
            'agoraCore', 'agoraCatalog', 'agoraWeb', 'agora', 'nodics.kickoff',
            'agora.apparel',
            'kickoffLocal',
            'commerceStagedServer'
        ]),
        expectedApiExposure: Object.freeze(['serviceRegistry', 'dataImport', 'schemaApi', 'commerceManagement']),
        verify: function (coreRoot) {
            assert.equal(CONFIG.get('database').default.mongodb.master.databaseName, 'kickoffLocalCommerceStaged');
            assert.equal(CONFIG.get('runtimeRole').code, 'COMMERCE_STAGED');
            assert.equal(CONFIG.get('runtimeRole').publication, 'STAGED');
            assert.equal(CONFIG.get('stripeProvider'), undefined);
            assert.equal(CONFIG.get('commerce').payment.providerSelection.CARD, undefined);
            assert.equal(CONFIG.get('search').product.options.enabled, true);
            assert.equal(require('./helpers/configuration').searchConfiguration(CONFIG.getProperties(), 'product').options.engine, 'elastic');
            assert.equal(NODICS.isModuleActive('discoveryProjection'), false);
            assert.equal(NODICS.isModuleActive('nodics.discovery'), false);
            assert.equal(NODICS.isModuleActive('search'), true);
            assert.equal(NODICS.isModuleActive('elastic'), true);
            const selected = require(path.join(coreRoot, 'modules/nConfig/src/service/defaultConfigurationBindingService')).resolveDomainComposition(
        CONFIG.get('activeModules').compositions?.agora ??
        require(path.join(coreRoot, 'modules/nConfig/src/service/DefaultFrameworkInitializerService'))
          .modulePropertySource(path.join(coreRoot, '../nodics.accelerators/modules/agora/config/properties.js')).activeModules.compositions.agora).domains;
            assert.equal(NODICS.isModuleActive('agora.apparel'), selected.includes('apparel'));
            assert.equal(NODICS.isModuleActive('agoraCatalog'), selected.includes('apparel'));
            assert.equal(NODICS.isModuleActive('commerceServer'), false);
            assert.equal(NODICS.isModuleActive('workflow'), false);
        }
    }),
    Object.freeze({
        server: 'wasteServer',
        expectedModules: Object.freeze([
            'nodics.foundation',
            'nodics.waste',
            'wasteCore',
            'wasteMaterial',
            'wasteCollection',
            'wasteSubmission',
            'wasteVerification',
            'wasteReceipt',
            'wasteImpact',
            'wasteReward',
            'wasteMovement',
            'wasteCompliance',
            'wasteApi',
            'nodics.rulesEngine',
            'rulesCore',
            'rulesDefinition',
            'rulesEvaluation',
            'rulesApi',
            'nodics.kickoff',
            'kickoffLocal',
            'wasteServer',
            'waste',
            'eWaste',
            'circa.ewaste',
            'copilotPolicy',
            'copilotKnowledge',
            'copilotConversation',
            'copilotProvider',
            'ollamaProvider',
            'openAiProvider'
        ]),
        expectedApiExposure: Object.freeze(['serviceRegistry', 'schemaApi', 'dataImport', 'wasteInternal']),
        verify: function (coreRoot) {
            assert.equal(CONFIG.get('database').default.mongodb.master.databaseName, 'kickoffLocalWaste');
            assert.equal(CONFIG.get('runtimeRole').code, 'WASTE');
            assert.equal(CONFIG.get('waste').accelerator, undefined);
            assert.equal(CONFIG.get('waste').projectOverlay, undefined);
            assert.deepEqual(SERVICE.DefaultDataReleaseService.initializationProfiles().wasteFoundation.steps, [
                { dataType: 'core', releaseCodes: ['wasteMaterial:core-v001', 'eWaste:core-reference'] },
                { dataType: 'sample', releaseCodes: ['circa.ewaste:waste-policy'] }
            ], 'Prepared Waste composition selects owner references and a separate explicit demo sample');
            assert.equal(NODICS.getRawModule('nodics.accelerators'), undefined);
            assert.equal(NODICS.isModuleActive('loyaltyCore'), false);
            assert.equal(NODICS.isModuleActive('promotion'), false);
        }
    }),
    Object.freeze({
        server: 'wasteServer',

        expectedModules: Object.freeze([
            'nodics.foundation',
            'nodics.location',
            'locationCore',
            'locationType',
            'locationMap',
            'locationSearch',
            'locationDraft',
            'locationApproval',
            'locationProjection',
            'nodics.kickoff',
            'kickoffLocal',
            'wasteServer'
        ]),
        expectedApiExposure: Object.freeze(['serviceRegistry', 'schemaApi', 'dataImport', 'locationInternal']),
        verify: function (coreRoot) {
            assert.equal(SERVICE.DefaultDatabaseConfigurationService
                .getDatabaseConfiguration('locationCore', CONFIG.get('defaultTenant')).master.databaseName, 'kickoffLocalLocation');
            assert.equal(CONFIG.get('runtimeRole').code, 'WASTE');
            assert.equal(NODICS.isModuleActive('locationCore'), true);
            assert.equal(CONFIG.get('servers').profile.remoteOnly, true);
            assert.equal(CONFIG.get('servers').default.endpoint.httpPort, 4370);
            assert.equal(NODICS.isModuleActive('store'), false);
            assert.equal(NODICS.isModuleActive('wasteCollection'), true);
            assert.equal(NODICS.isModuleActive('workflow'), false);
        }
    }),
    Object.freeze({
        server: 'processServer',
        expectedModules: Object.freeze(['nodics.foundation', 'publish', 'commsSchema', 'commsCore', 'commsVerification', 'localCommsProvider', 'commsApi', 'nodics.communication', 'engagementCore', 'customerReview', 'customerFeedback', 'testimonial', 'contactSubmission', 'engagementComms', 'engagementApi', 'nodics.engagement', 'nodics.kickoff', 'nexus.web', 'kickoffLocal', 'processServer']),
        verify: function (coreRoot) {
            const capabilities = CONFIG.get('engagement')?.capabilities || {};
            assert.equal(capabilities.contactSubmission, undefined);
            SERVICE.DefaultContactSubmissionOperationService.assertEnabled(CONFIG.get('defaultTenant'));
            assert.equal(capabilities.customerReview, undefined);
            assert.equal(capabilities.customerFeedback, undefined);
            assert.equal(NODICS.isModuleActive('testimonial'), true);
            assert.equal(SERVICE.DefaultDatabaseConfigurationService
                .getDatabaseConfiguration('engagementCore', CONFIG.get('defaultTenant')).master.databaseName, 'kickoffLocalEngagement');
        }
    }),
    Object.freeze({
        server: 'platformServer',

        expectedModules: Object.freeze([
            'nodics.foundation',
            'nodics.platform',
            'profile',
            'backoffice',
            'localizationCore',
            'localizationApi',
            'nodics.localization',
            'discoveryConfig',
            'discoverySource',
            'discoveryMapping',
            'discoveryProjection',
            'discoveryPublication',
            'discoveryQuery',
            'discoveryRanking',
            'discoveryRuntime',
            'nodics.discovery',
            'search',
            'elastic',
            'copilotCore',
            'copilotProvider',
            'mockProvider',
            'ollamaProvider',
            'openAiProvider',
            'claudeProvider',
            'geminiProvider',
            'copilotProviders',
            'copilotConversation',
            'copilotCapability',
            'copilotPolicy',
            'copilotKnowledge',
            'copilotWorkbench',
            'copilotEvaluation',
            'copilotApi',
            'nodics.copilot',
            'nodics.kickoff',
            'kickoffCore',
            'kickoffLocal',
            'platformServer'
        ]),
        expectedApiExposure: Object.freeze(['serviceRegistry', 'dataImport', 'copilotApi']),
        verify: function (coreRoot) {
            assert.equal(CONFIG.get('runtimeRole').code, 'PLATFORM');
            assert.equal(SERVICE.DefaultCopilotProviderService.selectDefaultAdapter(CONFIG.get('copilot').providers), 'ollama');
            assert.equal(CONFIG.get('copilot').conversation.storage, 'GENERATED_SERVICE');
            assert.equal(CONFIG.get('copilot').conversation.allowVolatileLocalStorage, false);
            assert.equal(CONFIG.get('search').discoveryProjection.options.enabled, true);
            assert.equal(require('./helpers/configuration').searchConfiguration(CONFIG.getProperties(), 'discoveryProjection').options.engine, 'elastic');
            const registryConfiguration = CONFIG.get('copilot').knowledge.sourceRegistry;
            const registryService = require(path.join(frameworkRoot, 'nodics.copilot/modules/copilotKnowledge/src/service/defaultCopilotKnowledgeSourceRegistryService'));
            const policyService = require(path.join(frameworkRoot, 'nodics.copilot/modules/copilotPolicy/src/service/defaultCopilotPolicyService'));
            const knowledgeSources = registryService.createRegistry(registryConfiguration.definitions, registryConfiguration, policyService).sources;
            assert.deepEqual(knowledgeSources, []);
            const runtimeSources = require(path.join(frameworkRoot, 'nodics.copilot/modules/copilotKnowledge/src/service/defaultCopilotRuntimeKnowledgeSourceService'));
            const choices = runtimeSources.choices(CONFIG.get('copilot').knowledge.repositoryRoots);
            assert(choices.some(choice => choice.moduleName === 'copilotKnowledge'));
            assert(choices.some(choice => choice.moduleName === 'platformServer'));
            assert(!choices.some(choice => choice.moduleName === 'eWaste'));
            assert.deepEqual(CONFIG.get('copilot').knowledge.sourceRegistry.definitions, [], 'Discovery never selects sources');
            assert.equal(NODICS.isModuleActive('discoveryRuntime'), true);
            assert.equal(NODICS.isModuleActive('search'), true);
            assert.equal(NODICS.isModuleActive('elastic'), true);
        }
    }),
    Object.freeze({
        server: 'wcmsStagedServer',
        expectedModules: Object.freeze([
            'nodics.foundation', 'publish', 'nodics.wcms', 'media', 'cms', 'cmsStaged', 'wcms',
            'discoveryConfig', 'discoveryMapping', 'discoveryProjection', 'discoveryPublication',
            'discoveryQuery', 'discoveryRanking', 'discoveryRuntime', 'nodics.discovery', 'discoverySource',
            'nodics.kickoff', 'kickoffCore', 'nexus.web',
            'kickoffLocal', 'wcmsStagedServer'
        ]),
        expectedApiExposure: Object.freeze(['schemaApi', 'schemaMaintenance', 'openApiContract', 'mediaManagement', 'dataImport', 'dataExport']),
        verify: function (coreRoot) {
            assert.equal(CONFIG.get('publishEnabled'), true);
            assert.equal(CONFIG.get('runtimeRole').code, 'WCMS_STAGED');
            assert.equal(CONFIG.get('cms').publication.runtimeRole, 'STAGED');
            assert.equal(CONFIG.get('database').default.mongodb.master.databaseName, 'kickoffLocalWcmsStaged');
            assert.equal(require('./helpers/configuration').moduleConfiguration(CONFIG.getProperties(), 'cmsOnline').abstractEndpoint.httpPort, 4314);
            assert.ok(NODICS.getRawModule('axis'), 'Axis baseline contribution owner should be discoverable');
            for (const moduleName of ['nodics.platform', 'axis', 'profile', 'backoffice', 'installer', 'workflow', 'cronjob']) {
                assert.equal(NODICS.isModuleActive(moduleName), false,
                    'Staged must not activate the Platform authority: ' + moduleName);
            }
            assert.equal(CONFIG.get('servers').profile.remoteOnly, true);
            assert.equal(CONFIG.get('servers').backoffice.remoteOnly, true);
            assert.equal(CONFIG.get('servers').profile.endpoint.httpPort, 4300);
            assert.equal(CONFIG.get('servers').backoffice.endpoint.httpPort, 4300);
        }
    }),
    Object.freeze({
        server: 'wcmsOnlineServer',

        expectedModules: Object.freeze([
            'nodics.foundation', 'nodics.wcms', 'media', 'cms', 'wcms',
            'discoveryConfig', 'discoveryMapping', 'discoveryProjection', 'discoveryPublication',
            'discoveryQuery', 'discoveryRanking', 'discoveryRuntime', 'nodics.discovery', 'discoverySource',
            'nodics.kickoff',
            'kickoffCore', 'kickoffLocal', 'wcmsOnlineServer'
        ]),
        verify: function (coreRoot) {
            assert.notEqual(CONFIG.get('publishEnabled'), true);
            assert.equal(CONFIG.get('runtimeRole').code, 'WCMS_ONLINE');
            assert.equal(CONFIG.get('cms').publication.runtimeRole, 'ONLINE');
            assert.equal(CONFIG.get('cms').publication.enabled, null, 'WCMS Online resolves immutable delivery from the receiver approval');
            assert.equal(CONFIG.get('database').default.mongodb.master.databaseName, 'kickoffLocalWcmsOnline');
            assert.equal(NODICS.isModuleActive('vDatabase'), false);
            assert.equal(NODICS.isModuleActive('vMongodb'), false);
            assert.equal(NODICS.isModuleActive('vService'), false);
            assert.equal(NODICS.isModuleActive('nexus.web'), false);
        }
    }),
    Object.freeze({
        server: 'processServer',

        expectedModules: Object.freeze([
            'nodics.foundation',
            'workflow',
            'nodics.process',
            'cronjob',
            'nodics.kickoff',
            'kickoffLocal',
            'processServer'
        ]),
        expectedApiExposure: Object.freeze(['processManagement']),
        verify: function (coreRoot) {
            assert.equal(CONFIG.get('database').default.mongodb.master.databaseName, 'kickoffLocalProcess');
            assert.equal(CONFIG.get('database').cronjob.mongodb.master.databaseName, 'kickoffLocalCron');
            assert.ok(NODICS.getRawModule('cms'), 'CMS contribution owner should be discoverable');
            assert.equal(NODICS.isModuleActive('cms'), false, 'CMS runtime behavior must remain inactive');
            assert.equal(NODICS.isModuleActive('nodics.wcms'), false, 'WCMS group must remain inactive');
        }
    })
]);

function assertStaticHttps(moduleName, targetAuthority, expectedServer, expectedPort, connectionName) {
    const peer = SERVICE.DefaultDeploymentModuleOwnershipService.staticModuleReceiver(
        moduleName, targetAuthority, { connectionName });
    assert.equal(peer?.server, expectedServer, moduleName);
    const request = SERVICE.DefaultModuleService.buildRequest({
        moduleName, targetAuthority, connectionName: peer.connectionName, apiName: '/route-proof',
        followRedirects: false, secureTransport: { required: true },
    }, peer);
    const url = new URL(request.uri);
    assert.equal(url.protocol, 'https:', moduleName);
    assert.equal(url.port, expectedPort, moduleName);
    SERVICE.DefaultModuleService.assertSecureTransport(request);
}

async function prepareScenario(scenario) {
    const { coreRoot } = await prepareRuntime({
        projectRoot, frameworkRoot, environment: 'kickoffLocal', server: scenario.server,
        expectedApiExposure: scenario.expectedApiExposure,
    });

    assert.equal(NODICS.isModuleActive('kickoffAdministration'), false, 'Synthetic administration module must not be selected');
    for (const name of ['kickoffApi', 'kickoffInt']) assert.equal(NODICS.isModuleActive(name), false);
    const documentation = ['platformServer', 'wcmsStagedServer', 'wcmsOnlineServer'].includes(scenario.server);
    assert.equal(NODICS.isModuleActive('kickoffCore'), documentation);
    assert.equal(Boolean(CONFIG.get('backofficeApplicationInitialization')?.runtimeRoleProfiles), false, 'Effective configuration must not contain retired role-profile declarations');
    const apparel = SERVICE.DefaultDataReleaseService?.storefrontPreparationProfiles(
        CONFIG.get('backofficeApplicationInitialization')?.profiles).agoraapparel;

    if (apparel) assert.equal(apparel.owner, 'agora.apparel');
    assert.equal(NODICS.isModuleActive('backoffice'), scenario.server === 'platformServer',
        'Only Platform may serve the shared BackOffice administration profiles');
    // The registration owner resolves the receiver from the selected topology.
    const commercePackages = CONFIG.get('backofficeFunctionalModuleActivationData')?.modules?.['nodics.commerce']?.dataPackages ?? [];
    if (NODICS.isModuleActive('pricing')) {
        assert.ok(commercePackages.some(pack => pack.code === 'pricing:administrativeAuthoringPermission'));
    }
    const registrations = require(path.join(coreRoot, 'modules/nService/src/service/module/defaultModuleRegistrationAgentService'));
    for (const pack of commercePackages.filter(({ targetModule }) => targetModule === 'profile')) {
        assert.equal(registrations.activationDataTargetServer(pack), 'platformServer',
            `${pack.code} must target the Platform Profile owner`);
    }

    const selectedDomains = require(path.join(coreRoot, 'modules/nConfig/src/service/defaultConfigurationBindingService')).resolveDomainComposition(
        CONFIG.get('activeModules').compositions?.agora ??
        require(path.join(coreRoot, 'modules/nConfig/src/service/DefaultFrameworkInitializerService'))
          .modulePropertySource(path.join(coreRoot, '../nodics.accelerators/modules/agora/config/properties.js')).activeModules.compositions.agora).domains;
    const apparelSelected = selectedDomains.includes('apparel');
    const disabledModules = apparelSelected ? [] : ['agoraCore', 'agoraCatalog', 'agoraWeb', 'agora'];
    if (scenario.server === 'platformServer') assert.equal(Boolean(apparel), apparelSelected);
    if (!apparelSelected) disabledModules.push('agora.apparel');
    scenario.expectedModules.filter(moduleName => !disabledModules.includes(moduleName)).forEach(moduleName => {
        assert.equal(NODICS.isModuleActive(moduleName), true, `${moduleName} should be active`);
    });
    disabledModules.forEach(moduleName => assert.equal(NODICS.isModuleActive(moduleName), false, `${moduleName} should be disabled`));
    if (scenario.server === 'processServer') {
        const registry = SERVICE.DefaultProcessActionAdapterRegistryService;
        for (const [names, publication, server, port] of [
            [['digitalCore'], 'OPERATIONAL', 'commerceServer', '4351'],
            [['profile'], 'OPERATIONAL', 'platformServer', '4301'],
            [['product', 'pricing', 'promotion', 'inventory', 'tax'], 'STAGED', 'commerceStagedServer', '4353'],
            [['media', 'editorial'], 'STAGED', 'wcmsStagedServer', '4313'],
            [['rulesApi'], 'OPERATIONAL', 'wasteServer', '4371'],
        ]) {
            for (const moduleName of names) {
                const configuration = CONFIG.get('process').remoteActions.targets[moduleName];
                assert.equal(configuration, undefined);
                const target = registry.resolveRemoteTarget({ moduleName, targetAuthority: { publication } }, configuration);
                assert.equal(target.targetAuthority.server, server);
                assertStaticHttps(moduleName, target.targetAuthority, server, port, target.connectionName);
            }
        }
        const decisionTarget = SERVICE.DefaultProcessPublicationDecisionCallbackService.target();
        assertStaticHttps('cms', decisionTarget.targetAuthority, 'wcmsStagedServer', '4313', decisionTarget.connectionName);
    }
    if (['commerceStagedServer', 'wcmsStagedServer'].includes(scenario.server)) {
        const target = SERVICE.DefaultPublicationApprovalWorkflowService.target();
        assertStaticHttps('workflow', target.targetAuthority, 'processServer', '4331', target.connectionName);
    }
    if (scenario.server === 'commerceServer' || scenario.server === 'commerceStagedServer') {
        for (const moduleName of ['vDatabase', 'vService', 'vMongodb']) assert.equal(NODICS.isModuleActive(moduleName), true);
        assert.deepEqual(CONFIG.get('schemaPolicies').product.catalogueVersioned,
            { isVersionedEnabled: true, versionedReadMode: 'CURRENT' }, 'Migrated Local Product storage must retain its versioning selection');
        const staged = scenario.server === 'commerceStagedServer';
        const database = SERVICE.DefaultDatabaseConfigurationService;
        assert.equal(database.getDatabaseActiveModules().includes('agoraCatalog'), apparelSelected);
        if (!staged) {
            const sources = SERVICE.DefaultStoreSalesChannelService.discoverSources()
                .filter(source => source.moduleName === 'agoraCore');
            assert.deepEqual(sources.map(source => [source.applicationCode, source.code, source.channelType]),
                apparelSelected ? [['agoraapparel', 'browser', 'WEB']] : []);
        }
        assert.equal(SERVICE.DefaultRequestHandlerPipelineService.isApiExposureEnabled(
            'productPublicationSource', { requireAdmission: true }), staged);
        for (const category of ['productPublicationTarget', 'storePlacementRead', 'commerceSellerAuthorizationManagement',
            'commerceMerchantPricing', 'commerceOwnershipEvidence', 'commerceCouponAcquisitionEvidence']) {
            const selection = CONFIG.get('apiExposure').categories[category];
            assert.equal(selection.receiverSelectable, true, category);
            assert.equal(selection.enabled, undefined, category);
            assert.equal(SERVICE.DefaultRequestHandlerPipelineService.isApiExposureEnabled(category, { requireAdmission: true }), !staged, category);
        }
        const publication = CONFIG.get('product').publication;
        assert.equal(publication.target.connectionName, null);
        assert.equal(publication.source.connectionName, null);
        assertStaticHttps('product', { publication: publication.target.publication }, 'commerceServer', '4351');
        assertStaticHttps('product', { publication: publication.source.publication }, 'commerceStagedServer', '4353');
        assert.equal(CONFIG.get('product').discovery.activationService,
            staged ? null : 'DefaultProductPublicationTargetService');
        assert.equal(CONFIG.get('product').discovery.activationScopes, null);
        if (staged) {
            assert(CONFIG.get('runtimeIdentity').remoteModules.includes('workflow'));
            assert.equal(NODICS.isModuleActive('publish'), true, 'Staged publication selections require the lifecycle owner');
            const workflow = NODICS.getRawModule('workflow');
            assert(workflow, 'Remote Process invocation requires owner metadata for its URL prefix');
            assert.equal(workflow.metaData.prefix, 'process');
            assert.equal(NODICS.isModuleActive('workflow'), false, 'Discovering Process must not activate it on Commerce');
        }
        for (const domain of ['pricing', 'tax', 'inventory', 'promotion']) {
            const delivery = CONFIG.get(domain).publication.delivery || {};
            assert.deepEqual(CONFIG.get(domain).publication.legacyCasRecovery,
                { enabled: false, operations: [] }, 'Completed recovery must leave no enabled repair selection');
            assert.equal(delivery.enabled, undefined, 'The exact Store rollout comes from adopted owner data');
            assert.equal(delivery.storeCodes, undefined);
            assert.equal(delivery.rootCodesByStore, undefined);
            assert.equal(delivery.rootCodes, undefined);
            if (domain === 'pricing') assert.equal(delivery.rowReleases, undefined);
            assert.deepEqual(CONFIG.get('schemaPolicies')[domain].publicationVersioned,
                scenario.server === 'commerceStagedServer'
                    ? { isVersionedEnabled: true, versionedReadMode: 'CURRENT' }
                    : { isVersionedEnabled: false },
                `${domain} policy history must remain Staged-only; operational stores are not migrated`);
        }
        for (const moduleName of ['store', 'cart', 'shoppingList']) assert.equal(NODICS.isModuleActive(moduleName), true);
        assert.equal(CONFIG.get('cart').customerApi.defaultStoreCode, undefined);
        assert.equal(CONFIG.get('shoppingList').customerApi.defaultStoreCode, undefined);
        const contributors = CONFIG.get('product').publication.searchEnrichment.domains.contributors;
        assert.deepEqual(
            Object.keys(contributors).sort(),
            [...selectedDomains].sort(),
            `${scenario.server} should expose exactly the selected domain search contributors`
        );
    }
    if (scenario.server === 'wcmsStagedServer' || scenario.server === 'wcmsOnlineServer') {
        const policy = CONFIG.get('schemaPolicies').media.publicationVersioned;
        const staged = scenario.server === 'wcmsStagedServer';
        assert.equal(policy.isVersionedEnabled, staged, 'Only Staged Media selects history');
        if (staged) {
            assert.equal(policy.versionedReadMode, 'CURRENT');
            assert.deepEqual(policy.backoffice.operations, ['search', 'read', 'create', 'update']);
        }
        if (scenario.server === 'wcmsStagedServer') {
            for (const moduleName of ['vDatabase', 'vService', 'vMongodb']) assert.equal(NODICS.isModuleActive(moduleName), true);
        }
    }
    if (scenario.server === 'processServer') {
        const registry = require(path.join(frameworkRoot, 'nodics.process/modules/workflow/src/service/operation/defaultProcessActionAdapterRegistryService'));
        const releases = require(path.join(frameworkRoot, 'nodics.foundation/modules/nData/nImport/import/src/service/release/defaultDataReleaseService'));
        const declaredActions = registry.availableDeployedActions().map(action => registry.actionKey(action));
        const ownerContributions = releases.processDefinitionContributions(releases.configuration(), new Set(NODICS.getActiveModules()));
        for (const domain of ['product', 'pricing', 'promotion', 'inventory', 'tax', 'media']) {
            assert.equal(NODICS.isModuleActive(domain), false, 'Process must not activate domain business runtimes');
            assert(NODICS.getRawModule(domain), 'Process must discover the selected workflow owner');
            assert(CONFIG.get('runtimeIdentity').remoteModules.includes(domain));
            assert(declaredActions.includes(domain + '.applyPublicationDecision'));
            assert(ownerContributions.some(item => item.moduleName === domain && item.requiresActionApproval));
        }
    }
    ['kickoffModules', 'kickoff.environments'].forEach(moduleName => {
        assert.equal(NODICS.getRawModule(moduleName), undefined, `${moduleName} must remain outside runtime discovery`);
        assert.equal(NODICS.isModuleActive(moduleName), false, `${moduleName} must remain outside runtime activation`);
    });
    if (scenario.verify) scenario.verify(coreRoot);
    console.log(`Kickoff ${scenario.server} preparation passed`);
}

async function main() {
    const scenarioName = process.argv[2];
    const selectedScenarios = scenarioName
        ? scenarios.filter(scenario => scenario.server === scenarioName)
        : scenarios;

    if (selectedScenarios.length === 0) {
        throw new Error(`Unknown runtime preparation scenario: ${scenarioName}`);
    }

    for (const scenario of selectedScenarios) {
        await prepareScenario(scenario);
    }
}

main().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
