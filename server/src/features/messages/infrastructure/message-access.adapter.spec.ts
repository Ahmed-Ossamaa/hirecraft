import { MessageAccessAdapter } from './message-access.adapter';
import { UsersService } from '@/features/users/users.service';
import { CompaniesService } from '@/features/companies/companies.service';
import { CompanyMembersService } from '@/features/company-members/company-members.service';
import { ApplicationsService } from '@/features/applications/applications.service';
import { WorkerProfilesService } from '@/features/worker-profiles/worker-profiles.service';
import { SubscriptionsService } from '@/features/billing/services/subscriptions.service';
import { PlanId } from '@/features/plans/domain/plan-id.enum';

describe('MessageAccessAdapter owning-service eligibility', () => {
  const applications = { hasCompanyApplication: jest.fn() };
  const profiles = { isSearchableByUserId: jest.fn() };
  const subscriptions = { getCompanyPlan: jest.fn() };
  const users = { findById: jest.fn() };
  const adapter = new MessageAccessAdapter(
    users as unknown as UsersService,
    {} as CompaniesService,
    {} as CompanyMembersService,
    applications as unknown as ApplicationsService,
    profiles as unknown as WorkerProfilesService,
    subscriptions as unknown as SubscriptionsService,
  );
  beforeEach(() => {
    jest.resetAllMocks();
    applications.hasCompanyApplication.mockResolvedValue(false);
    profiles.isSearchableByUserId.mockResolvedValue(true);
  });

  it('permits applicants without requiring a matching subscription', async () => {
    applications.hasCompanyApplication.mockResolvedValue(true);
    expect(
      await adapter.canInitiateCompanyContact('company', 'candidate'),
    ).toBe(true);
    expect(subscriptions.getCompanyPlan).not.toHaveBeenCalled();
    expect(profiles.isSearchableByUserId).not.toHaveBeenCalled();
  });

  it.each([
    PlanId.PRO_MONTHLY,
    PlanId.PRO_YEARLY,
    PlanId.ENTERPRISE_MONTHLY,
    PlanId.ENTERPRISE_YEARLY,
  ])(
    'uses the effective %s plan and owning searchable-profile policy',
    async (id) => {
      subscriptions.getCompanyPlan.mockResolvedValue({ id });
      expect(
        await adapter.canInitiateCompanyContact('company', 'candidate'),
      ).toBe(true);
      expect(subscriptions.getCompanyPlan).toHaveBeenCalledWith('company');
      expect(profiles.isSearchableByUserId).toHaveBeenCalledWith('candidate');
    },
  );

  it('denies a downgrade and does not query profile eligibility unnecessarily', async () => {
    subscriptions.getCompanyPlan.mockResolvedValue({
      id: PlanId.STARTER_MONTHLY,
    });
    expect(
      await adapter.canInitiateCompanyContact('company', 'candidate'),
    ).toBe(false);
    expect(profiles.isSearchableByUserId).not.toHaveBeenCalled();
  });

  it('denies an unsearchable technician despite a matching entitlement', async () => {
    subscriptions.getCompanyPlan.mockResolvedValue({ id: PlanId.PRO_MONTHLY });
    profiles.isSearchableByUserId.mockResolvedValue(false);
    expect(
      await adapter.canInitiateCompanyContact('company', 'candidate'),
    ).toBe(false);
  });

  it('does not treat sender projection as a second banned-user gate', async () => {
    users.findById.mockResolvedValue({
      id: 'sender',
      firstName: 'A',
      lastName: 'B',
      userType: 'CANDIDATE',
      isBanned: true,
    });
    expect(await adapter.getSender('sender')).toMatchObject({
      id: 'sender',
      firstName: 'A',
    });
    expect(await adapter.findMessagingUser('sender')).toBeNull();
  });
});
