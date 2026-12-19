/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @module nodics.kickoff/test/multiDomainReleaseExecutionContract.test
 * @description Checks that staged Sample and Media tooling read the effective owner profiles from the isolated projection.
 * @layer test
 * @owner nodics.kickoff
 * @override Extend the owner’s test scenarios with project-specific cases and retain the existing assertions.
 */
'use strict';
const assert = require('node:assert/strict'); const fs = require('node:fs');
const path = require('node:path'); const test = require('node:test');
const projectRoot = path.resolve(__dirname, '..');
const { frameworkRoot, loadEnvironment } = require('./helpers/configuration');
const releaseExecution = require(path.join(frameworkRoot, 'nodics.foundation/modules/nData/nImport/import/test/helpers/releaseExecution'));
const projection = require(path.join(frameworkRoot,
  'nodics.foundation/modules/nConfig/src/service/defaultDeploymentConfigurationProjectionService'));
const preparationTemplates = require(path.join(frameworkRoot,
  'nodics.accelerators/modules/domainCommerceCore/config/properties')).backofficeApplicationInitialization.preparationTemplates;
const apparel = require('../modules/agora.apparel/package.json').name;
const modules = [apparel];
const environment = 'kickoffLocal';
const operationalSamples = {
  'agora.apparel:agoraApparelDelivery': '0.0.0',
  'agora.apparel:agoraApparelStoreReference': '0.0.0',
  'agora.apparel:agoraApparelOpeningStock': '0.0.0',
  'agora.apparel:agoraApparelPromotionSetup': '0.0.0',
};

test('Staged Sample and Media tooling read the effective owner profiles from the isolated projection', async () => {
  const selected = projection.read({ projectRoot, frameworkRoot, environment, server: 'platformServer',
    variables: { NODICS_AGORA_DOMAINS: 'all' }, includeApplicationProfiles: true });
  const { stagedSampleReleaseCodes } = await import(path.join(frameworkRoot,
    'nodics.foundation/modules/nData/nImport/import/src/service/acceptance/defaultStagedSampleAcceptanceService.mjs'));
  assert.deepEqual(stagedSampleReleaseCodes(selected.applicationProfiles, modules, 'WCMS_STAGED').sort(), [
    'agora.apparel:agoraApparelContentCatalog',
  ]);
  assert.deepEqual(stagedSampleReleaseCodes(selected.applicationProfiles, modules, 'COMMERCE_STAGED'),
    ['agora.apparel:agoraApparelCommerceCatalog']);
  const publication = Object.values(selected.applicationProfiles).flatMap(profile => profile.dataPackages || [])
    .find(step => step.code === 'agora.apparel:agoraApparelPublicationPlan');
  assert.equal(publication.type, 'GOVERNED_PUBLICATIONS');
  assert.ok(publication.publicationPlan.items.length > 0);
  const { mediaSeedAssets } = await import(path.join(frameworkRoot,
    'nodics.wcms/modules/media/src/service/acceptance/defaultMediaSeedAcceptanceService.mjs'));
  const manifests = modules.map(name => ({ name, path: path.join(projectRoot, 'modules', name) }));
  const media = mediaSeedAssets({ profiles: selected.applicationProfiles, modules: manifests, selectedModules: ['agora.apparel'] })
    .map(entry => ({ mediaCode: entry.asset.mediaCode, checksum: entry.checksum }));
  assert.ok(media.length > 0);
  assert.ok(media.every(entry => /^[a-f0-9]{64}$/.test(entry.checksum)));
  const { resolveCommercePublicationFixtures } = await import(path.join(frameworkRoot,
    'nodics.commerce/modules/baseCommerce/modules/product/src/service/acceptance/defaultCommercePublicationAcceptanceService.mjs'));
  const { projectRuntimeAcceptance } = await import(path.join(frameworkRoot,
    'nodics.foundation/modules/nTooling/src/service/project/defaultProjectEnvironmentConfigurationService.mjs'));
  const configuration = loadEnvironment(environment);
  const { commercePublication } = projectRuntimeAcceptance(projectRoot, configuration,
    { server: 'commerceStagedServer' }, { NODICS_AGORA_DOMAINS: 'apparel' });
  const fixtures = resolveCommercePublicationFixtures(commercePublication, { projectRoot, configuration });
  assert.equal(fixtures.catalogs.length, 1);
  assert.deepEqual(fixtures.catalogs[0].media, media);
  const products = publication.publicationPlan.items.filter(item =>
    item.domain === 'product' && item.input.storeCode === fixtures.catalogs[0].storeCode);
  assert.ok(products.length > 0);
  assert.deepEqual(fixtures.catalogs[0].productCodes, products.map(item => item.rootCode));
});

