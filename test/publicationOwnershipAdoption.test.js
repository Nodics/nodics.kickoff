/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

'use strict';

/**
 * @override Extend the owner’s test scenarios with project-specific cases and retain the existing assertions.
 * @module kickoff/test/publicationOwnershipAdoption @description Checks reference selections against inherited owners without starting runtimes or replaying demos. @owner nodics.kickoff @layer test */
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadRuntime, activeModuleNames, reviewedReceiverApproval } = require('./helpers/configuration');
test('native deployment inherits standard publication bindings without a customer provider registry', () => {
    const source = require('../envs/kickoffLocal/commerceStagedServer/config/properties');
    const staged = loadRuntime('commerceStagedServer');
    const online = loadRuntime('commerceServer');
    assert.equal(source.publish?.providers, undefined);
    assert.equal(source.schemaPolicies, undefined);
    for (const domain of [
        'product',
        'pricing',
        'tax',
        'inventory',
        'promotion',
    ]) {
        assert(staged.publish.providers.domainAdapters[domain]);
        assert(online.publish.setup.observation.targetObservers[domain]);
        assert.equal(
            staged.publish.providers.workflowProviders[domain],
            'DefaultPublicationApprovalWorkflowService',
        );
    }
    assert.equal(activeModuleNames(staged).includes('eWaste'), false);
    assert.equal(activeModuleNames(online).includes('eWaste'), false);
    assert.equal(
        staged.product.marketplaceAuthoring.intentSource.moduleName,
        'eWaste',
    );
    assert.equal(
        staged.product.marketplaceAuthoring.intentSource.connectionName,
        null,
    );
    assert.equal(
        online.digitalCore.digitalOwnership.owner.apiPrefix,
        '/internal/digital-sales',
    );
    for (const runtime of [online, staged]) {
        assert.deepEqual(runtime.database.transactions, {
            enabled: true, failClosed: true, maximumCommitTimeMs: 10000,
        });
        assert.equal(Object.hasOwn(runtime, 'databaseTransactions'), false);
    }
    const commerceOverride = require('../envs/kickoffLocal/commerceServer/config/properties');
    assert.equal(Object.hasOwn(commerceOverride.database, 'transactions'), false);
});
test('Native publication and deployment bootstrap select only their consuming runtimes', () => {
    const enterpriseCodes = [
        "GREENPERKS_ONLINE",
        "GREENPERKS_RETAIL",
        "RENEWWORKS_REPAIR_REUSE",
        "LOOPCYCLE_RECYCLING",
    ];
    const environment = require('../envs/kickoffLocal/config/properties');
    assert.equal(environment.publish?.approvalWorkflow, undefined);
    assert.equal(environment.identityGovernance?.migration?.runtimeDeploymentBootstrapEnabled, undefined);
    assert.equal(environment.profile?.tenantProvisioning?.runtimeDeploymentBootstrapEnabled, undefined);
    const publications = {
        commerceServer: 'commercePublishRuntimeEnterprises',
        commerceStagedServer: 'commerceStagedPublishRuntimeEnterprises',
        wcmsStagedServer: 'wcmsStagedPublishRuntimeEnterprises',
    };
    const runtimes = ['commerceServer', 'commerceStagedServer', 'platformServer', 'processServer',
        'wasteServer', 'wcmsOnlineServer', 'wcmsStagedServer'];
    for (const server of runtimes) {
        const selection = publications[server];
        const runtime = loadRuntime(server);
        const ownsProfile = activeModuleNames(runtime).includes('profile');
        assert.deepEqual(runtime.publish.approvalWorkflow.runtimeEnterpriseScope, {
            enterpriseCodes: [],
        }, server);
        if (selection) {
            const approved = reviewedReceiverApproval(selection);
            assert.equal(approved.receiver.server, server);
            assert.deepEqual(approved.policies.map(({ moduleName, scopeCode, entries }) =>
                ({ moduleName, scopeCode, entries })), [{ moduleName: 'publish', scopeCode: 'runtimeEnterprises', entries: enterpriseCodes }]);
        }
        assert.equal(runtime.identityGovernance?.migration?.runtimeDeploymentBootstrapEnabled, undefined, server);
        assert.equal(runtime.profile?.tenantProvisioning?.runtimeDeploymentBootstrapEnabled,
            ownsProfile ? true : undefined, server);
        assert.deepEqual(runtime.profile?.tenantProvisioning?.runtimeRemoteModuleExtensions,
            ownsProfile ? [] : undefined, server);
        const authored = require('../envs/kickoffLocal/' + server + '/config/properties');
        assert.equal(authored.publish?.approvalWorkflow?.runtimeEnterpriseScope, undefined, server);
        assert.equal(authored.identityGovernance?.migration?.runtimeDeploymentBootstrapEnabled, undefined, server);
        assert.equal(authored.profile?.tenantProvisioning?.runtimeDeploymentBootstrapEnabled, undefined, server);
        assert.equal(authored.profile?.tenantProvisioning?.runtimeRemoteModuleExtensions, undefined, server);
    }
    const processRuntime = loadRuntime('processServer');
    const processProperties = require('../envs/kickoffLocal/processServer/config/properties').process;
    assert.equal(processProperties?.remoteActions, undefined);
    assert.equal(processProperties?.runtime?.internalStarts, undefined);
    assert.deepEqual(processRuntime.process.remoteActions.runtimeEnterpriseScope, { enterpriseCodes: [] });
    const ownedStarts = processRuntime.process.runtime.internalStarts;
    assert.equal(ownedStarts.enabled, undefined);
    assert.equal(ownedStarts.permission, 'process.instance.start.internal');
    assert.deepEqual(ownedStarts.allowedDefinitions, []);
    const process = reviewedReceiverApproval('processWorkflowReceiverApprovals');
    assert.equal(process.receiver.server, 'processServer');
    assert.deepEqual(process.policies.map(({ moduleName, scopeCode, entries }) => ({ moduleName, scopeCode, entries })), [
        { moduleName: 'workflow', scopeCode: 'ownedStarts', entries: ['profileEmployeeApplicationReview'] },
        { moduleName: 'workflow', scopeCode: 'remoteActionEnterprises', entries: enterpriseCodes },
    ]);
});
test('Native publication receivers inherit their schema versioning and Media transport from their owners', () => {
    const stagedCommerce = loadRuntime('commerceStagedServer');
    const onlineCommerce = loadRuntime('commerceServer');
    for (const domain of ['pricing', 'tax', 'inventory', 'promotion']) {
        assert.equal(stagedCommerce.schemaPolicies[domain].publicationVersioned.isVersionedEnabled, true);
        assert.equal(onlineCommerce.schemaPolicies[domain].publicationVersioned.isVersionedEnabled, false);
    }
    assert.equal(stagedCommerce.schemaPolicies.product.catalogueVersioned.isVersionedEnabled, true);

    const staged = loadRuntime('wcmsStagedServer');
    const online = loadRuntime('wcmsOnlineServer');
    assert.equal(staged.schemaPolicies.media.publicationVersioned.isVersionedEnabled, true);
    assert.equal(online.schemaPolicies.media.publicationVersioned.isVersionedEnabled, false);
    assert.equal(staged.media.publication.runtimeRole, 'STAGED');
    assert.equal(online.media.publication.runtimeRole, 'ONLINE');
    assert.equal(staged.media.publication.target.publication, online.media.publication.runtimeRole);
    assert.equal(staged.media.publication.targetTransportProvider, 'DefaultMediaPublicationModuleTransportService');
    assert.equal(online.media.publication.targetTransportProvider, null);
    assert.equal(staged.media.publication.target.connectionName, null);
    assert.equal(require('../envs/kickoffLocal/wcmsStagedServer/config/properties').media, undefined);
});
