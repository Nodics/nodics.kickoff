/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @module circa.ewaste/test/circaGuidance.test
 * @description Checks that location policy help keeps estimate and confirmation state and invokes no LLM.
 * @layer test
 * @owner circa.ewaste
 * @override Extend the owner’s test scenarios with project-specific cases and retain the existing assertions.
 */


"use strict";
const path = require("node:path");
const { frameworkRoot } = require("../../../test/helpers/configuration");
const test = require("node:test"),
  assert = require("node:assert/strict");
const guidance = require(path.join(frameworkRoot, "nodics.accelerators/modules/waste/modules/eWaste/src/service/defaultEWasteGuidanceService"));
let draft, providerCalls;
test.beforeEach(() => {
  draft = {
    code: "draft",
    revision: 4,
    submissionStatus: "AWAITING_SUBMITTER_CONFIRMATION",
    submittedFacts: { itemTypeCode: "PHONE" },
    metadata: { estimate: { carbonKg: 1 } },
  };
  providerCalls = 0;
  global.CONFIG={get:()=>({conversation:{project:"circa.ewaste"}})};
  global.SERVICE = {
    DefaultEWasteJourneyService: { settingsFor: async () => ({ arrivalRadiusMetres: 50 }) },
    DefaultCopilotCustomerGuidanceService:{reply:async(request,settings)=>{if(!settings.fixedMessage)providerCalls++;return {message:settings.fixedMessage || "Your progress is saved",conversationCode:"copilot-conversation",history:[{role:"user",text:request.message},{role:"assistant",text:"Your progress is saved"}],changed:false,actions:[]}}},
    DefaultEWasteExperienceService: { readDraft: async () => draft },
    DefaultWastePersistenceService: {
      revision: (record, revision) => {
        if (record.revision !== revision)
          throw Object.assign(new Error("Reload"), {
            code: "ERR_WASTE_REVISION_CONFLICT",
          });
      },
      fail: (code, message) => {
        throw Object.assign(new Error(message), { code });
      },
      update: async (schema, request, old, patch) => {
        draft = { ...old, ...patch, revision: old.revision + 1 };
        return draft;
      },
    },
    DefaultEWasteConversationService: {
      ...require(path.join(frameworkRoot, "nodics.accelerators/modules/waste/modules/eWaste/src/service/defaultEWasteConversationService")),
    },
  };
});
test.afterEach(() => { delete global.SERVICE; delete global.CONFIG; });
test("location policy help keeps estimate and confirmation state and invokes no LLM", async () => {
  let policyReads = 0;
  SERVICE.DefaultEWasteJourneyService.settingsFor = async request => {
    assert.equal(request.code, draft.code);
    policyReads++;
    return { arrivalRadiusMetres: 73 };
  };
  const result = await guidance.message({
    code: "draft",
    expectedRevision: 4,
    payload: { message: "Why location?" },
  });
  assert.match(result.message, /selected collection centre/);
  assert.match(result.message, /73 metres/);
  assert.match(result.message, /browse the map without sharing location/);
  assert.equal(policyReads, 1);
  assert.equal(result.changed, false);
  assert.equal(result.draft.metadata.estimate.carbonKg, 1);
  assert.equal(
    result.draft.submissionStatus,
    "AWAITING_SUBMITTER_CONFIRMATION",
  );
  assert.equal(providerCalls, 0);
});
test("Circa propagates failures from the invoked guidance provider", async () => {
  SERVICE.DefaultCopilotCustomerGuidanceService.reply = async () => {
    providerCalls++;
    throw Object.assign(new Error("Provider unavailable"), { code: "PROVIDER_UNAVAILABLE" });
  };
  await assert.rejects(guidance.message({ code: "draft", expectedRevision: 4,
    payload: { message: "Can you help with this item?" } }), { code: "PROVIDER_UNAVAILABLE" });
  assert.equal(providerCalls, 1);
  assert.equal(draft.revision, 4);
});