/** Selects actual customer modules; nImport owns the offline execution ports. */
function setup(role) {
  const state = releaseExecution({
    modules: Object.fromEntries(modules.map(name => [name, {
      name, path: path.join(projectRoot, 'modules', name), parent: 'kickoffModules',
      canonicalIdentity: name, metaData: { nodics: { displayName: name } },
    }])),
    environment, runtimeRole: role,
  });
  const owners = {
    WCMS_STAGED: ['nodics.foundation/modules/nCatalog', ...['cms', 'media', 'wcmsExperience']
      .map(name => 'nodics.wcms/modules/' + name)],
    COMMERCE_STAGED: [
      ...['product', 'pricing', 'inventory', 'promotion', 'tax', 'commerceSearch/modules/commerceSearchCore']
        .map(name => 'nodics.commerce/modules/baseCommerce/modules/' + name),
      'nodics.accelerators/modules/agora/modules/agoraCatalog',
    ],
  };
  if (role === 'WCMS_STAGED') {
    const { CatalogType } = require(path.join(frameworkRoot, 'nodics.foundation/modules/nCatalog/src/utils/enums'));
    global.ENUMS = { CatalogType: Object.fromEntries(CatalogType.definition.map(key => [key, { key }])) };
  }
  const destinations = {};
  for (const directory of owners[role]) {
    Object.entries(require(path.join(frameworkRoot, directory, 'src/schemas/schemas')))
      .forEach(([name, rawSchema]) => { destinations[name] = { name, rawSchema }; });
  }
  const active = NODICS.getActiveModules();
  SERVICE.DefaultModuleService = { isLocalModuleActive: name => Object.hasOwn(destinations, name) };
  const getModule = NODICS.getModule;
  NODICS.getModule = name => destinations[name] || getModule(name);
  NODICS.getActiveModules = () => [...active, ...Object.keys(destinations)];
  return state;
}

for (const role of ['COMMERCE_STAGED', 'WCMS_STAGED']) test(`all domain ${role} release selections reach their separate import plans`, async () => {
  const { service, imports } = setup(role);
  const discovered = service.discoverReleases('sample').filter(release => release.destinationRole === role);
  // Inert publication intents are consumed by the governed profile step, not the catalog CRUD import.
  const catalogue = role === 'COMMERCE_STAGED' ? 'agora.apparel:agoraApparelCommerceCatalog' : 'agora.apparel:agoraApparelContentCatalog';
  const releases = discovered.filter(release => release.releaseCode === catalogue);
  if (role === 'COMMERCE_STAGED') {
    const intent = discovered.filter(release => release.releaseCode === 'agora.apparel:agoraApparelPublicationPlan');
    assert.equal(intent.length, 1); assert.equal(intent[0].declaredFiles.length, 1);
    assert(intent[0].declaredFiles[0].includes('/publication/records/publicationPlan.json'));
  }
  assert.equal(releases.length, modules.length); assert.deepEqual(new Set(releases.map(release => release.moduleName)), new Set(modules));
  releases.forEach(release => { assert.equal(service.validateDestination(release), true); assert(release.declaredFiles.length >= (role === 'COMMERCE_STAGED' ? 10 : 7)); });
  const releaseRequest = { dataType: 'sample', releaseCodes: releases.map(item => item.releaseCode), expectedReleases: Object.fromEntries(releases.map(item => [item.releaseCode, item.version])) };
  await service.execute({ tenant: 'default', releaseRequest });
  assert.deepEqual(imports.flatMap(request => request.dataReleasePlan.map(release => release.releaseCode)), releaseRequest.releaseCodes);
});

