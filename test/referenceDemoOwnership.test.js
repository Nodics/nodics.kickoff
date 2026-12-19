/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @override Extend the owner’s test scenarios with project-specific cases and retain the existing assertions.
 * @module kickoff/test/referenceDemoOwnership @description Pins reference demo classification and adopts the framework ownership gate without owning its rules. @layer test @owner nodics.kickoff */
const test = require('node:test');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const foundation = path.join(require("./helpers/configuration").frameworkRoot, "nodics.foundation");
const audit = require(path.join(foundation, 'modules/nTooling/src/service/quality/defaultDesignPrincipleAuditService'));

test('both reference demos remain optional data/composition under the canonical ownership gate', () => {
    for (const moduleName of ['agora.apparel', 'circa.ewaste']) {
        const root = path.resolve(__dirname, '../modules', moduleName);
        assert.equal(require(path.join(root, 'package.json')).nodics.referenceDemo, true);
        const failures = [];
        audit.auditReferenceDemoModules(failures, root);
        assert.deepEqual(failures, [], moduleName);
    }
});

test('Apparel inherits Fulfillment evidence defaults without a deployment-wide operation switch', () => {
    const application = require('../modules/agora.apparel/config/properties');
    assert.equal(application.fulfillmentCore, undefined);
    assert.equal(application.order, undefined);
    const { loadRuntime } = require('./helpers/configuration');
    for (const domain of ['apparel', 'none']) {
        const runtime = loadRuntime('commerceServer', 'kickoffLocal', { NODICS_AGORA_DOMAINS: domain });
        assert.equal(runtime.fulfillmentCore.physicalOperations.enabled, undefined);
        assert.equal(runtime.fulfillmentCore.physicalOperations.evidenceMode, 'MANUAL_ATTESTATION');
    }
});

test('Fulfillment method reference is an explicit Operational owner release containing the existing Native terms', async () => {
    const { frameworkRoot } = require('./helpers/configuration');
    const projection = require(path.join(frameworkRoot, 'nodics.foundation/modules/nConfig/src/service/defaultDeploymentConfigurationProjectionService'));
    await projection.resolve({ projectRoot: path.resolve(__dirname, '..'), frameworkRoot,
        environment: 'kickoffLocal', server: 'commerceServer' });
    const source = require('../modules/agora.apparel/data/manifest').sections.agoraApparelDelivery;
    const owner = SERVICE.DefaultDataReleaseService;
    const release = owner.discoverManifestRelease({ moduleName: 'agora.apparel', sectionCode: 'agoraApparelDelivery' }, 'sample');
    assert.equal(release.selectionPolicy, 'EXPLICIT');
    assert.equal(release.destinationRole, 'COMMERCE');
    assert.equal(release.version, '0.0.0');
    assert.equal(owner.validateDestination(release), true);
    for (const [file, hash] of Object.entries(source.files)) {
        const bytes = fs.readFileSync(path.join(__dirname, '../modules/agora.apparel/data', file));
        assert.equal(createHash('sha256').update(bytes).digest('hex'), hash);
    }
    const adopted = require('../modules/agora.apparel/data/sample-v001/fulfillment/records/agoraApparelDeliveryData').catalogue;
    assert.deepEqual(adopted, { storeCode: 'agoraApparelStore', promise: '3-5 business days',
        returns: ['PICKUP', 'DROP_OFF', 'STORE_RETURN'] });
    const role = CONFIG.get('runtimeRole');
    assert.equal(role.code,'COMMERCE');
    const commerce = require('../envs/kickoffLocal/commerceServer/config/properties');
    assert.equal(commerce.fulfillmentCore?.customerShipping, undefined);
    const schema = require(path.join(frameworkRoot,
        'nodics.commerce/modules/fulfillment/modules/fulfillmentCore/src/schemas/schemas')).fulfillmentCore.fulfillmentCustomerMethods;
    assert.equal(schema.model, true);
    assert.equal(schema.router.enabled, false);
});
