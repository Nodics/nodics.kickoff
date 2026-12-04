/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

'use strict';

/**
 * @module circa.ewaste/data/sample-v001/waste-policy/records/eWasteCategoryData
 * @description Complete explicitly selected Circa demo policy records.
 * @owner circa.ewaste
 * @layer data
 * @override A separately reviewed owner release can supply replacement records for this selection and its original destination.
 */
module.exports = {
    "record0": {
        "code": "MOBILE_DEVICE",
        "familyCode": "ELECTRONICS",
        "name": {
            "en": "Circa Mobile Device"
        },
        "itemTypeCodes": [
            "MOBILE_PHONE",
            "SMARTPHONE",
            "FEATURE_PHONE"
        ],
        "materialTypeCodes": [
            "LITHIUM_BATTERY",
            "CIRCUIT_BOARD",
            "PLASTIC_CASING",
            "GLASS_SCREEN"
        ],
        "evidencePolicyCode": "EWASTE_STANDARD_PHOTO",
        "impactProfileCode": "CIRCA_VERIFIED_DEVICE_RECOVERY",
        "hazardFlags": [],
        "status": "ACTIVE",
        "revision": 2,
        "active": true
    },
    "record1": {
        "code": "LAPTOP_COMPUTER",
        "familyCode": "ELECTRONICS",
        "name": {
            "en": "Laptop Computer"
        },
        "itemTypeCodes": [
            "LAPTOP"
        ],
        "materialTypeCodes": [
            "LITHIUM_BATTERY",
            "CIRCUIT_BOARD",
            "ALUMINUM",
            "PLASTIC_CASING"
        ],
        "evidencePolicyCode": "EWASTE_STANDARD_PHOTO",
        "impactProfileCode": "CIRCA_EWASTE_ESTIMATE",
        "hazardFlags": [],
        "status": "ACTIVE",
        "revision": 1,
        "active": true
    },
    "record2": {
        "code": "TABLET",
        "familyCode": "ELECTRONICS",
        "name": {
            "en": "Tablet"
        },
        "itemTypeCodes": [
            "TABLET_DEVICE"
        ],
        "materialTypeCodes": [
            "LITHIUM_BATTERY",
            "CIRCUIT_BOARD",
            "GLASS_SCREEN",
            "PLASTIC_CASING"
        ],
        "evidencePolicyCode": "EWASTE_STANDARD_PHOTO",
        "impactProfileCode": "CIRCA_EWASTE_ESTIMATE",
        "hazardFlags": [],
        "status": "ACTIVE",
        "revision": 1,
        "active": true
    },
    "record3": {
        "code": "DESKTOP_COMPUTER",
        "familyCode": "ELECTRONICS",
        "name": {
            "en": "Desktop Computer"
        },
        "itemTypeCodes": [
            "DESKTOP_TOWER"
        ],
        "materialTypeCodes": [
            "CIRCUIT_BOARD",
            "COPPER",
            "ALUMINUM",
            "PLASTIC_CASING"
        ],
        "evidencePolicyCode": "EWASTE_STANDARD_PHOTO",
        "impactProfileCode": "CIRCA_EWASTE_ESTIMATE",
        "hazardFlags": [],
        "status": "ACTIVE",
        "revision": 1,
        "active": true
    },
    "record4": {
        "code": "MONITOR_DISPLAY",
        "familyCode": "ELECTRONICS",
        "name": {
            "en": "Monitor Or Display"
        },
        "itemTypeCodes": [
            "COMPUTER_MONITOR"
        ],
        "materialTypeCodes": [
            "GLASS_SCREEN",
            "CIRCUIT_BOARD",
            "PLASTIC_CASING"
        ],
        "evidencePolicyCode": "EWASTE_STANDARD_PHOTO",
        "impactProfileCode": "CIRCA_EWASTE_ESTIMATE",
        "hazardFlags": [],
        "status": "ACTIVE",
        "revision": 1,
        "active": true
    },
    "record5": {
        "code": "CABLE_CHARGER",
        "familyCode": "ELECTRONICS",
        "name": {
            "en": "Cable Or Charger"
        },
        "itemTypeCodes": [
            "CHARGER",
            "CABLE",
            "EARPHONES"
        ],
        "materialTypeCodes": [
            "COPPER",
            "PLASTIC_CASING"
        ],
        "evidencePolicyCode": "EWASTE_STANDARD_PHOTO",
        "impactProfileCode": "CIRCA_EWASTE_ESTIMATE",
        "hazardFlags": [],
        "status": "ACTIVE",
        "revision": 1,
        "active": true
    },
    "record6": {
        "code": "SMALL_APPLIANCE",
        "familyCode": "ELECTRONICS",
        "name": {
            "en": "Small Appliance"
        },
        "itemTypeCodes": [
            "SMALL_HOME_APPLIANCE"
        ],
        "materialTypeCodes": [
            "CIRCUIT_BOARD",
            "COPPER",
            "ALUMINUM",
            "PLASTIC_CASING"
        ],
        "evidencePolicyCode": "EWASTE_STANDARD_PHOTO",
        "impactProfileCode": "CIRCA_EWASTE_ESTIMATE",
        "hazardFlags": [],
        "status": "ACTIVE",
        "revision": 1,
        "active": true
    },
    "record7": {
        "code": "LITHIUM_BATTERY",
        "familyCode": "BATTERY",
        "name": {
            "en": "Lithium Battery"
        },
        "itemTypeCodes": [
            "LOOSE_LITHIUM_BATTERY"
        ],
        "materialTypeCodes": [
            "LITHIUM_BATTERY"
        ],
        "evidencePolicyCode": "EWASTE_BATTERY_PHOTO",
        "impactProfileCode": "CIRCA_EWASTE_ESTIMATE",
        "hazardFlags": [
            "BATTERY_HANDLING"
        ],
        "status": "ACTIVE",
        "revision": 1,
        "active": true
    },
    "record8": {
        "code": "POWER_BANK",
        "familyCode": "BATTERY",
        "name": {
            "en": "Power Bank"
        },
        "itemTypeCodes": [
            "POWER_BANK_DEVICE"
        ],
        "materialTypeCodes": [
            "LITHIUM_BATTERY",
            "CIRCUIT_BOARD",
            "PLASTIC_CASING"
        ],
        "evidencePolicyCode": "EWASTE_BATTERY_PHOTO",
        "impactProfileCode": "CIRCA_EWASTE_ESTIMATE",
        "hazardFlags": [
            "BATTERY_HANDLING"
        ],
        "status": "ACTIVE",
        "revision": 1,
        "active": true
    },
    "record9": {
        "code": "MIXED_ELECTRONICS",
        "familyCode": "ELECTRONICS",
        "name": {
            "en": "Mixed Electronics"
        },
        "itemTypeCodes": [
            "UNKNOWN_ELECTRONIC_ITEM"
        ],
        "materialTypeCodes": [
            "MIXED_ELECTRONIC_MATERIAL"
        ],
        "evidencePolicyCode": "EWASTE_STANDARD_PHOTO",
        "impactProfileCode": "CIRCA_EWASTE_ESTIMATE",
        "hazardFlags": [],
        "status": "ACTIVE",
        "revision": 1,
        "active": true
    },
    "circa_CIRCA_MIX": {
        "code": "CIRCA_MIX",
        "familyCode": "ELECTRONICS",
        "name": {
            "en": "MIX"
        },
        "itemTypeCodes": [
            "CIRCA_MIX_ITEM"
        ],
        "materialTypeCodes": [],
        "evidencePolicyCode": "EWASTE_STANDARD_PHOTO",
        "impactProfileCode": "CIRCA_EWASTE_ESTIMATE",
        "hazardFlags": [],
        "status": "ACTIVE",
        "revision": 1,
        "metadata": {
            "sample": true,
            "legacySourceId": "65e59b21f7fca7a601db7def",
            "specialistOnly": false
        },
        "active": true
    },
    "circa_CIRCA_LARGE_HOUSEHOLD_APPLIANCES": {
        "code": "CIRCA_LARGE_HOUSEHOLD_APPLIANCES",
        "familyCode": "ELECTRONICS",
        "name": {
            "en": "Large household appliances"
        },
        "itemTypeCodes": [
            "CIRCA_LARGE_HOUSEHOLD_APPLIANCES_ITEM"
        ],
        "materialTypeCodes": [],
        "evidencePolicyCode": "EWASTE_STANDARD_PHOTO",
        "impactProfileCode": "CIRCA_EWASTE_ESTIMATE",
        "hazardFlags": [],
        "status": "ACTIVE",
        "revision": 1,
        "metadata": {
            "sample": true,
            "legacySourceId": "65e84c8169e3e3f6e733b985",
            "specialistOnly": false
        },
        "active": true
    },
    "circa_CIRCA_SMALL_HOUSEHOLD_APPLIANCES": {
        "code": "CIRCA_SMALL_HOUSEHOLD_APPLIANCES",
        "familyCode": "ELECTRONICS",
        "name": {
            "en": "Small household appliances"
        },
        "itemTypeCodes": [
            "CIRCA_SMALL_HOUSEHOLD_APPLIANCES_ITEM"
        ],
        "materialTypeCodes": [],
        "evidencePolicyCode": "EWASTE_STANDARD_PHOTO",
        "impactProfileCode": "CIRCA_EWASTE_ESTIMATE",
        "hazardFlags": [],
        "status": "ACTIVE",
        "revision": 1,
        "metadata": {
            "sample": true,
            "legacySourceId": "65e84e9f2e10eef7409c47c8",
            "specialistOnly": false
        },
        "active": true
    },
    "circa_CIRCA_IT_EQUIPMENT_INCLUDING_MONITORS": {
        "code": "CIRCA_IT_EQUIPMENT_INCLUDING_MONITORS",
        "familyCode": "ELECTRONICS",
        "name": {
            "en": "IT equipment, including monitors"
        },
        "itemTypeCodes": [
            "CIRCA_IT_EQUIPMENT_INCLUDING_MONITORS_ITEM"
        ],
        "materialTypeCodes": [],
        "evidencePolicyCode": "EWASTE_STANDARD_PHOTO",
        "impactProfileCode": "CIRCA_EWASTE_ESTIMATE",
        "hazardFlags": [],
        "status": "ACTIVE",
        "revision": 1,
        "metadata": {
            "sample": true,
            "legacySourceId": "65e8518e2e10eef7409c482d",
            "specialistOnly": false
        },
        "active": true
    },
    "circa_CIRCA_CONSUMER_ELECTRONICS_INCLUDING_TELEVISIONS": {
        "code": "CIRCA_CONSUMER_ELECTRONICS_INCLUDING_TELEVISIONS",
        "familyCode": "ELECTRONICS",
        "name": {
            "en": "Consumer electronics, including televisions"
        },
        "itemTypeCodes": [
            "CIRCA_CONSUMER_ELECTRONICS_INCLUDING_TELEVISIONS_ITEM"
        ],
        "materialTypeCodes": [],
        "evidencePolicyCode": "EWASTE_STANDARD_PHOTO",
        "impactProfileCode": "CIRCA_EWASTE_ESTIMATE",
        "hazardFlags": [],
        "status": "ACTIVE",
        "revision": 1,
        "metadata": {
            "sample": true,
            "legacySourceId": "65e853992e10eef7409c48bb",
            "specialistOnly": false
        },
        "active": true
    },
    "circa_CIRCA_LAMPS_AND_LUMINAIRES": {
        "code": "CIRCA_LAMPS_AND_LUMINAIRES",
        "familyCode": "ELECTRONICS",
        "name": {
            "en": "Lamps and luminaires"
        },
        "itemTypeCodes": [
            "CIRCA_LAMPS_AND_LUMINAIRES_ITEM"
        ],
        "materialTypeCodes": [],
        "evidencePolicyCode": "EWASTE_STANDARD_PHOTO",
        "impactProfileCode": "CIRCA_EWASTE_ESTIMATE",
        "hazardFlags": [
            "SPECIALIST_REVIEW"
        ],
        "status": "ACTIVE",
        "revision": 1,
        "metadata": {
            "sample": true,
            "legacySourceId": "65e855e82e10eef7409c493b",
            "specialistOnly": true
        },
        "active": true
    },
    "circa_CIRCA_TOYS": {
        "code": "CIRCA_TOYS",
        "familyCode": "ELECTRONICS",
        "name": {
            "en": "Toys"
        },
        "itemTypeCodes": [
            "CIRCA_TOYS_ITEM"
        ],
        "materialTypeCodes": [],
        "evidencePolicyCode": "EWASTE_STANDARD_PHOTO",
        "impactProfileCode": "CIRCA_EWASTE_ESTIMATE",
        "hazardFlags": [],
        "status": "ACTIVE",
        "revision": 1,
        "metadata": {
            "sample": true,
            "legacySourceId": "65e85cf72e10eef7409c4edd",
            "specialistOnly": false
        },
        "active": true
    },
    "circa_CIRCA_TOOLS": {
        "code": "CIRCA_TOOLS",
        "familyCode": "ELECTRONICS",
        "name": {
            "en": "Tools"
        },
        "itemTypeCodes": [
            "CIRCA_TOOLS_ITEM"
        ],
        "materialTypeCodes": [],
        "evidencePolicyCode": "EWASTE_STANDARD_PHOTO",
        "impactProfileCode": "CIRCA_EWASTE_ESTIMATE",
        "hazardFlags": [],
        "status": "ACTIVE",
        "revision": 1,
        "metadata": {
            "sample": true,
            "legacySourceId": "65e85e4c2e10eef7409c4f12",
            "specialistOnly": false
        },
        "active": true
    },
    "circa_CIRCA_MEDICAL_DEVICES": {
        "code": "CIRCA_MEDICAL_DEVICES",
        "familyCode": "ELECTRONICS",
        "name": {
            "en": "Medical devices"
        },
        "itemTypeCodes": [
            "CIRCA_MEDICAL_DEVICES_ITEM"
        ],
        "materialTypeCodes": [],
        "evidencePolicyCode": "EWASTE_STANDARD_PHOTO",
        "impactProfileCode": "CIRCA_EWASTE_ESTIMATE",
        "hazardFlags": [
            "SPECIALIST_REVIEW"
        ],
        "status": "ACTIVE",
        "revision": 1,
        "metadata": {
            "sample": true,
            "legacySourceId": "65e860282e10eef7409c4f78",
            "specialistOnly": true
        },
        "active": true
    },
    "circa_CIRCA_MONITORING_AND_CONTROL_INSTRUMENTS": {
        "code": "CIRCA_MONITORING_AND_CONTROL_INSTRUMENTS",
        "familyCode": "ELECTRONICS",
        "name": {
            "en": "Monitoring and control instruments"
        },
        "itemTypeCodes": [
            "CIRCA_MONITORING_AND_CONTROL_INSTRUMENTS_ITEM"
        ],
        "materialTypeCodes": [],
        "evidencePolicyCode": "EWASTE_STANDARD_PHOTO",
        "impactProfileCode": "CIRCA_EWASTE_ESTIMATE",
        "hazardFlags": [],
        "status": "ACTIVE",
        "revision": 1,
        "metadata": {
            "sample": true,
            "legacySourceId": "65e872802e10eef7409c50d6",
            "specialistOnly": false
        },
        "active": true
    },
    "circa_CIRCA_AUTOMATIC_DISPENSERS": {
        "code": "CIRCA_AUTOMATIC_DISPENSERS",
        "familyCode": "ELECTRONICS",
        "name": {
            "en": "Automatic dispensers"
        },
        "itemTypeCodes": [
            "CIRCA_AUTOMATIC_DISPENSERS_ITEM"
        ],
        "materialTypeCodes": [],
        "evidencePolicyCode": "EWASTE_STANDARD_PHOTO",
        "impactProfileCode": "CIRCA_EWASTE_ESTIMATE",
        "hazardFlags": [],
        "status": "ACTIVE",
        "revision": 1,
        "metadata": {
            "sample": true,
            "legacySourceId": "65e873b92e10eef7409c50e1",
            "specialistOnly": false
        },
        "active": true
    },
    "circa_CIRCA_BATTERIES_PORTABLE": {
        "code": "CIRCA_BATTERIES_PORTABLE",
        "familyCode": "ELECTRONICS",
        "name": {
            "en": "Batteries portable"
        },
        "itemTypeCodes": [
            "CIRCA_BATTERIES_PORTABLE_ITEM"
        ],
        "materialTypeCodes": [],
        "evidencePolicyCode": "EWASTE_STANDARD_PHOTO",
        "impactProfileCode": "CIRCA_EWASTE_ESTIMATE",
        "hazardFlags": [
            "SPECIALIST_REVIEW"
        ],
        "status": "ACTIVE",
        "revision": 1,
        "metadata": {
            "sample": true,
            "legacySourceId": "65e8747d2e10eef7409c50ec",
            "specialistOnly": true
        },
        "active": true
    },
    "circa_CIRCA_BATTERIES_CARS": {
        "code": "CIRCA_BATTERIES_CARS",
        "familyCode": "ELECTRONICS",
        "name": {
            "en": "Batteries cars"
        },
        "itemTypeCodes": [
            "CIRCA_BATTERIES_CARS_ITEM"
        ],
        "materialTypeCodes": [],
        "evidencePolicyCode": "EWASTE_STANDARD_PHOTO",
        "impactProfileCode": "CIRCA_EWASTE_ESTIMATE",
        "hazardFlags": [
            "SPECIALIST_REVIEW"
        ],
        "status": "ACTIVE",
        "revision": 1,
        "metadata": {
            "sample": true,
            "legacySourceId": "65e874e22e10eef7409c50f7",
            "specialistOnly": true
        },
        "active": true
    },
    "circa_CIRCA_BATTERIES_INDUSTRIAL": {
        "code": "CIRCA_BATTERIES_INDUSTRIAL",
        "familyCode": "ELECTRONICS",
        "name": {
            "en": "Batteries industrial"
        },
        "itemTypeCodes": [
            "CIRCA_BATTERIES_INDUSTRIAL_ITEM"
        ],
        "materialTypeCodes": [],
        "evidencePolicyCode": "EWASTE_STANDARD_PHOTO",
        "impactProfileCode": "CIRCA_EWASTE_ESTIMATE",
        "hazardFlags": [
            "SPECIALIST_REVIEW"
        ],
        "status": "ACTIVE",
        "revision": 1,
        "metadata": {
            "sample": true,
            "legacySourceId": "65e875702e10eef7409c5102",
            "specialistOnly": true
        },
        "active": true
    },
    "circa_SMART_HOME_DEVICE": {
        "code": "SMART_HOME_DEVICE",
        "familyCode": "ELECTRONICS",
        "name": {
            "en": "Smart Home Device"
        },
        "itemTypeCodes": [
            "UNKNOWN_ELECTRONIC_ITEM"
        ],
        "materialTypeCodes": [
            "CIRCUIT_BOARD",
            "COPPER",
            "PLASTIC_CASING"
        ],
        "evidencePolicyCode": "EWASTE_STANDARD_PHOTO",
        "impactProfileCode": "CIRCA_VERIFIED_DEVICE_RECOVERY",
        "hazardFlags": [],
        "status": "ACTIVE",
        "revision": 1,
        "active": true
    }
};
