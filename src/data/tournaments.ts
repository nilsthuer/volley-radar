import type { Tournament } from '../types/tournament';
import { NORD_TOURNAMENTS } from './tournaments/nord';
import { SACHSEN_ANHALT_OST_TOURNAMENTS } from './tournaments/sachsenAnhaltOst';
import { SUED_TOURNAMENTS } from './tournaments/sued';
import { THUERINGEN_SACHSEN_TOURNAMENTS } from './tournaments/thueringenSachsen';
import { WEST_TOURNAMENTS } from './tournaments/west';

/**
 * Deutschlandweite Sammlung echter, recherchierter Volleyballturniere
 * über alle 16 Bundesländer.
 */
export const INITIAL_TOURNAMENTS: Tournament[] = [
  ...THUERINGEN_SACHSEN_TOURNAMENTS,
  ...SACHSEN_ANHALT_OST_TOURNAMENTS,
  ...NORD_TOURNAMENTS,
  ...WEST_TOURNAMENTS,
  ...SUED_TOURNAMENTS,
];
