/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";

/**
 * @module circa.ewaste/data/sample-v001/profile/records/circaCustomerData
 * @description Supplies explicit local Circa sample customer records.
 * @owner circa.ewaste
 * @layer data
 * @override A separately reviewed owner release can supply replacement records for this selection and its original destination.
 */
module.exports = {
  record0: {
    code: "circa-customer",
    loginId: "customer@circa.local",
    ownerId: "customer@circa.local",
    ownerType: "customer",
    name: {
      firstName: "Circa",
      lastName: "Customer",
    },
    password: {
      password: "CircaDemo!2026",
      confirmPassword: "CircaDemo!2026",
      loginId: "customer@circa.local",
    },
    metadata: {
      sample: true,
      applicationCode: "CIRCA_EWASTE",
    },
    principalType: "customer",
    userGroups: ["customerUserGroup"],
    active: true,
  },
  record1: {
    code: "circa-seller",
    loginId: "seller@circa.local",
    ownerId: "seller@circa.local",
    ownerType: "customer",
    name: {
      firstName: "Maya",
      lastName: "Green",
    },
    password: {
      password: "CircaDemo!2026",
      confirmPassword: "CircaDemo!2026",
      loginId: "seller@circa.local",
    },
    metadata: {
      sample: true,
      applicationCode: "CIRCA_EWASTE",
    },
    principalType: "customer",
    userGroups: ["customerUserGroup"],
    active: true,
  },
  record2: {
    code: "circa-recipient",
    loginId: "recipient@circa.local",
    ownerId: "recipient@circa.local",
    ownerType: "customer",
    name: {
      firstName: "Sam",
      lastName: "Circa",
    },
    password: {
      password: "CircaDemo!2026",
      confirmPassword: "CircaDemo!2026",
      loginId: "recipient@circa.local",
    },
    metadata: {
      sample: true,
      applicationCode: "CIRCA_EWASTE",
    },
    principalType: "customer",
    userGroups: ["customerUserGroup"],
    active: true,
  },
};
