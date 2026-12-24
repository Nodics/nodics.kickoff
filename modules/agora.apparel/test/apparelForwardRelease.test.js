/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @override Extend the owner’s test scenarios with project-specific cases and retain the existing assertions.
 * @module agora.apparel/test/apparelForwardRelease @description Verifies the consolidated prerelease baseline preserves the corrected Commerce search binding and declared record bytes. @layer test @owner agora.apparel */
const { ownerArtifact } = require('nodics.foundation/modules/nTooling/test/helpers/projectConfiguration');
const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const dataRoot = path.resolve(__dirname, '../data');
const manifest = require('../data/manifest.json');

/** Select the Apparel Commerce records and their shared CMS Media inputs. */
function stableSampleMember(file) {
    return (file.startsWith('sample-v001/commerce/records/') && file.endsWith('.js')) ||
        ['content/assets/agora-cms-media/assetManifest.js', 'content/records/agoraApparelSharedComponentMediaData.js',
            'content/records/agoraApparelSharedMediaData.js'].includes(file.slice('sample-v001/'.length));
}

test('Apparel Sample records use their business codes and preserve the guided asset order', () => {
    const catalogs = [manifest.sections.agoraApparelCommerceCatalog, manifest.sections.agoraApparelContentCatalog];
    const members = catalogs.flatMap(section => Object.keys(section.files)).filter(stableSampleMember);
    assert.equal(members.length, 17);
    for (const member of members) {
        const rows = require(path.join(dataRoot, member));
        assert.equal(Object.isFrozen(rows), false, member);
        if (member.endsWith('/assetManifest.js')) {
            assert.ok(Array.isArray(rows));
            const media = require('../data/sample-v001/content/records/agoraApparelSharedMediaData');
            assert.deepEqual(Object.keys(media), rows.map(asset => asset.mediaCode));
        } else {
            assert.deepEqual(Object.keys(rows), Object.values(rows).map(row => row.code), member);
        }
    }
});

test('unreleased Apparel baseline retains the current Commerce search binding in v001', () => {
    const active = manifest.sections.agoraApparelCommerceCatalog;
    assert.equal(active.version, '0.0.0');
    assert.equal(active.sourceRoot, 'sample-v001');
    assert.equal(manifest.retainedRoots, undefined);
    assert.ok(Object.keys(active.files).every(file => file.startsWith('sample-v001/')));
    const header = require('../data/sample-v001/commerce/headers/commerceSearch/agoraApparelCommerceSearchHeader');
    const entry = header.commerceSearchCore.agoraApparelCommerceSearchRuleData;
    assert.equal(entry.options.dataFilePrefix, 'agoraApparelCommerceSearchRuleData');
    assert.equal(entry.options.schemaName, 'commerceSearchRule');
    const matches = Object.keys(active.files).filter(file => file.includes('/records/') && path.basename(file).startsWith(entry.options.dataFilePrefix));
    assert.deepEqual(matches, ['sample-v001/commerce/records/commerceSearch/agoraApparelCommerceSearchRuleData.js']);
});

test('the selected Apparel releases match their current members and catalogue owner', () => {
    for (const section of Object.values(manifest.sections)) {
        assert.equal(section.version, '0.0.0');
        for (const [file, pin] of Object.entries(section.files)) {
            assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(dataRoot, file))).digest('hex'), pin, file);
        }
    }
    const { agoraCatalog } = require('../data/sample-v001/commerce/headers/agoraApparelCatalogHeader');
    assert.equal(agoraCatalog.styles.options.schemaName, 'apparelStyle');
    assert.equal(agoraCatalog.variantProfiles.options.schemaName, 'apparelVariantProfile');
    const { record0: channel } = require('../data/sample-v001/store/records/agoraApparelSalesChannelData');
    assert.equal(channel.applicationCode, 'agoraapparel');
    assert.equal(channel.channelCode, 'WEB');
    assert.deepEqual(channel.sourceRef, { applicationCode: channel.applicationCode, moduleName: 'agoraCore', code: 'browser' });
});

test('Apparel placements select the current content and keep customer guidance separate from permissions', () => {
    const { version, files } = manifest.sections.agoraApparelContentCatalog;
    assert.ok(files['sample-v001/content/records/agoraApparelSharedMediaReferenceData001.js']);
    const placements = Object.values(require('../data/sample-v001/content/records/agoraApparelExperiencePlacementData'));
    const components = Object.values(require('../data/sample-v001/content/records/agoraApparelSharedComponentData'));
    const component = code => components.find(row => row.code === code);
    assert.equal(placements.length, 5);
    for (const placement of placements) {
        assert.equal(placement.release, manifest.module + ':agoraApparelContentCatalog:' + version);
        assert.ok(component(placement.component), placement.component);
    }
    const summary = component('agoraProductionGateSummary');
    assert.equal(summary.authoringScope, undefined);
    assert.equal(summary.properties.gates.find(gate => gate.code === 'MEDIA_RIGHTS').owner, 'Media and the asset owner');
    assert.equal(component('agoraOrderLifecyclePanel').properties.appealSupportedByPolicy, undefined);
    assert.equal(component('agoraApparelGlobalHeader').properties.legalLinks, undefined);
    const { legalLinks, newsletter } = component('agoraApparelGlobalFooterExperience').properties;
    assert.deepEqual(legalLinks.map(link => link.label), ['Privacy', 'Terms', 'Cookies']);
    assert.deepEqual(legalLinks.map(link => link.path), ['#footer-privacy', '#footer-terms', '#footer-cookies']);
    assert.ok(legalLinks.every(link => link.guidance.trim()));
    assert.equal(newsletter.path, '#footer-preferences');
    assert.match(newsletter.guidance, /signup is unavailable/i);
    assert.equal(newsletter.placeholder, undefined);
});

