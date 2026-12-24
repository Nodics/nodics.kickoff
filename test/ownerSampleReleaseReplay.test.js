/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @module nodics.kickoff/test/ownerSampleReleaseReplay
 * @description Checks the original Sample sources against their recorded manifests and compares current decisions and prices with their predecessors.
 * @owner nodics.kickoff
 * @layer test
 * @override Retain historical source and approved decision bytes when a later Sample changes its authoring format.
 */
"use strict";
const { ownerArtifact } = require('nodics.foundation/modules/nTooling/test/helpers/projectConfiguration');
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const { createHash } = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const test = require("node:test");
const { assertNoKickoffCoreData, frameworkRoot, reviewedReceiverApproval } = require("./helpers/configuration");
const approvals = require(ownerArtifact(frameworkRoot, 'auth', 'defaultRuntimeReceiverApprovalService'));

const root = path.resolve(__dirname, "..");
const archive = fs.readFileSync(path.join(__dirname, "evidence/owner-sample-replay/previous-release-zero.tar.gz"));
const digest = bytes => createHash("sha256").update(bytes).digest("hex");
assert.equal(digest(archive), "f723f5dfcb60629f99e2c20a6a7846012b21ca7e41f05edc15ea8b47b407673f");
const member = name => execFileSync("tar", ["-xOzf", "-", name], { input: archive });
const manifests = ["agora.apparel", "circa.ewaste", "kickoffCore"].map(owner => {
  const directory = "modules/" + owner + "/data/";
  return { directory, sections: JSON.parse(member(directory + "manifest.json")).sections };
});

test("no Kickoff owner publishes receiver approvals for new imports", () => {
  const modules = path.join(root, "modules");
  for (const module of fs.readdirSync(modules)) {
    const data = path.join(modules, module, "data");
    const manifest = path.join(data, "manifest.json");
    if (!fs.existsSync(manifest)) continue;
    assert.equal(fs.existsSync(path.join(data, "sample-v001", "approvals")), false, module);
    for (const section of Object.values(require(manifest).sections)) {
      assert.notEqual(section.installer, "RUNTIME_RECEIVER_APPROVALS");
      assert(!Object.keys(section.files || {}).some(key => key.endsWith("/runtimeReceiverApprovals.json")));
    }
  }
});

test("all original members of the 52 owner Samples reproduce the recorded SHA-256", () => {
  let sectionsChecked = 0, membersChecked = 0;
  for (const { directory, sections } of manifests) {
    for (const release of Object.values(sections)) {
      assert.equal(release.version, "0.0.0");
      for (const [key, hash] of Object.entries(release.files)) {
        assert.equal(digest(member(directory + key)), hash, key);
        membersChecked++;
      }
      sectionsChecked++;
    }
  }
  assert.equal(sectionsChecked, 52);
  assert.equal(membersChecked, 102);
});

