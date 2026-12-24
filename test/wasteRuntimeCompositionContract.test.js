/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

'use strict';

const assert = require('node:assert/strict');
const path = require('node:path');

/**
 * @override Extend the owner’s test scenarios with project-specific cases and retain the existing assertions.
 * @module test/wasteRuntimeCompositionContract @description Verifies Kickoff owns a separate local Waste Management server that composes framework Waste and accelerator presets. @layer test @owner nodics.kickoff */
const { ownerArtifact } = require('nodics.foundation/modules/nTooling/test/helpers/projectConfiguration');

const projectRoot = path.resolve(__dirname, '..');

const { frameworkRoot } = require("./helpers/configuration");
const prepare = require(path.join(frameworkRoot, 'nodics.foundation/modules/nTooling/test/helpers/projectRuntimePreparation.cjs'));

const expectedWasteModules = [
    'nodics.waste',
    'wasteCore',
    'wasteMaterial',
    'wasteCollection',
    'wasteSubmission',
    'wasteVerification',
    'wasteReceipt',
    'wasteImpact',
    'wasteReward',
    'wasteMovement',
    'wasteCompliance',
    'wasteApi',
    'waste',
    'nodics.rulesEngine',
    'rulesCore',
    'rulesDefinition',
    'rulesEvaluation',
    'rulesApi',
    'eWaste',
    'circa.ewaste'
];

async function main() {
    await prepare({ projectRoot, frameworkRoot, environment: 'kickoffLocal', server: 'wasteServer' });

    assert.equal(NODICS.getSelectedEnvironmentName(), 'kickoffLocal');
    assert.equal(NODICS.getServerName(), 'wasteServer');
    assert.equal(CONFIG.get('runtimeRole').code, 'WASTE');
    const media = require(ownerArtifact(frameworkRoot, "media", "properties", "config")).media;
    assert.equal(CONFIG.get('eWaste').preparation.maximumPhotoBytes, media.customerUploads.maximumBytes);
    assert.equal(NODICS.isModuleActive('media'), false);
    assert.equal(CONFIG.get('runtimeRole').roles, undefined, 'Functional ownership comes from the selected module graph');
    assert.equal(NODICS.isModuleActive('locationCore'), true);
    assert.equal(SERVICE.DefaultDatabaseConfigurationService
        .getDatabaseConfiguration('locationMap', CONFIG.get('defaultTenant')).master.databaseName, 'kickoffLocalLocation');
    assert.equal(CONFIG.get('runtimeRole').publication, 'OPERATIONAL');
    assert.equal(CONFIG.get('database').default.mongodb.master.databaseName, 'kickoffLocalWaste');
    assert.equal(CONFIG.get('servers').default.endpoint.httpPort, 4370);
    assert.equal(CONFIG.get('apiExposure').categories.wasteInternal.enabled, true);
    assert.equal(CONFIG.get('waste').accelerator, undefined);
    assert.equal(CONFIG.get('waste').projectOverlay, undefined);
    assert.deepEqual(SERVICE.DefaultDataReleaseService.initializationProfiles().wasteFoundation.steps, [
        { dataType: 'core', releaseCodes: ['wasteMaterial:core-v001', 'eWaste:core-reference'] },
        { dataType: 'sample', releaseCodes: ['circa.ewaste:waste-policy'] }
    ], 'Selected core references precede the optional Circa sample policy');

    expectedWasteModules.forEach(moduleName => {
        assert.equal(NODICS.isModuleActive(moduleName), true, `${moduleName} should be active for wasteServer`);
    });
    ['nodics.loyalty', 'loyaltyCore', 'promotion', 'commerceServer', 'loyaltyServer'].forEach(moduleName => {
        assert.equal(NODICS.isModuleActive(moduleName), false, `${moduleName} must remain outside wasteServer`);
    });
    assert.equal(NODICS.getRawModule('nodics.accelerators'), undefined, 'Waste runtime should discover only the Waste accelerator subtree');

    // Effective schema materialization and generated services are covered by
    // Waste's independent wasteGeneratedRuntimeContract, including service-only schemas.
    const overlayManifest = require(path.join(projectRoot, 'modules/circa.ewaste/data/manifest.json'));
    assert.equal(overlayManifest.sections['waste-policy'].destinationRole, 'WASTE');
    assert.equal(overlayManifest.sections['waste-policy'].dataType, 'sample');
    assert.equal(overlayManifest.sections['waste-policy'].lifecycle, 'REFERENCE');
    assert.equal(overlayManifest.sections['waste-policy'].sourceRoot, 'sample-v001');
    assert.equal(overlayManifest.sections['waste-policy'].selectionPolicy, 'EXPLICIT');
    console.log('Kickoff kickoffLocal wasteServer runtime composition passed');
}

main().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
