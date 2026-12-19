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
const exactFixtureSource = require('../../../test/helpers/exactFixtureSource.js');
const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const dataRoot = path.resolve(__dirname, '../data');
const manifest = require('../data/manifest.json');

test('unreleased Apparel baseline retains the current Commerce search binding in v001', () => {
    const active = manifest.sections.agoraApparelCommerceCatalog;
    assert.equal(active.version, '0.0.0');
    assert.equal(active.sourceRoot, 'sample-v001');
    assert.equal(manifest.retainedRoots, undefined);
    for (const [file, hash] of Object.entries(active.files)) {
        assert(file.startsWith('sample-v001/'));
        assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(dataRoot, file))).digest('hex'), hash);
    }
    const header = require('../data/sample-v001/commerce/headers/commerceSearch/agoraApparelCommerceSearchHeader');
    const entry = header.commerceSearchCore.agoraApparelCommerceSearchRuleData;
    assert.equal(entry.options.dataFilePrefix, 'agoraApparelCommerceSearchRuleData');
    assert.equal(entry.options.schemaName, 'commerceSearchRule');
    const matches = Object.keys(active.files).filter(file => file.includes('/records/') && path.basename(file).startsWith(entry.options.dataFilePrefix));
    assert.deepEqual(matches, ['sample-v001/commerce/records/commerceSearch/agoraApparelCommerceSearchRuleData.js']);
});

test('catalog successor changes only the technical owner for Apparel style and variant profile imports', () => {
    const snapshot = path.join(__dirname, 'fixtures/commerceCatalogBeforeAgoraGroup');
    const previous = require(path.join(snapshot, 'section.json'));
    const current = require('./fixtures/beforePricedCouponOffers/sections.json').agoraApparelCommerceCatalog;
    const file = 'sample-v001/commerce/headers/agoraApparelCatalogHeader.js';
    const oldHeader = path.join(__dirname, 'fixtures/catalogueSourceBeforeOwnerValidation', file);
    const { apparelProduct, ...common } = require(oldHeader);
    assert.equal(previous.version, '0.0.11');
    assert.equal(crypto.createHash('sha256').update(exactFixtureSource(oldHeader, previous.files[file])).digest('hex'), previous.files[file]);
    assert.deepEqual(require(path.join(dataRoot, file)), { ...common, agoraCatalog: apparelProduct });
    assert.deepEqual({ ...current, version: previous.version, files: {
        ...current.files, [file]: previous.files[file],
    } }, previous);
});

test('shared CMS release preserves every Apparel placement and its historical sources', () => {
    const snapshot = path.join(__dirname, 'fixtures/contentBeforeSharedComponentRepair');
    const previous = require(path.join(snapshot, 'manifest.json')).sections.agoraApparelContentCatalog;
    const current = manifest.sections.agoraApparelContentCatalog;
    assert.deepEqual({ ...current, version: previous.version, files: previous.files }, previous);
    const intake = 'sample-v001/content/records/agoraApparelSharedMediaReferenceData001.js';
    assert.deepEqual(new Set(Object.keys(current.files)), new Set([...Object.keys(previous.files), intake]));
    assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(dataRoot, intake))).digest('hex'), current.files[intake]);
    const changed = Object.keys(previous.files).filter(file => fs.existsSync(path.join(snapshot, file)));
    assert.deepEqual(changed.map(file => path.basename(file)).sort(),
        ['agoraApparelExperiencePlacementData.js', 'agoraApparelSharedComponentData.js']);
    for (const [file, digest] of Object.entries(previous.files)) {
        const source = path.join(dataRoot, file);
        const retained = changed.includes(file) ? path.join(snapshot, file) : source;
        assert.equal(crypto.createHash('sha256').update(exactFixtureSource(retained, digest)).digest('hex'), digest);
        assert.equal(crypto.createHash('sha256').update(fs.readFileSync(source)).digest('hex'), current.files[file]);
    }
    const placements = changed.find(file => file.endsWith('ExperiencePlacementData.js'));
    const priorPlacements = require(path.join(snapshot, placements));
    const currentPlacements = require(path.join(dataRoot, placements));
    assert.deepEqual(Object.keys(currentPlacements).sort(), Object.keys(priorPlacements).sort());
    for (const [key, prior] of Object.entries(priorPlacements)) {
        assert.equal(prior.release, `${manifest.module}:agoraApparelContentCatalog:${previous.version}`);
        assert.deepEqual(currentPlacements[key], {
            ...prior,
            release: `${manifest.module}:agoraApparelContentCatalog:${current.version}`,
        });
    }
    const components = changed.find(file => file.endsWith('SharedComponentData.js'));
    const previousRows = require(path.join(snapshot, components));
    const currentRows = require(path.join(dataRoot, components));
    assert.deepEqual(Object.keys(currentRows), Object.keys(previousRows));
    for (const [key, row] of Object.entries(currentRows)) {
        if (row.code === 'agoraProductionGateSummary') {
            const shared = structuredClone(previousRows[key]);
            const media = shared.properties.gates.find(gate => gate.code === 'MEDIA_RIGHTS');
            media.owner = 'Media and the asset owner';
            assert.deepEqual(row, shared);
            assert.equal(row.authoringScope, undefined);
        } else if (row.code === 'agoraApparelGlobalHeader' || row.code === 'agoraApparelGlobalFooterExperience') {
            const expected = structuredClone(previousRows[key]);
            assert.deepEqual(expected.properties.legalLinks, ['Privacy', 'Terms', 'Cookies']);
            if (row.code === 'agoraApparelGlobalHeader') {
                delete expected.properties.legalLinks;
            } else {
                const { legalLinks, newsletter } = row.properties;
                assert.deepEqual(legalLinks.map(link => link.label), expected.properties.legalLinks);
                assert.deepEqual(legalLinks.map(link => link.path), ['#footer-privacy', '#footer-terms', '#footer-cookies']);
                assert.ok(legalLinks.every(link => link.guidance.trim()));
                assert.equal(newsletter.path, '#footer-preferences');
                assert.match(newsletter.guidance, /signup is unavailable/i);
                assert.equal(newsletter.placeholder, undefined);
                expected.properties.legalLinks = legalLinks;
                expected.properties.newsletter = newsletter;
            }
            assert.deepEqual(row, expected);
        } else if (row.code === 'agoraOrderLifecyclePanel') {
            const expected = structuredClone(previousRows[key]);
            assert.equal(expected.properties.appealSupportedByPolicy, true);
            delete expected.properties.appealSupportedByPolicy;
            assert.deepEqual(row, expected);
        } else assert.deepEqual(row, previousRows[key]);
    }
});

