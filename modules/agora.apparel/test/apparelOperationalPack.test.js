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
 * @module agora.apparel/test/apparelOperationalPack @description Verifies complete source coverage and explicit Online ownership of Apparel opening instructions, not live stock or campaign acceptance. @layer test @owner agora.apparel */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const test = require('node:test');
const { assertNoKickoffCoreData, activeModuleNames, applicationProfile, frameworkRoot, loadRuntime } = require('../../../test/helpers/configuration');
const manifest = require('../data/manifest.json');
const steps = applicationProfile(loadRuntime('platformServer', 'kickoffLocal', {
    NODICS_AGORA_DOMAINS: 'apparel',
}), 'agoraapparel').dataPackages;
const dataRoot = path.resolve(__dirname, '../data');

test('Order derives physical Store admission from the reviewed Sample and active Apparel module', t => {
    const previous = global.SERVICE;
    t.after(() => { global.SERVICE = previous; });
    const owner = require(path.join(frameworkRoot,
        'nodics.commerce/modules/checkout/modules/order/src/service/defaultOrderReviewPolicyService'));
    const { decisions } = require('../../../test/evidence/owner-sample-replay/axis-administration/kickoffCore/data/sample-v001/order/records/operational/orderReviewPolicy.json');
    for (const selection of ['apparel', 'none']) {
        const runtime = loadRuntime('commerceServer', 'kickoffLocal', { NODICS_AGORA_DOMAINS: selection });
        const active = activeModuleNames(runtime);
        global.SERVICE = { DefaultModuleService: { isLocalModuleActive: name => active.includes(name) } };
        assert.equal(runtime.fulfillmentCore.physicalOperations.enabled, undefined);
        assert.equal(runtime.fulfillmentCore.physicalOperations.evidenceMode, 'MANUAL_ATTESTATION');
        assert.equal(runtime.fulfillmentCore.carrierProvider.liveQualified, false);
        assert.equal(runtime.order.refunds.defaultOwnerPort, undefined);
        for (const operation of ['DISPUTE', 'REFUND']) {
            const selected = owner.project(decisions[operation]);
            assert.deepEqual(selected.storeCodes, selection === 'apparel' ? { agoraApparelStore: true } : {});
            assert.deepEqual(selected.applicationStores, [{ storeCode: 'circaMainStore', applicationCode: 'CIRCA_EWASTE' }]);
            assert.deepEqual(selected.ownerByStore,
                selection === 'apparel' && operation === 'REFUND' ? { agoraApparelStore: 'fulfillmentCore' } : {});
        }
    }
});

test('Order review Sample successors preserve each tenant, store and decision from the previous releases', () => {
    const archived = path.resolve(__dirname, '../../../test/evidence/owner-sample-replay/axis-administration/kickoffCore/data');
    const current = require(path.join(archived, 'manifest.json')).sections;
    const snapshot = path.resolve(__dirname, '../../../test/fixtures/orderReviewBeforeAgoraGroup');
    assertNoKickoffCoreData();
    const previous = require(path.join(snapshot, 'sections.json'));
    for (const [code, prior] of Object.entries(previous)) {
        const successor = code.replace('ReviewPolicy', 'ReviewOriginPolicy');
        const section = current[successor];
        assert.equal(current[code], undefined);
        assert.equal(prior.version, '0.0.1');
        assert.equal(section.version, '0.0.0');
        assert.deepEqual({ ...section, version: prior.version, files: prior.files }, prior);
        const [file] = Object.keys(prior.files);
        assert.deepEqual(Object.keys(section.files), [file]);
        const oldBytes = fs.readFileSync(path.join(snapshot, file));
        const newBytes = fs.readFileSync(path.join(archived, file));
        assert.equal(crypto.createHash('sha256').update(oldBytes).digest('hex'), prior.files[file]);
        assert.equal(crypto.createHash('sha256').update(newBytes).digest('hex'), section.files[file]);
        const expected = JSON.parse(oldBytes);
        expected.contractVersion = 3;
        expected.previousReleaseCode = "kickoffCore:" + code;
        delete expected.placement;
        for (const decision of Object.values(expected.decisions)) {
            assert.deepEqual(decision.orderCodePrefixes, ['CIRCA_ORDER_']);
            delete decision.orderCodePrefixes;
            decision.applicationStores = [{ storeCode: 'circaMainStore', applicationCode: 'CIRCA_EWASTE' }];
            for (const store of decision.stores) {
                assert.equal(store.moduleName, 'apparel');
                store.moduleName = 'agora';
            }
        }
        assert.deepEqual(JSON.parse(newBytes), expected);
    }
});

