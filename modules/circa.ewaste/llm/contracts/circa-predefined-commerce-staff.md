# Predefined Circa Commerce Staff

Demo responsibilities are explicit release data, not acceptance-owned runtime
wiring. Role definitions remain Profile-owned. Actual Circa employee identity,
enterprise association and outlet selections remain customer/application data.
Neither release data nor setup selection grants deployment credentials, seller
consent, budgets, financial approval or qualification.

## Forward Explicit Release

`circa.ewaste:circaCommerceStaffAssignments` is a distinct sample-v001/0.0.0
REFERENCE release for Platform with EXPLICIT selection and RETAIN removal. Its
environment scope is `ALL`. Profile still requires the original active employees,
matching Enterprises and independently authorised group changes. The assignment
contains role and group references only.
The release owns its staff-access header and assignment records. Revision 30
includes **ten employee assignments** across seven Enterprises. All seven
administrators receive the five participant roles for their own cart, checkout,
lifecycle actions, Order reads and bidding. The table shows the additional
responsibilities. The three operators receive only the merchant role from this
release. [Assignment records](../../data/sample-v001/staff-access/records/circaCommerceStaffAssignmentData.js)

| Employee | Enterprise | Additional roles for administrators, or sole operator role |
| --- | --- | --- |
| circa-online-administrator | GREENPERKS_ONLINE | `COMMERCE_SETUP_PUBLISHER`, `COMMERCE_AXIS_REFUND_REVIEWER` |
| circa-retail-administrator | GREENPERKS_RETAIL | `COMMERCE_SETUP_PUBLISHER`, `COMMERCE_COUPON_ISSUER`, `PROMOTION_EDIT` |
| circa-repair-administrator | RENEWWORKS_REPAIR_REUSE | `COMMERCE_SETUP_PUBLISHER`, `COMMERCE_COUPON_ISSUER`, `PROMOTION_EDIT` |
| circa-recycling-administrator | LOOPCYCLE_RECYCLING | `COMMERCE_SETUP_PUBLISHER`, `COMMERCE_COUPON_ISSUER`, `PROMOTION_EDIT` |
| circa-integrated-administrator | CIRCA_INTEGRATED_SERVICES | Five participant roles only |
| circa-logistics-administrator | LOOPLINK_LOGISTICS | Five participant roles only |
| circa-group-administrator | GREENPERKS_GROUP | Five participant roles only |
| circa-retail-operator | GREENPERKS_RETAIL | `MERCHANT_OPERATOR` |
| circa-repair-operator | RENEWWORKS_REPAIR_REUSE | `MERCHANT_OPERATOR` |
| circa-recycling-operator | LOOPCYCLE_RECYCLING | `MERCHANT_OPERATOR` |

Publishers receive `commerceSetupPublisherUserGroup` and the separately released
`commercePublicationStarterUserGroup`. The three issuers additionally receive
`commerceCouponIssuerUserGroup` and `promotionBusinessEditUserGroup`. The three
merchant operators receive `commerceMerchantUserGroup` from this release.
The marketplace does not receive coupon issuance. All assignments pin both
original employee code and loginId, exact enterprise, `roleCodes` and expected
`groupCodes`. Source data contains no credentials, employee snapshots, activation,
authVersion values, administrative groups, runtime grants or scope replacements.
Only the marketplace administrator adds commerceAxisRefundReviewerUserGroup,
whose canonical group supplies refund/return review and execution plus bounded
Axis shell/dashboard/bootstrap access, without administrator ancestry or Profile
assignment powers. It operates under the original GREENPERKS_ONLINE enterprise,
not a substituted customer session or foreign merchant authority.

## Staff preparation in revision 30

BackOffice owns the reviewed preparation. Axis exposes its stages and nImport
validates each selected release and its prerequisites. The ordinal positions
below identify entries in the sealed plan. An operator can use the existing
installation receipts to see which prerequisites still need adoption.
[Revision 30](../../test/evidence/setup-observation/circa-native-reviewed-revision-30.json)

