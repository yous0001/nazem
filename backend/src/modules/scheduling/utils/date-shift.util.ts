/**
 * Computes the UTC Date representing the same local wall-clock time as `source`
 * on a different calendar date (`targetDate` = YYYY-MM-DD) in the given IANA timezone.
 * Falls back cleanly to a calendar day delta if the timezone is invalid.
 */
export function shiftInstantToLocalDate(
  source: Date,
  targetDate: string,
  timeZone: string,
): Date {
  const [ty, tm, td] = targetDate.split('-').map(Number);

  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hour12: false,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }).formatToParts(source);

    const get = (type: string): number =>
      Number(parts.find((p) => p.type === type)?.value ?? 0);

    const srcHour = get('hour') === 24 ? 0 : get('hour');
    const srcMinute = get('minute');
    const srcSecond = get('second');
    const srcMs = source.getMilliseconds();

    // First estimate using UTC timestamp for the target wall clock time
    const naiveUtc = Date.UTC(ty, tm - 1, td, srcHour, srcMinute, srcSecond, srcMs);
    const offsetMs = getTimezoneOffsetMs(new Date(naiveUtc), timeZone);
    const adjusted = new Date(naiveUtc - offsetMs);

    // Re-check offset once in case the target crossed a DST transition boundary
    const adjustedOffsetMs = getTimezoneOffsetMs(adjusted, timeZone);
    if (adjustedOffsetMs !== offsetMs) {
      return new Date(naiveUtc - adjustedOffsetMs);
    }

    return adjusted;
  } catch {
    const deltaDays = Math.round(
      (Date.UTC(ty, tm - 1, td) -
        Date.UTC(source.getUTCFullYear(), source.getUTCMonth(), source.getUTCDate())) /
        86_400_000,
    );
    return new Date(source.getTime() + deltaDays * 86_400_000);
  }
}

function getTimezoneOffsetMs(date: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour12: false,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(date);

  const get = (type: string): number =>
    Number(parts.find((p) => p.type === type)?.value ?? 0);

  const h = get('hour') === 24 ? 0 : get('hour');
  const asUtc = Date.UTC(
    get('year'),
    get('month') - 1,
    get('day'),
    h,
    get('minute'),
    get('second'),
    date.getMilliseconds(),
  );
  return asUtc - date.getTime();
}
