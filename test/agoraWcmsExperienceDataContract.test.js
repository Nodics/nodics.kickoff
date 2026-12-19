/*
 *  Copyright (c) 2026 Nodics All rights reserved.
 *
 *  This source code is licensed under the license found in the
 *  LICENSE file in the root directory of this source tree.
 */

'use strict';

const exactFixtureSource = require('./helpers/exactFixtureSource.js');
const assert = require('node:assert/strict');
const path = require('node:path');
const test = require('node:test');

/**
 * @module kickoff/test/agoraWcmsExperienceDataContract
 * @description Verifies the Agora Apparel Sample content release, its placement in WCMS and the source evidence for its Commerce catalogue.
 * @layer test
 * @owner nodics.kickoff
 * @override Exercise project-specific behavior in the contributing module’s tests and retain the nodics.kickoff owner checks.
 */

const projectRoot = path.resolve(__dirname, '..');
const recordsRoot = path.join(projectRoot, 'modules/agora.apparel/data/sample-v001/content/records');
const header = require(path.join(projectRoot, 'modules/agora.apparel/data/sample-v001/content/headers/agoraApparelContentHeader'));
const manifest = require(path.join(projectRoot, 'modules/agora.apparel/data/manifest.json'));
const components = require(path.join(recordsRoot, 'agoraApparelSharedComponentData'));
const placements = require(path.join(recordsRoot, 'agoraApparelExperiencePlacementData'));
const { frameworkRoot } = require('./helpers/configuration');
const experienceRoot = path.join(frameworkRoot, 'nodics.wcms/modules/wcmsExperience');
const resolver = require(path.join(experienceRoot, 'src/service/defaultWcmsExperienceResolverService'));
const defaults = require(path.join(experienceRoot, 'config/properties'));

const placementValues = Object.values(placements);
const componentCodes = new Set(Object.values(components).map(component => component.code));

test('Agora Apparel content release imports CMS Experience placements through wcmsExperience schema ownership', () => {
    assert.equal(header.wcmsExperience.experiencePlacements.options.schemaName, 'cmsExperiencePlacement');
    assert.equal(header.wcmsExperience.experiencePlacements.options.dataFilePrefix, 'agoraApparelExperiencePlacementData');
    assert.equal(
        Object.hasOwn(manifest.sections.agoraApparelContentCatalog.files, 'sample-v001/content/records/agoraApparelExperiencePlacementData.js'),
        true
    );
});

test('Agora Apparel experience placements target real CMS components and remain project-owned data', () => {
    assert(placementValues.length >= 5);
    for (const placement of placementValues) {
        assert.equal(placement.site, 'agoraApparelSite');
        assert.equal(placement.channel, 'web');
        assert.equal(placement.publicationStatus, 'STAGED');
        assert.equal(placement.deliveryStatus, 'ACTIVE');
        assert.equal(componentCodes.has(placement.component), true, `${placement.code} must target an existing CMS component`);
        assert.equal(placement.release, 'agora.apparel:agoraApparelContentCatalog:' + manifest.sections.agoraApparelContentCatalog.version);
        assert.match(placement.indexVersion, /^agora-apparel-wcms-experience-/);
    }
});

test('Agora Apparel first slice covers default, collection, category, collection-index, and carousel journeys', () => {
    assert(placementValues.some(item => item.pageType === 'PRODUCT_LISTING' && item.targetType === 'DEFAULT' && item.slot === 'hero'));
    assert(placementValues.some(item => item.pageType === 'PRODUCT_LISTING' && item.targetType === 'COLLECTION' && item.targetCode === 'agoraNewArrivals'));
    assert(placementValues.some(item => item.pageType === 'PRODUCT_LISTING' && item.targetType === 'CATEGORY' && item.targetCode === 'agoraWomen'));
    assert(placementValues.some(item => item.pageType === 'COLLECTION_INDEX' && item.targetType === 'DEFAULT' && item.slot === 'hero'));
    assert(placementValues.some(item => item.pageType === 'PRODUCT_LISTING' && item.slot === 'featuredCarousel'));
});

test('Agora Apparel seeded placements resolve targeted hero while preserving fallback carousel slot', async (t) => {
    const previous = { CONFIG: global.CONFIG, SERVICE: global.SERVICE };
    t.after(() => {
        for (const [key, value] of Object.entries(previous)) {
            if (value === undefined) delete global[key];
            else global[key] = value;
        }
    });
    global.CONFIG = { get: key => defaults[key] };
    global.SERVICE = { DefaultWcmsExperienceProjectionService: {findPlacements: async () => placementValues} };

    const resolved = await resolver.resolve({ experience: {
        site: 'agoraApparelSite',
        locale: 'en',
        pageType: 'PRODUCT_LISTING',
        targetType: 'COLLECTION',
        targetCode: 'agoraNewArrivals',
        previewMode: true
    } });

    assert.equal(resolved.diagnostics.matched, true);
    assert.equal(resolved.diagnostics.fallbackUsed, false);
    assert.equal(resolved.slots.hero[0].placementCode, 'agoraApparelShopNewArrivalsHeroPlacement');
    assert.equal(resolved.slots.hero[0].properties.heading, 'Fresh styles just in');
    assert.equal(resolved.slots.featuredCarousel[0].placementCode, 'agoraApparelShopProjectedProductsPlacement');
});

