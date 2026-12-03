// Vowel Thief — the word list. Every word was picked by hand for this game:
// common English, 4 to 8 letters, with a category that hints at it without
// giving it away. The thief only steals words with at least two vowels, so a
// one-vowel word can never leave a puzzle with nothing to solve.
import { MIN_VOWELS, VOWELS } from './config.js';

const BY_CATEGORY = {
  ANIMAL: [
    'ELEPHANT', 'GIRAFFE', 'DOLPHIN', 'PENGUIN', 'LEOPARD', 'MONKEY', 'RABBIT',
    'TURTLE', 'JAGUAR', 'OCTOPUS', 'SPARROW', 'BUFFALO', 'COYOTE', 'DONKEY',
    'FALCON', 'BEAVER', 'BADGER', 'WALRUS', 'ZEBRA', 'TIGER', 'EAGLE', 'SNAKE',
    'MOUSE', 'HORSE', 'PANDA', 'KOALA', 'LLAMA', 'CAMEL', 'OTTER', 'MOOSE',
    'BISON', 'HERON', 'VIPER', 'COBRA', 'SPIDER', 'BEETLE', 'GOAT', 'BEAR',
    'LION', 'DEER',
  ],
  FOOD: [
    'PIZZA', 'PASTA', 'BURGER', 'CHEESE', 'BANANA', 'ORANGE', 'POTATO',
    'CARROT', 'TOMATO', 'BREAD', 'BUTTER', 'HONEY', 'SUGAR', 'COFFEE',
    'POPCORN', 'MUFFIN', 'NOODLE', 'SALAD', 'APPLE', 'GRAPE', 'LEMON',
    'MELON', 'PEACH', 'ONION', 'GARLIC', 'GINGER', 'PEPPER', 'AVOCADO',
    'BISCUIT', 'PANCAKE', 'WAFFLE', 'CEREAL', 'YOGURT', 'ALMOND', 'CASHEW',
    'WALNUT', 'RAISIN', 'CHERRY', 'MANGO', 'KIWI', 'PEAR', 'BEAN', 'RICE',
    'SOUP', 'CAKE', 'TACO', 'SUSHI', 'CUCUMBER', 'BROCCOLI',
  ],
  PLACE: [
    'LONDON', 'PARIS', 'TOKYO', 'BERLIN', 'MADRID', 'LISBON', 'DUBLIN',
    'VIENNA', 'ATHENS', 'CAIRO', 'DELHI', 'SEOUL', 'SYDNEY', 'TORONTO',
    'CHICAGO', 'BOSTON', 'DENVER', 'SEATTLE', 'AUSTIN', 'DALLAS', 'MIAMI',
    'HAWAII', 'MEXICO', 'BRAZIL', 'CANADA', 'FRANCE', 'SPAIN', 'ITALY',
    'EGYPT', 'INDIA', 'CHINA', 'JAPAN', 'KOREA', 'DESERT', 'FOREST',
    'ISLAND', 'BRIDGE', 'CASTLE', 'MARKET', 'SCHOOL', 'MUSEUM', 'THEATRE',
    'STADIUM', 'HARBOUR', 'VILLAGE', 'AIRPORT', 'LIBRARY', 'HOSPITAL',
  ],
  OBJECT: [
    'GUITAR', 'PIANO', 'VIOLIN', 'TRUMPET', 'CAMERA', 'MIRROR', 'CANDLE',
    'LANTERN', 'COMPASS', 'KEYBOARD', 'MONITOR', 'LAPTOP', 'PRINTER',
    'SCISSORS', 'HAMMER', 'LADDER', 'BUTTON', 'POCKET', 'WALLET', 'UMBRELLA',
    'BACKPACK', 'BLANKET', 'PILLOW', 'CURTAIN', 'CARPET', 'ROCKET', 'ROBOT',
    'CHAIR', 'TABLE', 'PHONE', 'SHOVEL', 'ANCHOR', 'SADDLE', 'BASKET',
    'BUCKET', 'SHIELD', 'ARROW', 'FEATHER', 'DIAMOND', 'EMERALD', 'SILVER',
    'COPPER', 'BRONZE', 'MARBLE', 'VELVET', 'COTTON', 'DENIM', 'LEATHER',
    'SATIN', 'PEARL', 'WOOL',
  ],
  NATURE: [
    'RIVER', 'OCEAN', 'VALLEY', 'MEADOW', 'GARDEN', 'FLOWER', 'TULIP',
    'DAISY', 'CLOUD', 'STORM', 'THUNDER', 'RAINBOW', 'SUNSET', 'SUNRISE',
    'AUTUMN', 'WINTER', 'SUMMER', 'SPRING', 'STONE', 'WAVE', 'VOLCANO',
    'GLACIER', 'CORAL', 'SHELL', 'COMET', 'PLANET', 'METEOR', 'GALAXY',
    'NEBULA', 'COSMOS', 'MOUNTAIN',
  ],
  SPORT: [
    'SOCCER', 'TENNIS', 'HOCKEY', 'BOXING', 'ROWING', 'SAILING', 'SURFING',
    'SKATING', 'RUNNING', 'JUMPING', 'SWIMMING', 'CYCLING', 'ARCHERY',
    'FENCING', 'RUGBY', 'CRICKET', 'BASEBALL', 'MARATHON', 'MEDAL', 'TROPHY',
    'WINNER', 'PLAYER', 'COACH', 'REFEREE', 'GOALIE', 'STRIKER', 'PITCHER',
    'CATCHER', 'BATTER', 'RACQUET', 'HELMET', 'GLOVES',
  ],
  JOB: [
    'TEACHER', 'DOCTOR', 'NURSE', 'LAWYER', 'FARMER', 'PILOT', 'SAILOR',
    'BAKER', 'BUTCHER', 'PLUMBER', 'MECHANIC', 'ARTIST', 'SINGER', 'DANCER',
    'ACTOR', 'WRITER', 'CHEF', 'JUDGE', 'GUARD', 'DRIVER', 'WAITER',
    'CASHIER', 'MANAGER', 'CAPTAIN', 'SOLDIER', 'OFFICER', 'ENGINEER',
    'DESIGNER',
  ],
};

/** How many vowels a word carries. */
export function vowelCount(word) {
  let n = 0;
  for (const ch of word) if (VOWELS.includes(ch)) n += 1;
  return n;
}

/** The flat list the game draws from: every word with its category, cleaned. */
export const WORDS = Object.entries(BY_CATEGORY).flatMap(([category, list]) =>
  list
    .filter((word) => word.length >= 4 && word.length <= 8 && vowelCount(word) >= MIN_VOWELS)
    .map((word) => ({ word, category })),
);

/** Positions of the vowels inside a word, left to right: the blanks to fill. */
export function vowelPositions(word) {
  const out = [];
  for (let i = 0; i < word.length; i += 1) {
    if (VOWELS.includes(word[i])) out.push(i);
  }
  return out;
}
