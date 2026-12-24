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
 * @module kickoff/test/localLoyaltyAuctionSelection @description Verifies the Native Wallet uses its owner transports and preserves signed admission. @layer test @owner nodics.kickoff */
const { ownerArtifact } = require('nodics.foundation/modules/nTooling/test/helpers/projectConfiguration');
const test=require('node:test'),assert=require('node:assert/strict'),path=require('node:path');
const {loadRuntime,frameworkRoot}=require('./helpers/configuration');
const wallet=require(ownerArtifact(frameworkRoot, "loyaltyWallet", "properties", "config")).loyalty;
const service=require(ownerArtifact(frameworkRoot, 'loyaltyWallet', 'defaultLoyaltyAuctionFundsService'));

test('Native Loyalty inherits the transports for governed auction funding without an operation switch',async()=>{
  const overrides=require('../envs/kickoffLocal/commerceServer/config/properties').loyalty;
  assert.equal(overrides?.auctions,undefined);
  const local=loadRuntime('commerceServer','kickoffLocal');
  assert.deepEqual(local.loyalty.auctions,wallet.auctions);
  assert.equal(local.loyalty.transactions.enabled,null);
  assert.equal(local.runtimeRole.publication,'OPERATIONAL');
  assert.equal(local.loyalty.auctions.biddingEvidence.moduleName,'bidding');
  assert.equal(local.loyalty.auctions.biddingEvidence.apiName,'/auctions/funds-evidence');
  assert.equal(local.loyalty.auctions.checkoutEvidence.moduleName,'checkoutCore');
  assert.equal(local.loyalty.auctions.checkoutEvidence.apiName,'/checkout/auction-funds/evidence');
  const projection=require(ownerArtifact(frameworkRoot, 'config', 'defaultDeploymentConfigurationProjectionService'));
  await projection.resolve({frameworkRoot,projectRoot:path.resolve(__dirname,'..'),environment:'kickoffLocal',server:'commerceServer'});
  for(const target of [local.loyalty.auctions.biddingEvidence,local.loyalty.auctions.checkoutEvidence]){
    assert.equal(target.connectionName,undefined);
    assert.equal(target.targetAuthority.publication,'OPERATIONAL');
    assert.equal(target.maxAttempts,1);
    const receiver=SERVICE.DefaultDeploymentModuleOwnershipService.staticModuleReceiver(target.moduleName,target.targetAuthority);
    assert.equal(receiver.server,'commerceServer');
    assert.equal(receiver.connectionName,'commerce');
  }
});

test('inherited policy never admits missing signed auction context',t=>{
  const previous={CONFIG:global.CONFIG,SERVICE:global.SERVICE};t.after(()=>Object.assign(global,previous));
  const runtime=loadRuntime('commerceServer','kickoffLocal');
  global.CONFIG={get:key=>runtime[key]};
  global.SERVICE={DefaultLoyaltyRewardOperationService:{fail:code=>{throw Object.assign(Error(code),{code});}}};
  assert.equal(service.policy().enabled,undefined);
  assert.throws(()=>service.context({tenant:'default',payload:{}}),{code:'ERR_LOYALTY_AUCTION_FORBIDDEN'});
});
