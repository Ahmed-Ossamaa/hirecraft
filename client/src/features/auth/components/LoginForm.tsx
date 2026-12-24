"use client";

import { validationErrorMap } from "@/shared/i18n/validation";
import { useState } from "react";
import Link from "@/shared/i18n/LocalizedLink";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Input } from "@/shared/components/ui/Input";
import { Button } from "@/shared/components/ui/Button";
import { MdLogin } from "react-icons/md";
import { useAuthStore } from "@/shared/stores/auth-store";
import { useLocalizedRouter as useRouter } from "@/shared/i18n/useLocalizedRouter";
import { ForgotPasswordModal } from "./ForgotPasswordModal";
import { FormError } from "@/shared/components/ui/FormError";
import { getApiError } from "@/shared/utils/error";
import { getAuthTokenClaims } from "@/shared/utils/auth-token";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { localReturnPath } from "@/shared/utils/local-return-path";

const createLoginSchema = (translate: (key: string) => string) =>
  z.object({
    email: z.string().email(translate("auth.emailInvalid")),
    password: z.string().nonempty(translate("auth.passwordRequired")),
  });

type LoginFormData = z.infer<ReturnType<typeof createLoginSchema>>;

export const LoginForm = () => {
  const t = useTranslations();
  const loginSchema = createLoginSchema(t);
  const router = useRouter();
  const searchParams = useSearchParams();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [isForgotModalOpen, setIsForgotModalOpen] = useState<boolean>(false);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema, { error: validationErrorMap(t) }),
    mode: "onBlur",
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: data.email,
          password: data.password,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw errorData;
      }

      const { user, accessToken } = await response.json();

      const { companyId, role } = accessToken
        ? getAuthTokenClaims(accessToken)
        : { companyId: null, role: null };

      setAuth(user, companyId, role, accessToken);

      const requestedRedirect = searchParams.get("redirect");
      const redirect = localReturnPath(requestedRedirect);
      if (redirect) {
        router.push(redirect);
        return;
      }

      switch (user.userType) {
        case "EMPLOYER":
          router.push("/dashboard/company");
          break;

        case "CANDIDATE":
          router.push("/dashboard/profile");
          break;

        case "PLATFORM_ADMIN":
          router.push("/dashboard/admin");
          break;
      }
    } catch (error) {
      setError("root", {
        type: "manual",
        message: getApiError(
          error,
          t("auth.invalidCredentials"),
          t("auth.rateLimitExceeded"),
        ),
      });
    }
  };

  return (
    <div className="w-full h-full flex flex-col justify-center">
      <div>
        {/* Status pill */}
        <div className="flex items-center justify-between mb-3">
          <span className="text-[11px] font-mono uppercase text-primary tracking-wider font-semibold">
            {t("auth.precisionNetwork")}
          </span>
          <span className="flex items-center gap-1.5 text-[11px] text-primary font-mono bg-primary/10 px-2 py-0.5 rounded-full border border-primary/20">
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></span>
            {t("auth.matchingLive")}
          </span>
        </div>

        <h2 className="font-headline text-2xl sm:text-3xl text-foreground font-medium tracking-tight">
          {t("auth.signInTitle")}
        </h2>
        <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
          {t("auth.signInDescription")}
        </p>

        {/* Divider */}
        <div className="relative flex py-5 items-center mt-7">
          <div className="grow border-t border-border"></div>
          <span className="shrink mx-4 text-[10px] uppercase font-mono tracking-wider text-muted-foreground">
            {t("auth.signInWithEmail")}
          </span>
          <div className="grow border-t border-border"></div>
        </div>

        {/* Email & Password Form */}
        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <Input
            label={t("auth.email")}
            type="email"
            placeholder="name@workshop.pro"
            {...register("email")}
            error={errors.email?.message}
          />

          <FormError message={errors.root?.message} className="mb-2" />

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
                {t("auth.password")}
              </label>
              <button
                type="button"
                onClick={() => setIsForgotModalOpen(true)}
                className="text-[11px] text-primary hover:underline transition cursor-pointer"
              >
                {t("auth.resetPassword")}
              </button>
            </div>
            <Input
              type="password"
              placeholder="••••••••••••"
              {...register("password")}
              error={errors.password?.message}
            />
          </div>

          <Button
            type="submit"
            fullWidth
            className="mt-2"
            disabled={isSubmitting}
            rightIcon={<MdLogin className="text-sm" />}
          >
            {isSubmitting ? t("auth.signingIn") : t("auth.signIn")}
          </Button>
        </form>
      </div>

      <div className="mt-4 pt-4 border-t border-border/40 text-center text-[10px] text-muted-foreground shrink-0 pb-2">
        <span>{t("auth.termsAgreement")} </span>
        <Link href="/terms" className="underline hover:text-primary transition">
          {t("auth.termsOfService")}
        </Link>
        <span> {t("auth.and")} </span>
        <Link
          href="/privacy"
          className="underline hover:text-primary transition"
        >
          {t("auth.privacyPolicy")}
        </Link>
        .
      </div>

      <ForgotPasswordModal
        isOpen={isForgotModalOpen}
        onClose={() => setIsForgotModalOpen(false)}
      />
    </div>
  );
};
