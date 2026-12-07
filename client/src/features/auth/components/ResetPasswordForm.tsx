"use client";

import { validationErrorMap } from "@/shared/i18n/validation";
import { useTranslations } from "next-intl";
import React, { useState, Suspense } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Input } from "@/shared/components/ui/Input";
import { Button } from "@/shared/components/ui/Button";
import { useConfirmResetPassword } from "@/shared/api/generated/auth/auth";
import { useSearchParams } from "next/navigation";
import { useLocalizedRouter as useRouter } from "@/shared/i18n/useLocalizedRouter";
import { MdCheckCircle } from "react-icons/md";
import { FormError } from "@/shared/components/ui/FormError";
import { getApiError } from "@/shared/utils/error";

const createResetPasswordSchema = (t: (key: string) => string) =>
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

type ResetPasswordFormData = z.infer<
  ReturnType<typeof createResetPasswordSchema>
>;

const ResetPasswordFormInner: React.FC = () => {
  const t = useTranslations();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const router = useRouter();
  const [success, setSuccess] = useState(false);
  const confirmResetMutation = useConfirmResetPassword();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(createResetPasswordSchema(t), {
      errorMap: validationErrorMap(t),
    }),
    mode: "onBlur",
  });

  const onSubmit = async (data: ResetPasswordFormData) => {
    if (!token) {
      setError("root", {
        type: "manual",
        message: t("auth.extra.missingResetTokenInUrl"),
      });
      return;
    }

    try {
      await confirmResetMutation.mutateAsync({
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
          t("auth.extra.resetFailed"),
          t("auth.rateLimitExceeded"),
        ),
      });
    }
  };

  if (!token && !success) {
    return (
      <div className="p-8 text-center bg-card rounded-2xl border border-border shadow-xl">
        <h2 className="text-xl font-headline text-red-500 mb-2">
          {t("auth.extra.invalidLink")}
        </h2>
        <p className="text-sm text-muted-foreground mb-6">
          {t(
            "auth.extra.thePasswordResetLinkIsInvalidOrMissingPleaseRequestANewOne",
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
      <div className="p-8 text-center bg-card rounded-2xl border border-border shadow-xl">
        <MdCheckCircle className="text-5xl text-green-500 mx-auto mb-4" />
        <h2 className="text-2xl font-headline text-foreground mb-2">
          {t("auth.extra.passwordReset")}
        </h2>
        <p className="text-sm text-muted-foreground mb-6">
          {t(
            "auth.extra.yourPasswordHasBeenSuccessfullyUpdatedRedirectingYouToLogin",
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
    <div className="p-8 bg-card rounded-2xl border border-border shadow-xl max-w-md w-full">
      <h2 className="text-2xl font-headline text-foreground mb-2">
        {t("auth.extra.createNewPassword")}
      </h2>
      <p className="text-sm text-muted-foreground mb-6">
        {t("auth.extra.pleaseEnterAndConfirmYourNewPasswordBelow")}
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
          label={t("auth.extra.confirmNewPassword")}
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
            ? t("auth.extra.resetting")
            : t("auth.extra.resetPassword")}
        </Button>
      </form>
    </div>
  );
};

export const ResetPasswordForm: React.FC = () => {
  return (
    <Suspense
      fallback={
        <div className="animate-pulse bg-card p-8 rounded-2xl h-100 w-full max-w-md border border-border"></div>
      }
    >
      <ResetPasswordFormInner />
    </Suspense>
  );
};
