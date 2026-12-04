/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

'use strict';

/**
 * @override Create a separate owner fixture for changed data and preserve the original checksum for historical replay.
 * @module circa.ewaste/data/waste/circaWasteImpactProfileData @description Supplies explicit local Circa sample wasteImpactProfile records. @layer data @owner circa.ewaste */
module.exports = {
    "record0": {
        "code": "CIRCA_EWASTE_ESTIMATE",
        "name": {
            "en": "Circa illustrative impact estimate"
        },
        "formulaType": "EXTERNAL_PROVIDER",
        "status": "ACTIVE",
        "revision": 1,
        "metadata": {
            "sample": true,
            "publicClaimAllowed": false
        },
        "active": true
    }
};