test('governed publication plan covers all active physical and digital roots and exact financial owner sources', () => {
    const payload = require('../data/sample-v001/publication/records/publicationPlan.json');
    const products = Object.values(require('../data/sample-v001/commerce/records/agoraApparelProductData')).filter(row => row.status === 'ACTIVE');
    const productIntents = payload.items.filter(item => item.domain === 'product');
    assert.equal(payload.contractVersion, 1); assert.equal(payload.items.length, 67);
    assert.equal(productIntents.length, 61);
    assert.deepEqual(new Set(productIntents.map(item => item.rootCode)), new Set(products.map(row => row.code)));
    for (const item of productIntents) {
        assert.equal(item.input.publicationCode, item.code); assert.equal(item.sourceVersion, '1');
        assert.equal(item.input.productCode, item.rootCode); assert.equal(item.input.versionId, 0);
        assert.equal(item.input.storeCode, 'agoraApparelStore');
    }
    for (const [domain, count] of [['pricing', 1], ['inventory', 1], ['tax', 1], ['promotion', 3]]) {
        const intents = payload.items.filter(item => item.domain === domain);
        assert.equal(intents.length, count);
        assert(intents.every(item => (domain === 'promotion' ? /^sample\.[a-f0-9]{64}$/ : /^[a-f0-9]{64}$/).test(item.sourceVersion) && item.input.references.length &&
            item.input.references.every(ref => ref.versionId === 0)));
    }
    const step = steps.find(item => item.type === 'GOVERNED_PUBLICATIONS');
    assert.equal(step.phase, 'AFTER_PUBLICATION'); assert.equal(step.targetRuntimeRole, 'COMMERCE_STAGED');
    assert.deepEqual(step.publicationPlan, payload);
    const section = manifest.sections.agoraApparelPublicationPlan;
    assert.equal(section.selectionPolicy, 'EXPLICIT'); assert.equal(section.sourceRoot, 'sample-v001');
    for (const [file, hash] of Object.entries(section.files))
        assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(dataRoot, file))).digest('hex'), hash);
});

test('Apparel opening pack covers every active physical variant once without operational snapshots', () => {
    const variants = Object.values(require('../data/sample-v001/commerce/records/agoraApparelProductVariantData'));
    const physical = variants.filter(row => row.status === 'ACTIVE' && row.attributes?.productType !== 'DIGITAL');
    const digital = new Set(variants.filter(row => row.attributes?.productType === 'DIGITAL').map(row => row.code));
    const payload = JSON.parse(fs.readFileSync(path.join(dataRoot, 'sample-v001/operations/records/inventoryOpening.json')));
    assert.equal(payload.contractVersion, 1);
    assert(physical.length > 400);
    assert.deepEqual(new Set(payload.receipts.map(row => row.variantCode)), new Set(physical.map(row => row.code)));
    assert.equal(payload.receipts.length, physical.length);
    assert.equal(new Set(payload.receipts.map(row => row.code)).size, physical.length);
    assert.equal(new Set(payload.receipts.map(row => row.warehouseCode + ':' + row.sku)).size, physical.length);
    for (const row of payload.receipts) {
        const variant = physical.find(item => item.code === row.variantCode);
        assert.deepEqual(Object.keys(row).sort(), ['code', 'locale', 'productCode', 'quantity', 'referenceCode', 'sku', 'storeCode', 'variantCode', 'warehouseCode']);
        assert.equal(row.sku, variant.sku); assert.equal(row.productCode, variant.productCode);
        assert.equal(row.storeCode, 'agoraApparelStore'); assert.equal(row.warehouseCode, 'agoraApparelWarehouse');
        assert.equal(row.quantity, '40'); assert(!digital.has(row.variantCode));
    }
});

