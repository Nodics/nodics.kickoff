/*
 *  Copyright (c) 2026 Nodics All rights reserved.
 *
 *  This source code is licensed under the license found in the
 *  LICENSE file in the root directory of this source tree.
 */

"use strict";

const { ownerArtifact } = require('nodics.foundation/modules/nTooling/test/helpers/projectConfiguration');
const assert = require("node:assert/strict");
const path = require("node:path");
const test = require("node:test");

/**
 * @override Extend the owner’s test scenarios with project-specific cases and retain the existing assertions.
 * @module kickoff/test/agoraCommerceSearchPublicationContract
 * @description Verifies Agora Commerce Search sample rules publish and reorder Product discovery cards.
 * @layer test
 * @owner agora.apparel
 */

const projectRoot = path.resolve(__dirname, "..");
const { frameworkRoot } = require('./helpers/configuration');
const commerceSearchRoot = path.join(
  frameworkRoot,
  "nodics.commerce/modules/baseCommerce/modules/commerceSearch/modules/commerceSearchCore",
);
const properties = require(path.join(commerceSearchRoot, "config/properties"));
const publication = require(
  ownerArtifact(frameworkRoot, 'commerceSearchCore', 'defaultCommerceSearchPublicationService'),
);
const builder = require(
  ownerArtifact(frameworkRoot, 'commerceSearchCore', 'defaultCommerceSearchProjectionBuilderService'),
);
const ranking = require(
  ownerArtifact(frameworkRoot, 'commerceSearchCore', 'defaultCommerceSearchRankingService'),
);
const agoraDataRoot = path.join(projectRoot, "modules/agora.apparel/data");
const agoraCommerceRelease = require(path.join(agoraDataRoot, "manifest.json"))
  .sections.agoraApparelCommerceCatalog;
const rules = require(
  path.join(
    agoraDataRoot,
    agoraCommerceRelease.sourceRoot,
    "commerce/records/commerceSearch/agoraApparelCommerceSearchRuleData",
  ),
);

let persisted;
let indexed;
let history;

test.beforeEach(() => {
  persisted = [];
  indexed = [];
  history = [];
  global.UTILS = {
    ...require(ownerArtifact(frameworkRoot, 'database', 'utils', 'utils')),
    ...require(ownerArtifact(frameworkRoot, 'search', 'utils', 'utils')),
  };
  global.CONFIG = {
    get: (key) =>
      key === "commerceSearch" ? properties.commerceSearch : undefined,
  };
  global.CLASSES = { NodicsError: class extends Error {
    constructor(code) { super(code); this.code = code; }
  } };
  global.SERVICE = {
    DefaultCommerceSearchPolicyService: require(ownerArtifact(frameworkRoot, 'commerceSearchCore', 'defaultCommerceSearchPolicyService')),
    DefaultCommerceSearchPublicationService: publication,
    DefaultCommerceSearchProjectionBuilderService: builder,
    DefaultCommerceSearchRuleVersionService: {
      get: async request => ({ code: "SUC_FIND_00000", result: history.filter(row => row.code === request.query.code) }),
      save: async request => {
        publication.protectHistory(request);
        history.push(request.model);
      },
    },
    DefaultCommerceSearchRuleService: {
      get: async () => ({ code: "SUC_FIND_00000", result: Object.values(rules) }),
    },
    DefaultCommerceSearchRuleProjectionService: {
      save: async (request) => persisted.push(request.model),
      get: async request => ({ code: "SUC_FIND_00000", result: persisted.filter(row => row.code === request.query.code) }),
      doSave: async request => {
        assert.equal(request.options.refresh, 'wait_for');
        indexed.push(structuredClone(request));
        return { result: [{ _id: request.model.code, result: 'created', _shards: { failed: 0 } }] };
      },
      doSearch: async request => {
        const rows = indexed.filter(item => !request.query.ids || request.query.ids.values.includes(item.model.code));
        return { timed_out: false, _shards: { failed: 0 }, hits: {
          total: { value: rows.length, relation: 'eq' }, hits: rows.map(item => ({ _id: item.model.code,
            _source: JSON.parse(JSON.stringify(item.model)) })) } };
      },
    },
  };
});

test("Agora Commerce Search rule publishes and ranks women category cards", async () => {
  const request = {
    tenant: "default",
    authData: { groups: ["adminGroup"] },
    now: "2026-08-15T00:00:00.000Z",
  };
  const publishResult = await publication.publish(request, {
    storeCode: "agoraApparelStore",
    locale: "en",
  });

  assert.equal(publishResult.requested, 1);
  assert.equal(publishResult.published, 1);
  assert.equal(persisted.length, 1);
  assert.equal(indexed.length, 1);
  assert.equal(history.length, 1);
  assert.equal(history[0].ruleCode, Object.values(rules)[0].code);

  const cards = [
    { productCode: "agoraSilkScarf" },
    { productCode: "agoraLeatherTote" },
    { productCode: "agoraSatinMidiDress" },
    { productCode: "agoraLinenWrapDress" },
  ];
  const ranked = await ranking.rank(
    {
      tenant: "default",
      storeCode: "agoraApparelStore",
      locale: "en",
      query: { categoryCode: "agoraWomen" },
    },
    cards,
  );

  assert.deepEqual(
    ranked.map((item) => item.productCode),
    [
      "agoraLinenWrapDress",
      "agoraSatinMidiDress",
      "agoraLeatherTote",
      "agoraSilkScarf",
    ],
  );
});
