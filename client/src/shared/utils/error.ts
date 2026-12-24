import { browserLocale } from "../i18n/preference";
import en from "../i18n/locales/en/common.json";
import ar from "../i18n/locales/ar/common.json";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

// Return the first non-empty string.
const getMessage = (value: unknown): string | undefined => {
  if (typeof value === "string") {
    return value.trim() ? value.trim() : undefined;
  }

  if (Array.isArray(value)) {
    return value
      .find(
        (message): message is string =>
          typeof message === "string" && Boolean(message.trim()),
      )
      ?.trim();
  }

  return undefined;
};

export const getApiError = (
  error: unknown,
  defaultMessage = "An unexpected error occurred. Please try again.",
  rateLimitMessage = browserLocale() === "ar"
    ? ar.common.rateLimitExceeded
    : en.common.rateLimitExceeded,
): string => {
  if (isRecord(error)) {
    const response = isRecord(error.response) ? error.response : undefined;
    const responseData =
      response && isRecord(response.data) ? response.data : undefined;
    const code = responseData?.code ?? error.code;
    if (code === "RATE_LIMIT_EXCEEDED") return rateLimitMessage;
    if (code === "ACCOUNT_BANNED") {
      return browserLocale() === "ar"
        ? ar.common.accountBanned
        : en.common.accountBanned;
    }
    const responseMessage = responseData
      ? getMessage(responseData.message)
      : undefined;

    if (responseMessage) return responseMessage;

    const directMessage = getMessage(error.message);
    if (directMessage) return directMessage;
  }

  return defaultMessage;
};
