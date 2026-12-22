import type { Unit } from "../advanced-catalog";
import { cadences, colors, modes, voice } from "./modal";
import { chromatic } from "./chromatic";
import { development, pent, phrasing } from "./melodic";
import { harmony, solos, styles, timing } from "./applied";
import { repertoire } from "./repertoire";
import { interchange } from "./interchange";
import { layerUnits } from "./layers";
import { navigation, sevenths } from "./navigation";
import { mapsUnits as more } from "./maps";
/** Studies added after the first ones of each chapter. Progress is stored by position: only append. */
export const moreUnits: Record<string, Unit[]> = {
  layers: layerUnits,
  sevenths: [...sevenths, ...more.sevenths],
  navigation: [...navigation, ...more.navigation],
  pent,
  phrasing,
  development,
  chromatic,
  modes: [...modes, ...more.modes],
  colors,
  cadences: [...cadences, ...more.cadences],
  voice,
  timing,
  harmony: [...harmony, ...more.harmony],
  interchange: [...interchange, ...more.interchange],
  styles,
  solos: [...solos, ...more.solos],
  repertoire,
};
