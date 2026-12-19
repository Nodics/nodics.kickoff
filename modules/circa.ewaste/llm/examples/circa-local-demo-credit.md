# Circa Local Demo Credits

The separate `circa.ewaste:circaLocalDemoCredit` sample contribution defines one
7,645 POINTS instruction for the original `circa-customer` sample wallet. This
provides the reviewed 38-coupon batch with 7,763 total spendable POINTS when the
original 118 POINTS remain intact. It is not campaign budget, cash, carbon,
replenishment, real merchant funding or a customer production policy.

| Source | Value |
| --- | --- |
| Original receipt source | `data/sample-v001`, `0.0.1` |
| Current source inventory | [Owner manifest](../../data/manifest.json), `0.0.0` |
| Pack selection | Explicit, environment-portable, destination Loyalty; execution remains separately enabled and qualified |
| Instruction | `CIRCA_LOCAL_DEMO_BUYER_POINTS` |
| Review reference | `CIRCA_LOCAL_DEMO_POINT_CREDIT_20261009` |
| Expected original state | 118 available/earned, zero other counters, revision 0 |
| Posting | One atomic EARN through Loyalty, retaining original release identity |

That original instruction is installed historical evidence and is never replayed.
The later revision-86 instruction and its approval are evidence only in
`test/evidence/owner-sample-replay/owner-settings` at the project root.
They must never be selected when setting up a new wallet.

The operational Loyalty Wallet receiver checks the selected deployment, signed
tenant and Enterprise, release version and checksum, instruction and approval
reference against the current Wallet approval record. Fresh Circa setup selects the original
revision-0 credit. A counter or revision mismatch must refuse the instruction without writes.
Source preparation does not claim a live import.

The original `circa.ewaste:loyalty` sample source and its installed receipt remain
unchanged. Select the new contribution through normal Axis/nImport preparation;
do not reimport the wallet snapshot or call reward-earnings as a manual top-up.
Native `kickoffLocal` selects the source on Commerce, which hosts Loyalty Wallet.
Another deployment requires its own exact owner approval before posting. The signed
GREENPERKS_ONLINE human operator must independently hold `loyalty.sampleCredit.apply`.
For fresh setup, select `loyaltyWallet:specialAccessGroups` before
`loyaltyWallet:specialAccessRoles`, and `import:specialAccessGroups` before
`import:specialAccessRoles`, through their PLATFORM Init releases. These existing
implementing owners supply the reusable definitions and pinned prerequisites.
Then explicitly select `circa.ewaste:circaLocalDemoCreditStaffAssignment`, sample
0.0.0 under `sample-v001`, environment-portable and REFERENCE/RETAIN. Its sole
instruction adds roles `LOYALTY_SAMPLE_CREDIT` and `IMPORT_SAMPLE_OPERATOR`, with
groups `loyaltySampleCreditUserGroup` and `importSampleOperatorUserGroup`, to the
original `circa-online-administrator` / `online.administrator@circa.local` /
`GREENPERKS_ONLINE` human through Profile's
`DefaultEmployeeService.addReferenceGroupsAll`. No role vocabulary or permission
definitions belong in Circa properties or a Circa role pack. Resolve current
owner release versions/checksums from their manifests, not old handoff descriptors.
Runtime service grants cannot replace this human membership.

The additive owner retains existing groups, credentials, metadata and scopes,
checks the original enterprise and uses the current groups/security stamp in its
CAS. Never replay `operations` or save an employee snapshot to install this role.
After normal session refresh, verify the genuine original human. Fresh historical
setup may validate/install the unchanged `circaLocalDemoCredit` only against its
original 118 available/earned and revision-0 guard. Never retarget the original credit. The original descriptors,
hashes and preparation order in
`test/evidence/circa-bounded-human-role-source-handoff-2026-10-09.json` are sealed
historical evidence, including retired Circa role selections. Preserve those bytes
and installed receipts; they are not current import instructions. Existing
installations require separately reviewed Profile reconciliation, never replay of
the original credit or employee snapshots. This source contract does not claim
an installed role, credited wallet or native acceptance.

The canonical owner contract is
`loyaltyWallet/llm/contracts/sample-credit-admission.md`. A source manifest or
passing unit test does not qualify native persistence. If the native provider
cannot execute a fail-closed multi-record transaction, import must refuse without
crediting the wallet. Preserve the selected instruction on recovery; never issue
another successor merely because a response or client checkpoint is missing.

Execute any quantity-one asset purchase/refund float before the coupon-spending
batch. The unused coupon refund returns its original POINTS before ITEM cases.
ITEM delivery remains explicitly simulated and already-redeemed benefit reversal
remains disabled. Neither this credit nor a setup READY state proves checkout,
redemption, refund, seller settlement or real delivery acceptance.
