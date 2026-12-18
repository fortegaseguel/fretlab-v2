import type { Unit } from "../advanced-catalog";
import { cadences, colors, modes, voice } from "./modal";
import { chromatic } from "./chromatic";
import { development, pent, phrasing } from "./melodic";
import { harmony, solos, styles, timing } from "./applied";
import { repertoire } from "./repertoire";
import { interchange } from "./interchange";
import { navigation, sevenths } from "./navigation";
/** Studies added after the first ones of each chapter. Progress is stored by position: only append. */
export const moreUnits: Record<string, Unit[]> = {
  sevenths,
  navigation,
  pent,
  phrasing,
  development,
  chromatic,
  modes,
  colors,
  cadences,
  voice,
  timing,
  harmony,
  interchange,
  styles,
  solos,
  repertoire,
};
