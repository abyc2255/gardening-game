// Season calendar: the 28-day year as data for the calendar panel.
//
// Four seasons of seven days. The panel shows every day as a cell — past
// days dimmed, today ringed, the season's star crop marked — so the player
// can plan around the season reward: plant the star crop early enough that
// it ripens before the season turns.

import { DAYS_PER_SEASON, DAYS_PER_YEAR, seasonOf } from './state.js';
import { SEASON_STAR } from './crops.js';

export const SEASON_COLORS = {
  Spring: '#7ec850',
  Summer: '#f2b234',
  Autumn: '#e07b39',
  Winter: '#7fb3d5',
};

/**
 * One row per season, seven day cells each: { day, season, isToday, isPast,
 * star } — the calendar panel renders these directly.
 */
export function calendarRows(state) {
  const rows = [];
  for (let s = 0; s < 4; s++) {
    const season = ['Spring', 'Summer', 'Autumn', 'Winter'][s];
    const cells = [];
    for (let d = 0; d < DAYS_PER_SEASON; d++) {
      const day = s * DAYS_PER_SEASON + d + 1;
      cells.push({
        day,
        season,
        isToday: day === state.day,
        isPast: day < state.day,
        star: SEASON_STAR[season],
      });
    }
    rows.push({ season, cells });
  }
  return rows;
}

/** Short label for the calendar header, e.g. "Spring · Day 3 of 7". */
export function seasonLabel(state) {
  const season = seasonOf(state.day);
  const inSeason = ((state.day - 1) % DAYS_PER_SEASON) + 1;
  return `${season} · Day ${inSeason} of ${DAYS_PER_SEASON}`;
}

/** Days left in the year, for the end-of-year goal line. */
export function daysLeft(state) {
  return DAYS_PER_YEAR - state.day;
}
