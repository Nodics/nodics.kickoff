/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";
/** @module kickoffCore/data/sample-v001/commsSelectedTemplateVersionData @description Uses the immutable Process template selection in one tenant. @owner kickoffCore @layer data
 * @override Select a separately reviewed kickoffCore release to change the authored values while preserving previous installation receipts.
 */
const selected = require("./commsProcessTemplateVersionData");

module.exports = Object.fromEntries(
  Object.entries(selected).map(([key, { tenant, ...row }]) => [key, row]),
);