test('priced coupon release preserves exact historical bytes and changes only the intended three policies and their pins', () => {
    const pricedRoot = path.join(__dirname, 'fixtures/beforeApparelOfferRenewal');
    const priced = require(path.join(pricedRoot, 'manifest.json'));
    const retained = path.join(__dirname, 'fixtures/beforePricedCouponOffers');
    const oldSections = require(path.join(retained, 'sections.json'));
    const changed = {
        agoraApparelCommerceCatalog: 'sample-v001/commerce/records/agoraApparelPromotionData.js',
        agoraApparelPublicationPlan: 'sample-v001/publication/records/publicationPlan.json',
        agoraApparelPromotionSetup: 'sample-v001/operations/records/promotionSetup.json',
    };
    for (const [code, file] of Object.entries(changed)) {
        const before = oldSections[code], after = priced.sections[code];
        assert.deepEqual({ ...after, version: before.version, files: before.files }, before);
        assert.deepEqual(Object.keys(after.files), Object.keys(before.files));
        for (const [member, hash] of Object.entries(before.files)) {
            const original = path.join(member === file ? retained : dataRoot, member);
            assert.equal(crypto.createHash('sha256').update(exactFixtureSource(original, hash)).digest('hex'), hash);
        }
        assert.notEqual(after.files[file], before.files[file], file);
        for (const [member, digest] of Object.entries(after.files))
            assert.equal(crypto.createHash('sha256').update(exactFixtureSource(path.join(member === file ? pricedRoot : dataRoot, member), digest)).digest('hex'), digest);
    }
    const relative = changed.agoraApparelCommerceCatalog;
    const original = require(path.join(retained, relative));
    const next = require(path.join(pricedRoot, relative));
    assert.deepEqual(Object.keys(next), Object.keys(original));
    for (const [key, { couponOffer, ...ordinary }] of Object.entries(next)) {
        assert.deepEqual(ordinary, original[key]);
        assert.deepEqual(couponOffer.terms, []);
    }
    const plan = changed.agoraApparelPublicationPlan;
    const initialPlan = require(path.join(retained, plan));
    const nextPlan = require(path.join(pricedRoot, plan));
    assert.equal(initialPlan.items.length, nextPlan.items.length);
    for (const [index, current] of nextPlan.items.entries()) {
        const previous = initialPlan.items[index];
        if (previous.domain !== 'promotion') { assert.deepEqual(current, previous); continue; }
        assert.equal(current.code, previous.code.replace(/-v001$/, '-v002'));
        assert.notEqual(current.sourceVersion, previous.sourceVersion);
        assert.deepEqual({ ...current, code: previous.code, sourceVersion: previous.sourceVersion,
            input: { ...current.input, publicationCode: previous.input.publicationCode } }, previous);
    }
    const openingFile = changed.agoraApparelPromotionSetup;
    const before = require(path.join(retained, openingFile)), after = require(path.join(pricedRoot, openingFile));
    assert.deepEqual(after.couponBatches, before.couponBatches);
    for (const [index, campaign] of after.campaigns.entries()) {
        assert.notEqual(campaign.policyFingerprint, before.campaigns[index].policyFingerprint);
        assert.deepEqual({ ...campaign, policyFingerprint: before.campaigns[index].policyFingerprint }, before.campaigns[index]);
    }
});

