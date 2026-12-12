import {
  cairoMaintenanceOccurrenceUtc,
  latestCairoMaintenanceOccurrence,
} from './scheduled-occurrence';

describe('Cairo maintenance schedule', () => {
  it('uses the Cairo timezone rules for a winter occurrence', () => {
    expect(
      cairoMaintenanceOccurrenceUtc(new Date('2026-12-11T02:00:00.000Z')),
    ).toEqual(new Date('2026-12-11T01:00:00.000Z'));
  });

  it('uses the Cairo timezone rules for a summer occurrence', () => {
    expect(
      cairoMaintenanceOccurrenceUtc(new Date('2026-07-11T02:00:00.000Z')),
    ).toEqual(new Date('2026-07-11T00:00:00.000Z'));
  });

  it('calculates the spring-forward transition date at 03:00 Cairo time', () => {
    expect(
      cairoMaintenanceOccurrenceUtc(new Date('2026-04-24T02:00:00.000Z')),
    ).toEqual(new Date('2026-04-24T00:00:00.000Z'));
  });

  it('calculates the fall-back transition date at 03:00 Cairo time', () => {
    expect(
      cairoMaintenanceOccurrenceUtc(new Date('2026-10-30T03:00:00.000Z')),
    ).toEqual(new Date('2026-10-30T01:00:00.000Z'));
  });

  it('uses the prior Cairo calendar date when today’s occurrence is still due', () => {
    expect(
      latestCairoMaintenanceOccurrence(new Date('2026-12-11T00:30:00.000Z')),
    ).toEqual(new Date('2026-12-10T01:00:00.000Z'));
  });
});
