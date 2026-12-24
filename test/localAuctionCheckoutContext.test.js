/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

'use strict';
/**
 * @override Extend the owner’s test scenarios with project-specific cases and retain the existing assertions.
 * @module kickoff/test/localAuctionCheckoutContext @description Exact Native auction tax context shared by Commerce and Waste. @layer test @owner nodics.kickoff */
const { ownerArtifact } = require('nodics.foundation/modules/nTooling/test/helpers/projectConfiguration');
const test=require('node:test'),assert=require('node:assert/strict');
const {loadRuntime,frameworkRoot}=require('./helpers/configuration');
test('Checkout and Waste read the approved owner terms without a deployment Cart jurisdiction',()=>{
 const defaults=require(ownerArtifact(frameworkRoot, "checkoutCore", "properties", "config")).checkoutCore.auction;
 const local=loadRuntime('commerceServer','kickoffLocal');
 const waste=loadRuntime('wasteServer','kickoffLocal');
 const staged=loadRuntime('commerceStagedServer','kickoffLocal');
 assert.deepEqual(defaults.cartContexts,{});
 assert.deepEqual(staged.checkoutCore?.auction?.cartContexts ?? {},{});
 assert.equal(local.bidding.stores?.circaMainStore,undefined);
 assert.equal(staged.bidding.stores?.circaMainStore,undefined);
 const manifest=require('./evidence/owner-sample-replay/axis-administration/kickoffCore/data/manifest.json');
 const release=manifest.sections.auctionPublicationStorePolicy;
 const selection=require('./evidence/owner-sample-replay/axis-administration/kickoffCore/data/sample-v001/bidding/records/auctionPublicationStorePolicy.json');
 assert.equal(release.selectionPolicy,'EXPLICIT');
 assert.equal(release.destinationRole,'COMMERCE_STAGED');
 assert.equal(selection.tenant,'default');
 assert.deepEqual(selection.stores.map(store=>({storeCode:store.storeCode,enterpriseCode:store.enterpriseCode,currency:store.currency})),
  [{storeCode:'circaMainStore',enterpriseCode:'GREENPERKS_ONLINE',currency:'POINTS'}]);
 assert(selection.stores.every(store=>!Object.hasOwn(store,'allowOwnerReference')));
 assert.deepEqual(local.checkoutCore.auction.cartContexts,{});
 const authored= require('../envs/kickoffLocal/wasteServer/config/properties').eWaste?.marketplace;
 assert.equal(authored?.jurisdiction,undefined);
 assert.equal(authored?.currency,undefined);
 assert.equal(waste.eWaste.marketplace.jurisdiction,null);
 assert.equal(waste.eWaste.marketplace.currency,null);
 assert.equal(local.checkoutCore.auction.purchaseValiditySeconds,defaults.purchaseValiditySeconds);
 assert.notEqual(local.cart.customerApi.defaultJurisdiction,'CIRCA_SAMPLE');
});