test('publication resolves every selected Product image without treating a proposed placement as approval', () => {
    const { frameworkRoot } = require('../../../test/helpers/configuration');
    const graph = require(ownerArtifact(frameworkRoot, 'product', 'defaultProductPublicationGraphService'));
    const sources = (section, file) => {
        const key = 'sample-v001/' + file + '.js';
        assert(Object.hasOwn(manifest.sections[section].files, key), key);
        return Object.values(require(path.join(dataRoot, key)));
    };
    const products = sources('agoraApparelCommerceCatalog', 'commerce/records/agoraApparelProductData');
    const locales = sources('agoraApparelCommerceCatalog', 'commerce/records/agoraApparelProductLocalizationData');
    const assets = sources('agoraApparelContentCatalog', 'content/records/agoraApparelSharedMediaData');
    const pending = sources('agoraApparelContentCatalog', 'content/records/agoraApparelSharedMediaReferenceData001')
        .filter(row => row.ownerModule === 'product');
    const consumed = new Set();
    for (const product of products) {
        const productLocalization = locales.filter(row => row.productCode === product.code);
        assert.equal(productLocalization.length, 2);
        const codes = graph.publicationImageCodes(product, { productLocalization });
        assert.equal(codes.length, 2);
        for (const code of codes) {
            const matches = assets.filter(asset => asset.code === code && asset.active);
            assert.equal(matches.length, 1, code);
            if (matches[0].ownerType === 'PRODUCT' && matches[0].ownerReference === product.code) continue;
            const assignments = pending.filter(row => row.ownerModule === 'product' && row.ownerSchema === 'product' &&
                row.ownerCode === product.code && row.mediaCode === code);
            assert.equal(assignments.length, 1, product.code);
            assert.equal(assignments[0].status, 'INACTIVE');
            consumed.add(assignments[0].code);
        }
    }
    assert.deepEqual([products.length, locales.length, consumed.size, pending.length], [61, 122, 64, 64]);
});

test('priced promotions bind the current offer, first-import window and publication intent', () => {
    const offers = Object.values(require('../data/sample-v001/commerce/records/agoraApparelPromotionData'));
    const { campaigns } = require('../data/sample-v001/operations/records/promotionSetup.json');
    const { items } = require('../data/sample-v001/publication/records/publicationPlan.json');
    assert.equal(offers.length, 3);
    for (const offer of offers) {
        assert.equal(offer.validFrom, undefined);
        assert.equal(offer.validTo, undefined);
        assert.deepEqual(offer.couponOffer.expiry, { mode: 'FROM_IMPORT', days: 60 });
        assert.deepEqual(offer.couponOffer.terms, []);
        const campaign = campaigns.find(row => row.promotionCode === offer.code);
        const intent = items.find(row => row.domain === 'promotion' && row.rootCode === offer.code);
        assert.equal(intent.input.publicationCode, intent.code);
        assert.equal(intent.sourceVersion, campaign.policyFingerprint);
    }
});

test('Apparel reuses Product images in both languages without changing the exported catalogue', () => {
    const rows = name => Object.values(require(path.join(dataRoot, 'sample-v001/commerce/records/agoraApparel' + name + 'Data')));
    const products = rows('Product'), translations = rows('ProductLocalization');
    const digest = data => crypto.createHash('sha256').update(JSON.stringify(data)).digest('hex');
    assert.equal(digest(products), 'cd3530b13e27de3b18c5db417d98dfbcc94fdfdd0605773a9fc13e00faccc00f');
    assert.equal(digest(translations), '3d296e552a28b88c974a5ca60995f82d8057977042544e21c61132dbcc4b115b');
    for (const product of products) {
        const [en, ar] = translations.filter(item => item.productCode === product.code);
        assert.deepEqual(en.media, product.media);
        assert.deepEqual(ar.media, product.media);
        assert.notEqual(en.media.primaryImage, ar.media.primaryImage);
        assert.notEqual(en.media.gallery[0], product.media.gallery[0]);
        assert.notEqual(product.media.gallery[1], product.media.secondaryImage);
    }
});
