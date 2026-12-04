import type { ZodErrorMap } from 'zod';

type Translate = (
  key: string,
  values?: Record<string, string | number>,
) => string;

/** Per-form error map: never mutates Zod's process-wide configuration. */
export function validationErrorMap(t: Translate): ZodErrorMap {
  return (issue) => {
    if (issue.code === 'invalid_type' && issue.received === 'undefined') {
      return { message: t('common.validation.required') };
    }
    if (issue.code === 'invalid_enum_value') {
      return { message: t('common.validation.invalidSelection') };
    }
    if (issue.code === 'invalid_string' && issue.validation === 'email') {
      return { message: t('common.validation.emailInvalid') };
    }
    if (issue.code === 'too_small' || issue.code === 'too_big') {
      const minimum = issue.code === 'too_small';
      const kind =
        issue.type === 'string'
          ? 'Length'
          : issue.type === 'array'
            ? 'Items'
            : 'Number';
      const limit = minimum ? issue.minimum : issue.maximum;
      return {
        message: t(
          'common.validation.' + (minimum ? 'minimum' : 'maximum') + kind,
          { limit: Number(limit) },
        ),
      };
    }
    return { message: t('common.validation.invalid') };
  };
}
