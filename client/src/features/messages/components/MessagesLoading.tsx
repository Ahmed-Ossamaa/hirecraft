"use client";

import { useTranslations } from "next-intl";

export function MessagesLoading() {
  const t = useTranslations("dashboard.messages");
  return (
    <div
      role="status"
      className="mx-auto w-full max-w-7xl py-4 text-sm text-muted-foreground"
    >
      {t("loading")}
    </div>
  );
}