test('each application imports an independent operational Store before its Staged catalogue', async t => {
  const { imports, installations } = releaseExecution({ modules: {}, environment });
  const { DefaultDataInstallationService, DefaultImportService } = SERVICE;
  const previousSelection = process.env.NODICS_AGORA_DOMAINS;
  t.after(() => {
    if (previousSelection === undefined) delete process.env.NODICS_AGORA_DOMAINS;
    else process.env.NODICS_AGORA_DOMAINS = previousSelection;
  });
  await projection.resolve({ projectRoot, frameworkRoot, environment, server: 'commerceServer',
    variables: { NODICS_AGORA_DOMAINS: 'all' } });
  Object.assign(SERVICE, { DefaultDataInstallationService, DefaultImportService });
  // Continuation persistence has its own fixture. This test uses the ordinary release plan.
  delete SERVICE.DefaultDataReleaseExecutionService;
  const service = SERVICE.DefaultDataReleaseService;
  const releases = service.discoverReleases('sample')
    .filter(item => item.releaseCode === 'agora.apparel:agoraApparelStoreReference');
  assert.equal(releases.length, modules.length);
  const identities = new Set();
  for (const name of modules) {
    const release = releases.find(item => item.moduleName === name);
    assert.equal(service.validateDestination(release), true);
    const get = CONFIG.get;
    try {
      CONFIG.get = function (key) {
        const value = get.call(this, key);
        return key === 'runtimeRole' ? { ...value, publication: 'STAGED' } : value;
      };
      await assert.rejects(service.validateReleaseTargets(release, 'default'));
    } finally {
      CONFIG.get = get;
    }
    const data = path.join(projectRoot, 'modules', name, 'data');
    const manifest = require(path.join(data, 'manifest.json'));
    const section = manifest.sections[release.releaseCode.split(':')[1]];
    assert.equal(section.publicationPolicy, 'NONE');
    const files = Object.keys(section.files);
    const header = require(path.join(data, files.find(file => file.includes('/headers/'))));
    const records = {};
    for (const { options, query } of Object.values(header.store)) {
      assert.deepEqual(query, { code: '$code', tenant: '$tenant' });
      const file = files.find(file => file.endsWith('/' + options.dataFilePrefix + '.js'));
      const row = require(path.join(data, file)).record0;
      assert.equal(row.tenant, 'default');
      assert.equal(row.active, true);
      assert(!identities.has(row.code), row.code);
      identities.add(row.code);
      records[options.schemaName] = row;
    }
    assert.equal(records.store.code, 'agoraApparelStore');
    assert.equal(records.salesChannel.code, 'agoraApparelWeb');
    const channels = SERVICE.DefaultStoreSalesChannelService;
    const candidates = channels.discoverSources();
    const source = channels.retainedCandidate(records.salesChannel, candidates);
    assert.ok(source && channels.isWebChannel(records.salesChannel, candidates));
    assert.deepEqual(records.salesChannel.sourceRef, channels.sourceFor(source));
    assert.equal(source.moduleName, 'agoraCore');
    assert.equal(source.channelCode, 'WEB');
    assert.equal(channels.isWebChannel(records.salesChannel, []), false);
    assert.equal(records.pointOfService.code, 'agoraApparelOnline');
    assert.deepEqual(records.store.enterpriseRef, { moduleName: 'profile', schemaName: 'enterprise', code: 'default' });
    assert.equal(records.salesChannel.storeCode, records.store.code);
    assert.equal(records.pointOfService.storeCode, records.store.code);
    const recipe = require(path.join(data, 'sample-v001/application-preparation/recipe.json'));
    const steps = recipe.dataPackages;
    const index = steps.findIndex(step => step.code === release.releaseCode);
    assert(index >= 0 && index < steps.findIndex(step => step.code === 'agora.apparel:agoraApparelCommerceCatalog'));
    const template = preparationTemplates[steps[index].preparationTemplate];
    assert.equal(template.targetRuntimeRole, 'COMMERCE');
    assert.equal(template.trigger, 'USER');
    const request = { tenant: 'default', releaseRequest: { dataType: 'sample',
      releaseCodes: [release.releaseCode], expectedReleases: { [release.releaseCode]: release.version } } };
    const previous = [imports.length, installations.length];
    await assert.rejects(service.preparePlan({ tenant: 'default', releaseRequest: { dataType: 'sample',
      modules: [name] } }), /Requested data release is unavailable/);
    await assert.rejects(service.preflight({ ...request, releaseRequest: { ...request.releaseRequest,
      expectedReleases: { [release.releaseCode]: '0.0.1' } } }), /Data release changed after selection/);
    const validation = await service.preflight(request);
    assert.equal(validation.data.validation.ready, true);
    assert.equal(validation.data.validation.importExecuted, false);
    assert.deepEqual([imports.length, installations.length], previous);
    await service.execute(request);
  }
  assert.equal(identities.size, modules.length * 3);
  assert.deepEqual(imports.flatMap(request => request.dataReleasePlan.map(item => item.releaseCode)).sort(),
    releases.map(item => item.releaseCode).sort());
});

