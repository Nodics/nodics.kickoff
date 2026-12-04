/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";
/**
 * @module circa.ewaste/data/sample-v001/waste/records/circaWasteCollectionPointData
 * @description Links existing Circa points to their demo operator and infrastructure owner.
 * @owner circa.ewaste
 * @layer data
 * @override A separately reviewed owner release can supply replacement records for this selection and its original destination.
 */
module.exports = {
  "record0": {
    "code": "cc-dxb-01",
    "name": {
      "en": "Circa Green Hub Al Quoz"
    },
    "collectionPointType": "COLLECTION_CENTRE",
    "locationRef": {
      "module": "locationCore",
      "schema": "location",
      "code": "cc-dxb-01-location"
    },
    "operatorEnterpriseRef": {
      "module": "profile",
      "schema": "enterprise",
      "code": "CIRCA_INTEGRATED_SERVICES"
    },
    "operatingStatus": "ACTIVE",
    "publicVisibility": "PUBLIC",
    "status": "ACTIVE",
    "revision": 2,
    "acceptanceSummary": {
      "en": "Phones, computers and household electronics. Specialist items need prior arrangement."
    },
    "metadata": {
      "sample": true,
      "acceptedCategoryCodes": [
        "MOBILE_DEVICE",
        "LAPTOP_COMPUTER",
        "TABLET",
        "DESKTOP_COMPUTER",
        "MONITOR_DISPLAY",
        "CABLE_CHARGER",
        "SMALL_APPLIANCE",
        "LITHIUM_BATTERY",
        "POWER_BANK",
        "MIXED_ELECTRONICS",
        "CIRCA_MIX",
        "CIRCA_LARGE_HOUSEHOLD_APPLIANCES",
        "CIRCA_SMALL_HOUSEHOLD_APPLIANCES",
        "CIRCA_IT_EQUIPMENT_INCLUDING_MONITORS",
        "CIRCA_CONSUMER_ELECTRONICS_INCLUDING_TELEVISIONS",
        "CIRCA_TOYS",
        "CIRCA_TOOLS",
        "CIRCA_MONITORING_AND_CONTROL_INSTRUMENTS",
        "CIRCA_AUTOMATIC_DISPENSERS"
      ],
      "openingHoursLabel": "Daily 09:00–20:00",
      "telephone": "+971 4 555 0100"
    },
    "active": true,
    "assetOwnerEnterpriseRef": {
      "module": "profile",
      "schema": "enterprise",
      "code": "CIRCA_INTEGRATED_SERVICES"
    }
  },
  "record1": {
    "code": "cc-dxb-02",
    "name": {
      "en": "Emirates Circular Drop Box"
    },
    "collectionPointType": "COLLECTION_CENTRE",
    "locationRef": {
      "module": "locationCore",
      "schema": "location",
      "code": "cc-dxb-02-location"
    },
    "operatorEnterpriseRef": {
      "module": "profile",
      "schema": "enterprise",
      "code": "CIRCA_INTEGRATED_SERVICES"
    },
    "operatingStatus": "ACTIVE",
    "publicVisibility": "PUBLIC",
    "status": "ACTIVE",
    "revision": 2,
    "acceptanceSummary": {
      "en": "Phones, computers and household electronics. Specialist items need prior arrangement."
    },
    "metadata": {
      "sample": true,
      "acceptedCategoryCodes": [
        "MOBILE_DEVICE",
        "LAPTOP_COMPUTER",
        "TABLET",
        "DESKTOP_COMPUTER",
        "MONITOR_DISPLAY",
        "CABLE_CHARGER",
        "SMALL_APPLIANCE",
        "LITHIUM_BATTERY",
        "POWER_BANK",
        "MIXED_ELECTRONICS",
        "CIRCA_MIX",
        "CIRCA_LARGE_HOUSEHOLD_APPLIANCES",
        "CIRCA_SMALL_HOUSEHOLD_APPLIANCES",
        "CIRCA_IT_EQUIPMENT_INCLUDING_MONITORS",
        "CIRCA_CONSUMER_ELECTRONICS_INCLUDING_TELEVISIONS",
        "CIRCA_TOYS",
        "CIRCA_TOOLS",
        "CIRCA_MONITORING_AND_CONTROL_INSTRUMENTS",
        "CIRCA_AUTOMATIC_DISPENSERS"
      ],
      "openingHoursLabel": "Daily 09:00–20:00",
      "telephone": "+971 4 555 0101"
    },
    "active": true,
    "assetOwnerEnterpriseRef": {
      "module": "profile",
      "schema": "enterprise",
      "code": "CIRCA_INTEGRATED_SERVICES"
    }
  },
  "record2": {
    "code": "cc-dxb-03",
    "name": {
      "en": "TechCycle Collection Desk"
    },
    "collectionPointType": "COLLECTION_CENTRE",
    "locationRef": {
      "module": "locationCore",
      "schema": "location",
      "code": "cc-dxb-03-location"
    },
    "operatorEnterpriseRef": {
      "module": "profile",
      "schema": "enterprise",
      "code": "CIRCA_INTEGRATED_SERVICES"
    },
    "operatingStatus": "ACTIVE",
    "publicVisibility": "PUBLIC",
    "status": "ACTIVE",
    "revision": 2,
    "acceptanceSummary": {
      "en": "Phones, computers and household electronics. Specialist items need prior arrangement."
    },
    "metadata": {
      "sample": true,
      "acceptedCategoryCodes": [
        "MOBILE_DEVICE",
        "LAPTOP_COMPUTER",
        "TABLET",
        "DESKTOP_COMPUTER",
        "MONITOR_DISPLAY",
        "CABLE_CHARGER",
        "SMALL_APPLIANCE",
        "LITHIUM_BATTERY",
        "POWER_BANK",
        "MIXED_ELECTRONICS",
        "CIRCA_MIX",
        "CIRCA_LARGE_HOUSEHOLD_APPLIANCES",
        "CIRCA_SMALL_HOUSEHOLD_APPLIANCES",
        "CIRCA_IT_EQUIPMENT_INCLUDING_MONITORS",
        "CIRCA_CONSUMER_ELECTRONICS_INCLUDING_TELEVISIONS",
        "CIRCA_TOYS",
        "CIRCA_TOOLS",
        "CIRCA_MONITORING_AND_CONTROL_INSTRUMENTS",
        "CIRCA_AUTOMATIC_DISPENSERS"
      ],
      "openingHoursLabel": "Daily 09:00–20:00",
      "telephone": "+971 4 555 0102"
    },
    "active": true,
    "assetOwnerEnterpriseRef": {
      "module": "profile",
      "schema": "enterprise",
      "code": "CIRCA_INTEGRATED_SERVICES"
    }
  }
};
