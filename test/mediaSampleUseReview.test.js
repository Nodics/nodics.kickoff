/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";
/**
 * @override Extend the owner’s test scenarios with project-specific cases and retain the existing assertions.
 * @module test/mediaSampleUseReview
 * @owner nodics.kickoff
 * @layer test
 * @description Exercises the Media owner's reference decisions against the actual shipped files using in-memory service doubles.
 */
const { ownerArtifact } = require('nodics.foundation/modules/nTooling/test/helpers/projectConfiguration');
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const crypto = require('node:crypto');
const { frameworkRoot } = require('./helpers/configuration');
const lifecycle = require(ownerArtifact(frameworkRoot, 'media', 'defaultMediaLifecycleCoordinationService'));
const library = require(ownerArtifact(frameworkRoot, 'media', 'defaultMediaLibraryService'));
const samples = [
  ['agora.apparel', 'agora-cms-media', ['content/records/agoraApparelSharedMediaReferenceData', 'content/records/agoraApparelSharedMediaReferenceData001'], 89],
  ['circa.ewaste', 'circa-media', ['media-intake/records/circaPendingMediaUseData'], 48],
  ['nexus.web', 'nexus-cms-media', ['content/records/media/nexusMediaReferenceData', 'media-intake/records/nexusPendingMediaUseData'], 92]
];

test('only original uses pass immediately, every restricted Sample use requires separate exact human decisions', async t => {
  const before = { SERVICE: global.SERVICE, CONFIG: global.CONFIG, CLASSES: global.CLASSES };
  t.after(() => Object.assign(global, before));
  let reference, media, original = 0, assets = 0, writes = 0;
  const restricted = new Set();
  global.CLASSES = { NodicsError: class extends Error { constructor(code, message) { super(message || code); this.code = code; } } };
  global.CONFIG = { get: key => key === 'runtimeRole' ? { publication: 'STAGED' } : undefined };
  global.SERVICE = {
    DefaultMediaLibraryService: library,
    DefaultSecuredRequestPipelineService: {
      getGrantedPermissions: request => request.authData.loginId === 'denied' ? [] : ['media.reference.lifecycle.manage'],
      isPermissionGranted: (permission, grants) => grants.includes(permission)
    },
    DefaultMediaService: { get: async () => ({ result: [structuredClone(media)] }) },
    DefaultMediaReferenceService: {
      get: async ({ query }) => ({ result: query.status && query.status !== reference.status ? [] : [structuredClone(reference)] }),
      update: async input => {
        writes++;
        reference = { ...reference, ...structuredClone(input.model) };
        return { code: 'SUC_UPD_00000', result: { acknowledged: true, matchedCount: 1, modifiedCount: 1 } };
      }
    }
  };
  for (const [app, folder, files, count] of samples) {
    const root = app === 'nexus.web' ? path.join(frameworkRoot, 'nodics.accelerators/modules/nexus/modules/nexus.web') : path.join(__dirname, '../modules', app);
    const data = path.join(root, 'data/sample-v001'), dir = path.join(data, 'content/assets', folder);
    const manifest = new Map(Object.values(require(path.join(dir, 'assetManifest'))).map(row => [row.mediaCode, row]));
    const sums = new Map([...manifest].map(([code, row]) => [code, crypto.createHash('sha256').update(fs.readFileSync(path.join(dir, 'files', row.fileName))).digest('hex')]));
    assets += sums.size;
    let uses = 0;
    for (const row of files.flatMap(file => Object.values(require(path.join(data, file))))) {
      reference = structuredClone(row);
      const asset = manifest.get(row.mediaCode);
      assert.ok(asset, row.mediaCode);
      const tenant = row.tenant || 'default', entCode = row.enterpriseCode || 'default';
      const authData = { tenant, entCode, principalType: 'human', tokenType: 'access', loginId: 'reviewer' };
      const request = { tenant, authData, referenceCode: row.code };
      media = { code: row.mediaCode, enterpriseCode: entCode, active: true, status: 'READY', access: 'PUBLIC',
        versionId: 0, checksum: sums.get(row.mediaCode), checksumAlgorithm: 'sha256', ownerReference: asset.ownerCode,
        ownerType: asset.ownerType, reusable: false };
      assert.equal(reference.status, 'INACTIVE');
      assert.equal(reference.evidence.productionUseAllowed, false);
      if (await library.approvedUse(media, row, request)) { original++; continue; }
      restricted.add(media.code);
      const inspect = () => lifecycle.inspectReference(request);
      const review = await inspect();
      assert.equal(review.decision, 'approve');
      const input = { ...request, ...review, assetOwner: 'Unit test', sourceSystem: 'Fixture', licenseType: 'Test only', usageScope: 'TARGET_ONLY' };
      if (!uses++) {
        await assert.rejects(lifecycle.inspectReference({ ...request, authData: { ...authData, loginId: 'denied' } }));
        await assert.rejects(lifecycle.approveReference({ ...input, authData: { ...authData, loginId: 'another' } }));
        await assert.rejects(lifecycle.approveReference({ ...input, tenant: 'different' }));
        await assert.rejects(lifecycle.approveReference({ ...input, targetCode: 'another' }));
        await assert.rejects(lifecycle.approveReference({ ...input, assetOwner: '' }));
        media.versionId++;
        await assert.rejects(lifecycle.approveReference(input));
        media.versionId--;
      }
      assert.equal((await lifecycle.approveReference(input)).activated, false);
      assert.ok(!await library.approvedUse(media, row, request));
      await assert.rejects(lifecycle.activateReference(input));
      const approval = await inspect();
      assert.equal(approval.decision, 'activate');
      media.versionId++;
      await assert.rejects(lifecycle.activateReference(request));
      media.versionId--;
      await lifecycle.activateReference({ ...request, ...approval });
      assert.equal(await library.approvedUse(media, row, request), true);
      assert.ok(!await library.approvedUse(media, { ...row, ownerCode: 'another' }, request));
      await lifecycle.deactivateReference({ ...request, reasonCode: 'WITHDRAWN' });
      await assert.rejects(inspect());
      await assert.rejects(lifecycle.activateReference({ ...request, ...approval }));
      assert.ok(!await library.approvedUse(media, row, request));
    }
    assert.equal(uses, count, app);
  }
  assert.deepEqual([assets, original, restricted.size, writes], [132, 58, 62, 229 * 3]);
});