test('Native Commerce discovers only the exact explicit operational Samples for each domain combination', async () => {
  const previousSelection = process.env.NODICS_AGORA_DOMAINS;
  try {
    // Projection binds these launch values in-process while exercising the actual owner readers.
    for (const [selection, expected] of [
      ['', operationalSamples], ['none', {}], ['commerce', {}],
      ['apparel', operationalSamples], ['all', operationalSamples],
    ]) {
      await projection.resolve({ projectRoot, frameworkRoot, environment, server: 'commerceServer',
        variables: { NODICS_AGORA_DOMAINS: selection } });
      const service = SERVICE.DefaultDataReleaseService;
      const releases = service.discoverReleases('sample').filter(item => modules.includes(item.moduleName));
      assert.deepEqual(Object.fromEntries(releases.map(item => [item.releaseCode, item.version])), expected, selection);
      assert.equal(releases.length, Object.keys(expected).length, selection);
      assert(!NODICS.getActiveModules().includes(apparel), apparel);
      for (const release of releases) {
        assert.equal(release.invalidManifest, undefined, release.releaseCode);
        assert.equal(release.destinationRole, 'COMMERCE', release.releaseCode);
        assert.equal(release.selectionPolicy, 'EXPLICIT', release.releaseCode);
        assert.match(release.checksum, /^[a-f0-9]{64}$/);
      }
      assert(!service.discoverReleases('init').some(item => modules.includes(item.moduleName)), selection);
      assert(!service.discoverReleases('core').some(item => modules.includes(item.moduleName)), selection);
      if (selection === 'apparel') {
        const ownership = SERVICE.DefaultDeploymentModuleOwnershipService;
        const topology = ownership.runtimeTopology;
        try {
          ownership.runtimeTopology = () => topology.call(ownership).map(peer => ({
            ...peer, modules: peer.modules.filter(name => name !== apparel),
          }));
          assert.deepEqual(service.operationalSampleContributions(new Set(NODICS.getActiveModules())), [],
            'Active apparel alone selects no operational Sample without a Staged pack');
        } finally {
          ownership.runtimeTopology = topology;
        }
        const policy = service.configuration();
        const previous = policy.contributions;
        policy.contributions = [...(previous || []), {
          moduleName: 'agora.apparel', sections: ['agoraApparelStoreReference'],
        }];
        try {
          assert.deepEqual(service.discoverReleases('sample').filter(item => item.moduleName === 'agora.apparel')
            .map(item => item.releaseCode), ['agora.apparel:agoraApparelStoreReference']);
        } finally {
          policy.contributions = previous;
        }
      }
    }
  } finally {
    if (previousSelection === undefined) delete process.env.NODICS_AGORA_DOMAINS;
    else process.env.NODICS_AGORA_DOMAINS = previousSelection;
  }
});

