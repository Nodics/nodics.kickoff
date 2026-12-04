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
    assert.deepEqual(Object.keys(current.files), Object.keys(previous.files));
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
        } else assert.deepEqual(row, previousRows[key]);
    }
});

test('priced coupon release preserves exact historical bytes and changes only the intended three policies and their pins', () => {
    const retained = path.join(__dirname, 'fixtures/beforePricedCouponOffers');
    const oldSections = require(path.join(retained, 'sections.json'));
    const changed = {
        agoraApparelCommerceCatalog: 'sample-v001/commerce/records/agoraApparelPromotionData.js',
        agoraApparelPublicationPlan: 'sample-v001/publication/records/publicationPlan.json',
        agoraApparelPromotionSetup: 'sample-v001/operations/records/promotionSetup.json',
    };
    for (const [code, file] of Object.entries(changed)) {
        const before = oldSections[code], after = manifest.sections[code];
        assert.deepEqual({ ...after, version: before.version, files: before.files }, before);
        assert.deepEqual(Object.keys(after.files), Object.keys(before.files));
        for (const [member, hash] of Object.entries(before.files)) {
            const original = path.join(member === file ? retained : dataRoot, member);
            assert.equal(crypto.createHash('sha256').update(exactFixtureSource(original, hash)).digest('hex'), hash);
        }
        assert.notEqual(after.files[file], before.files[file], file);
        for (const [member, digest] of Object.entries(after.files))
            assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(dataRoot, member))).digest('hex'), digest);
    }
    const relative = changed.agoraApparelCommerceCatalog;
    const original = require(path.join(retained, relative));
    const next = require(path.join(dataRoot, relative));
    assert.deepEqual(Object.keys(next), Object.keys(original));
    for (const [key, { couponOffer, ...ordinary }] of Object.entries(next)) {
        assert.deepEqual(ordinary, original[key]);
        assert.deepEqual(couponOffer.terms, []);
    }
    const plan = changed.agoraApparelPublicationPlan;
    const initialPlan = require(path.join(retained, plan));
    const nextPlan = require(path.join(dataRoot, plan));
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
    const before = require(path.join(retained, openingFile)), after = require(path.join(dataRoot, openingFile));
    assert.deepEqual(after.couponBatches, before.couponBatches);
    for (const [index, campaign] of after.campaigns.entries()) {
        assert.notEqual(campaign.policyFingerprint, before.campaigns[index].policyFingerprint);
        assert.deepEqual({ ...campaign, policyFingerprint: before.campaigns[index].policyFingerprint }, before.campaigns[index]);
    }
});