test("all receiver Sample decisions preserve their signed entries, digests and exact tenants", () => {
  let files = 0, policies = 0, boundCallers = 0;
  const retiredBytes = fs.readFileSync(path.join(__dirname, "evidence/owner-sample-replay/retiredOperatorReleases.json"));
  assert.equal(digest(retiredBytes), "b2837f78000c02fd9027e391d3956a7d65f208d507ae9632e9e12edc3b481aff");
  const retired = JSON.parse(retiredBytes);
  const recovered = new Set();
  const publisherBytes = fs.readFileSync(path.join(__dirname, "evidence/owner-sample-replay/retiredPublishingReleases.json"));
  assert.equal(digest(publisherBytes), "7144f300d49bdb473bc8bbd54bdb1b7aeda00e3ab2ccc4e000bfd9de58fdb901");
  const publisher = JSON.parse(publisherBytes);
  const receiverPins = new Set();
  const previousPins = require('./evidence/owner-sample-replay/caller-placement-v3-checksums.json');
  const exactSource = require('./helpers/exactFixtureSource');
  for (const { directory, sections } of manifests) {
    const core = directory === "modules/kickoffCore/data/";
    if (core) assertNoKickoffCoreData();
    const shipping = core ? {} : require(path.join(root, directory, "manifest.json")).sections;
    for (const [section, release] of Object.entries(sections).filter(([,value]) => value.installer === "RUNTIME_RECEIVER_APPROVALS")) {
      const [key] = Object.keys(release.files);
      const original = JSON.parse(member(directory + key));
      let current;
      if (section === "platformEnterpriseOnboardingReceipt") {
        // Verify both historical formats from the frozen test archive alone.
        const { receiver, ...payload } = original;
        assert.ok(receiver.project && receiver.environment && receiver.server);
        current = { ...payload, contractVersion: 3 };
        assert.equal(digest(key + ":" + release.files[key]),
          "9d52c800489b7be9953b3050d4647ca80555ee5914737e7f8b478e1e1d3b383c");
        assert.equal(digest(key + ":" + digest(JSON.stringify(current, null, 2) + "\n")),
          "3ae068c01876d2f9c0ea424849bd034cc78070b27cdaead39f4ba0f2393de808");
        assert.equal(shipping[section], undefined);
        assert.equal(fs.existsSync(path.join(root, directory, key)), false);
      } else if (Object.hasOwn(publisher, section)) {
        const pin = publisher[section];
        const [[shared, hash]] = Object.entries(pin.section.files);
        assert.equal(pin.previousMember, key);
        assert.equal(pin.section.destinationRole, release.destinationRole);
        assert.equal(shipping[section], undefined);
        const file = path.join(root, directory, shared);
        assert.equal(fs.existsSync(file), false);
        assert.deepEqual(exactSource(path.join(root, directory, key), release.files[key]), member(directory + key));
        const bytes = exactSource(file, hash);
        assert.equal(digest(shared + ":" + digest(bytes)), pin.releaseChecksum);
        assert.throws(() => exactSource(file, "0".repeat(64)));
        current = JSON.parse(bytes);
        receiverPins.add(section);
      } else if (Object.hasOwn(retired, section)) {
        const pin = retired[section];
        const file = path.join(root, directory, key);
        assert.equal(directory, "modules/" + pin.moduleName + "/data/");
        assert.equal(pin.section.destinationRole, release.destinationRole);
        assert.equal(shipping[section], undefined);
        assert.equal(fs.existsSync(file), false);
        assert.deepEqual(exactSource(file, release.files[key]), member(directory + key));
        const bytes = exactSource(file, pin.section.files[key]);
        assert.equal(digest(key + ":" + digest(bytes)), pin.releaseChecksum);
        current = JSON.parse(bytes);
        recovered.add(section);
      } else if (section === "processWorkflowActionApprovals") {
        assert.equal(shipping[section], undefined);
        assert.equal(fs.existsSync(path.join(root, directory, key)), false);
        const evidence = path.join(__dirname, "evidence/owner-sample-replay");
        const pin = require(path.join(evidence, "workflowActionApprovalRelease.json"));
        const bytes = fs.readFileSync(path.join(evidence, "workflowActionApprovals.json"));
        assert.equal(digest(bytes), pin.section.files[key]);
        current = JSON.parse(bytes);
      } else {
        const liveRelease = shipping[section];
        const [liveKey] = Object.keys(liveRelease.files);
        current = JSON.parse(fs.readFileSync(path.join(root, directory, liveKey)));
      }
      let checked = current;
      if (current.contractVersion === 4) {
        const previous = JSON.parse(exactSource(path.join(root, directory, key), previousPins[key]));
        if (section === "storePlacementReceiverApprovals") {
          const entries = current.policies[0].entries;
          assert.deepEqual(entries.map(row => row.callerRole), ["COMMERCE_STAGED", "COMMERCE"]);
          const portable = previous.policies[0].entries.map(({ projectCode, environmentCode, serverCode, instanceCode,
            assignmentCode, ...scope }) => scope);
          assert.deepEqual(entries.map(({ callerRole, ...scope }) => scope), portable);
          assert.equal(current.policies[0].digest, previous.policies[0].digest);
          checked = { ...current, policies: [{ ...current.policies[0], entries: previous.policies[0].entries }] };
        } else checked = reviewedReceiverApproval(section);
        const { receiver, ...old } = original;
        assert.deepEqual(previous, { ...old, contractVersion: 3 });
        assert.deepEqual(checked, { ...previous, contractVersion: 4 });
        boundCallers += current.policies.flatMap(row => row.entries).filter(row => row.callerRole).length;
      } else if (current.contractVersion === 3) {
        const { receiver, ...businessDecision } = original;
        assert.deepEqual(current, { ...businessDecision, contractVersion: 3 });
        assert.ok(receiver.project && receiver.environment && receiver.server);
      } else {
        assert.deepEqual(current, original);
      }
      for (const policy of checked.policies) {
        if (policy.action === "ADOPT") assert.equal(approvals.digest(policy.entries), policy.digest);
        policies++;
      }
      files++;
    }
  }
  assert.equal(receiverPins.size, 6);
  assert.equal(recovered.size, 34);
  assert.equal(files, 42);
  assert.equal(policies, 73);
  assert.equal(boundCallers, 22);
});

