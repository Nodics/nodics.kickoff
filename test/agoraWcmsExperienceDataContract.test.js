/*
 *  Copyright (c) 2026 Nodics All rights reserved.
 *
 *  This source code is licensed under the license found in the
 *  LICENSE file in the root directory of this source tree.
 */

'use strict';

const { ownerArtifact } = require('nodics.foundation/modules/nTooling/test/helpers/projectConfiguration');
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
const resolver = require(ownerArtifact(frameworkRoot, 'wcmsExperience', 'defaultWcmsExperienceResolverService'));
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

test('Apparel Designer requires registered types and Inventory enforces the selected warehouse scope', async t => {
    const content = manifest.sections.agoraApparelContentCatalog;
    const data = path.join(projectRoot, 'modules/agora.apparel/data');
    const ownerModels = suffix => Object.keys(content.files)
        .filter(file => file.endsWith(suffix + '.js'))
        .flatMap(file => Object.values(require(path.join(data, file))));
    const cmsRoot = path.join(frameworkRoot, 'nodics.wcms/modules/cms');
    const designer = Object.create(require(ownerArtifact(frameworkRoot, 'cms', 'defaultCmsDesignerCompositionService')));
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
        DefaultCmsDesignerReadService: require(ownerArtifact(frameworkRoot, 'cms', 'defaultCmsDesignerReadService')),
    };
    const request = { tenant: 'default' };
    for (const registered of [false, true]) {
        const pages = ownerModels('agoraApparelPageData');
        const components = ownerModels('SharedComponentData');
        const references = {
            DefaultCmsTypeCodeService: ownerModels('TypeCodeData'),
            DefaultCmsTypeCode2RendererService: ownerModels('RendererData'),
        };
        designer.safeGet = async (service, received, query) => {
            assert.equal(received, request);
            if (!registered) return [];
            return references[service].filter(row => Object.entries(query).every(([key, value]) => row[key] === value));
        };
        const affectedComponents = components.filter(row => row.code === 'agoraApparelSpecialOfferSplit' ||
            row.code === 'agoraApparelCollectionIndexExperience');
        const affectedPages = pages.filter(row => ['agoraApparelCollectionIndexPage', 'agoraApparelProductListingPage'].includes(row.code));
        assert.equal(affectedComponents.length + affectedPages.length, 4);
        for (const row of affectedComponents) assert(pages.some(page => page.cmsComponents.some(placement => placement.target === row.code)), row.code);
        for (const row of [...affectedComponents, ...affectedPages]) {
            const validate = () => affectedPages.includes(row)
                ? designer.validatePageReferences(request, { page: row })
                : designer.validateComponentForSlot(request, row, {});
            if (!registered) await assert.rejects(validate, { code: 'ERR_CMS_00100' });
            else assert.equal(await validate(), true);
        }
        const readOnly = components.filter(row => ['agoraAccountCenter', 'agoraProductionGateSummary'].includes(row.code));
        assert.equal(readOnly.length, 2);
        for (const row of readOnly) {
            assert.equal(row.authoringScope, undefined);
            assert(!pages.some(page => page.cmsComponents.some(placement => placement.target === row.code)));
        }
    }
    const warehouse = Object.values(require('../modules/agora.apparel/data/sample-v001/commerce/records/agoraApparelWarehouseData'))[0];
    const inventory = require(ownerArtifact(frameworkRoot, 'inventory', 'defaultInventoryPublicationService'));
    const scope = { tenant: warehouse.tenant, enterpriseCode: warehouse.enterpriseCode };
    const capture = (row, request) => inventory.capturePolicy('warehouse', { ...row, versionId: 0 }, request);
    const withStoreFields = { ...warehouse, fulfillmentTypes: ['SHIP_TO_HOME'], storeCode: 'agoraApparelStore', pickupEnabled: false };
    assert.deepEqual(capture(warehouse, scope), capture(withStoreFields, scope));
    assert.throws(() => capture(warehouse, { ...scope, tenant: 'other' }));
    assert.throws(() => capture(warehouse, { ...scope, enterpriseCode: 'other' }));
});
