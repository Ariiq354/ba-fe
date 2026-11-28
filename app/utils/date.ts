const JAKARTA_TIME_ZONE = "Asia/Jakarta";

let plainDateFormatter: Intl.DateTimeFormat | undefined;
let jakartaDateFormatter: Intl.DateTimeFormat | undefined;
let jakartaTimestampFormatter: Intl.DateTimeFormat | undefined;

function getPlainDateFormatter() {
  return (plainDateFormatter ??= new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
  }));
}

function getJakartaDateFormatter() {
  return (jakartaDateFormatter ??= new Intl.DateTimeFormat("id-ID", {
    timeZone: JAKARTA_TIME_ZONE,
    dateStyle: "medium",
  }));
}

function getJakartaTimestampFormatter() {
  return (jakartaTimestampFormatter ??= new Intl.DateTimeFormat("id-ID", {
    timeZone: JAKARTA_TIME_ZONE,
    dateStyle: "medium",
    timeStyle: "short",
  }));
}

function parseInstant(value: string): Temporal.Instant {
  try {
    return Temporal.Instant.from(value);
  } catch {
    return Temporal.Instant.fromEpochMilliseconds(Date.parse(value));
  }
}

export function getJakartaDate() {
  return Temporal.Now.plainDateISO(JAKARTA_TIME_ZONE).toString();
}

export function getJakartaYear() {
  return Temporal.Now.plainDateISO(JAKARTA_TIME_ZONE).year;
}

export function formatDate(value: string) {
  return getPlainDateFormatter().format(Temporal.PlainDate.from(value));
}

export function formatIsoDate(value: string) {
  return getJakartaDateFormatter().format(parseInstant(value));
}

export function formatTimestamp(value: string) {
  return getJakartaTimestampFormatter().format(parseInstant(value));
}
