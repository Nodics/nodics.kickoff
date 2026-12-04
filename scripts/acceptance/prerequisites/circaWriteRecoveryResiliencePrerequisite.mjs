/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @override Extend the owning command through its supported project inputs and preserve the documented output contract.
 * @module scripts/acceptance/prerequisites/circaWriteRecoveryResiliencePrerequisite
 * @description Refuses Circa E17 until at least two real owner commands expose the nTooling write-recovery contract.
 * @layer test
 * @owner nodics.kickoff
 */
import path from "node:path";
import { pathToFileURL } from "node:url";
export const CIRCA_WRITE_RECOVERY_SELECTION = "scripts/acceptance/fixtures/circa-write-recovery-resilience.json";

/** Source preflight delegates to the canonical planner. Only execution can qualify fault/reconciliation receipts. */
export async function inspectCircaWriteRecoveryResiliencePrerequisite({ projectRoot, frameworkRoot }, operation = {}) {
  const owner = await import(pathToFileURL(path.join(frameworkRoot,
    "nodics.foundation/modules/nTooling/src/service/project/defaultWriteRecoveryResilienceAcceptanceService.mjs")).href);
  return owner.inspectWriteRecoverySelection({ projectRoot, selectionPath: CIRCA_WRITE_RECOVERY_SELECTION,
    approvedOperations: operation.approvedOperations || [], runId: "circa-source-preflight", environment: "kickoffLocal" });
}
