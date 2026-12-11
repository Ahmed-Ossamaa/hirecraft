const CAIRO_TIME_ZONE = 'Africa/Cairo';
const MAINTENANCE_HOUR = 3;

interface CairoDateParts {
  year: number;
  month: number;
  day: number;
}

function cairoDateParts(date: Date): CairoDateParts {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: CAIRO_TIME_ZONE,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  }).formatToParts(date);
  const values = new Map(parts.map((part) => [part.type, part.value]));
  return {
    year: Number(values.get('year')),
    month: Number(values.get('month')),
    day: Number(values.get('day')),
  };
}

function cairoOffsetAt(instant: Date): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: CAIRO_TIME_ZONE,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
    hourCycle: 'h23',
  }).formatToParts(instant);
  const values = new Map<string, number>(
    parts.map((part) => [part.type, Number(part.value)]),
  );
  const localAsUtc = Date.UTC(
    values.get('year') ?? 0,
    (values.get('month') ?? 1) - 1,
    values.get('day') ?? 1,
    values.get('hour') ?? 0,
    values.get('minute') ?? 0,
    values.get('second') ?? 0,
  );
  return localAsUtc - instant.getTime();
}

function occurrenceForCairoDate({ year, month, day }: CairoDateParts): Date {
  const targetLocalAsUtc = Date.UTC(year, month - 1, day, MAINTENANCE_HOUR);
  let candidate = targetLocalAsUtc;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    candidate = targetLocalAsUtc - cairoOffsetAt(new Date(candidate));
  }
  return new Date(candidate);
}

export function cairoMaintenanceOccurrenceUtc(date: Date): Date {
  return occurrenceForCairoDate(cairoDateParts(date));
}

export function latestCairoMaintenanceOccurrence(now: Date): Date {
  const cairoDate = cairoDateParts(now);
  const occurrence = occurrenceForCairoDate(cairoDate);
  if (occurrence <= now) return occurrence;

  const previousDate = new Date(
    Date.UTC(cairoDate.year, cairoDate.month - 1, cairoDate.day - 1),
  );
  return occurrenceForCairoDate(cairoDateParts(previousDate));
}