test('publication resolves every selected Product image without treating a proposed placement as approval', () => {
    const { frameworkRoot } = require('../../../test/helpers/configuration');
    const graph = require(path.join(frameworkRoot,
        'nodics.commerce/modules/baseCommerce/modules/product/src/service/defaultProductPublicationGraphService'));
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

test('renewal preserves the original purchase terms and changes only the Sample window and owner pins', () => {
    const previous = path.join(__dirname, 'fixtures/beforeApparelOfferRenewal');
    const prior = require(path.join(previous, 'manifest.json'));
    const allowed = ['commerce/records/agoraApparelPromotionData.js', 'operations/records/promotionSetup.json',
        'publication/records/publicationPlan.json'].map(file => 'sample-v001/' + file);
    const projected = structuredClone(prior);
    for (const section of Object.values(projected.sections)) {
        for (const file of allowed) {
            if (!section.files?.[file]) continue;
            const hash = root => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex');
            assert.equal(hash(previous), section.files[file]);
            section.files[file] = hash(dataRoot);
        }
    }
    // The subsequent media consolidation retains the earlier member bytes in the existing replay archive.
    for (const file of ['agoraApparelProductData.js', 'agoraApparelProductLocalizationData.js']) {
        const member = 'sample-v001/commerce/records/' + file;
        const files = projected.sections.agoraApparelCommerceCatalog.files;
        const source = path.join(dataRoot, member);
        assert.equal(crypto.createHash('sha256').update(exactFixtureSource(source, files[member])).digest('hex'), files[member]);
        files[member] = crypto.createHash('sha256').update(fs.readFileSync(source)).digest('hex');
    }
    const channel = 'sample-v001/store/records/agoraApparelSalesChannelData.js';
    const channelFiles = projected.sections.agoraApparelStoreReference.files;
    const currentChannel = path.join(dataRoot, channel);
    const historicalChannel = exactFixtureSource(currentChannel, channelFiles[channel]);
    assert.deepEqual(historicalChannel, fs.readFileSync(path.join(previous, channel)));
    const { applicationCode, channelCode, sourceRef, ...original } = require(currentChannel).record0;
    assert.deepEqual(original, require(path.join(previous, channel)).record0);
    assert.deepEqual([applicationCode, channelCode, sourceRef.applicationCode], ['agoraapparel', 'WEB', applicationCode]);
    channelFiles[channel] = crypto.createHash('sha256').update(fs.readFileSync(currentChannel)).digest('hex');
    assert.deepEqual(manifest, projected);
    const before = require(path.join(previous, allowed[0]));
    const next = require(path.join(dataRoot, allowed[0]));
    assert.equal(Object.keys(next).length, 3);
    for (const [key, row] of Object.entries(next)) {
        const expected = structuredClone(before[key]);
        delete expected.validFrom;
        delete expected.validTo;
        expected.couponOffer.expiry = { mode: 'FROM_IMPORT', days: 60 };
        assert.deepEqual(row, expected);
    }
    const setup = require(path.join(previous, allowed[1]));
    const current = require(path.join(dataRoot, allowed[1]));
    const campaigns = setup.campaigns.map((entry, index) => {
        assert.notEqual(entry.policyFingerprint, current.campaigns[index].policyFingerprint);
        return { ...entry, policyFingerprint: current.campaigns[index].policyFingerprint };
    });
    assert.deepEqual(current, { ...setup, campaigns });
    const plan = structuredClone(require(path.join(previous, allowed[2])));
    const active = require(path.join(dataRoot, allowed[2]));
    for (const [index, item] of plan.items.entries()) {
        if (item.domain !== 'promotion') continue;
        item.code = item.input.publicationCode = item.code.replace(/-v002$/, '-window');
        assert.notEqual(item.sourceVersion, active.items[index].sourceVersion);
        item.sourceVersion = active.items[index].sourceVersion;
    }
    assert.deepEqual(active, plan);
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
