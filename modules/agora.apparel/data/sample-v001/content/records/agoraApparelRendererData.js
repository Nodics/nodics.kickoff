/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

'use strict';

/**
 * @module modules/agora.apparel/data/sample-v001/content/records/agoraApparelRendererData
 * @description Defines Kickoff project-owned data records for this module data pack.
 * @layer data
 * @owner agora.apparel
 * @override Customer projects may extend or replace this artifact in their own project layer.
 */

/** @description Logical Apparel renderer keys. Executable React code belongs to nodics.agora. */
module.exports = {
    record0: { code: 'agoraApparelProductCardType', renderer: 'agora.apparel.product-card', contractVersion: 0, channels: ['web'], deprecated: false, active: true },
    record1: { code: 'agoraApparelHomePageType', renderer: 'agora.apparel.page.home', contractVersion: 0, channels: ['web'], deprecated: false, active: true },
    record2: { code: 'agoraApparelCollectionIndexPageType', renderer: 'agora.apparel.page.collections', contractVersion: 1, channels: ['web'], deprecated: false, active: true },
    record3: { code: 'agoraApparelProductListingPageType', renderer: 'agora.apparel.page.productListing', contractVersion: 1, channels: ['web'], deprecated: false, active: true },
    record4: { code: 'agoraCollectionIndexType', renderer: 'agora.collectionIndex', contractVersion: 1, channels: ['web'], deprecated: false, active: true }
};


// Explicit fresh-source ownership; never infer ownership for installed records.
for (const record of Object.values(module.exports)) {
    record.authoringScope = { enterpriseCode: 'default', catalogCode: 'agoraApparelContentCatalog' };
}
