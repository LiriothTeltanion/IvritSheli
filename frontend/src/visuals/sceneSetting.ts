// Today needs the classification to pick its hero before the illustration
// chunk loads. Keep these pure selectors independent of the SVG renderer.
import { getA0VisualRecipe, isA0SemanticVisualKey } from './a0VisualRecipes';
import type { SpatialSceneFamily } from '../components/semantic-scenes/SemanticScenePrimitives';

function settingIncludes(setting: string, fragments: readonly string[]): boolean {
  return fragments.some((fragment) => setting.includes(fragment));
}

export function spatialFamilyFor(
  setting: string,
  template: ReturnType<typeof getA0VisualRecipe>['template'],
): SpatialSceneFamily {
  if (
    settingIncludes(setting, [
      'relationship-diagram',
      'identity-diagram',
      'decision',
      'scale',
      'chart',
      'forecast',
      'planner',
      'calendar',
      'clock',
      'stopwatch',
      'season-wheel',
      'screen',
    ]) ||
    template === 'quantity-time' ||
    template === 'comparison-state'
  )
    return 'diagram';

  if (
    settingIncludes(setting, [
      'bus',
      'rail',
      'train',
      'station',
      'cycle',
      'vehicle',
      'taxi',
      'ambulance-bay',
      'junction',
      'short-path',
      'street-grid',
      'route',
    ])
  )
    return 'transit';

  if (
    settingIncludes(setting, [
      'sea',
      'beach',
      'desert',
      'negev',
      'garden',
      'park',
      'hill',
      'field',
      'forest',
      'mountain',
      'galilee',
      'carmel',
      'horizon',
      'promenade',
      'nature',
      'village-edge',
    ])
  )
    return 'landscape';

  if (
    settingIncludes(setting, [
      'counter',
      'service',
      'clinic',
      'office',
      'teller',
      'municipal',
      'border',
      'checkout',
      'consulting',
      'waiting-hall',
      'help-desk',
      'switchboard',
      'supermarket',
      'shop',
    ])
  )
    return 'service';

  if (
    settingIncludes(setting, [
      'street',
      'neighborhood',
      'neighbourhood',
      'lane',
      'city',
      'entrance',
      'house-front',
      'doorway',
      'building',
      'colonnade',
      'crossing',
    ])
  )
    return 'street';

  if (
    settingIncludes(setting, [
      'room',
      'home',
      'kitchen',
      'bed',
      'interior',
      'lobby',
      'restaurant',
      'cafe',
      'school',
      'balcony',
      'door',
      'shelter',
      'aisle',
      'shelves',
    ])
  )
    return 'interior';

  if (
    settingIncludes(setting, [
      'table',
      'desk',
      'hand',
      'sheet',
      'folder',
      'card',
      'bowl',
      'tray',
      'glass',
      'payslip',
      'statement',
      'clipboard',
      'board',
      'phone',
      'belongings',
    ]) ||
    template === 'object-focus'
  )
    return 'tabletop';

  if (template === 'place' || template === 'direction') return 'street';
  if (template === 'person-action' || template === 'exchange') return 'interior';
  return 'diagram';
}

/** Scenes drawn on purpose as a map, arrows or a notice card: there the schema is what teaches, so they carry no
 *  painting. A test keeps this list honest against the scenes that actually render one. */
export const SCHEMATIC_SCENE_KEYS: ReadonlySet<string> = new Set([
  'autonomy.where_can',
  'communication.notify',
  'housing.address',
  'places.israel',
  'register.advisable',
  'register.important',
  'transport.left',
  'transport.right',
]);

/** Whether a scene is a painted place, the kind that can lead a page such as Today's hero card. Diagrams and the
 *  schematic scenes above teach well but read as a chart at that size (Kevin, 2026-11-02). */
export function isPaintedLeadScene(key: string): boolean {
  if (!isA0SemanticVisualKey(key) || SCHEMATIC_SCENE_KEYS.has(key)) return false;
  const recipe = getA0VisualRecipe(key);
  return spatialFamilyFor(recipe.setting, recipe.template) !== 'diagram';
}