for (const application of ['apparel']) {
    test(application + ' preserves its historical release and resolves the placed CMS types through Designer', async t => {
        const owner = 'agora.' + application;
        const prefix = 'agora' + application[0].toUpperCase() + application.slice(1);
        const root = path.join(projectRoot, 'modules', owner);
        const historical = path.join(root, 'test/fixtures/catalogueSourceBeforeOwnerValidation');
        const data = path.join(root, 'data');
        const previous = require(path.join(historical, 'manifest.json')).sections;
        const selected = require(path.join(data, 'manifest.json')).sections;
        const fs = require('node:fs');
        const { createHash } = require('node:crypto');
        const oldFile = relative => [
            path.join(historical, relative),
            path.join(root, 'test/fixtures/beforePricedCouponOffers', relative),
            path.join(root, 'test/fixtures/contentBeforeSharedComponentRepair', relative),
            path.join(data, relative),
        ].find(file => fs.existsSync(file));
        for (const [code, section] of Object.entries(previous)) {
            const active = selected[code];
            const expected = Object.keys(section.files);
            if (code === prefix + 'ContentCatalog') {
                const intake = active.sourceRoot + '/content/records/' + prefix + 'SharedMediaReferenceData001.js';
                expected.push(intake);
                assert.equal(createHash('sha256').update(fs.readFileSync(path.join(data, intake))).digest('hex'), active.files[intake]);
            }
            assert.deepEqual(Object.keys(active.files), expected, code);
            for (const [file, digest] of Object.entries(section.files)) {
                assert.equal(createHash('sha256').update(exactFixtureSource(oldFile(file), digest)).digest('hex'), digest, file);
                assert.equal(createHash('sha256').update(fs.readFileSync(path.join(data, file))).digest('hex'), active.files[file], file);
            }
        }

        const content = selected[prefix + 'ContentCatalog'];
        const current = relative => path.join(data, relative);
        const ownerModels = (resolve, suffix) => Object.keys(content.files)
            .filter(file => file.endsWith(suffix + '.js'))
            .flatMap(file => Object.values(require(resolve(file))));
        const cmsRoot = path.join(frameworkRoot, 'nodics.wcms/modules/cms');
        const designer = Object.create(require(path.join(cmsRoot, 'src/service/designer/defaultCmsDesignerCompositionService')));
        const previousGlobals = { SERVICE: global.SERVICE, CONFIG: global.CONFIG };
        t.after(() => {
            for (const [key, value] of Object.entries(previousGlobals)) {
                if (value === undefined) delete global[key];
                else global[key] = value;
            }
        });
        global.CONFIG = { get: key => require(path.join(cmsRoot, 'config/properties'))[key] };
        global.SERVICE = {
            DefaultCmsTypeCode2RendererService: { get() {} },
            DefaultCmsDesignerReadService: require(path.join(cmsRoot, 'src/service/designer/defaultCmsDesignerReadService')),
        };
        const request = { tenant: 'default' };
        for (const source of [oldFile, current]) {
            const pages = ownerModels(source, prefix + 'PageData');
            const components = ownerModels(source, 'SharedComponentData');
            const references = {
                DefaultCmsTypeCodeService: ownerModels(source, 'TypeCodeData'),
                DefaultCmsTypeCode2RendererService: ownerModels(source, 'RendererData'),
            };
            designer.safeGet = async (service, received, query) => {
                assert.equal(received, request);
                return references[service].filter(row => Object.entries(query).every(([key, value]) => row[key] === value));
            };
            const affectedComponents = components.filter(row => row.code === prefix + 'SpecialOfferSplit' ||
                row.code === 'agoraApparelCollectionIndexExperience');
            const affectedPages = pages.filter(row => ['agoraApparelCollectionIndexPage', 'agoraApparelProductListingPage'].includes(row.code));
            assert.equal(affectedComponents.length + affectedPages.length, 4);
            for (const row of affectedComponents) assert(pages.some(page => page.cmsComponents.some(placement => placement.target === row.code)), row.code);
            for (const row of [...affectedComponents, ...affectedPages]) {
                const validate = () => affectedPages.includes(row)
                    ? designer.validatePageReferences(request, { page: row })
                    : designer.validateComponentForSlot(request, row, {});
                if (source === oldFile) await assert.rejects(validate, { code: 'ERR_CMS_00100' });
                else assert.equal(await validate(), true);
            }
            const readOnly = components.filter(row => ['agoraAccountCenter', 'agoraProductionGateSummary'].includes(row.code));
            assert.equal(readOnly.length, 2);
            for (const row of readOnly) {
                assert.equal(row.authoringScope, undefined);
                assert(!pages.some(page => page.cmsComponents.some(placement => placement.target === row.code)));
            }
        }
        const commerce = selected[prefix + 'CommerceCatalog'];
        const warehouseFile = Object.keys(commerce.files).find(file => file.endsWith('WarehouseData.js'));
        const before = Object.values(require(oldFile(warehouseFile)))[0];
        const after = Object.values(require(current(warehouseFile)))[0];
        const inventory = require(path.join(frameworkRoot, 'nodics.commerce/modules/baseCommerce/modules/inventory/src/service/defaultInventoryPublicationService'));
        const scope = { tenant: before.tenant, enterpriseCode: before.enterpriseCode };
        const capture = (row, request) => inventory.capturePolicy('warehouse', { ...row, versionId: 0 }, request);
        assert.deepEqual(capture(after, scope), capture(before, scope));
        assert.throws(() => capture(after, { ...scope, tenant: 'other' }));
        assert.throws(() => capture(after, { ...scope, enterpriseCode: 'other' }));
    });
}
