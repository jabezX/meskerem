import { weekday, type EthiopianDate } from './calendar';

// Tewsak by the weekday of the Metqi date, Sunday first.
const TEWSAK = [7, 6, 5, 4, 3, 2, 8];

/**
 * The start of the Fast of Nineveh, from which Bahire Hasab dates every moving feast and fast of the year.
 * Wenber and Metqi come from the year of the world (Amete Alem = 5500 + year).
 */
export function nineveh(year: number): EthiopianDate {
  const wenber = (5500 + year - 1) % 19;
  const metqi = (wenber * 19) % 30;
  const metqiDate = { year, month: metqi > 14 ? 1 : 2, day: metqi };
  let day = metqi + TEWSAK[weekday(metqiDate)]!;
  let month = metqi > 14 ? 5 : 6;
  if (day > 30) {
    day -= 30;
    month++;
  }
  return { year, month, day };
}

/** Days after Nineveh for each moving date. */
export const FROM_NINEVEH = {
  abiyTsom: 14,
  debreZeit: 41,
  hosanna: 62,
  siklet: 67,
  fasika: 69,
  erget: 108,
  paraclete: 118,
  tsomeHawaryat: 119,
} as const;
