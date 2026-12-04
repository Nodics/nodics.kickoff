/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @override Extend the owning command through its supported project inputs and preserve the documented output contract.
 * @module scripts/acceptance/prerequisites/circaDigitalBundlePublicationPrerequisite
 * @description Verifies that a Circa Digital bundle-publication selection references existing project source records.
 * @layer test
 * @owner nodics.kickoff
 */
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

const require = createRequire(import.meta.url);
const acceptanceName = "circaDigitalBundlePublication";

/** Selects Circa's declared opening assets; nTooling/nImport own contained source and checksum inspection. */
export function circaOwnerSourceRecordIndex(projectRoot, frameworkRoot = require("nodics.foundation/modules/nTooling/src/service/project/defaultProjectRuntimeStartService").resolveFrameworkRoot(projectRoot, process.env)) {
  const source = require(path.join(frameworkRoot, "nodics.foundation/modules/nTooling/src/service/project/defaultProjectDataManifestService"));
  const snapshot = source.readReleasePayloads(path.join(projectRoot, "modules/circa.ewaste"), "waste-opening-assets");
  const records = new Map();
  if (snapshot.release.installer !== "WASTE_OPENING_ASSETS" || snapshot.release.owningDomain !== "wasteCore")
    throw new Error("CIRCA_CERTIFICATE_SOURCE_OWNER_REQUIRED");
  const opening = require(path.join(frameworkRoot,
    "nodics.waste/modules/wasteCore/src/service/defaultWasteOpeningSampleContributionService"));
  const assetFile = opening.declaredSchemaFile(snapshot.release.declaredFiles, "wasteAsset");
  if (!assetFile || !Object.hasOwn(snapshot.records, assetFile))
    throw new Error("CIRCA_CERTIFICATE_SOURCE_OWNER_REQUIRED");
  for (const row of Object.values(snapshot.records[assetFile])) {
    if (typeof row?.code === "string") records.set(`wasteCore:wasteAsset:${row.code}`, Object.freeze({ module: "wasteCore", schema: "wasteAsset", code: row.code }));
  }
  return records;
}

/**
 * Refuses Digital publication until the project profile is owner-valid and every
 * selected certificate/carbon component exists in Circa's governed source.
 */
export async function inspectCircaDigitalBundlePublicationPrerequisite({ projectRoot, frameworkRoot, configuration }) {
  const records = circaOwnerSourceRecordIndex(projectRoot, frameworkRoot);
  const certificateRecords = [...records.values()].filter(record =>
    record.module === "wasteCore" && record.schema === "wasteAsset");
  const realizedCarbonRecords = [...records.values()].filter(record =>
    record.module === "wasteCarbon" && record.schema === "wasteCarbonLot");
  const { readProjectEnvironmentConfiguration, projectRuntimeAcceptanceContext } = await import(pathToFileURL(path.join(frameworkRoot,
    "nodics.foundation/modules/nTooling/src/service/project/defaultProjectEnvironmentConfigurationService.mjs")).href);
  const deployment = configuration ?? readProjectEnvironmentConfiguration(projectRoot, "kickoffLocal");
  const receiver = projectRuntimeAcceptanceContext(projectRoot, deployment, { role: "COMMERCE" });
  const selection = receiver.acceptance[acceptanceName];
  const evidence = Object.freeze({
    acceptanceName,
    profilePresent: Boolean(selection),
    certificateRecordCount: certificateRecords.length,
    realizedCarbonRecordCount: realizedCarbonRecords.length,
  });

  if (!selection) {
    return Object.freeze({ ready: false, reasonCode: "CIRCA_DIGITAL_BUNDLE_PUBLICATION_PROFILE_REQUIRED", evidence });
  }

  const ownerModule = await import(pathToFileURL(path.join(
    frameworkRoot,
    "nodics.commerce/modules/digitalCommerce/modules/digitalCore/src/service/acceptance/defaultDigitalBundlePublicationAcceptanceService.mjs",
  )).href);
  try {
    ownerModule.validateDigitalBundlePublicationManifest({
      maximumComponents: receiver.properties.digitalCore?.bundles?.maximumComponents,
      selection,
    });
  } catch (error) {
    return Object.freeze({ ready: false, reasonCode: error?.code || "CIRCA_DIGITAL_BUNDLE_PUBLICATION_PROFILE_INVALID", evidence });
  }

  for (const component of selection.manifest.components) {
    const key = `${component.reference.module}:${component.reference.schema}:${component.reference.code}`;
    if (!records.has(key)) {
      return Object.freeze({
        ready: false,
        reasonCode: component.kind === "REALIZED_CARBON"
          ? "CIRCA_REALIZED_CARBON_OWNER_RECORD_REQUIRED"
          : "CIRCA_CERTIFICATE_OWNER_RECORD_REQUIRED",
        evidence,
      });
    }
  }
  return Object.freeze({ ready: true, reasonCode: null, evidence });
}
