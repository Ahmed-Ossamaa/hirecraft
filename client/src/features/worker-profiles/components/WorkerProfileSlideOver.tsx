import { useTranslations } from "next-intl";
import React from "react";
import { SlideOver } from "@/shared/components/ui/SlideOver";
import { useQuery } from "@tanstack/react-query";
import { getGetProfileByIdQueryOptions } from "@/shared/api/generated/worker-profiles/worker-profiles";
import { WorkerProfilePreview } from "@/features/worker-profiles/components/WorkerProfilePreview";
import { MdRefresh } from "react-icons/md";
import { FiFileText } from "react-icons/fi";
import { CollapsibleText } from "@/shared/components/ui/CollapsibleText";
import { Button } from "@/shared/components/ui/Button";
import Link from "@/shared/i18n/LocalizedLink";
import { useAuthStore } from "@/shared/stores/auth-store";
import { messageRoute } from "@/features/messages/utils";
import { MdMessage } from "react-icons/md";

interface WorkerProfileSlideOverProps {
  isOpen: boolean;
  onClose: () => void;
  workerProfileId: string | null;
  coverLetter?: string;
  companyMessaging?: boolean;
}

export const WorkerProfileSlideOver: React.FC<WorkerProfileSlideOverProps> = ({
  isOpen,
  onClose,
  workerProfileId,
  coverLetter,
  companyMessaging = false,
}) => {
  const t = useTranslations();
  const companyId = useAuthStore((state) => state.organizationId);
  const { data, isLoading, isError, refetch } = useQuery({
    ...getGetProfileByIdQueryOptions(workerProfileId!),
    enabled: !!workerProfileId && isOpen,
  });

  const profile = data?.data;

  return (
    <SlideOver
      isOpen={isOpen}
      onClose={onClose}
      title={t("dashboard.workerPublicProfile.candidateProfile")}
      width="max-w-4xl"
    >
      <div className="h-full bg-background relative">
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/50 z-10">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        )}

        {isError && !isLoading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center z-10">
            <p className="text-red-500 mb-4">
              {t("dashboard.workerPublicProfile.failedToLoadProfile")}
            </p>
            <button
              onClick={() => refetch()}
              className="flex items-center gap-2 text-primary hover:underline"
            >
              <MdRefresh /> {t("dashboard.workerPublicProfile.tryAgain")}
            </button>
          </div>
        )}

        {profile && (
          <>
            {companyMessaging && companyId && (
              <div className="absolute top-5 start-8 z-20">
                <Link
                  href={messageRoute({
                    companyId,
                    candidateId: profile.userId,
                  })}
                >
                  <Button
                    variant="outline"
                    className="bg-background"
                    leftIcon={<MdMessage />}
                  >
                    {t("dashboard.messages.messageCandidate")}
                  </Button>
                </Link>
              </div>
            )}
            <WorkerProfilePreview profile={profile} hideTopMargin={true} />
          </>
        )}
        {coverLetter && (
          <div className="p-6 md:p-8 pb-0 bg-background">
            <div className="p-5 rounded-2xl border border-border bg-card shadow-xs">
              <div className="flex items-center gap-2 mb-2.5 text-xs font-mono uppercase tracking-wider text-primary font-semibold">
                <FiFileText className="text-sm" />
                {t("dashboard.workerPublicProfile.coverLetter")}
              </div>
              <CollapsibleText text={coverLetter || ""} />
            </div>
          </div>
        )}
      </div>
    </SlideOver>
  );
};