| Plan position | Platform release and effect |
| --- | --- |
| 8–10 | Product, Promotion and Order contribute their access groups. |
| 11 | `circa.ewaste:circaMerchantOutletAccess@0.0.0` selects four direct Store permissions for retail cafe/bistro, repair and recycling. |
| 50 | `circa.ewaste:operations@0.0.0` supplies the demo employees and their operational references. Profile handles private first-use credentials for each employee. Preserve existing credentials on reuse. |
| 51–52 | Digital and Loyalty supply their enterprise participation access releases at version `0.0.0`. |
| 72 | `publish:accessGroups@0.0.0` contributes the publication-starter group. |
| 77 | `circa.ewaste:circaCommerceStaffAssignments@0.0.0` adds the selected groups to existing employees through Profile. Refresh the affected sessions after an actual group change. |

The BackOffice preparation recipe assigns order 11 to the outlet grant, 90 to the
two enterprise participation definitions, 95 to operations and 100 to the
staff assignment. Those ordering values govern preparation. The positions in
the table let an operator find the original evidence in revision 30.

Owner group and role releases prepare the referenced vocabulary. Seller consent,
budgets, publication approvals and issuance each require their own authorized
operator and owner records.

The same predefined role/outlet selections are visible for an existing installed
demo, but installed CURRENT dependencies are not reimported. Select only missing
forward sections. Do not replay old employee/password data to adopt new roles.
Previously adopted groups are verified as current with no write or stamp bump.
Fresh setup must not require manual group wiring outside these owner selections.

## Required Profile Owner Operation

The immutable header invokes DefaultEmployeeService.addReferenceGroupsAll via
normal nImport's schema-service handoff. The Profile implementation and focused
governance/stamp/dispatch tests are present; its rebuilt runtime must be selected
before installation. Missing owner implementation is a blocker, never permission to fall
back to saveAll, direct database mutation or an acceptance-side role assignment.
The required operation contract is:

- Validate a bounded exact five-field instruction set: code, loginId,
  enterpriseCode, roleCodes, groupCodes. No arbitrary update body or credential
  fields; repeated identities and duplicate groups reject before writes.
- Resolve the selected roleCodes through Profile's current enterprise access
  persisted role vocabulary and require exact owner-declared groupCodes. No administrative
  role class, runtime-admin or administrator group may be added.
- Read every target through the generated Employee owner using fresh,
  non-recursive exact code/login lookup, rejecting missing/ambiguous/inactive,
  service or externally bound identities. Verify the retained enterprise
  association and its independently current active Enterprise master.
- Verify all required groups are active through the real group owner before
  any mutation. Complete the batch preflight before the first update.
- Preserve the exact original group ordering and append only missing reviewed
  group codes. Already-present assignments are no-ops, not replacements.
- Use normal generated Employee.update with a plain userGroups-only model and
  an exact code/login/current-groups CAS plus current security stamp (including
  an explicit absent-stamp predicate for legacy records). Never overwrite a
  concurrent group or credential edit, retry blindly or manufacture a stamp.
- Retain generated principal/group governance and security-stamp invalidation
  hooks. Require exact acknowledged single-match update and authoritative
  readback of the resulting union, original identity and credential reference.
- Return bounded code-only acknowledgements. Partial/uncertain outcomes fail;
  preserve installed import evidence and resume the original release only after
  owner inspection. Replays may verify an already completed group union without
  another effect. Never roll back a user's original groups to compensate.

This owner operation is not a public new API or a replacement authorization
system. nImport retains release selection, version/checksum history and import
authority; generated Profile mutations retain their normal administrative access.
Release data never enables onboarding or installed qualification flags.

## Validation

`node --test modules/circa.ewaste/test/circaCommerceStaffAssignments.test.js
modules/circa.ewaste/test/circaMerchantOutletAccess.test.js` checks exact source
identities, role composition, outlet joins, source hashes and absence of broad
permissions/credentials. Profile owns the additive operation's actual CAS,
governance, replay, denial and credential-preservation tests. Passing data tests
does not mean that missing runtime owner code or required setup stages are ready.

### Source verification

The role fixture reads the selected observation through the module's existing plan reference and verifies its digest. It compares the role-stage scope with the retained revision 25 and resolves prerequisites against the current manifests. The graph checks preparation order and direct staff assignments. Live registration status, receiver grants and first-login results still require owner evidence.
