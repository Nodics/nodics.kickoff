/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";
/**
 * @module circa.ewaste/test/helpers/reviewedCampaign
 * @description Supplies the exact archived campaign only within historical test contexts.
 * @layer test
 * @owner circa.ewaste
 * @override Place a project-specific fixture in the project test tree and import it from the tests that require it.
 */
const fs = require("node:fs");
const exactFixtureSource = require("../../../../test/helpers/exactFixtureSource");
const path = require("node:path");
const fixture = require("../fixtures/circaItemCouponJourneySelection.json");

const liveFile = path.resolve(__dirname, "../..", fixture.sourcePins.campaigns.path);
const reviewedFile = require.resolve("../fixtures/history/circaPromotionReviewedData");

/** Leaves the operational factory's live-source admission active outside the test. */
function useReviewedCampaign(context) {
  const sources = new Map([[liveFile, exactFixtureSource(reviewedFile, fixture.sourcePins.campaigns.sha256)]]);
  for (const [key, pin] of Object.entries(fixture.sourcePins)) {
    if (key === "campaigns" || key === "reviewedPolicy") continue;
    const file = path.resolve(__dirname, "../..", pin.path);
    sources.set(file, exactFixtureSource(file, pin.sha256));
  }
  const readFile = fs.readFileSync;
  context.mock.method(fs, "readFileSync", (file, options) => {
    const reviewed = sources.get(file);
    if (!reviewed) return readFile(file, options);
    const encoding = typeof options === "string" ? options : options?.encoding;
    return encoding ? reviewed.toString(encoding) : Buffer.from(reviewed);
  });
}

module.exports = { useReviewedCampaign };
