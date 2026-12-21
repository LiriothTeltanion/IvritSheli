import type { A0VisualKey } from '../../../visuals/a0VisualRecipes';
import type { SemanticHintStage } from '../../SemanticWordIllustration';
import { Coffee } from './coffee';
import { Cat } from './cat';
import { Tea, Milk, Apple } from './stillLife';
import { Bird, Flowers } from './garden';
import { Bicycle, Train } from './transit';
import { Rain, Umbrella } from './weather';
import { Sun, Sea, Summer } from './coast';

export type IllustrationProps = { sceneId: string; hintStage: SemanticHintStage };

// Only these exact dictionary meanings opt in. All remaining recipes retain
// their original artwork and the existing six living scenes keep their player.
const illustrations = {
  'food.coffee': Coffee,
  'nature.cat': Cat,
  'food.tea': Tea,
  'food.milk': Milk,
  'food.apple': Apple,
  'nature.bird': Bird,
  'nature.flower': Flowers,
  'transport.bicycle': Bicycle,
  'transport.train': Train,
  'weather.rain': Rain,
  'weather.umbrella': Umbrella,
  'weather.summer': Summer,
  'weather.sun': Sun,
  'places.sea': Sea,
} satisfies Partial<Record<A0VisualKey, (props: IllustrationProps) => React.JSX.Element>>;

export function pickIllustration(key: string) {
  return Object.hasOwn(illustrations, key) ? illustrations[key as keyof typeof illustrations] : undefined;
}
