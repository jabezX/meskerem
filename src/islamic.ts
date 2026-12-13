// The tabular Islamic calendar (civil epoch). Real dates follow the moon sighting and can differ by a day.
const EPOCH = 1948439;

export const islamicToJdn = (year: number, month: number, day: number): number =>
  day + Math.ceil(29.5 * (month - 1)) + (year - 1) * 354 + Math.floor((3 + 11 * year) / 30) + EPOCH;

export const islamicYearOf = (jdn: number): number => Math.floor((30 * (jdn - EPOCH - 1) + 10646) / 10631);
