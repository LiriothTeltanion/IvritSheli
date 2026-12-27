import type { A0VisualKey } from '../../../visuals/a0VisualRecipes';
import type { SemanticHintStage } from '../../SemanticWordIllustration';
import { Dog, Key, Egg, Cheese } from './companions';
import { Desert, Mountain, Stream, FieldView as Meadow, Forest, Tree, Wind, Cloud } from './landscapes';
import './journeys.css';
import { Coffee } from './coffee';
import {
  ExcuseMe,
  Goodbye,
  GoodEvening,
  GoodNight,
  HowAreThings,
  NiceToMeetYou,
  No,
  Please,
  Thanks,
  Yes,
} from './greetings';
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
  'greetings.thanks': Thanks,
  'greetings.please': Please,
  'greetings.yes': Yes,
  'greetings.no': No,
  'greetings.good_night': GoodNight,
  'greetings.goodbye': Goodbye,
  'greetings.excuse_me': ExcuseMe,
  'greetings.how_are_things': HowAreThings,
  'greetings.nice_to_meet_you': NiceToMeetYou,
  'greetings.good_evening': GoodEvening,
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
  'nature.dog': Dog,
  'nature.desert': Desert,
  'food.egg': Egg,
  'nature.stream': Stream,
  'home.key': Key,
  'nature.mountain': Mountain,
  'nature.tree': Tree,
  'weather.wind': Wind,
  'food.cheese': Cheese,
  'nature.forest': Forest,
  'weather.cloud': Cloud,
  'nature.field': Meadow,
} satisfies Partial<Record<A0VisualKey, (props: IllustrationProps) => React.JSX.Element>>;

export function pickIllustration(key: string) {
  return Object.hasOwn(illustrations, key) ? illustrations[key as keyof typeof illustrations] : undefined;
}
