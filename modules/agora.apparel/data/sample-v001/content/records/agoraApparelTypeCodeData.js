/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

'use strict';

/**
 * @module modules/agora.apparel/data/sample-v001/content/records/agoraApparelTypeCodeData
 * @description Defines Kickoff project-owned data records for this module data pack.
 * @layer data
 * @owner agora.apparel
 * @override Customer projects may extend or replace this artifact in their own project layer.
 */

module.exports = {
    record0: { code: 'agoraApparelHomePageType', kind: 'PAGE', contractVersion: 0, active: true },
    record1: { code: 'agoraApparelProductCardType', kind: 'COMPONENT', contractVersion: 0, active: true },
    record2: { code: 'agoraApparelCollectionIndexPageType', kind: 'PAGE', contractVersion: 1, active: true },
    record3: { code: 'agoraApparelProductListingPageType', kind: 'PAGE', contractVersion: 1, active: true },
    record4: { code: 'agoraCollectionIndexType', kind: 'COMPONENT', contractVersion: 1, active: true }
};


// Explicit fresh-source ownership; never infer ownership for installed records.
for (const record of Object.values(module.exports)) {
    record.authoringScope = { enterpriseCode: 'default', catalogCode: 'agoraApparelContentCatalog' };
}
