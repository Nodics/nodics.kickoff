/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */
/**
 * @module circa.ewaste/test/circaMediaIntake
 * @description Verify pending Staged uses against the shipped product and component placements.
 * @owner circa.ewaste
 * @layer test
 * @override Keep all rights decisions with Media and preserve the separate content release.
 */
const assert = require('node:assert/strict');
const test = require('node:test');
const { createHash } = require('node:crypto');

test('pending image uses are complete, inactive and cannot replace an existing decision', () => {
  const { sections } = require('../data/manifest.json');
  const intake = sections.circaMediaIntake;
  const source = sections.content;
  const checksum = createHash('sha256').update(Object.keys(source.files).sort().map(k => k + ':' + source.files[k]).join('|')).digest('hex');
  assert.deepEqual(intake.prerequisites, [{moduleName:'circa.ewaste',sectionCode:'content',version:source.version,checksum}]);
  assert.equal(intake.selectionPolicy, 'EXPLICIT');
  assert.equal(intake.destinationRole, 'WCMS_STAGED');
  assert.equal(intake.publicationPolicy, 'NONE');
  assert.equal(intake.version, '0.0.0');
  const {options,query} = require('../data/sample-v001/media-intake/headers/circaPendingMediaUseHeader').media.circaPendingMediaUseData;
  assert.deepEqual(options,{enabled:true, schemaName:'mediaReference', operation:'saveAll', insertOnly:true,
    dataFilePrefix:'circaPendingMediaUseData'});
  assert.deepEqual(query,{code:'$code'});
  const rows = Object.values(require('../data/sample-v001/media-intake/records/circaPendingMediaUseData'));
  assert.equal(rows.length, 48);
  assert.equal(new Set(rows.map(x => x.code)).size, rows.length);
  const expected = [];

  const [site] = Object.values(require('../data/sample-v001/content/records/circaCmsSiteData'));
  for (const product of Object.values(require('../data/sample-v001/commerce/records/circaProductData'))) {
    expected.push(['product','product',product.code,product.media.primaryImage.mediaCode,product.enterpriseCode,1]);
  }
  for (const component of Object.values(require('../data/sample-v001/content/records/circaCmsComponentData'))) {
    let position = 0;
    JSON.stringify(component, (key, value) => {
      if (key === 'mediaCode') expected.push(['cms','cmsComponent',component.code,value,site.enterpriseCode,++position]);
      return value;
    });
  }

  assert.deepEqual(rows.map(r => [r.ownerModule,r.ownerSchema,r.ownerCode,r.mediaCode,r.enterpriseCode,r.position]),expected);
  for (const row of rows) {
    assert.equal(row.status,'INACTIVE');
    assert.equal(row.evidence.productionUseAllowed,false);
    assert.equal(row.evidence.approvalStatus,'PENDING_ASSET_INTAKE');
    assert.equal(row.evidence.rightsStatus,'REPLACEMENT_REQUIRED');
    assert.equal(row.evidence.reviewer,undefined);
    assert.equal(row.tenant,undefined);
  }
});
