/* Nodics. Copyright (c) 2026. Governed by the root LICENSE. */
"use strict";
/** @module kickoffCore/data/sample-v001/commsDedicatedTemplate3VersionData @description Uses the immutable Process template selection in one tenant. @owner kickoffCore @layer data */
const tenants = require("./commsDedicatedTenants");
const selected = require("./commsProcessTemplateVersionData");

module.exports = Object.fromEntries(
  Object.entries(selected).map(([key, row]) => [key, { ...row, tenant: tenants[3] }]),
);
