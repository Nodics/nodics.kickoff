/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

'use strict';

/**
 * @module circa.ewaste/data/sample-v001/waste-policy/records/eWasteItemTypeData
 * @description Complete explicitly selected Circa demo policy records.
 * @owner circa.ewaste
 * @layer data
 * @override A separately reviewed owner release can supply replacement records for this selection and its original destination.
 */
module.exports = {
    "record0": {
        "code": "MOBILE_PHONE",
        "categoryCode": "MOBILE_DEVICE",
        "name": {
            "en": "Mobile Phone"
        },
        "requiresBrand": true,
        "requiresModel": true,
        "requiresSerial": false,
        "requiresWeight": false,
        "requiresQuantity": true,
        "allowedConditionGrades": [
            "WORKING",
            "REUSABLE",
            "REPAIRABLE",
            "PARTS_ONLY",
            "RECYCLABLE",
            "DAMAGED",
            "HAZARDOUS",
            "UNKNOWN"
        ],
        "evidencePolicyCode": "EWASTE_STANDARD_PHOTO",
        "impactProfileCode": "CIRCA_EWASTE_ESTIMATE",
        "status": "ACTIVE",
        "revision": 1,
        "active": true
    },
    "record1": {
        "code": "SMARTPHONE",
        "categoryCode": "MOBILE_DEVICE",
        "name": {
            "en": "Smartphone"
        },
        "requiresBrand": true,
        "requiresModel": true,
        "requiresSerial": false,
        "requiresWeight": false,
        "requiresQuantity": true,
        "allowedConditionGrades": [
            "WORKING",
            "REUSABLE",
            "REPAIRABLE",
            "PARTS_ONLY",
            "RECYCLABLE",
            "DAMAGED",
            "HAZARDOUS",
            "UNKNOWN"
        ],
        "evidencePolicyCode": "EWASTE_STANDARD_PHOTO",
        "impactProfileCode": "CIRCA_EWASTE_ESTIMATE",
        "status": "ACTIVE",
        "revision": 1,
        "active": true
    },
    "record2": {
        "code": "FEATURE_PHONE",
        "categoryCode": "MOBILE_DEVICE",
        "name": {
            "en": "Feature Phone"
        },
        "requiresBrand": true,
        "requiresModel": false,
        "requiresSerial": false,
        "requiresWeight": false,
        "requiresQuantity": true,
        "allowedConditionGrades": [
            "WORKING",
            "REUSABLE",
            "REPAIRABLE",
            "PARTS_ONLY",
            "RECYCLABLE",
            "DAMAGED",
            "HAZARDOUS",
            "UNKNOWN"
        ],
        "evidencePolicyCode": "EWASTE_STANDARD_PHOTO",
        "impactProfileCode": "CIRCA_EWASTE_ESTIMATE",
        "status": "ACTIVE",
        "revision": 1,
        "active": true
    },
    "record3": {
        "code": "LAPTOP",
        "categoryCode": "LAPTOP_COMPUTER",
        "name": {
            "en": "Laptop"
        },
        "requiresBrand": true,
        "requiresModel": true,
        "requiresSerial": false,
        "requiresWeight": true,
        "requiresQuantity": true,
        "allowedConditionGrades": [
            "WORKING",
            "REUSABLE",
            "REPAIRABLE",
            "PARTS_ONLY",
            "RECYCLABLE",
            "DAMAGED",
            "HAZARDOUS",
            "UNKNOWN"
        ],
        "evidencePolicyCode": "EWASTE_STANDARD_PHOTO",
        "impactProfileCode": "CIRCA_EWASTE_ESTIMATE",
        "status": "ACTIVE",
        "revision": 1,
        "active": true
    },
    "record4": {
        "code": "TABLET_DEVICE",
        "categoryCode": "TABLET",
        "name": {
            "en": "Tablet Device"
        },
        "requiresBrand": true,
        "requiresModel": true,
        "requiresSerial": false,
        "requiresWeight": false,
        "requiresQuantity": true,
        "allowedConditionGrades": [
            "WORKING",
            "REUSABLE",
            "REPAIRABLE",
            "PARTS_ONLY",
            "RECYCLABLE",
            "DAMAGED",
            "HAZARDOUS",
            "UNKNOWN"
        ],
        "evidencePolicyCode": "EWASTE_STANDARD_PHOTO",
        "impactProfileCode": "CIRCA_EWASTE_ESTIMATE",
        "status": "ACTIVE",
        "revision": 1,
        "active": true
    },
    "record5": {
        "code": "DESKTOP_TOWER",
        "categoryCode": "DESKTOP_COMPUTER",
        "name": {
            "en": "Desktop Tower"
        },
        "requiresBrand": true,
        "requiresModel": false,
        "requiresSerial": false,
        "requiresWeight": true,
        "requiresQuantity": true,
        "allowedConditionGrades": [
            "WORKING",
            "REUSABLE",
            "REPAIRABLE",
            "PARTS_ONLY",
            "RECYCLABLE",
            "DAMAGED",
            "HAZARDOUS",
            "UNKNOWN"
        ],
        "evidencePolicyCode": "EWASTE_STANDARD_PHOTO",
        "impactProfileCode": "CIRCA_EWASTE_ESTIMATE",
        "status": "ACTIVE",
        "revision": 1,
        "active": true
    },
    "record6": {
        "code": "COMPUTER_MONITOR",
        "categoryCode": "MONITOR_DISPLAY",
        "name": {
            "en": "Computer Monitor"
        },
        "requiresBrand": true,
        "requiresModel": false,
        "requiresSerial": false,
        "requiresWeight": true,
        "requiresQuantity": true,
        "allowedConditionGrades": [
            "WORKING",
            "REUSABLE",
            "REPAIRABLE",
            "PARTS_ONLY",
            "RECYCLABLE",
            "DAMAGED",
            "HAZARDOUS",
            "UNKNOWN"
        ],
        "evidencePolicyCode": "EWASTE_STANDARD_PHOTO",
        "impactProfileCode": "CIRCA_EWASTE_ESTIMATE",
        "status": "ACTIVE",
        "revision": 1,
        "active": true
    },
    "record7": {
        "code": "CHARGER",
        "categoryCode": "CABLE_CHARGER",
        "name": {
            "en": "Charger"
        },
        "requiresBrand": false,
        "requiresModel": false,
        "requiresSerial": false,
        "requiresWeight": false,
        "requiresQuantity": true,
        "allowedConditionGrades": [
            "WORKING",
            "REUSABLE",
            "REPAIRABLE",
            "PARTS_ONLY",
            "RECYCLABLE",
            "DAMAGED",
            "HAZARDOUS",
            "UNKNOWN"
        ],
        "evidencePolicyCode": "EWASTE_STANDARD_PHOTO",
        "impactProfileCode": "CIRCA_EWASTE_ESTIMATE",
        "status": "ACTIVE",
        "revision": 1,
        "active": true
    },
    "record8": {
        "code": "CABLE",
        "categoryCode": "CABLE_CHARGER",
        "name": {
            "en": "Cable"
        },
        "requiresBrand": false,
        "requiresModel": false,
        "requiresSerial": false,
        "requiresWeight": false,
        "requiresQuantity": true,
        "allowedConditionGrades": [
            "WORKING",
            "REUSABLE",
            "REPAIRABLE",
            "PARTS_ONLY",
            "RECYCLABLE",
            "DAMAGED",
            "HAZARDOUS",
            "UNKNOWN"
        ],
        "evidencePolicyCode": "EWASTE_STANDARD_PHOTO",
        "impactProfileCode": "CIRCA_EWASTE_ESTIMATE",
        "status": "ACTIVE",
        "revision": 1,
        "active": true
    },
    "record9": {
        "code": "EARPHONES",
        "categoryCode": "CABLE_CHARGER",
        "name": {
            "en": "Earphones"
        },
        "requiresBrand": false,
        "requiresModel": false,
        "requiresSerial": false,
        "requiresWeight": false,
        "requiresQuantity": true,
        "allowedConditionGrades": [
            "WORKING",
            "REUSABLE",
            "REPAIRABLE",
            "PARTS_ONLY",
            "RECYCLABLE",
            "DAMAGED",
            "HAZARDOUS",
            "UNKNOWN"
        ],
        "evidencePolicyCode": "EWASTE_STANDARD_PHOTO",
        "impactProfileCode": "CIRCA_EWASTE_ESTIMATE",
        "status": "ACTIVE",
        "revision": 1,
        "active": true
    },
    "record10": {
        "code": "POWER_BANK_DEVICE",
        "categoryCode": "POWER_BANK",
        "name": {
            "en": "Power Bank Device"
        },
        "requiresBrand": false,
        "requiresModel": false,
        "requiresSerial": false,
        "requiresWeight": false,
        "requiresQuantity": true,
        "allowedConditionGrades": [
            "WORKING",
            "REUSABLE",
            "REPAIRABLE",
            "PARTS_ONLY",
            "RECYCLABLE",
            "DAMAGED",
            "HAZARDOUS",
            "UNKNOWN"
        ],
        "evidencePolicyCode": "EWASTE_BATTERY_PHOTO",
        "impactProfileCode": "CIRCA_EWASTE_ESTIMATE",
        "status": "ACTIVE",
        "revision": 1,
        "active": true
    },
    "record11": {
        "code": "LOOSE_LITHIUM_BATTERY",
        "categoryCode": "LITHIUM_BATTERY",
        "name": {
            "en": "Loose Lithium Battery"
        },
        "requiresBrand": false,
        "requiresModel": false,
        "requiresSerial": false,
        "requiresWeight": false,
        "requiresQuantity": true,
        "allowedConditionGrades": [
            "DAMAGED",
            "HAZARDOUS",
            "UNKNOWN",
            "RECYCLABLE"
        ],
        "evidencePolicyCode": "EWASTE_BATTERY_PHOTO",
        "impactProfileCode": "CIRCA_EWASTE_ESTIMATE",
        "status": "ACTIVE",
        "revision": 1,
        "active": true
    },
    "record12": {
        "code": "SMALL_HOME_APPLIANCE",
        "categoryCode": "SMALL_APPLIANCE",
        "name": {
            "en": "Small Home Appliance"
        },
        "requiresBrand": false,
        "requiresModel": false,
        "requiresSerial": false,
        "requiresWeight": true,
        "requiresQuantity": true,
        "allowedConditionGrades": [
            "WORKING",
            "REUSABLE",
            "REPAIRABLE",
            "PARTS_ONLY",
            "RECYCLABLE",
            "DAMAGED",
            "HAZARDOUS",
            "UNKNOWN"
        ],
        "evidencePolicyCode": "EWASTE_STANDARD_PHOTO",
        "impactProfileCode": "CIRCA_EWASTE_ESTIMATE",
        "status": "ACTIVE",
        "revision": 1,
        "active": true
    },
    "record13": {
        "code": "UNKNOWN_ELECTRONIC_ITEM",
        "categoryCode": "MIXED_ELECTRONICS",
        "name": {
            "en": "Unknown Electronic Item"
        },
        "requiresBrand": false,
        "requiresModel": false,
        "requiresSerial": false,
        "requiresWeight": false,
        "requiresQuantity": true,
        "allowedConditionGrades": [
            "WORKING",
            "REUSABLE",
            "REPAIRABLE",
            "PARTS_ONLY",
            "RECYCLABLE",
            "DAMAGED",
            "HAZARDOUS",
            "UNKNOWN"
        ],
        "evidencePolicyCode": "EWASTE_STANDARD_PHOTO",
        "impactProfileCode": "CIRCA_EWASTE_ESTIMATE",
        "status": "ACTIVE",
        "revision": 1,
        "active": true
    },
    "circa_CIRCA_MIX_ITEM": {
        "code": "CIRCA_MIX_ITEM",
        "categoryCode": "CIRCA_MIX",
        "name": {
            "en": "MIX item"
        },
        "requiresWeight": true,
        "requiresQuantity": true,
        "allowedConditionGrades": [
            "WORKING",
            "REPAIRABLE",
            "RECYCLABLE",
            "DAMAGED",
            "UNKNOWN"
        ],
        "evidencePolicyCode": "EWASTE_STANDARD_PHOTO",
        "impactProfileCode": "CIRCA_EWASTE_ESTIMATE",
        "status": "ACTIVE",
        "revision": 1,
        "metadata": {
            "sample": true
        },
        "active": true
    },
    "circa_CIRCA_LARGE_HOUSEHOLD_APPLIANCES_ITEM": {
        "code": "CIRCA_LARGE_HOUSEHOLD_APPLIANCES_ITEM",
        "categoryCode": "CIRCA_LARGE_HOUSEHOLD_APPLIANCES",
        "name": {
            "en": "Large household appliances item"
        },
        "requiresWeight": true,
        "requiresQuantity": true,
        "allowedConditionGrades": [
            "WORKING",
            "REPAIRABLE",
            "RECYCLABLE",
            "DAMAGED",
            "UNKNOWN"
        ],
        "evidencePolicyCode": "EWASTE_STANDARD_PHOTO",
        "impactProfileCode": "CIRCA_EWASTE_ESTIMATE",
        "status": "ACTIVE",
        "revision": 1,
        "metadata": {
            "sample": true
        },
        "active": true
    },
    "circa_CIRCA_SMALL_HOUSEHOLD_APPLIANCES_ITEM": {
        "code": "CIRCA_SMALL_HOUSEHOLD_APPLIANCES_ITEM",
        "categoryCode": "CIRCA_SMALL_HOUSEHOLD_APPLIANCES",
        "name": {
            "en": "Small household appliances item"
        },
        "requiresWeight": true,
        "requiresQuantity": true,
        "allowedConditionGrades": [
            "WORKING",
            "REPAIRABLE",
            "RECYCLABLE",
            "DAMAGED",
            "UNKNOWN"
        ],
        "evidencePolicyCode": "EWASTE_STANDARD_PHOTO",
        "impactProfileCode": "CIRCA_EWASTE_ESTIMATE",
        "status": "ACTIVE",
        "revision": 1,
        "metadata": {
            "sample": true
        },
        "active": true
    },
    "circa_CIRCA_IT_EQUIPMENT_INCLUDING_MONITORS_ITEM": {
        "code": "CIRCA_IT_EQUIPMENT_INCLUDING_MONITORS_ITEM",
        "categoryCode": "CIRCA_IT_EQUIPMENT_INCLUDING_MONITORS",
        "name": {
            "en": "IT equipment, including monitors item"
        },
        "requiresWeight": true,
        "requiresQuantity": true,
        "allowedConditionGrades": [
            "WORKING",
            "REPAIRABLE",
            "RECYCLABLE",
            "DAMAGED",
            "UNKNOWN"
        ],
        "evidencePolicyCode": "EWASTE_STANDARD_PHOTO",
        "impactProfileCode": "CIRCA_EWASTE_ESTIMATE",
        "status": "ACTIVE",
        "revision": 1,
        "metadata": {
            "sample": true
        },
        "active": true
    },
    "circa_CIRCA_CONSUMER_ELECTRONICS_INCLUDING_TELEVISIONS_ITEM": {
        "code": "CIRCA_CONSUMER_ELECTRONICS_INCLUDING_TELEVISIONS_ITEM",
        "categoryCode": "CIRCA_CONSUMER_ELECTRONICS_INCLUDING_TELEVISIONS",
        "name": {
            "en": "Consumer electronics, including televisions item"
        },
        "requiresWeight": true,
        "requiresQuantity": true,
        "allowedConditionGrades": [
            "WORKING",
            "REPAIRABLE",
            "RECYCLABLE",
            "DAMAGED",
            "UNKNOWN"
        ],
        "evidencePolicyCode": "EWASTE_STANDARD_PHOTO",
        "impactProfileCode": "CIRCA_EWASTE_ESTIMATE",
        "status": "ACTIVE",
        "revision": 1,
        "metadata": {
            "sample": true
        },
        "active": true
    },
    "circa_CIRCA_LAMPS_AND_LUMINAIRES_ITEM": {
        "code": "CIRCA_LAMPS_AND_LUMINAIRES_ITEM",
        "categoryCode": "CIRCA_LAMPS_AND_LUMINAIRES",
        "name": {
            "en": "Lamps and luminaires item"
        },
        "requiresWeight": true,
        "requiresQuantity": true,
        "allowedConditionGrades": [
            "WORKING",
            "REPAIRABLE",
            "RECYCLABLE",
            "DAMAGED",
            "UNKNOWN"
        ],
        "evidencePolicyCode": "EWASTE_STANDARD_PHOTO",
        "impactProfileCode": "CIRCA_EWASTE_ESTIMATE",
        "status": "ACTIVE",
        "revision": 1,
        "metadata": {
            "sample": true
        },
        "active": true
    },
    "circa_CIRCA_TOYS_ITEM": {
        "code": "CIRCA_TOYS_ITEM",
        "categoryCode": "CIRCA_TOYS",
        "name": {
            "en": "Toys item"
        },
        "requiresWeight": true,
        "requiresQuantity": true,
        "allowedConditionGrades": [
            "WORKING",
            "REPAIRABLE",
            "RECYCLABLE",
            "DAMAGED",
            "UNKNOWN"
        ],
        "evidencePolicyCode": "EWASTE_STANDARD_PHOTO",
        "impactProfileCode": "CIRCA_EWASTE_ESTIMATE",
        "status": "ACTIVE",
        "revision": 1,
        "metadata": {
            "sample": true
        },
        "active": true
    },
    "circa_CIRCA_TOOLS_ITEM": {
        "code": "CIRCA_TOOLS_ITEM",
        "categoryCode": "CIRCA_TOOLS",
        "name": {
            "en": "Tools item"
        },
        "requiresWeight": true,
        "requiresQuantity": true,
        "allowedConditionGrades": [
            "WORKING",
            "REPAIRABLE",
            "RECYCLABLE",
            "DAMAGED",
            "UNKNOWN"
        ],
        "evidencePolicyCode": "EWASTE_STANDARD_PHOTO",
        "impactProfileCode": "CIRCA_EWASTE_ESTIMATE",
        "status": "ACTIVE",
        "revision": 1,
        "metadata": {
            "sample": true
        },
        "active": true
    },
    "circa_CIRCA_MEDICAL_DEVICES_ITEM": {
        "code": "CIRCA_MEDICAL_DEVICES_ITEM",
        "categoryCode": "CIRCA_MEDICAL_DEVICES",
        "name": {
            "en": "Medical devices item"
        },
        "requiresWeight": true,
        "requiresQuantity": true,
        "allowedConditionGrades": [
            "WORKING",
            "REPAIRABLE",
            "RECYCLABLE",
            "DAMAGED",
            "UNKNOWN"
        ],
        "evidencePolicyCode": "EWASTE_STANDARD_PHOTO",
        "impactProfileCode": "CIRCA_EWASTE_ESTIMATE",
        "status": "ACTIVE",
        "revision": 1,
        "metadata": {
            "sample": true
        },
        "active": true
    },
    "circa_CIRCA_MONITORING_AND_CONTROL_INSTRUMENTS_ITEM": {
        "code": "CIRCA_MONITORING_AND_CONTROL_INSTRUMENTS_ITEM",
        "categoryCode": "CIRCA_MONITORING_AND_CONTROL_INSTRUMENTS",
        "name": {
            "en": "Monitoring and control instruments item"
        },
        "requiresWeight": true,
        "requiresQuantity": true,
        "allowedConditionGrades": [
            "WORKING",
            "REPAIRABLE",
            "RECYCLABLE",
            "DAMAGED",
            "UNKNOWN"
        ],
        "evidencePolicyCode": "EWASTE_STANDARD_PHOTO",
        "impactProfileCode": "CIRCA_EWASTE_ESTIMATE",
        "status": "ACTIVE",
        "revision": 1,
        "metadata": {
            "sample": true
        },
        "active": true
    },
    "circa_CIRCA_AUTOMATIC_DISPENSERS_ITEM": {
        "code": "CIRCA_AUTOMATIC_DISPENSERS_ITEM",
        "categoryCode": "CIRCA_AUTOMATIC_DISPENSERS",
        "name": {
            "en": "Automatic dispensers item"
        },
        "requiresWeight": true,
        "requiresQuantity": true,
        "allowedConditionGrades": [
            "WORKING",
            "REPAIRABLE",
            "RECYCLABLE",
            "DAMAGED",
            "UNKNOWN"
        ],
        "evidencePolicyCode": "EWASTE_STANDARD_PHOTO",
        "impactProfileCode": "CIRCA_EWASTE_ESTIMATE",
        "status": "ACTIVE",
        "revision": 1,
        "metadata": {
            "sample": true
        },
        "active": true
    },
    "circa_CIRCA_BATTERIES_PORTABLE_ITEM": {
        "code": "CIRCA_BATTERIES_PORTABLE_ITEM",
        "categoryCode": "CIRCA_BATTERIES_PORTABLE",
        "name": {
            "en": "Batteries portable item"
        },
        "requiresWeight": true,
        "requiresQuantity": true,
        "allowedConditionGrades": [
            "WORKING",
            "REPAIRABLE",
            "RECYCLABLE",
            "DAMAGED",
            "UNKNOWN"
        ],
        "evidencePolicyCode": "EWASTE_STANDARD_PHOTO",
        "impactProfileCode": "CIRCA_EWASTE_ESTIMATE",
        "status": "ACTIVE",
        "revision": 1,
        "metadata": {
            "sample": true
        },
        "active": true
    },
    "circa_CIRCA_BATTERIES_CARS_ITEM": {
        "code": "CIRCA_BATTERIES_CARS_ITEM",
        "categoryCode": "CIRCA_BATTERIES_CARS",
        "name": {
            "en": "Batteries cars item"
        },
        "requiresWeight": true,
        "requiresQuantity": true,
        "allowedConditionGrades": [
            "WORKING",
            "REPAIRABLE",
            "RECYCLABLE",
            "DAMAGED",
            "UNKNOWN"
        ],
        "evidencePolicyCode": "EWASTE_STANDARD_PHOTO",
        "impactProfileCode": "CIRCA_EWASTE_ESTIMATE",
        "status": "ACTIVE",
        "revision": 1,
        "metadata": {
            "sample": true
        },
        "active": true
    },
    "circa_CIRCA_BATTERIES_INDUSTRIAL_ITEM": {
        "code": "CIRCA_BATTERIES_INDUSTRIAL_ITEM",
        "categoryCode": "CIRCA_BATTERIES_INDUSTRIAL",
        "name": {
            "en": "Batteries industrial item"
        },
        "requiresWeight": true,
        "requiresQuantity": true,
        "allowedConditionGrades": [
            "WORKING",
            "REPAIRABLE",
            "RECYCLABLE",
            "DAMAGED",
            "UNKNOWN"
        ],
        "evidencePolicyCode": "EWASTE_STANDARD_PHOTO",
        "impactProfileCode": "CIRCA_EWASTE_ESTIMATE",
        "status": "ACTIVE",
        "revision": 1,
        "metadata": {
            "sample": true
        },
        "active": true
    }
};
