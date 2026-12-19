import { Injectable, NotFoundException } from '@nestjs/common';
import { UsersService } from '@/features/users/users.service';
import { CompaniesService } from '@/features/companies/companies.service';
import { CompanyMembersService } from '@/features/company-members/company-members.service';
import { ApplicationsService } from '@/features/applications/applications.service';
import { WorkerProfilesService } from '@/features/worker-profiles/worker-profiles.service';
import { SubscriptionsService } from '@/features/billing/services/subscriptions.service';
import { hasMatchingEntitlement } from '@/features/plans/domain/matching-entitlement';
import { CompanyMemberStatus } from '@/features/company-members/domain/company-member-status.enum';
import {
  MessageAccessPort,
  MessagingUser,
} from '../application/ports/message-access.port';

@Injectable()
export class MessageAccessAdapter implements MessageAccessPort {
  constructor(
    private readonly users: UsersService,
    private readonly companies: CompaniesService,
    private readonly members: CompanyMembersService,
    private readonly applications: ApplicationsService,
    private readonly profiles: WorkerProfilesService,
    private readonly subscriptions: SubscriptionsService,
  ) {}

  async findMessagingUser(userId: string): Promise<MessagingUser | null> {
    const user = await this.users.findById(userId);
    if (!user || user.isBanned) return null;
    return { id: user.id, userType: user.userType };
  }

  async companyExists(companyId: string): Promise<boolean> {
    try {
      await this.companies.getCompanyById(companyId);
      return true;
    } catch (error) {
      if (error instanceof NotFoundException) return false;
      throw error;
    }
  }

  async hasActiveCompanyMember(
    userId: string,
    companyId: string,
  ): Promise<boolean> {
    const member = await this.members.checkMembership(userId, companyId);
    return member?.status === CompanyMemberStatus.ACTIVE;
  }

  async getSender(userId: string) {
    const user = await this.users.findById(userId);
    // Projection only: access tokens intentionally remain valid until expiry after a ban.
    return user
      ? {
          id: user.id,
          firstName: user.firstName,
          lastName: user.lastName,
          avatarURL: user.avatarURL ?? null,
          userType: user.userType,
        }
      : null;
  }

  async canInitiateCompanyContact(companyId: string, candidateId: string) {
    const hasApplication = await this.applications.hasCompanyApplication(
      companyId,
      candidateId,
    );
    if (hasApplication) return true;

    const plan = await this.subscriptions.getCompanyPlan(companyId);
    return (
      hasMatchingEntitlement(plan.id) &&
      (await this.profiles.isSearchableByUserId(candidateId))
    );
  }
}
