# Module and submodule audit coverage

This catalogue covers all tracked package boundaries. “No scoped finding” means no issue was identified by the retained source checks; it is not a live functional or security certification. The root repositories and one test fixture are explicitly included.

| Repository / package boundary | Kind | Files | Tracked JS/JSON syntax | Findings attached to owned files |
| --- | --- | ---: | --- | --- |
| `nodics.ai/nodics.accelerators/modules/apparel/modules/apparelProduct` | capability | 37 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.accelerators/modules/apparel` | group | 9 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.accelerators/modules/domainCommerceCore` | capability | 31 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.accelerators/modules/electronics/modules/electronicsProduct` | capability | 36 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.accelerators/modules/electronics` | group | 9 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.accelerators/modules/nexus/modules/nexus.web` | content-pack | 87 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.accelerators/modules/nexus/modules/nexusCore` | capability | 10 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.accelerators/modules/nexus` | group | 9 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.accelerators/modules/telco/modules/telcoCatalog` | capability | 24 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.accelerators/modules/telco/modules/telcoProvisioning` | capability | 21 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.accelerators/modules/telco/modules/telcoSubscription` | capability | 31 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.accelerators/modules/telco` | group | 9 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.accelerators/modules/waste/modules/eWaste` | capability | 214 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.accelerators/modules/waste/modules/wasteRecycling` | capability | 11 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.accelerators/modules/waste` | group | 13 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.accelerators/modules/waste/test/fixtures/partnerOverlay (fixture)` | capability | 11 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.accelerators` | group | 10 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.commerce/modules/baseCommerce/modules/commerceSearch/modules/commerceSearchCore` | capability | 46 | Pass / not applicable | AUD-04 |
| `nodics.ai/nodics.commerce/modules/baseCommerce/modules/commerceSearch` | group | 9 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.commerce/modules/baseCommerce/modules/commercialAgreement` | capability | 42 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.commerce/modules/baseCommerce/modules/inventory` | capability | 67 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.commerce/modules/baseCommerce/modules/pricing` | capability | 70 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.commerce/modules/baseCommerce/modules/product` | capability | 106 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.commerce/modules/baseCommerce/modules/promotion` | capability | 143 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.commerce/modules/baseCommerce/modules/shoppingList` | capability | 35 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.commerce/modules/baseCommerce/modules/store` | capability | 29 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.commerce/modules/baseCommerce/modules/tax` | capability | 30 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.commerce/modules/baseCommerce` | group | 9 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.commerce/modules/bidding` | capability | 69 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.commerce/modules/checkout/modules/cart` | capability | 53 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.commerce/modules/checkout/modules/checkoutCore` | capability | 100 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.commerce/modules/checkout/modules/order` | capability | 90 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.commerce/modules/checkout` | group | 9 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.commerce/modules/digitalCommerce/modules/digitalCore` | capability | 227 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.commerce/modules/digitalCommerce` | group | 9 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.commerce/modules/fulfillment/modules/fulfillmentCore` | capability | 55 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.commerce/modules/fulfillment` | group | 9 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.commerce/modules/payment/modules/paymentCore` | capability | 45 | Pass / not applicable | AUD-04 |
| `nodics.ai/nodics.commerce/modules/payment/modules/paymentMethods/modules/bankTransferPayment` | capability | 10 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.commerce/modules/payment/modules/paymentMethods/modules/cardPayment` | capability | 10 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.commerce/modules/payment/modules/paymentMethods/modules/cashOnDeliveryPayment` | capability | 10 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.commerce/modules/payment/modules/paymentMethods/modules/loyaltyRewardPayment` | capability | 12 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.commerce/modules/payment/modules/paymentMethods/modules/walletPayment` | capability | 10 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.commerce/modules/payment/modules/paymentMethods` | group | 9 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.commerce/modules/payment/modules/paymentProviders/modules/cyberSourceProvider` | capability | 9 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.commerce/modules/payment/modules/paymentProviders/modules/loyaltyRewardProvider` | capability | 17 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.commerce/modules/payment/modules/paymentProviders/modules/paymentProviderCore` | capability | 10 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.commerce/modules/payment/modules/paymentProviders/modules/paypalProvider` | capability | 9 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.commerce/modules/payment/modules/paymentProviders/modules/stripeProvider` | capability | 11 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.commerce/modules/payment/modules/paymentProviders/modules/visaProvider` | capability | 9 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.commerce/modules/payment/modules/paymentProviders` | group | 9 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.commerce/modules/payment` | group | 9 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.commerce` | group | 32 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.communication/modules/commsApi` | capability | 29 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.communication/modules/commsCore` | capability | 81 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.communication/modules/commsSchema` | capability | 18 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.communication/modules/commsVerification` | capability | 20 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.communication/modules/localCommsProvider` | capability | 10 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.communication/modules/smsCommsProvider` | capability | 12 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.communication/modules/smtpCommsProvider` | capability | 20 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.communication` | group | 11 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.copilot/modules/copilotApi` | capability | 36 | Pass / not applicable | AUD-14 |
| `nodics.ai/nodics.copilot/modules/copilotCapability` | capability | 57 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.copilot/modules/copilotConversation` | capability | 66 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.copilot/modules/copilotCore` | capability | 44 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.copilot/modules/copilotEvaluation` | capability | 31 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.copilot/modules/copilotKnowledge` | capability | 129 | Pass / not applicable | AUD-04 |
| `nodics.ai/nodics.copilot/modules/copilotPolicy` | capability | 28 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.copilot/modules/copilotProviders/modules/claudeProvider` | capability | 10 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.copilot/modules/copilotProviders/modules/copilotProvider` | capability | 42 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.copilot/modules/copilotProviders/modules/geminiProvider` | capability | 10 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.copilot/modules/copilotProviders/modules/mockProvider` | capability | 10 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.copilot/modules/copilotProviders/modules/ollamaProvider` | capability | 12 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.copilot/modules/copilotProviders/modules/openAiProvider` | capability | 11 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.copilot/modules/copilotProviders` | group | 10 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.copilot/modules/copilotWorkbench` | capability | 80 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.copilot` | group | 13 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.discovery/modules/discoveryConfig` | capability | 28 | Pass / not applicable | AUD-04 |
| `nodics.ai/nodics.discovery/modules/discoveryMapping` | capability | 13 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.discovery/modules/discoveryProjection` | capability | 30 | Pass / not applicable | AUD-01, AUD-04 |
| `nodics.ai/nodics.discovery/modules/discoveryPublication` | capability | 29 | Pass / not applicable | AUD-04 |
| `nodics.ai/nodics.discovery/modules/discoveryQuery` | capability | 11 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.discovery/modules/discoveryRanking` | capability | 13 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.discovery/modules/discoveryRuntime` | capability | 20 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.discovery/modules/discoverySource` | capability | 13 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.discovery` | group | 10 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.docs` | group | 460 | Pass / not applicable | AUD-06, AUD-07 |
| `nodics.ai/nodics.engagement/modules/contactSubmission` | capability | 52 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.engagement/modules/customerFeedback` | capability | 41 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.engagement/modules/customerReview` | capability | 56 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.engagement/modules/engagementApi` | capability | 28 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.engagement/modules/engagementComms` | capability | 11 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.engagement/modules/engagementCore` | capability | 72 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.engagement/modules/testimonial` | capability | 30 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.engagement` | group | 13 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.foundation/modules/nAuth` | capability | 46 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.foundation/modules/nCache/cache` | capability | 57 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.foundation/modules/nCache/hazelcastCache` | capability | 22 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.foundation/modules/nCache/nodeCache` | capability | 21 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.foundation/modules/nCache` | group | 9 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.foundation/modules/nCache/redisCache` | capability | 46 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.foundation/modules/nCatalog` | capability | 34 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.foundation/modules/nCommon` | capability | 37 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.foundation/modules/nConfig` | capability | 88 | Pass / not applicable | AUD-03 |
| `nodics.ai/nodics.foundation/modules/nController` | capability | 222 | Pass / not applicable | AUD-13 |
| `nodics.ai/nodics.foundation/modules/nData/dataCore` | capability | 27 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.foundation/modules/nData/nExport/csvExport` | capability | 18 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.foundation/modules/nData/nExport/excelExport` | capability | 20 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.foundation/modules/nData/nExport/export` | capability | 28 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.foundation/modules/nData/nExport/jsExport` | capability | 18 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.foundation/modules/nData/nExport/jsonExport` | capability | 18 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.foundation/modules/nData/nExport` | group | 9 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.foundation/modules/nData/nImport/csvImport` | capability | 22 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.foundation/modules/nData/nImport/excelImport` | capability | 20 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.foundation/modules/nData/nImport/import` | capability | 205 | Pass / not applicable | AUD-02 |
| `nodics.ai/nodics.foundation/modules/nData/nImport/jsImport` | capability | 21 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.foundation/modules/nData/nImport/jsonImport` | capability | 21 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.foundation/modules/nData/nImport` | group | 9 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.foundation/modules/nData` | group | 9 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.foundation/modules/nDatabase/cassandradb` | capability | 18 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.foundation/modules/nDatabase/database` | group | 133 | Pass / not applicable | AUD-07 |
| `nodics.ai/nodics.foundation/modules/nDatabase/database/vDatabase` | publish | 23 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.foundation/modules/nDatabase/elasticdb` | capability | 18 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.foundation/modules/nDatabase/mongodb` | group | 37 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.foundation/modules/nDatabase/mongodb/vMongodb` | publish | 22 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.foundation/modules/nDatabase` | group | 9 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.foundation/modules/nDefault` | capability | 18 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.foundation/modules/nDynamo` | capability | 99 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.foundation/modules/nEms/activemq` | capability | 20 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.foundation/modules/nEms/emsClient` | capability | 48 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.foundation/modules/nEms/kafka` | capability | 21 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.foundation/modules/nEms` | group | 9 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.foundation/modules/nEvent` | capability | 24 | Pass / not applicable | AUD-07 |
| `nodics.ai/nodics.foundation/modules/nFacade` | capability | 221 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.foundation/modules/nLocalization` | capability | 26 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.foundation/modules/nNms` | capability | 36 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.foundation/modules/nOtp` | capability | 34 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.foundation/modules/nPipeline` | capability | 30 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.foundation/modules/nPublish` | publish | 60 | Pass / not applicable | AUD-08 |
| `nodics.ai/nodics.foundation/modules/nRouter` | capability | 77 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.foundation/modules/nSearch/elastic` | capability | 30 | Pass / not applicable | AUD-07 |
| `nodics.ai/nodics.foundation/modules/nSearch` | group | 9 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.foundation/modules/nSearch/search` | capability | 81 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.foundation/modules/nService` | group | 282 | Pass / not applicable | AUD-07 |
| `nodics.ai/nodics.foundation/modules/nService/vService` | publish | 27 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.foundation/modules/nSetup` | setup | 63 | Pass / not applicable | AUD-05, AUD-09, AUD-13 |
| `nodics.ai/nodics.foundation/modules/nSystem` | capability | 66 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.foundation/modules/nTest` | capability | 36 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.foundation/modules/nToken` | capability | 26 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.foundation/modules/nTooling` | tooling | 224 | Pass / not applicable | AUD-06, AUD-08, AUD-10, AUD-11 |
| `nodics.ai/nodics.foundation/modules/nValidator` | capability | 35 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.foundation/modules/nbpm` | capability | 93 | Pass / not applicable | AUD-14 |
| `nodics.ai/nodics.foundation` | group | 15 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.localization/modules/localizationApi` | capability | 25 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.localization/modules/localizationCore` | capability | 56 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.localization` | group | 16 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.location/modules/locationApproval` | capability | 29 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.location/modules/locationCore` | capability | 32 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.location/modules/locationDraft` | capability | 29 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.location/modules/locationMap` | capability | 51 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.location/modules/locationProjection` | capability | 29 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.location/modules/locationSearch` | capability | 29 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.location/modules/locationType` | capability | 31 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.location` | group | 12 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.loyalty/modules/loyaltyApi` | capability | 17 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.loyalty/modules/loyaltyCore` | capability | 20 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.loyalty/modules/loyaltyLedger` | capability | 17 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.loyalty/modules/loyaltyProgram` | capability | 22 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.loyalty/modules/loyaltyRedemption` | capability | 13 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.loyalty/modules/loyaltyReservation` | capability | 15 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.loyalty/modules/loyaltyRewardType` | capability | 13 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.loyalty/modules/loyaltyWallet` | capability | 125 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.loyalty` | group | 15 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.platform/modules/axis` | capability | 63 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.platform/modules/backoffice` | capability | 179 | Pass / not applicable | AUD-08, AUD-12 |
| `nodics.ai/nodics.platform/modules/installer` | capability | 67 | Pass / not applicable | AUD-04, AUD-14 |
| `nodics.ai/nodics.platform/modules/profile` | capability | 443 | Pass / not applicable | AUD-07, AUD-13 |
| `nodics.ai/nodics.platform` | group | 14 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.process/modules/cronjob` | capability | 172 | Pass / not applicable | AUD-07, AUD-14 |
| `nodics.ai/nodics.process/modules/workflow` | capability | 92 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.process` | group | 21 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.rulesEngine/modules/rulesApi` | capability | 33 | Pass / not applicable | AUD-14 |
| `nodics.ai/nodics.rulesEngine/modules/rulesCore` | capability | 16 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.rulesEngine/modules/rulesDefinition` | capability | 20 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.rulesEngine/modules/rulesEvaluation` | capability | 39 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.rulesEngine` | group | 10 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.waste/modules/wasteApi` | capability | 17 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.waste/modules/wasteCarbon` | capability | 43 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.waste/modules/wasteCollection` | capability | 20 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.waste/modules/wasteCompliance` | capability | 10 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.waste/modules/wasteCore` | capability | 69 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.waste/modules/wasteImpact` | capability | 37 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.waste/modules/wasteMaterial` | capability | 31 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.waste/modules/wasteMovement` | capability | 10 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.waste/modules/wasteReceipt` | capability | 10 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.waste/modules/wasteReward` | capability | 48 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.waste/modules/wasteSubmission` | capability | 22 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.waste/modules/wasteVerification` | capability | 21 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.waste` | group | 16 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.wcms/modules/cms` | capability | 279 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.wcms/modules/cmsStaged` | publish | 11 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.wcms/modules/editorial` | capability | 119 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.wcms/modules/media` | capability | 177 | Pass / not applicable | AUD-14 |
| `nodics.ai/nodics.wcms/modules/wcms` | capability | 31 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.wcms/modules/wcmsExperience` | capability | 84 | Pass / not applicable | No scoped finding |
| `nodics.ai/nodics.wcms` | group | 10 | Pass / not applicable | No scoped finding |
| `nodics.ai/.` | framework | 25 | Pass / not applicable | No scoped finding |
| `nodics.kickoff/envs/kickoffDockerLocal/commerceServer` | server | 9 | Pass / not applicable | No scoped finding |
| `nodics.kickoff/envs/kickoffDockerLocal/commerceStagedServer` | server | 9 | Pass / not applicable | No scoped finding |
| `nodics.kickoff/envs/kickoffDockerLocal/engagementServer` | server | 9 | Pass / not applicable | No scoped finding |
| `nodics.kickoff/envs/kickoffDockerLocal/locationServer` | server | 9 | Pass / not applicable | No scoped finding |
| `nodics.kickoff/envs/kickoffDockerLocal/loyaltyServer` | server | 9 | Pass / not applicable | No scoped finding |
| `nodics.kickoff/envs/kickoffDockerLocal` | group | 12 | Pass / not applicable | AUD-03 |
| `nodics.kickoff/envs/kickoffDockerLocal/platformServer` | server | 9 | Pass / not applicable | No scoped finding |
| `nodics.kickoff/envs/kickoffDockerLocal/processServer` | server | 9 | Pass / not applicable | No scoped finding |
| `nodics.kickoff/envs/kickoffDockerLocal/wasteServer` | server | 9 | Pass / not applicable | No scoped finding |
| `nodics.kickoff/envs/kickoffDockerLocal/wcmsOnlineServer` | server | 9 | Pass / not applicable | No scoped finding |
| `nodics.kickoff/envs/kickoffDockerLocal/wcmsStagedServer` | server | 9 | Pass / not applicable | No scoped finding |
| `nodics.kickoff/envs/kickoffLocal/commerceServer` | server | 9 | Pass / not applicable | No scoped finding |
| `nodics.kickoff/envs/kickoffLocal/commerceStagedServer` | server | 9 | Pass / not applicable | No scoped finding |
| `nodics.kickoff/envs/kickoffLocal` | group | 12 | Pass / not applicable | AUD-04, AUD-08 |
| `nodics.kickoff/envs/kickoffLocal/platformServer` | server | 9 | Pass / not applicable | AUD-03 |
| `nodics.kickoff/envs/kickoffLocal/processServer` | server | 9 | Pass / not applicable | No scoped finding |
| `nodics.kickoff/envs/kickoffLocal/wasteServer` | server | 9 | Pass / not applicable | No scoped finding |
| `nodics.kickoff/envs/kickoffLocal/wcmsOnlineServer` | server | 9 | Pass / not applicable | No scoped finding |
| `nodics.kickoff/envs/kickoffLocal/wcmsStagedServer` | server | 9 | Pass / not applicable | No scoped finding |
| `nodics.kickoff/envs` | group | 6 | Pass / not applicable | AUD-05 |
| `nodics.kickoff/modules/agora.apparel` | content-pack | 137 | Pass / not applicable | AUD-12, AUD-14 |
| `nodics.kickoff/modules/agora.electronics` | content-pack | 51 | Pass / not applicable | AUD-12, AUD-14 |
| `nodics.kickoff/modules/agora.telco` | content-pack | 52 | Pass / not applicable | AUD-12, AUD-14 |
| `nodics.kickoff/modules/circa.ewaste` | content-pack | 339 | Pass / not applicable | AUD-12, AUD-14 |
| `nodics.kickoff/modules/kickoffApi` | capability | 9 | Pass / not applicable | No scoped finding |
| `nodics.kickoff/modules/kickoffCore` | capability | 10 | Pass / not applicable | AUD-12 |
| `nodics.kickoff/modules/kickoffInt` | capability | 34 | Pass / not applicable | No scoped finding |
| `nodics.kickoff/modules` | group | 9 | Pass / not applicable | No scoped finding |
| `nodics.kickoff/.` | application | 155 | Pass / not applicable | AUD-15 |