test('operational contributions use v001, explicit Online owners and the post-publication phase', () => {
    for (const sectionCode of ['agoraApparelOpeningStock', 'agoraApparelPromotionSetup']) {
        const section = manifest.sections[sectionCode];
        assert(section, sectionCode);
        assert.equal(section.kind, 'DATA_RELEASE'); assert.equal(section.dataType, 'sample');
        assert.equal(section.version, '0.0.0'); assert.equal(section.sourceRoot, 'sample-v001');
        assert.equal(section.lifecycle, 'OPERATIONAL_VERSIONED'); assert.equal(section.destinationRole, 'COMMERCE');
        assert.equal(section.selectionPolicy, 'EXPLICIT'); assert.equal(section.publicationPolicy, 'NONE');
        const step = steps.find(item => item.code === 'agora.apparel:' + sectionCode);
        assert.equal(step.required, true); assert.equal(step.phase, 'AFTER_PUBLICATION');
        assert.equal(step.targetServer, 'commerce'); assert.equal(step.targetRuntimeRole, 'COMMERCE');
        for (const [file, hash] of Object.entries(section.files)) {
            assert.match(file, /^sample-v001\/operations\/records\/.+\.json$/);
            assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(dataRoot, file))).digest('hex'), hash);
            for (const staged of ['agoraApparelCommerceCatalog', 'agoraApparelContentCatalog']) assert(!Object.hasOwn(manifest.sections[staged].files, file));
        }
    }
    assert(!steps.some(item => item.dataType === 'docs'), 'Business initialization must not require documentation');
    assert.equal(manifest.sections.agoraApparelOpeningStock.installer, 'INVENTORY_OPENING_RECEIPTS');
    assert.equal(manifest.sections.agoraApparelPromotionSetup.installer, 'PROMOTION_CAMPAIGN_ISSUANCE');
});

test('campaign instructions pin exact initial policy and bounded coupon intents without secrets or ownership', t => {
    const originalService = global.SERVICE, originalConfig = global.CONFIG;
    t.after(() => { global.SERVICE = originalService; global.CONFIG = originalConfig; });
    const promotionRoot = path.join(frameworkRoot, 'nodics.commerce/modules/baseCommerce/modules/promotion');
    const owner = require(path.join(promotionRoot, 'src/service/defaultCouponOfferService'));
    global.SERVICE = { ...originalService, DefaultCouponOfferService: owner };
    global.CONFIG = { get: key => require(path.join(promotionRoot, 'config/properties'))[key] };
    const publication = require(path.join(frameworkRoot, 'nodics.commerce/modules/baseCommerce/modules/promotion/src/service/defaultPromotionPublicationService'));
    const rows = Object.values(require('../data/sample-v001/commerce/records/agoraApparelPromotionData'));
    const payload = JSON.parse(fs.readFileSync(path.join(dataRoot, 'sample-v001/operations/records/promotionSetup.json')));
    assert.equal(payload.campaigns.length, rows.length); assert.equal(payload.couponBatches.length, rows.length);
    assert.equal(new Set(payload.campaigns.map(item => item.promotionCode)).size, rows.length);
    for (const source of rows) {
        assert.deepEqual(source.couponOffer.expiry, { mode: 'FROM_IMPORT', days: 60 });
        const row = owner.prepareSampleRow(source, '2027-12-20T12:00:00.000Z');
        assert.equal(row.validTo, '2028-02-18T12:00:00.000Z');
        for (const key of ['enterpriseRef', 'issuerEnterpriseRef', 'vendorEnterpriseRef'])
            assert.deepEqual(row[key], { moduleName: 'profile', schemaName: 'enterprise', code: row.enterpriseCode });
        const campaign = payload.campaigns.find(item => item.promotionCode === row.code);
        assert(campaign); assert.equal(campaign.rootCode, row.code); assert.equal(campaign.storeCode, 'agoraApparelStore');
        const price = Object.values(require('../data/sample-v001/commerce/records/agoraApparelPriceRowData'))
            .find(item => item.code === row.couponOffer.requirements.priceRef);
        assert.equal(price?.productCode, row.conditions.sourceProductCode);
        assert.equal(price?.priceBookCode, 'agoraApparelRetailUsd');
        assert.equal(price?.currency, 'USD');
        assert.equal(row.couponOffer.requirements.type, 'PAYMENT');
        assert.deepEqual(row.couponOffer.supply, { mode: 'LIMITED', quantity: payload.couponBatches.find(item => item.promotionCode === row.code).quantity });
        assert.deepEqual(row.couponOffer.expiry, { mode: 'FIXED', at: row.validTo });
        assert.equal(Object.hasOwn(row.couponOffer, 'ownerLimit'), false);
        assert.deepEqual(owner.validate(row.couponOffer, row.tenant), row.couponOffer);
        const policy = publication.capturePolicy('promotion', { ...row, versionId: 0 }, { tenant: row.tenant, enterpriseCode: row.enterpriseCode });
        assert.equal(campaign.policyFingerprint, publication.samplePolicySelection(policy));
        const intent = require('../data/sample-v001/publication/records/publicationPlan.json').items
            .find(item => item.domain === 'promotion' && item.rootCode === row.code);
        assert.equal(intent.sourceVersion, campaign.policyFingerprint);
        const batch = payload.couponBatches.find(item => item.promotionCode === row.code);
        assert.deepEqual(Object.keys(batch).sort(), ['batchCode', 'commandReference', 'promotionCode', 'quantity']);
        assert(Number.isSafeInteger(batch.quantity) && batch.quantity > 0 && batch.quantity <= 1000);
    }
    assert.equal(new Set(payload.couponBatches.map(item => item.batchCode)).size, rows.length);
});