test("six retired publisher selections retain both shared sources and all six preceding Release 0 receipts", () => {
  const directory = path.join(root, "modules/kickoffCore/data");
  assertNoKickoffCoreData();
  const previous = require("./evidence/owner-sample-replay/publish-enterprise-member-paths.json");
  assert.equal(Object.keys(previous).length, 6);
  const groups = new Map();
  for (const [code, original] of Object.entries(previous)) {
    const pin = require("./evidence/owner-sample-replay/retiredPublishingReleases.json")[code];
    const section = pin.section;
    assert.equal(pin.previousMember, original.path);
    const [[key, sha]] = Object.entries(section.files);
    assert.equal(section.destinationRole, original.destinationRole);
    assert.equal(section.selectionPolicy, "EXPLICIT");
    assert.equal(sha, original.sha256);
    const exact = require("./helpers/exactFixtureSource");
    const bytes = exact(path.join(directory, key), sha);
    assert.equal(digest(bytes), sha);
    assert.deepEqual(exact(path.join(directory, original.path), sha), bytes);
    assert.equal(digest(key + ":" + sha), pin.releaseChecksum);
    assert.equal(digest(Buffer.from(original.path + ":" + sha)), original.releaseChecksum);
    const roles = groups.get(key) || [];
    roles.push(section.destinationRole);
    groups.set(key, roles);
  }
  assert.equal(groups.size, 2);
  for (const roles of groups.values()) assert.deepEqual(roles.sort(), ["COMMERCE", "COMMERCE_STAGED", "WCMS_STAGED"]);
});

test("the five price books reconstruct every original row with its exact tenant and Enterprise", () => {
  let files = 0, rows = 0;
  for (const { directory, sections } of manifests) {
    for (const release of Object.values(sections)) {
      const keys = Object.keys(release.files);
      const key = keys.find(name => name.endsWith("PriceRowData.js"));
      if (!key) continue;
      const [bookKey, ...others] = keys.filter(name => name.endsWith("PriceBookData.js"));
      assert.ok(bookKey && others.length === 0);
      const books = Object.values(require(path.join(root, directory, bookKey)));
      const current = require(path.join(root, directory, key));
      const context = { module: { exports: {} } };
      vm.runInNewContext(member(directory + key).toString("utf8"), context, { timeout: 1000 });
      const historical = JSON.parse(JSON.stringify(context.module.exports));
      const original = key.endsWith("/agoraApparelPriceRowData.js")
        ? Object.fromEntries(Object.values(historical).map(row => [row.code, row])) : historical;
      assert.equal(Object.keys(original).length, Object.keys(historical).length);
      assert.deepEqual(Object.keys(current), Object.keys(original));
      for (const [id, row] of Object.entries(current)) {
        const matches = books.filter(book => book.code === row.priceBookCode);
        assert.equal(matches.length, 1);
        const [{ tenant, enterpriseCode }] = matches;
        assert.deepEqual({ tenant, enterpriseCode, ...row }, original[id], key + "/" + id);
        assert.equal(tenant, original[id].tenant);
        assert.equal(enterpriseCode, original[id].enterpriseCode);
        rows++;
      }
      files++;
    }
  }
  assert.equal(files, 5);
  assert.equal(rows, 108);
});


test("historical Circa identity and Pricing stage pins resolve from their exact retained sources", () => {
  const base = "modules/circa.ewaste/";
  const evidence = path.join(root, base, "test/evidence/setup-observation");
  const original = fs.readFileSync(path.join(evidence, "circa-native-reviewed-revision-28.json"));
  assert.equal(digest(original), "3a4212ef191d22a0a71495a012d26973782856582b2a4a9fca6a9eee20103f97");
  const plan = JSON.parse(original);
  const archives = ["revision-26-review-overlay.tar.gz", "revision-25-source-replay.tar.gz"].map(name => {
    const file = path.join(evidence, "history", name);
    const paths = new Set(execFileSync("tar", ["-tzf", file], { encoding: "utf8", maxBuffer: 8 * 1024 * 1024 })
      .trim().split("\n"));
    return { file, paths };
  });
  const reader = require(ownerArtifact(frameworkRoot, 'import', 'defaultDataReleaseService'));
  const identity = new Set(["circa.ewaste:profile", "circa.ewaste:operations"]);
  const prices = new Set(["circa.ewaste:commerce", "circa.ewaste:circaGreenPerksOutletCommerce",
    "circa.ewaste:circaLoopCycleOutletCommerce", "circa.ewaste:circaRenewWorksOutletCommerce"]);
  let verified = 0;
  for (const stage of plan.stages) {
    if (!identity.has(stage.code) && !prices.has(stage.code)) continue;
    const hashes = {};
    for (const name of stage.release.declaredFiles) {
      const key = base + "data/" + name;
      if (prices.has(stage.code)) {
        hashes[name] = digest(member(key));
      } else {
        const pathInArchive = "nodics.kickoff/" + key;
        const source = archives.find(archive => archive.paths.has(pathInArchive));
        assert.ok(source, name);
        hashes[name] = digest(execFileSync("tar", ["-xOzf", source.file, pathInArchive]));
      }
    }
    assert.equal(reader.releaseFileChecksum(hashes, stage.release.prerequisites), stage.release.checksum, stage.code);
    verified++;
  }
  assert.equal(verified, 6);
});
