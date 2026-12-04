/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @module modules/circa.ewaste/test/helpers/releasePortability
 * @description Reads sealed Circa release evidence without changing historical payloads or current adoption authority.
 * @layer test
 * @owner circa.ewaste
 * @override Place a project-specific fixture in the project test tree and import it from the tests that require it.
 */
"use strict";

const { sections } = require("../fixtures/circaPreExtractionManifest.json");

/** Return an independent copy of the original sealed section. */
function historicalSection(code) {
  if (!Object.hasOwn(sections, code)) throw new Error("Missing historical Circa section: " + code);
  return structuredClone(sections[code]);
}

module.exports = { historicalSection };