test('selected detached Apparel instructions require current nImport qualification', async () => {
    const projection = require(path.join(frameworkRoot,
        'nodics.foundation/modules/nConfig/src/service/defaultDeploymentConfigurationProjectionService'));
    const projectRoot = path.resolve(__dirname, '../../..');
    const project = selection => projection.resolve({ projectRoot, frameworkRoot, environment: 'kickoffLocal',
        server: 'commerceServer', variables: { NODICS_AGORA_DOMAINS: selection } });
    const previousSelection = process.env.NODICS_AGORA_DOMAINS;
    try {
        await project('apparel');
        const importer = SERVICE.DefaultDataReleaseService;
        const moduleName = 'agora.apparel';
        assert(!NODICS.getActiveModules().includes(moduleName));
        const sections = [
            ['agoraApparelOpeningStock', 'INVENTORY_OPENING_RECEIPTS', 'inventoryOpening.json'],
            ['agoraApparelPromotionSetup', 'PROMOTION_CAMPAIGN_ISSUANCE', 'promotionSetup.json'],
        ];
        const sources = [];
        for (const [sectionCode, installer, file] of sections) {
            const source = importer.discoverManifestRelease({ moduleName, sectionCode }, 'sample');
            assert.equal(source.installer, installer);
            assert.equal(source.version, manifest.sections[sectionCode].version);
            const payload = await importer.readContributionPayload(source, installer, file);
            assert.deepEqual(payload, require(path.join(dataRoot, 'sample-v001/operations/records', file)));
            sources.push([source, installer, file]);
        }
        await project('none');
        const unselected = SERVICE.DefaultDataReleaseService;
        for (const [source, installer, file] of sources) {
            assert.throws(() => unselected.discoverManifestRelease({ moduleName, sectionCode: source.sectionCode }, 'sample'),
                /not selected/);
            await assert.rejects(unselected.readContributionPayload(source, installer, file),
                /invalid, unavailable or changed/);
        }
    } finally {
        if (previousSelection === undefined) delete process.env.NODICS_AGORA_DOMAINS;
        else process.env.NODICS_AGORA_DOMAINS = previousSelection;
    }
});
