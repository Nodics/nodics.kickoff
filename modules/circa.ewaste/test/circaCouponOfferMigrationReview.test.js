/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @module circa.ewaste/test/circaCouponOfferMigrationReview.test
 * @description Checks that all current localized coupon promises use the import-relative Sample window.
 * @layer test
 * @owner circa.ewaste
 * @override Extend the owner’s test scenarios with project-specific cases and retain the existing assertions.
 */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const review = require('./fixtures/circaCouponOfferMigrationReview.json');
const promotions = Object.values(require('../data/sample-v001/commerce/records/circaPromotionData'));
const prices = Object.values(require('../data/sample-v001/commerce/records/circaPriceRowData'));
const fs = require('node:fs');
const path = require('node:path');

test('all current localized coupon promises use the import-relative Sample window', () => {
    const dir = path.join(__dirname, '../data/sample-v001/commerce/records');
    for (const name of fs.readdirSync(dir)) {
        assert.doesNotMatch(fs.readFileSync(path.join(dir, name), 'utf8'), /30 days from successful purchase|"validityDays"/, name);
    }
    const localized = Object.values(require('../data/sample-v001/commerce/records/circaProductLocalizationData'));
    const current = localized.filter(row => row.attributes?.kind === 'COUPON');
    assert.equal(current.length, 76);
    for (const row of current) {
        const window = row.locale === 'ar' ? /60 يومًا من تاريخ استيراد/ : /60 days from the original Sample import/;
        assert.match(row.description, window);
        assert.equal(row.attributes.expiresAt, undefined);
        if (row.attributes.terms) assert.ok(row.attributes.terms.some(term => window.test(term)));
    }
});

test('all 38 current offers preserve exact reward-price and benefit mappings', () => {
    assert.equal(promotions.length, review.offerCount);
    for (const row of promotions) {
        const matches = prices.filter(price => price.productCode === row.conditions.sourceProductCode);
        assert.equal(matches.length, 1, row.code);
        assert.equal(matches[0].currency, 'POINTS');
        assert.match(matches[0].unitAmount, /^\d+(\.\d+)?$/);
        assert.ok(row.actions.benefitType || row.actions.discountType, row.code);
        assert.ok(row.conditions.storeCodes.length, row.code);
        assert.equal(row.purchasedCouponPolicy, undefined, row.code);
        assert.equal(row.couponOffer.requirements.priceRef, matches[0].code);
        assert.deepEqual(row.couponOffer.supply, {mode: 'LIMITED', quantity: 100});
        assert.equal(row.couponOffer.ownerLimit, 1);
        assert.deepEqual(row.couponOffer.expiry, {mode: 'FROM_IMPORT', days: 60});
        assert.ok(row.couponOffer.terms.length, row.code);
        assert(!JSON.stringify(row.couponOffer).includes('30 days'));
    }
});

test('approved source terms do not claim installed adoption', () => {
    assert.equal(review.importable, false);
    assert.equal(review.status, 'SOURCE_IMPLEMENTED_LIVE_ADOPTION_BLOCKED');
    assert.deepEqual(review.agreedPolicy, { expiryMode: 'FIXED', independentOfPurchaseTime: true,
        newOffersRetainLegacyPurchaseRelativeExpiry: false });
    assert.deepEqual(review.proposal, { status: 'APPROVED_LOCAL_NEW_OFFERS_ONLY', expiryDate: '2026-11-08',
        expiryTimeZone: 'Asia/Dubai', expiresAt: '2026-11-08T19:59:59.999Z', lifetimeSupply: 100, ownerLimit: 1 });
    assert.equal(new Date('2026-11-08T23:59:59.999+04:00').toISOString(), review.proposal.expiresAt);
    assert.equal(promotions.filter(row => row.validTo || row.validFrom).length, 0);
    const previous = Object.values(require('./fixtures/history/revision-30/circaPromotionData'));
    assert.equal(previous.filter(row => row.validTo).length, 3);
    assert.ok(previous.every(row => row.couponOffer.expiry.at === review.proposal.expiresAt));
    assert.match(review.unresolved.sourceImplementation, /semantic source identities preserved/);
    assert.match(review.unresolved.liveAdoption, /pending/);
    assert.match(review.installedAdoption, /Existing receipts retain original identities and rights/);
    assert.equal(Object.hasOwn(review, 'couponOffer'), false);
});

test('revision 30 Commerce replays from its exact original file set', () => {
    const hash = bytes => require('node:crypto').createHash('sha256').update(bytes).digest('hex');
    const directory = path.join(__dirname, 'fixtures/history/revision-30');
    const files = require('./fixtures/history/revision-30/commerce.json').files;
    const plan = require('./evidence/setup-observation/circa-native-reviewed-revision-30.json');
    const pinned = plan.stages.find(step => step.code === 'circa.ewaste:commerce').release;
    const members = Object.keys(files).sort().map(file => {
        const prior = path.join(directory, path.basename(file));
        const bytes = fs.readFileSync(fs.existsSync(prior) ? prior : path.join(__dirname, '../data', file));
        assert.equal(hash(bytes), files[file], file);
        return file + ':' + files[file];
    });
    assert.equal(hash(members.join('|')), pinned.checksum);
});
