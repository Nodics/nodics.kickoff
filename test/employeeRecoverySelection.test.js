/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @override Extend the owner’s test scenarios with project-specific cases and retain the existing assertions.
 * @module nodics.kickoff/test/employeeRecoverySelection @description Checks actual independent Local recovery selection while preserving Framework qualification defaults and other deployments. @layer test @owner nodics.kickoff */
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadRuntime, activeModuleNames } = require('./helpers/configuration');
test('Local recovery is independent from registration enablement and qualification', () => {
    const onboarding = loadRuntime('platformServer', 'kickoffLocal', { NODICS_ENTERPRISE_ONBOARDING_ENABLED: 'true' });
    assert.equal(onboarding.profileEmployeeRecovery.enabled, false);
    assert.equal(onboarding.apiExposure.categories.profileEmployeeRecovery.enabled, false);
    const recovery = loadRuntime('platformServer', 'kickoffLocal', { NODICS_EMPLOYEE_RECOVERY_ENABLED: 'true' });
    assert.equal(recovery.profileEmployeeRecovery.enabled, true);
    assert.equal(recovery.apiExposure.categories.profileEmployeeRecovery.enabled, true);
    assert.equal(recovery.enterpriseManagement.registration.enabled, false);
    assert.equal(recovery.profileEmployeeRecovery.inventoryQualified, false);
    assert.equal(recovery.profileEmployeeRecovery.credentialWriteQualified, false);
    const review = loadRuntime('platformServer', 'kickoffLocal', { NODICS_IDENTITY_ASSESSMENT_ENABLED: 'true' });
    assert.equal(review.identityGovernance.migration.assessment.enabled, true);
    assert.equal(review.profileEmployeeRecovery.inventoryQualified, false);
    assert.equal(review.profileEmployeeRecovery.credentialWriteQualified, false);

    const other = loadRuntime('processServer', 'kickoffLocal', { NODICS_EMPLOYEE_RECOVERY_ENABLED: 'true' });
    assert.equal(other.profileEmployeeRecovery?.enabled, undefined);
    assert.equal(other.apiExposure.categories.profileEmployeeRecovery?.enabled, undefined);
});

test('Native tenant provisioning is shared with peers and remains independent of account entry and qualifications', () => {
    const variables = { NODICS_TENANT_PROVISIONING_ENABLED: 'true' };
    const native = require('../envs/kickoffLocal/config/properties');
    assert.equal(Object.hasOwn(native, 'profileTenantProvisioning'), false);
    assert.equal(native.profile?.tenantProvisioning, undefined);
    const exposed = properties => properties.apiExposure?.categories?.profileTenantProvisioning?.enabled === true;

    const p = loadRuntime('platformServer', 'kickoffLocal', variables);
    assert.equal(p.profile.tenantProvisioning.enabled, true);
    assert.equal(Object.hasOwn(p.profile.tenantProvisioning, 'allowInsecureLoopback'), false);
    assert.equal(exposed(p), true);
    assert.equal(activeModuleNames(p).includes('profile'), true);
    for (const peer of ['commerceServer', 'commerceStagedServer', 'processServer', 'wasteServer', 'wcmsOnlineServer', 'wcmsStagedServer']) {
        const properties = loadRuntime(peer, 'kickoffLocal', variables);
        assert.equal(properties.profile.tenantProvisioning.enabled, true, peer);
        assert.equal(Object.hasOwn(properties.profile.tenantProvisioning, 'allowInsecureLoopback'), false, peer);
        assert.equal(activeModuleNames(properties).includes('profile'), false, peer);
        assert.equal(exposed(properties), false, peer);
    }

    const unset = loadRuntime('processServer');
    const disabled = loadRuntime('platformServer', 'kickoffLocal', { NODICS_TENANT_PROVISIONING_ENABLED: 'false' });
    for (const properties of [unset, disabled]) {
        assert.equal(properties.profile.tenantProvisioning.enabled, false);
        assert.equal(exposed(properties), false);
    }
    assert.equal(p.enterpriseManagement.registration.enabled, false);
    assert.equal(p.profileEmployeeRecovery.enabled, false);
    assert.equal(p.profileEmployeeRecovery.inventoryQualified, false);
    assert.equal(p.profileEmployeeRecovery.credentialWriteQualified, false);
    const onboarding = loadRuntime('platformServer', 'kickoffLocal', { NODICS_ENTERPRISE_ONBOARDING_ENABLED: 'true' });
    assert.equal(onboarding.profile.tenantProvisioning.enabled, false);
    assert.equal(onboarding.apiExposure.categories.profileTenantProvisioning.enabled, false);
});
