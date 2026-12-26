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
import { outsideUnits as out } from "./outside";
import { bluesUnits as blues } from "./blues";
import { circleUnits as circle } from "./circle";
import { minorModeUnits } from "./minor-modes";
import { welcomeUnits } from "./welcome";
import { spiralUnits } from "./spiral";
/** Studies added after the first ones of each chapter. Progress is stored by position: only append. */
export const moreUnits: Record<string, Unit[]> = {
  layers: layerUnits,
  sevenths: [...sevenths, ...more.sevenths],
  navigation: [...navigation, ...more.navigation, ...out.navigation],
  pent: [...pent, ...blues.pent],
  phrasing,
  development,
  chromatic: [...chromatic, ...out.chromatic],
  modes: [...modes, ...more.modes, ...minorModeUnits],
  colors: [...colors, ...out.colors],
  cadences: [...cadences, ...more.cadences, ...circle.cadences],
  voice,
  timing,
  harmony: [...harmony, ...more.harmony, ...out.harmony],
  interchange: [...interchange, ...more.interchange, ...circle.interchange],
  styles: [...styles, ...blues.styles],
  solos: [...solos, ...more.solos],
  repertoire,
  welcome: welcomeUnits,
  spiral: spiralUnits,
};
