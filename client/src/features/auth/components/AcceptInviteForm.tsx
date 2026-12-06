"use client";

import { validationErrorMap } from "@/shared/i18n/validation";
import { useTranslations } from "next-intl";
import React, { useState, Suspense } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Input } from "@/shared/components/ui/Input";
import { Button } from "@/shared/components/ui/Button";
import { useAcceptInvite } from "@/shared/api/generated/auth/auth";
import { useSearchParams } from "next/navigation";
import { useLocalizedRouter as useRouter } from "@/shared/i18n/useLocalizedRouter";
import { MdCheckCircle } from "react-icons/md";
import { FormError } from "@/shared/components/ui/FormError";
import { getApiError } from "@/shared/utils/error";

const createAcceptInviteSchema = (t: (key: string) => string) =>
  z
    .object({
      newPassword: z.string().min(8, t("common.validation.passwordMinimum")),
      confirmPassword: z
        .string()
        .min(8, t("common.validation.passwordMinimum")),
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
      message: t("common.validation.passwordMismatch"),
      path: ["confirmPassword"],
    });

type AcceptInviteFormData = z.infer<
  ReturnType<typeof createAcceptInviteSchema>
>;

const AcceptInviteFormInner: React.FC = () => {
  const t = useTranslations();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const router = useRouter();
  const [success, setSuccess] = useState(false);
  const acceptInviteMutation = useAcceptInvite();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<AcceptInviteFormData>({
    resolver: zodResolver(createAcceptInviteSchema(t), {
      errorMap: validationErrorMap(t),
    }),
    mode: "onBlur",
  });

  const onSubmit = async (data: AcceptInviteFormData) => {
    if (!token) {
      setError("root", {
        type: "manual",
        message: t("auth.extra.missingInviteTokenInUrl"),
      });
      return;
    }

    try {
      await acceptInviteMutation.mutateAsync({
        data: {
          token,
          newPassword: data.newPassword,
        },
      });
      setSuccess(true);
      setTimeout(() => {
        router.push("/auth");
      }, 3000);
    } catch (error) {
      setError("root", {
        type: "manual",
        message: getApiError(
          error,
          t("auth.extra.inviteFailed"),
          t("auth.rateLimitExceeded"),
        ),
      });
    }
  };

  if (!token && !success) {
    return (
      <div className="p-8 text-center bg-card rounded-2xl border border-border shadow-xl max-w-md w-full">
        <h2 className="text-xl font-headline text-red-500 mb-2">
          {t("auth.extra.invalidLink")}
        </h2>
        <p className="text-sm text-muted-foreground mb-6">
          {t(
            "auth.extra.theInvitationLinkIsInvalidOrMissingPleaseAskYourCompanyAdministratorToSendANewInvite",
          )}
        </p>
        <Button onClick={() => router.push("/auth")} fullWidth>
          {t("auth.extra.goToLogin")}
        </Button>
      </div>
    );
  }

  if (success) {
    return (
      <div className="p-8 text-center bg-card rounded-2xl border border-border shadow-xl max-w-md w-full">
        <MdCheckCircle className="text-5xl text-green-500 mx-auto mb-4" />
        <h2 className="text-2xl font-headline text-foreground mb-2">
          {t("auth.extra.accountCreated")}
        </h2>
        <p className="text-sm text-muted-foreground mb-6">
          {t(
            "auth.extra.youHaveSuccessfullyJoinedTheCompanyRedirectingYouToLogin",
          )}
        </p>
        <Button
          onClick={() => router.push("/auth")}
          fullWidth
          variant="secondary"
        >
          {t("auth.extra.goToLoginNow")}
        </Button>
      </div>
    );
  }

  return (
    <div className="p-8 bg-card rounded-2xl border border-border shadow-xl max-w-md w-full mx-auto">
      <h2 className="text-2xl font-headline text-foreground mb-2">
        {t("auth.extra.welcomeToTechnically")}
      </h2>
      <p className="text-sm text-muted-foreground mb-6">
        {t(
          "auth.extra.youVeBeenInvitedToJoinACompanyPleaseSetAPasswordToFinalizeYourAccount",
        )}
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label={t("auth.extra.newPassword")}
          type="password"
          placeholder={t("auth.extra.min8Characters")}
          {...register("newPassword")}
          error={errors.newPassword?.message}
        />

        <Input
          label={t("auth.extra.confirmPassword")}
          type="password"
          placeholder={t("auth.extra.reEnterPassword")}
          {...register("confirmPassword")}
          error={errors.confirmPassword?.message}
        />

        <FormError message={errors.root?.message} className="mb-2" />

        <Button
          type="submit"
          fullWidth
          className="mt-4"
          disabled={isSubmitting}
        >
          {isSubmitting
            ? t("auth.extra.finalizing")
            : t("auth.extra.createAccount")}
        </Button>
      </form>
    </div>
  );
};

export const AcceptInviteForm: React.FC = () => {
  return (
    <Suspense
      fallback={
        <div className="animate-pulse bg-card p-8 rounded-2xl h-100 w-full max-w-md border border-border mx-auto"></div>
      }
    >
      <AcceptInviteFormInner />
    </Suspense>
  );
};