test('selected Staged receivers admit Agora and Circa sources through their actual materialized owners', async () => {
  for (const environment of ['kickoffLocal', 'kickoffDockerLocal']) {
    if (environment === 'kickoffDockerLocal' && !fs.existsSync(path.join(projectRoot, 'envs', environment))) continue;
    for (const server of ['wcmsStagedServer', 'commerceStagedServer']) {
      await projection.resolve({ projectRoot, frameworkRoot, environment, server });
      const imports = SERVICE.DefaultDataReleaseService;
      const codes = server === 'commerceStagedServer' ? ['circa.ewaste:commerce'] : [
        'circa.ewaste:content', 'circa.ewaste:customer-workspace',
        'agora.apparel:agoraApparelContentCatalog',
      ];
      const catalogue = imports.discoverReleases('sample');
      for (const code of codes) {
        const matches = catalogue.filter(item => item.releaseCode === code);
        assert.equal(matches.length, 1, environment + '/' + code);
        const [release] = matches;
        assert.equal(release.invalidManifest, undefined);
        assert.equal(imports.validateDestination(release), true, code);
        assert.equal(await imports.validateReleaseTargets(release, 'default'), true, code);
        if (code === 'circa.ewaste:content') {
          assert(NODICS.getActiveModules().includes('catalog'));
          assert.equal(NODICS.getModule('catalog').rawSchema.catalog.model, true);
          const targets = imports.releaseDestinationTargets(release);
          assert(targets.some(target => target.moduleName === 'catalog' && target.schemaName === 'catalog'));
        }
      }
      if (server === 'wcmsStagedServer') {
        const cms = NODICS.getModule('cms').rawSchema;
        assert.equal(SERVICE.DefaultSchemaAuthoringPolicyService.describe(cms.cmsPage).authoringAllowed, false);
        for (const name of ['cmsPublicationManifest', 'cmsOnlinePublicationPointer', 'cmsPublicationDeploymentReceipt'])
          assert.equal(cms[name].dataRelease?.stagedSourceOperation, undefined);
      }
    }
  }
});

test('fresh WCMS Staged waits for application initialization to install website content', async () => {
  const environment = 'kickoffLocal';
  const offline = releaseExecution({ modules: {}, environment });
  const { DefaultDataInstallationService, DefaultImportService } = SERVICE;
  await projection.resolve({ projectRoot, frameworkRoot, environment, server: 'wcmsStagedServer' });
  // Use the selected receiver and real release service with in-memory receipts and import dispatch.
  Object.assign(SERVICE, { DefaultDataInstallationService, DefaultImportService });
  const imports = SERVICE.DefaultDataReleaseService;
  const request = { tenant: 'default', modules: ['axis', 'cms', 'catalog'] };
  const startup = await imports.installStartupReleases(request);
  assert.deepEqual(startup, { skipped: true, reason: 'NO_INIT_RELEASES' });
  assert.equal(offline.imports.length, 0);
  const cmsOwner = SERVICE.DefaultCmsPublicationBaselineService;
  const descriptor = cmsOwner.descriptor('axis');
  assert.equal(descriptor.releaseVersion, '0.0.0');
  const release = await cmsOwner.release(descriptor, request);
  assert.equal(release.version, descriptor.releaseVersion);
  assert.equal(release.selectionPolicy, 'EXPLICIT');
  assert.equal(release.publicationPolicy, 'REQUIRED');
  const axis = await imports.execute({ tenant: 'default', releaseRequest: {
    dataType: descriptor.dataType || 'init', releaseCodes: [descriptor.releaseCode],
    expectedReleases: { [descriptor.releaseCode]: descriptor.releaseVersion },
  } });
  assert.deepEqual(axis.data.releases.map(row => [row.releaseCode, row.version]), [['axis:axisBaseline', '0.0.0']]);
  assert.deepEqual(await imports.installStartupReleases(request), startup);
  const cms = await imports.preparePlan({ tenant: 'default', releaseRequest: {
    dataType: 'init', releaseCodes: ['cms:init-v001'],
  } });
  assert.deepEqual(cms.releases.map(row => row.releaseCode), ['catalog:init-v001', 'cms:init-v001']);
  assert(!imports.discoverReleases('core').some(item => item.moduleName === 'axis'));
  assert.equal(offline.imports.length, 1);
  const [dispatch] = offline.imports[0].dataReleasePlan;
  assert.equal(dispatch.sourceRoot, 'init-v001');
  assert.equal(dispatch.checksum, release.checksum);
  assert(dispatch.declaredFiles.includes('init-v001/records/axis/axisCmsComponentData.js'));
  assert(dispatch.declaredFiles.includes('init-v001/records/axis/axisCmsTypeCodeData.js'));
  assert(dispatch.declaredFiles.every(file => file.startsWith('init-v001/')));
  for (const [moduleName, sectionCode] of [['axis', 'axisBaseline'], ['cms', 'init-v001']]) {
    const release = imports.discoverManifestRelease({ moduleName, sectionCode }, 'init');
    assert.equal(release.selectionPolicy, 'EXPLICIT');
    assert.equal(release.lifecycle, 'PUBLISHABLE');
    assert.equal(release.initialPublicationPolicy, 'ADMIN_INITIATED');
  }
});
