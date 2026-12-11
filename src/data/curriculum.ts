import { DESIGN_TOKENS } from '../design-tokens';
import {
  AchievementDef,
  CategoryInfo,
  DailyMissionUnit,
  InteractiveStory,
  PlacementQuestion,
  ReadingPassage,
  RealLifeSimulation,
  VocabularyItem,
  WorldZone,
} from '../types';
import {
  EXTRA_SIMULATIONS,
  EXTRA_STORIES,
  EXTRA_VOCABULARY,
  READING_PASSAGES as BASE_READING_PASSAGES,
} from './expandedCurriculum';
import {
  MORE_READING_PASSAGES,
  MORE_SIMULATIONS,
  MORE_STORIES,
  NINETY_DAY_EXTRA_VOCAB,
  PLACEMENT_QUESTIONS,
  buildNinetyDayMissions,
} from './ninetyDayBank';

export type { ReadingPassage, PlacementQuestion, DailyMissionUnit };
export { PLACEMENT_QUESTIONS };

export const WORLD_ZONES: WorldZone[] = [
  {
    id: 'alphabet_island',
    name_en: 'Alphabet Island',
    name_he: 'אי האותיות',
    subtitle_he: 'אותיות, צלילים, פוניקה וקריאה ראשונה',
    mission_title_he: 'פיצוח צלילי האותיות במגדלור',
    mission_title_en: 'Decode the Lighthouse Letter Sounds',
    map_x: 24,
    map_y: 33,
    unlock_mastered_required: 0,
    ambient_type: 'musical',
    accent_hex: '#F59E0B',
  },
  {
    id: 'animal_kingdom',
    name_en: 'Animal Kingdom',
    name_he: 'ממלכת החיות',
    subtitle_he: 'חיות, תיאורים, צבעים וטבע חי',
    mission_title_he: 'גלו 5 חיות בעמק הספארי',
    mission_title_en: 'Discover 5 Animals in the Valley',
    map_x: 51,
    map_y: 31,
    unlock_mastered_required: 0,
    ambient_type: 'forest',
    accent_hex: '#059669',
    scene_image: DESIGN_TOKENS.mediaPaths.sceneAnimalKingdom,
  },
  {
    id: 'food_city',
    name_en: 'Food City',
    name_he: 'עיר האוכל',
    subtitle_he: 'פירות, מאכלים, סופרמרקט ומסעדה',
    mission_title_he: 'הזמנת גלידה וקניות בשוק',
    mission_title_en: 'Order Ice Cream at Market Square',
    map_x: 23,
    map_y: 68,
    unlock_mastered_required: 0,
    ambient_type: 'city',
    accent_hex: '#EA580C',
    scene_image: DESIGN_TOKENS.mediaPaths.sceneFoodCity,
  },
  {
    id: 'school_town',
    name_en: 'School Town',
    name_he: 'עיירת בית הספר',
    subtitle_he: 'כיתה, חברים, משפחה ושיח יומיומי',
    mission_title_he: 'חפצי הכיתה והיכרות עם חבר חדש',
    mission_title_en: 'Classroom Objects & New Friends',
    map_x: 51,
    map_y: 66,
    unlock_mastered_required: 0,
    ambient_type: 'school',
    accent_hex: '#2563EB',
  },
  {
    id: 'space_station',
    name_en: 'Space Station',
    name_he: 'תחנת החלל',
    subtitle_he: 'חלל, מדע, מספרים, זמן ופעולות',
    mission_title_he: 'משימת תצפית כוכבים באנגלית',
    mission_title_en: 'Star Observatory Challenge',
    map_x: 78,
    map_y: 30,
    unlock_mastered_required: 0,
    ambient_type: 'space',
    accent_hex: '#6366F1',
  },
  {
    id: 'travel_world',
    name_en: 'Travel World',
    name_he: 'עולם הטיולים',
    subtitle_he: 'שדה תעופה, כיוונים, תחבורה ומלון',
    mission_title_he: 'המראה לחו״ל עם דרכון באנגלית',
    mission_title_en: 'Board Your Flight in English',
    map_x: 78,
    map_y: 68,
    unlock_mastered_required: 0,
    ambient_type: 'ocean',
    accent_hex: '#0D9488',
  },
];

export const CATEGORIES: CategoryInfo[] = [
  { category_id: 'phonics', name_en: 'Phonics & CVC', name_he: 'פוניקה וצלילים', world_id: 'alphabet_island', description_he: 'צלילי אותיות ומיזוג מילים קצרות', difficulty: 1 },
  { category_id: 'colors_numbers', name_en: 'Colors & Numbers', name_he: 'צבעים ומספרים', world_id: 'alphabet_island', description_he: 'צבעים ומספרים בסיסיים', difficulty: 1 },
  { category_id: 'animals', name_en: 'Animals', name_he: 'חיות', world_id: 'animal_kingdom', description_he: 'חיות בית, יער וספארי', difficulty: 1 },
  { category_id: 'nature', name_en: 'Nature & Weather', name_he: 'טבע ומזג אוויר', world_id: 'animal_kingdom', description_he: 'שמש, גשם, עצים וים', difficulty: 1 },
  { category_id: 'food', name_en: 'Food & Fruits', name_he: 'אוכל ופירות', world_id: 'food_city', description_he: 'פירות, ירקות ומאכלים יומיומיים', difficulty: 1 },
  { category_id: 'restaurant', name_en: 'Cafe & Shopping', name_he: 'קניות ומסעדה', world_id: 'food_city', description_he: 'ביטויים שימושיים בקנייה והזמנה', difficulty: 2 },
  { category_id: 'school', name_en: 'School & Classroom', name_he: 'בית ספר וכיתה', world_id: 'school_town', description_he: 'ציוד לימודי ופעולות בכיתה', difficulty: 1 },
  { category_id: 'family_home', name_en: 'Family & Home', name_he: 'משפחה ובית', world_id: 'school_town', description_he: 'בני משפחה וחדרים בבית', difficulty: 1 },
  { category_id: 'emotions_actions', name_en: 'Actions & Feelings', name_he: 'פעולות ורגשות', world_id: 'space_station', description_he: 'פעלים שימושיים ותיאור רגשות', difficulty: 2 },
  { category_id: 'space_tech', name_en: 'Space & Discovery', name_he: 'חלל וטכנולוגיה', world_id: 'space_station', description_he: 'כוכבים, חללית ומדע', difficulty: 2 },
  { category_id: 'travel', name_en: 'Travel & Airport', name_he: 'טיולים ושדה תעופה', world_id: 'travel_world', description_he: 'דרכון, מטוס, מלון וכיוונים', difficulty: 2 },
  { category_id: 'everyday', name_en: 'Everyday English', name_he: 'אנגלית לחיי היומיום', world_id: 'travel_world', description_he: 'נימוס, שאלות ושיחה אמיתית', difficulty: 2 },
];

const CORE_VOCABULARY: VocabularyItem[] = [
  // ALPHABET ISLAND — PHONICS & CVC
  { word_id: 'w_cat', english: 'cat', hebrew: 'חָתוּל', phonetic: '/kæt/', category_id: 'phonics', world_id: 'alphabet_island', difficulty: 1, example_sentence: 'The cat sits on the mat.', example_translation: 'החתול יושב על השטיח.', related_words: ['dog', 'hat', 'sun'], plural: 'cats', part_of_speech: 'noun', svg_key: 'cat', phonics_pattern: 'C-A-T (short a)', active: true },
  { word_id: 'w_sun', english: 'sun', hebrew: 'שֶׁמֶשׁ', phonetic: '/sʌn/', category_id: 'phonics', world_id: 'alphabet_island', difficulty: 1, example_sentence: 'The sun is bright today.', example_translation: 'השמש בהירה היום.', related_words: ['sky', 'hot', 'star'], part_of_speech: 'noun', svg_key: 'sun', phonics_pattern: 'S-U-N (short u)', active: true },
  { word_id: 'w_hat', english: 'hat', hebrew: 'כּוֹבַע', phonetic: '/hæt/', category_id: 'phonics', world_id: 'alphabet_island', difficulty: 1, example_sentence: 'I wear a blue hat.', example_translation: 'אני חובש כובע כחול.', related_words: ['cat', 'blue', 'coat'], plural: 'hats', part_of_speech: 'noun', svg_key: 'hat', phonics_pattern: 'H-A-T (short a)', active: true },
  { word_id: 'w_map', english: 'map', hebrew: 'מַפָּה', phonetic: '/mæp/', category_id: 'phonics', world_id: 'alphabet_island', difficulty: 1, example_sentence: 'Look at the treasure map.', example_translation: 'הסתכל על מפת האוצר.', related_words: ['book', 'compass', 'travel'], plural: 'maps', part_of_speech: 'noun', svg_key: 'map', phonics_pattern: 'M-A-P (short a)', active: true },
  { word_id: 'w_cup', english: 'cup', hebrew: 'סֵפֶל', phonetic: '/kʌp/', category_id: 'phonics', world_id: 'alphabet_island', difficulty: 1, example_sentence: 'Here is a cup of water.', example_translation: 'הנה כוס מים.', related_words: ['water', 'milk', 'plate'], plural: 'cups', part_of_speech: 'noun', svg_key: 'cup', phonics_pattern: 'C-U-P (short u)', active: true },
  { word_id: 'w_bed', english: 'bed', hebrew: 'מִיטָּה', phonetic: '/bɛd/', category_id: 'phonics', world_id: 'alphabet_island', difficulty: 1, example_sentence: 'I sleep in my bed.', example_translation: 'אני ישן במיטה שלי.', related_words: ['room', 'home', 'night'], plural: 'beds', part_of_speech: 'noun', svg_key: 'bed', phonics_pattern: 'B-E-D (short e)', active: true },

  // COLORS & NUMBERS
  { word_id: 'w_red', english: 'red', hebrew: 'אָדוֹם', phonetic: '/rɛd/', category_id: 'colors_numbers', world_id: 'alphabet_island', difficulty: 1, example_sentence: 'I like red apples.', example_translation: 'אני אוהב תפוחים אדומים.', related_words: ['blue', 'green', 'apple'], part_of_speech: 'adjective', svg_key: 'color_red', active: true },
  { word_id: 'w_blue', english: 'blue', hebrew: 'כָּחוֹל', phonetic: '/bluː/', category_id: 'colors_numbers', world_id: 'alphabet_island', difficulty: 1, example_sentence: 'The ocean is blue.', example_translation: 'האוקיינוס כחול.', related_words: ['red', 'sky', 'water'], part_of_speech: 'adjective', svg_key: 'color_blue', active: true },
  { word_id: 'w_green', english: 'green', hebrew: 'יָרוֹק', phonetic: '/ɡriːn/', category_id: 'colors_numbers', world_id: 'alphabet_island', difficulty: 1, example_sentence: 'The forest is green.', example_translation: 'היער ירוק.', related_words: ['tree', 'leaf', 'yellow'], part_of_speech: 'adjective', svg_key: 'color_green', active: true },
  { word_id: 'w_yellow', english: 'yellow', hebrew: 'צָהוֹב', phonetic: '/ˈjɛloʊ/', category_id: 'colors_numbers', world_id: 'alphabet_island', difficulty: 1, example_sentence: 'Bananas are yellow.', example_translation: 'בננות הן צהובות.', related_words: ['sun', 'banana', 'star'], part_of_speech: 'adjective', svg_key: 'color_yellow', active: true },
  { word_id: 'w_five', english: 'five', hebrew: 'חָמֵשׁ', phonetic: '/faɪv/', category_id: 'colors_numbers', world_id: 'alphabet_island', difficulty: 1, example_sentence: 'I see five stars.', example_translation: 'אני רואה חמישה כוכבים.', related_words: ['one', 'ten', 'count'], part_of_speech: 'noun', svg_key: 'number_five', active: true },
  { word_id: 'w_ten', english: 'ten', hebrew: 'עֶשֶׂר', phonetic: '/tɛn/', category_id: 'colors_numbers', world_id: 'alphabet_island', difficulty: 1, example_sentence: 'We have ten fingers.', example_translation: 'יש לנו עשר אצבעות.', related_words: ['five', 'number', 'hand'], part_of_speech: 'noun', svg_key: 'number_ten', active: true },

  // ANIMAL KINGDOM — ANIMALS
  { word_id: 'w_dog', english: 'dog', hebrew: 'כֶּלֶב', phonetic: '/dɔːɡ/', category_id: 'animals', world_id: 'animal_kingdom', difficulty: 1, example_sentence: 'I have a friendly dog.', example_translation: 'יש לי כלב ידידותי.', related_words: ['cat', 'puppy', 'run'], plural: 'dogs', part_of_speech: 'noun', svg_key: 'dog', active: true },
  { word_id: 'w_lion', english: 'lion', hebrew: 'אַרְיֵה', phonetic: '/ˈlaɪən/', category_id: 'animals', world_id: 'animal_kingdom', difficulty: 1, example_sentence: 'The lion is strong.', example_translation: 'האריה חזק.', related_words: ['elephant', 'giraffe', 'king'], plural: 'lions', part_of_speech: 'noun', svg_key: 'lion', active: true },
  { word_id: 'w_elephant', english: 'elephant', hebrew: 'פִּיל', phonetic: '/ˈɛlɪfənt/', category_id: 'animals', world_id: 'animal_kingdom', difficulty: 2, example_sentence: 'The elephant drinks water.', example_translation: 'הפיל שותה מים.', related_words: ['big', 'gray', 'lion'], plural: 'elephants', part_of_speech: 'noun', svg_key: 'elephant', active: true },
  { word_id: 'w_bird', english: 'bird', hebrew: 'צִפּוֹר', phonetic: '/bɜːrd/', category_id: 'animals', world_id: 'animal_kingdom', difficulty: 1, example_sentence: 'A blue bird can fly.', example_translation: 'ציפור כחולה יכולה לעוף.', related_words: ['fly', 'sky', 'tree'], plural: 'birds', part_of_speech: 'noun', svg_key: 'bird', active: true },
  { word_id: 'w_fish', english: 'fish', hebrew: 'דָּג', phonetic: '/fɪʃ/', category_id: 'animals', world_id: 'animal_kingdom', difficulty: 1, example_sentence: 'The orange fish swims fast.', example_translation: 'הדג הכתום שוחה מהר.', related_words: ['swim', 'water', 'sea'], plural: 'fish', part_of_speech: 'noun', svg_key: 'fish', active: true },
  { word_id: 'w_giraffe', english: 'giraffe', hebrew: 'ג׳ִירָפָה', phonetic: '/dʒəˈræf/', category_id: 'animals', world_id: 'animal_kingdom', difficulty: 2, example_sentence: 'The giraffe has a long neck.', example_translation: 'לג׳ירפה יש צוואר ארוך.', related_words: ['tall', 'tree', 'leaf'], plural: 'giraffes', part_of_speech: 'noun', svg_key: 'giraffe', active: true },
  { word_id: 'w_turtle', english: 'turtle', hebrew: 'צָב', phonetic: '/ˈtɜːrtəl/', category_id: 'animals', world_id: 'animal_kingdom', difficulty: 2, example_sentence: 'The turtle walks slowly.', example_translation: 'הצב הולך לאט.', related_words: ['green', 'slow', 'water'], plural: 'turtles', part_of_speech: 'noun', svg_key: 'turtle', active: true },
  { word_id: 'w_dolphin', english: 'dolphin', hebrew: 'דּוֹלְפִין', phonetic: '/ˈdɒlfɪn/', category_id: 'animals', world_id: 'animal_kingdom', difficulty: 2, example_sentence: 'The dolphin jumps in the sea.', example_translation: 'הדולפין קופץ בים.', related_words: ['sea', 'swim', 'smart'], plural: 'dolphins', part_of_speech: 'noun', svg_key: 'dolphin', active: true },

  // NATURE & WEATHER
  { word_id: 'w_tree', english: 'tree', hebrew: 'עֵץ', phonetic: '/triː/', category_id: 'nature', world_id: 'animal_kingdom', difficulty: 1, example_sentence: 'Birds sit in the tall tree.', example_translation: 'ציפורים יושבות על העץ הגבוה.', related_words: ['green', 'forest', 'leaf'], plural: 'trees', part_of_speech: 'noun', svg_key: 'tree', active: true },
  { word_id: 'w_rain', english: 'rain', hebrew: 'גֶּשֶׁם', phonetic: '/reɪn/', category_id: 'nature', world_id: 'animal_kingdom', difficulty: 1, example_sentence: 'I hear the rain outside.', example_translation: 'אני שומע את הגשם בחוץ.', related_words: ['cloud', 'water', 'umbrella'], part_of_speech: 'noun', svg_key: 'rain', active: true },
  { word_id: 'w_flower', english: 'flower', hebrew: 'פֶּרַח', phonetic: '/ˈflaʊər/', category_id: 'nature', world_id: 'animal_kingdom', difficulty: 1, example_sentence: 'This flower smells sweet.', example_translation: 'לפרח הזה יש ריח מתוק.', related_words: ['garden', 'tree', 'bee'], plural: 'flowers', part_of_speech: 'noun', svg_key: 'flower', active: true },
  { word_id: 'w_mountain', english: 'mountain', hebrew: 'הַר', phonetic: '/ˈmaʊntən/', category_id: 'nature', world_id: 'animal_kingdom', difficulty: 2, example_sentence: 'We climbed the high mountain.', example_translation: 'טיפסנו על ההר הגבוה.', related_words: ['high', 'sky', 'nature'], plural: 'mountains', part_of_speech: 'noun', svg_key: 'mountain', active: true },

  // FOOD CITY — FOOD & FRUITS
  { word_id: 'w_apple', english: 'apple', hebrew: 'תַּפּוּחַ', phonetic: '/ˈæpəl/', category_id: 'food', world_id: 'food_city', difficulty: 1, example_sentence: 'I eat a sweet red apple.', example_translation: 'אני אוכל תפוח אדום ומתוק.', related_words: ['red', 'banana', 'orange', 'fruit'], plural: 'apples', part_of_speech: 'noun', svg_key: 'apple', active: true },
  { word_id: 'w_banana', english: 'banana', hebrew: 'בָּנָנָה', phonetic: '/bəˈnænə/', category_id: 'food', world_id: 'food_city', difficulty: 1, example_sentence: 'The monkey likes a yellow banana.', example_translation: 'הקוף אוהב בננה צהובה.', related_words: ['yellow', 'apple', 'sweet'], plural: 'bananas', part_of_speech: 'noun', svg_key: 'banana', active: true },
  { word_id: 'w_water', english: 'water', hebrew: 'מַיִם', phonetic: '/ˈwɔːtər/', category_id: 'food', world_id: 'food_city', difficulty: 1, example_sentence: 'Can I have some water, please?', example_translation: 'אפשר לקבל קצת מים, בבקשה?', related_words: ['drink', 'cup', 'cold'], part_of_speech: 'noun', svg_key: 'water', active: true },
  { word_id: 'w_bread', english: 'bread', hebrew: 'לֶחֶם', phonetic: '/brɛd/', category_id: 'food', world_id: 'food_city', difficulty: 1, example_sentence: 'We buy fresh bread at the shop.', example_translation: 'אנחנו קונים לחם טרי בחנות.', related_words: ['cheese', 'milk', 'eat'], part_of_speech: 'noun', svg_key: 'bread', active: true },
  { word_id: 'w_milk', english: 'milk', hebrew: 'חָלָב', phonetic: '/mɪlk/', category_id: 'food', world_id: 'food_city', difficulty: 1, example_sentence: 'Milk is in the fridge.', example_translation: 'החלב נמצא במקרר.', related_words: ['drink', 'cup', 'cheese'], part_of_speech: 'noun', svg_key: 'milk', active: true },
  { word_id: 'w_icecream', english: 'ice cream', hebrew: 'גְּלִידָה', phonetic: '/ˈaɪs kriːm/', category_id: 'food', world_id: 'food_city', difficulty: 1, example_sentence: 'I would like chocolate ice cream.', example_translation: 'אני רוצה גלידת שוקולד.', related_words: ['sweet', 'cold', 'chocolate'], part_of_speech: 'noun', svg_key: 'icecream', active: true },
  { word_id: 'w_pizza', english: 'pizza', hebrew: 'פִּיצָה', phonetic: '/ˈpiːtsə/', category_id: 'food', world_id: 'food_city', difficulty: 1, example_sentence: 'Let us share a hot pizza.', example_translation: 'בואו נחלוק פיצה חמה.', related_words: ['cheese', 'dinner', 'eat'], plural: 'pizzas', part_of_speech: 'noun', svg_key: 'pizza', active: true },
  { word_id: 'w_orange', english: 'orange', hebrew: 'תַּפּוּז', phonetic: '/ˈɒrɪndʒ/', category_id: 'food', world_id: 'food_city', difficulty: 1, example_sentence: 'I drink fresh orange juice.', example_translation: 'אני שותה מיץ תפוזים טרי.', related_words: ['apple', 'fruit', 'sweet'], plural: 'oranges', part_of_speech: 'noun', svg_key: 'orange', active: true },

  // CAFE & SHOPPING
  { word_id: 'w_menu', english: 'menu', hebrew: 'תַּפְרִיט', phonetic: '/ˈmɛnjuː/', category_id: 'restaurant', world_id: 'food_city', difficulty: 2, example_sentence: 'Can I see the menu, please?', example_translation: 'אפשר לראות את התפריט, בבקשה?', related_words: ['restaurant', 'order', 'food'], plural: 'menus', part_of_speech: 'noun', svg_key: 'menu', active: true },
  { word_id: 'w_please', english: 'please', hebrew: 'בְּבַקָּשָׁה', phonetic: '/pliːz/', category_id: 'restaurant', world_id: 'food_city', difficulty: 1, example_sentence: 'Small ice cream, please.', example_translation: 'גלידה קטנה, בבקשה.', related_words: ['thank you', 'polite', 'help'], part_of_speech: 'expression', svg_key: 'spark', active: true },
  { word_id: 'w_thankyou', english: 'thank you', hebrew: 'תּוֹדָה רַבָּה', phonetic: '/θæŋk juː/', category_id: 'restaurant', world_id: 'food_city', difficulty: 1, example_sentence: 'Thank you for your help!', example_translation: 'תודה על העזרה שלך!', related_words: ['please', 'welcome', 'friend'], part_of_speech: 'expression', svg_key: 'heart', active: true },
  { word_id: 'w_market', english: 'supermarket', hebrew: 'סוּפֶּרְמַרְקֶט', phonetic: '/ˈsuːpərmɑːrkɪt/', category_id: 'restaurant', world_id: 'food_city', difficulty: 2, example_sentence: 'We go to the supermarket together.', example_translation: 'אנחנו הולכים יחד לסופרמרקט.', related_words: ['shop', 'milk', 'bread'], plural: 'supermarkets', part_of_speech: 'noun', svg_key: 'basket', active: true },

  // SCHOOL TOWN — SCHOOL & CLASSROOM
  { word_id: 'w_book', english: 'book', hebrew: 'סֵפֶר', phonetic: '/bʊk/', category_id: 'school', world_id: 'school_town', difficulty: 1, example_sentence: 'I read an adventure book.', example_translation: 'אני קורא ספר הרפתקאות.', related_words: ['read', 'school', 'story'], plural: 'books', part_of_speech: 'noun', svg_key: 'book', active: true },
  { word_id: 'w_pencil', english: 'pencil', hebrew: 'עִיפָּרוֹן', phonetic: '/ˈpɛnsəl/', category_id: 'school', world_id: 'school_town', difficulty: 1, example_sentence: 'I write with a yellow pencil.', example_translation: 'אני כותב בעיפרון צהוב.', related_words: ['write', 'draw', 'notebook'], plural: 'pencils', part_of_speech: 'noun', svg_key: 'pencil', active: true },
  { word_id: 'w_backpack', english: 'backpack', hebrew: 'יַלְקוּט', phonetic: '/ˈbækpæk/', category_id: 'school', world_id: 'school_town', difficulty: 2, example_sentence: 'My books are in my backpack.', example_translation: 'הספרים שלי נמצאים בילקוט.', related_words: ['school', 'book', 'pencil'], plural: 'backpacks', part_of_speech: 'noun', svg_key: 'backpack', active: true },
  { word_id: 'w_teacher', english: 'teacher', hebrew: 'מוֹרֶה / מוֹרָה', phonetic: '/ˈtiːtʃər/', category_id: 'school', world_id: 'school_town', difficulty: 1, example_sentence: 'Our teacher helps us learn.', example_translation: 'המורה שלנו עוזרת לנו ללמוד.', related_words: ['school', 'class', 'learn'], plural: 'teachers', part_of_speech: 'noun', svg_key: 'school', active: true },
  { word_id: 'w_friend', english: 'friend', hebrew: 'חָבֵר', phonetic: '/frɛnd/', category_id: 'school', world_id: 'school_town', difficulty: 1, example_sentence: 'I play soccer with my friend.', example_translation: 'אני משחק כדורגל עם חבר שלי.', related_words: ['play', 'happy', 'school'], plural: 'friends', part_of_speech: 'noun', svg_key: 'friend', active: true },
  { word_id: 'w_soccer', english: 'soccer', hebrew: 'כַּדּוּרֶגֶל', phonetic: '/ˈsɒkər/', category_id: 'school', world_id: 'school_town', difficulty: 1, example_sentence: 'We play soccer after school.', example_translation: 'אנחנו משחקים כדורגל אחרי בית הספר.', related_words: ['ball', 'play', 'run'], part_of_speech: 'noun', svg_key: 'ball', active: true },

  // FAMILY & HOME
  { word_id: 'w_family', english: 'family', hebrew: 'מִשְׁפָּחָה', phonetic: '/ˈfæməli/', category_id: 'family_home', world_id: 'school_town', difficulty: 1, example_sentence: 'I love my family.', example_translation: 'אני אוהב את המשפחה שלי.', related_words: ['home', 'brother', 'mother'], plural: 'families', part_of_speech: 'noun', svg_key: 'home', active: true },
  { word_id: 'w_brother', english: 'brother', hebrew: 'אָח', phonetic: '/ˈbrʌðər/', category_id: 'family_home', world_id: 'school_town', difficulty: 1, example_sentence: 'My brother and I build Lego.', example_translation: 'אח שלי ואני בונים בלגו.', related_words: ['family', 'friend', 'play'], plural: 'brothers', part_of_speech: 'noun', svg_key: 'friend', active: true },
  { word_id: 'w_house', english: 'house', hebrew: 'בַּיִת', phonetic: '/haʊs/', category_id: 'family_home', world_id: 'school_town', difficulty: 1, example_sentence: 'Our house has a sunny garden.', example_translation: 'לבית שלנו יש גינה שטופת שמש.', related_words: ['room', 'door', 'family'], plural: 'houses', part_of_speech: 'noun', svg_key: 'home', active: true },
  { word_id: 'w_kitchen', english: 'kitchen', hebrew: 'מִטְבָּח', phonetic: '/ˈkɪtʃən/', category_id: 'family_home', world_id: 'school_town', difficulty: 2, example_sentence: 'Dinner is ready in the kitchen.', example_translation: 'ארוחת הערב מוכנה במטבח.', related_words: ['house', 'food', 'table'], plural: 'kitchens', part_of_speech: 'noun', svg_key: 'cup', active: true },

  // SPACE STATION — ACTIONS, EMOTIONS, SPACE & SCIENCE
  { word_id: 'w_rocket', english: 'rocket', hebrew: 'טִיל חָלָל', phonetic: '/ˈrɒkɪt/', category_id: 'space_tech', world_id: 'space_station', difficulty: 1, example_sentence: 'The rocket flies to the moon.', example_translation: 'טיל החלל טס אל הירח.', related_words: ['star', 'planet', 'space'], plural: 'rockets', part_of_speech: 'noun', svg_key: 'rocket', active: true },
  { word_id: 'w_planet', english: 'planet', hebrew: 'כּוֹכַב לֶכֶת', phonetic: '/ˈplænɪt/', category_id: 'space_tech', world_id: 'space_station', difficulty: 2, example_sentence: 'Earth is our blue planet.', example_translation: 'כדור הארץ הוא כוכב הלכת הכחול שלנו.', related_words: ['star', 'rocket', 'moon'], plural: 'planets', part_of_speech: 'noun', svg_key: 'planet', active: true },
  { word_id: 'w_star', english: 'star', hebrew: 'כּוֹכָב', phonetic: '/stɑːr/', category_id: 'space_tech', world_id: 'space_station', difficulty: 1, example_sentence: 'Look at the bright star!', example_translation: 'הסתכל על הכוכב הזוהר!', related_words: ['night', 'sky', 'moon'], plural: 'stars', part_of_speech: 'noun', svg_key: 'star', active: true },
  { word_id: 'w_compass', english: 'compass', hebrew: 'מַצְפֵּן', phonetic: '/ˈkʌmpəs/', category_id: 'space_tech', world_id: 'space_station', difficulty: 2, example_sentence: 'A compass points north.', example_translation: 'מצפן מצביע צפונה.', related_words: ['map', 'explore', 'north'], plural: 'compasses', part_of_speech: 'noun', svg_key: 'compass', active: true },
  { word_id: 'w_happy', english: 'happy', hebrew: 'שָׂמֵחַ', phonetic: '/ˈhæpi/', category_id: 'emotions_actions', world_id: 'space_station', difficulty: 1, example_sentence: 'I feel happy when I learn.', example_translation: 'אני מרגיש שמח כשאני לומד.', related_words: ['smile', 'excited', 'friend'], opposite: 'sad', part_of_speech: 'adjective', svg_key: 'sun', active: true },
  { word_id: 'w_explore', english: 'explore', hebrew: 'לַחְקוֹר', phonetic: '/ɪkˈsplɔːr/', category_id: 'emotions_actions', world_id: 'space_station', difficulty: 2, example_sentence: 'Let us explore a new island!', example_translation: 'בואו נחקור אי חדש!', related_words: ['adventure', 'map', 'discover'], part_of_speech: 'verb', svg_key: 'compass', active: true },
  { word_id: 'w_listen', english: 'listen', hebrew: 'לְהַקְשִׁיב', phonetic: '/ˈlɪsən/', category_id: 'emotions_actions', world_id: 'space_station', difficulty: 2, example_sentence: 'Listen carefully to the sound.', example_translation: 'הקשב היטב לצליל.', related_words: ['hear', 'speak', 'music'], part_of_speech: 'verb', svg_key: 'headphones', active: true },
  { word_id: 'w_build', english: 'build', hebrew: 'לִבְנוֹת', phonetic: '/bɪld/', category_id: 'emotions_actions', world_id: 'space_station', difficulty: 2, example_sentence: 'We can build a tall tower.', example_translation: 'אנחנו יכולים לבנות מגדל גבוה.', related_words: ['make', 'play', 'house'], part_of_speech: 'verb', svg_key: 'rocket', active: true },

  // TRAVEL WORLD — TRAVEL, AIRPORT & EVERYDAY ENGLISH
  { word_id: 'w_airplane', english: 'airplane', hebrew: 'מָטוֹס', phonetic: '/ˈɛərpleɪn/', category_id: 'travel', world_id: 'travel_world', difficulty: 1, example_sentence: 'The red airplane flies above the clouds.', example_translation: 'המטוס האדום טס מעל העננים.', related_words: ['airport', 'fly', 'ticket'], plural: 'airplanes', part_of_speech: 'noun', svg_key: 'airplane', active: true },
  { word_id: 'w_passport', english: 'passport', hebrew: 'דַּרְכּוֹן', phonetic: '/ˈpæspɔːrt/', category_id: 'travel', world_id: 'travel_world', difficulty: 2, example_sentence: 'Here is my passport, please.', example_translation: 'הנה הדרכון שלי, בבקשה.', related_words: ['airport', 'ticket', 'travel'], plural: 'passports', part_of_speech: 'noun', svg_key: 'passport', active: true },
  { word_id: 'w_ticket', english: 'ticket', hebrew: 'כַּרְטִיס', phonetic: '/ˈtɪkɪt/', category_id: 'travel', world_id: 'travel_world', difficulty: 2, example_sentence: 'Check the gate on your ticket.', example_translation: 'בדוק את השער על הכרטיס שלך.', related_words: ['passport', 'gate', 'airplane'], plural: 'tickets', part_of_speech: 'noun', svg_key: 'ticket', active: true },
  { word_id: 'w_suitcase', english: 'suitcase', hebrew: 'מִזְוָודָה', phonetic: '/ˈsuːtkeɪs/', category_id: 'travel', world_id: 'travel_world', difficulty: 2, example_sentence: 'I packed my blue suitcase.', example_translation: 'ארזתי את המזוודה הכחולה שלי.', related_words: ['travel', 'hotel', 'clothes'], plural: 'suitcases', part_of_speech: 'noun', svg_key: 'suitcase', active: true },
  { word_id: 'w_beach', english: 'beach', hebrew: 'חוֹף יָם', phonetic: '/biːtʃ/', category_id: 'travel', world_id: 'travel_world', difficulty: 1, example_sentence: 'We swim at the sunny beach.', example_translation: 'אנחנו שוחים בחוף הים השמשי.', related_words: ['sea', 'sun', 'sand'], plural: 'beaches', part_of_speech: 'noun', svg_key: 'beach', active: true },
  { word_id: 'w_excuseme', english: 'excuse me', hebrew: 'סְלִיחָה', phonetic: '/ɪkˈskjuːz miː/', category_id: 'everyday', world_id: 'travel_world', difficulty: 2, example_sentence: 'Excuse me, where is gate five?', example_translation: 'סליחה, איפה שער חמש?', related_words: ['please', 'help', 'where'], part_of_speech: 'expression', svg_key: 'compass', active: true },
  { word_id: 'w_help', english: 'can you help me', hebrew: 'אֶפְשָׁר עֶזְרָה?', phonetic: '/kæn juː hɛlp miː/', category_id: 'everyday', world_id: 'travel_world', difficulty: 2, example_sentence: 'Excuse me, can you help me?', example_translation: 'סליחה, תוכל לעזור לי?', related_words: ['excuse me', 'please', 'thank you'], part_of_speech: 'expression', svg_key: 'spark', active: true },
  { word_id: 'w_myname', english: 'my name is', hebrew: 'קוֹרְאִים לִי', phonetic: '/maɪ neɪm ɪz/', category_id: 'everyday', world_id: 'travel_world', difficulty: 1, example_sentence: 'Hello! My name is Alon.', example_translation: 'שלום! קוראים לי אלון.', related_words: ['hello', 'friend', 'nice to meet you'], part_of_speech: 'expression', svg_key: 'friend', active: true },
];

const _dedupeVocab = (lists: VocabularyItem[][]): VocabularyItem[] => {
  const seen = new Set<string>();
  const out: VocabularyItem[] = [];
  for (const list of lists) {
    for (const item of list) {
      if (!seen.has(item.word_id)) {
        seen.add(item.word_id);
        out.push(item);
      }
    }
  }
  return out;
};

export const INITIAL_VOCABULARY: VocabularyItem[] = _dedupeVocab([
  CORE_VOCABULARY,
  EXTRA_VOCABULARY,
  NINETY_DAY_EXTRA_VOCAB,
]);

export const NINETY_DAY_MISSIONS: DailyMissionUnit[] = buildNinetyDayMissions(INITIAL_VOCABULARY);

export const ALL_READING_PASSAGES: ReadingPassage[] = [
  ...BASE_READING_PASSAGES,
  ...MORE_READING_PASSAGES,
];

const CORE_STORIES: InteractiveStory[] = [
  {
    story_id: 'story_meadow_explorer',
    title_en: 'The Secret of Animal Meadow',
    title_he: 'הסוד של עמק החיות',
    world_id: 'animal_kingdom',
    difficulty: 1,
    cover_image: DESIGN_TOKENS.mediaPaths.sceneAnimalKingdom,
    target_words: ['w_dog', 'w_bird', 'w_tree', 'w_water', 'w_turtle'],
    scenes: [
      {
        id: 's1',
        speaker: 'Navi',
        english_text: 'Good morning! Near the tall green tree, a little blue bird sings a happy song.',
        hebrew_text: 'בוקר טוב! ליד העץ הירוק והגבוה, ציפור כחולה קטנה שרה שיר שמח.',
        highlighted_words: ['w_tree', 'w_green', 'w_blue', 'w_bird', 'w_happy'],
        choice_prompt_en: 'Where should we walk next?',
        choice_prompt_he: 'לאן נלך עכשיו?',
        choices: [
          {
            id: 'c1',
            label_en: 'Walk across the water stones',
            label_he: 'נחצה על אבני הנחל במים',
            reaction_en: 'Great choice! Splash! Look, a green turtle smiles at us from the cool water.',
            reaction_he: 'בחירה נהדרת! תראו, צב ירוק מחייך אלינו מתוך המים הקרירים.',
          },
          {
            id: 'c2',
            label_en: 'Follow the friendly dog',
            label_he: 'נעקוב אחרי הכלב הידידותי',
            reaction_en: 'Woof! The friendly dog runs toward a bright flower path and wags its tail!',
            reaction_he: 'הב! הכלב הידידותי רץ אל שביל הפרחים ומכשכש בזנב!',
          },
        ],
      },
      {
        id: 's2',
        speaker: 'Navi',
        english_text: 'At the end of the path, an elephant drinks cool water beside a quiet turtle.',
        hebrew_text: 'בקצה השביל, פיל שותה מים קרירים ליד צב רגוע.',
        highlighted_words: ['w_elephant', 'w_water', 'w_turtle'],
        comprehension: {
          question_en: 'What is the elephant drinking?',
          question_he: 'מה הפיל שותה?',
          options: [
            { label_en: 'Cool water', label_he: 'מים קרירים', is_correct: true },
            { label_en: 'Yellow banana', label_he: 'בננה צהובה', is_correct: false },
            { label_en: 'A blue book', label_he: 'ספר כחול', is_correct: false },
          ],
        },
      },
    ],
  },
  {
    story_id: 'story_gelato_market',
    title_en: 'Afternoon at Food City',
    title_he: 'אחר צהריים בעיר האוכל',
    world_id: 'food_city',
    difficulty: 2,
    cover_image: DESIGN_TOKENS.mediaPaths.sceneFoodCity,
    target_words: ['w_apple', 'w_banana', 'w_icecream', 'w_please', 'w_thankyou'],
    scenes: [
      {
        id: 'f1',
        speaker: 'Navi',
        english_text: 'The sun shines over Food City! Red apples and yellow bananas fill the market baskets.',
        hebrew_text: 'השמש זורחת מעל עיר האוכל! תפוחים אדומים ובננות צהובות ממלאים את סלי השוק.',
        highlighted_words: ['w_sun', 'w_red', 'w_apple', 'w_yellow', 'w_banana'],
        choice_prompt_en: 'What will you put in your basket?',
        choice_prompt_he: 'מה תשימו בסל שלכם?',
        choices: [
          {
            id: 'fc1',
            label_en: 'Two sweet red apples',
            label_he: 'שני תפוחים אדומים מתוקים',
            reaction_en: 'Crunchy and sweet! The fruit seller smiles and says: "Great pick!"',
            reaction_he: 'פריך ומתוק! מוכר הפירות מחייך ואומר: "בחירה מצוינת!"',
          },
          {
            id: 'fc2',
            label_en: 'Fresh bread and cold milk',
            label_he: 'לחם טרי וחלב קר',
            reaction_en: 'Wonderful! Now we have everything for a picnic with our friends.',
            reaction_he: 'נפלא! עכשיו יש לנו הכל לפיקניק עם החברים.',
          },
        ],
      },
      {
        id: 'f2',
        speaker: 'Navi',
        english_text: 'Next we visit the Gelateria. "One chocolate ice cream, please!" "Here you go!" "Thank you!"',
        hebrew_text: 'אחר כך אנחנו מבקרים בגלידריה. "גלידת שוקולד אחת, בבקשה!" "בבקשה!" "תודה רבה!"',
        highlighted_words: ['w_icecream', 'w_please', 'w_thankyou'],
        comprehension: {
          question_en: 'Which polite word do we say when we get our ice cream?',
          question_he: 'איזו מילת נימוס אומרים כשמקבלים את הגלידה?',
          options: [
            { label_en: 'Thank you!', label_he: 'תודה רבה!', is_correct: true },
            { label_en: 'Mountain!', label_he: 'הר!', is_correct: false },
            { label_en: 'Suitcase!', label_he: 'מזוודה!', is_correct: false },
          ],
        },
      },
    ],
  },
];

export const INTERACTIVE_STORIES: InteractiveStory[] = [
  ...CORE_STORIES,
  ...EXTRA_STORIES,
  ...MORE_STORIES,
];

const CORE_SIMULATIONS: RealLifeSimulation[] = [
  {
    sim_id: 'sim_ice_cream',
    title_en: 'Ordering Ice Cream',
    title_he: 'הזמנת גלידה בחו״ל',
    location_en: 'Food City Gelateria',
    location_he: 'גלידריית עיר האוכל',
    difficulty: 1,
    scene_image: DESIGN_TOKENS.mediaPaths.sceneFoodCity,
    world_id: 'food_city',
    essential_words: ['w_icecream', 'w_please', 'w_thankyou'],
    steps: [
      {
        id: 'ic1',
        npc_name: 'Marco',
        npc_role_he: 'מוכר הגלידה',
        npc_line_en: 'Hello! Welcome to Food City Gelateria. What would you like today?',
        npc_line_he: 'שלום! ברוכים הבאים לגלידריה. מה תרצה להזמין היום?',
        objective_he: 'הזמן גלידת שוקולד בנימוס באנגלית',
        options: [
          {
            id: 'o1',
            reply_en: 'I would like chocolate ice cream, please.',
            reply_he: 'אני רוצה גלידת שוקולד, בבקשה.',
            is_best: true,
            feedback_en: 'Perfect polite order! Natural and clear English.',
            feedback_he: 'הזמנה מנומסת ומושלמת! אנגלית ברורה וטבעית.',
            target_word_id: 'w_icecream',
          },
          {
            id: 'o2',
            reply_en: 'Where is my backpack?',
            reply_he: 'איפה הילקוט שלי?',
            is_best: false,
            feedback_en: 'Almost! Remember we are ordering ice cream right now. Try choosing the food reply.',
            feedback_he: 'כמעט! זכרו שאנחנו מזמינים עכשיו גלידה. נסו לבחור את התשובה על הגלידה.',
          },
        ],
      },
      {
        id: 'ic2',
        npc_name: 'Marco',
        npc_role_he: 'מוכר הגלידה',
        npc_line_en: 'Great choice! Would you like a small cone or a large cone?',
        npc_line_he: 'בחירה נהדרת! תרצה גביע קטן או גדול?',
        objective_he: 'ענה לגבי הגודל עם מילת הנימוס please',
        options: [
          {
            id: 'o3',
            reply_en: 'Small, please!',
            reply_he: 'קטן, בבקשה!',
            is_best: true,
            feedback_en: 'Awesome! Short, polite, and super useful in real life.',
            feedback_he: 'מעולה! קצר, מנומס ושימושי מאוד בחיים האמיתיים.',
            target_word_id: 'w_please',
          },
          {
            id: 'o4',
            reply_en: 'The elephant is big.',
            reply_he: 'הפיל גדול.',
            is_best: false,
            feedback_en: 'Good sentence, but Marco asked if you want small or large!',
            feedback_he: 'משפט יפה, אבל מרקו שאל אם תרצה קטן או גדול!',
          },
        ],
      },
      {
        id: 'ic3',
        npc_name: 'Marco',
        npc_role_he: 'מוכר הגלידה',
        npc_line_en: 'Here you go! Enjoy your chocolate ice cream.',
        npc_line_he: 'בבקשה! תיהנה מגלידת השוקולד שלך.',
        objective_he: 'סיים את השיחה באמירת תודה',
        options: [
          {
            id: 'o5',
            reply_en: 'Thank you very much!',
            reply_he: 'תודה רבה מאוד!',
            is_best: true,
            feedback_en: 'Bravo! You completed a real-life order in English!',
            feedback_he: 'כל הכבוד! השלמתם הזמנה אמיתית באנגלית!',
            target_word_id: 'w_thankyou',
          },
          {
            id: 'o6',
            reply_en: 'Good night!',
            reply_he: 'לילה טוב!',
            is_best: false,
            feedback_en: 'It is sunny afternoon! Let us say Thank you to Marco.',
            feedback_he: 'עכשיו אחר צהריים שמשי! בואו נאמר למרקו תודה רבה.',
          },
        ],
      },
    ],
  },
  {
    sim_id: 'sim_supermarket',
    title_en: 'At the Supermarket',
    title_he: 'קניות בסופרמרקט',
    location_en: 'Food City Market',
    location_he: 'שוק עיר האוכל',
    difficulty: 1,
    scene_image: DESIGN_TOKENS.mediaPaths.sceneFoodCity,
    world_id: 'food_city',
    essential_words: ['w_apple', 'w_milk', 'w_bread', 'w_excuseme'],
    steps: [
      {
        id: 'sm1',
        npc_name: 'Maya',
        npc_role_he: 'עובדת הסופרמרקט',
        npc_line_en: 'Hi there! Can I help you find something in the supermarket?',
        npc_line_he: 'היי! אפשר לעזור לך למצוא משהו בסופרמרקט?',
        objective_he: 'שאל היכן נמצאים התפוחים',
        options: [
          {
            id: 'smo1',
            reply_en: 'Excuse me, where are the apples?',
            reply_he: 'סליחה, איפה התפוחים?',
            is_best: true,
            feedback_en: 'Spot on! "Excuse me, where are..." works in any shop in the world.',
            feedback_he: 'בול! המשפט הזה יעזור לכם בכל חנות בעולם.',
            target_word_id: 'w_apple',
          },
          {
            id: 'smo2',
            reply_en: 'I can fly a rocket.',
            reply_he: 'אני יכול להטיס טיל.',
            is_best: false,
            feedback_en: 'Cool dream! Now let us ask Maya where the apples are.',
            feedback_he: 'חלום מגניב! עכשיו בואו נשאל את מאיה איפה התפוחים.',
          },
        ],
      },
      {
        id: 'sm2',
        npc_name: 'Maya',
        npc_role_he: 'עובדת הסופרמרקט',
        npc_line_en: 'The red apples are right here! Do you also need milk or bread?',
        npc_line_he: 'התפוחים האדומים ממש כאן! צריך גם חלב או לחם?',
        objective_he: 'בקש חלב ולחם טרי',
        options: [
          {
            id: 'smo3',
            reply_en: 'Yes, I need milk and fresh bread, please.',
            reply_he: 'כן, אני צריך חלב ולחם טרי, בבקשה.',
            is_best: true,
            feedback_en: 'Fantastic! You used milk, bread, and please together!',
            feedback_he: 'נהדר! שילבתם חלב, לחם ו-please במשפט אחד!',
            target_word_id: 'w_milk',
          },
          {
            id: 'smo4',
            reply_en: 'The bird is in the tree.',
            reply_he: 'הציפור על העץ.',
            is_best: false,
            feedback_en: 'Let us answer Maya about milk and bread!',
            feedback_he: 'בואו נענה למאיה לגבי החלב והלחם!',
          },
        ],
      },
    ],
  },
  {
    sim_id: 'sim_airport',
    title_en: 'At the Airport',
    title_he: 'בשדה התעופה',
    location_en: 'Travel World Terminal',
    location_he: 'טרמינל עולם הטיולים',
    difficulty: 2,
    scene_image: DESIGN_TOKENS.mediaPaths.worldMap,
    world_id: 'travel_world',
    essential_words: ['w_passport', 'w_ticket', 'w_airplane', 'w_help'],
    steps: [
      {
        id: 'ap1',
        npc_name: 'Captain Dan',
        npc_role_he: 'דייל קרקע בשדה התעופה',
        npc_line_en: 'Good morning, traveler! May I see your passport and ticket, please?',
        npc_line_he: 'בוקר טוב, מטייל! אפשר לראות את הדרכון והכרטיס שלך, בבקשה?',
        objective_he: 'הגש את הדרכון והכרטיס באנגלית',
        options: [
          {
            id: 'apo1',
            reply_en: 'Here is my passport and my ticket.',
            reply_he: 'הנה הדרכון שלי והכרטיס שלי.',
            is_best: true,
            feedback_en: 'Excellent! Clear and confident travel English.',
            feedback_he: 'מצוין! אנגלית בטוחה וברורה לטיול בחו״ל.',
            target_word_id: 'w_passport',
          },
          {
            id: 'apo2',
            reply_en: 'I like yellow bananas.',
            reply_he: 'אני אוהב בננות צהובות.',
            is_best: false,
            feedback_en: 'Try handing over your passport and ticket first!',
            feedback_he: 'נסו קודם להגיש את הדרכון והכרטיס!',
          },
        ],
      },
      {
        id: 'ap2',
        npc_name: 'Captain Dan',
        npc_role_he: 'דייל קרקע בשדה התעופה',
        npc_line_en: 'Thank you! Your airplane leaves from Gate Five. Do you have any questions?',
        npc_line_he: 'תודה! המטוס שלך ממריא משער חמש. יש לך שאלות?',
        objective_he: 'שאל היכן נמצא שער חמש',
        options: [
          {
            id: 'apo3',
            reply_en: 'Excuse me, can you help me find Gate Five?',
            reply_he: 'סליחה, תוכל לעזור לי למצוא את שער חמש?',
            is_best: true,
            feedback_en: 'Superb! Ready for real international travel!',
            feedback_he: 'אלוף! מוכנים לגמרי לטיסה אמיתית לחו״ל!',
            target_word_id: 'w_help',
          },
          {
            id: 'apo4',
            reply_en: 'My pencil is blue.',
            reply_he: 'העיפרון שלי כחול.',
            is_best: false,
            feedback_en: 'Let us ask where Gate Five is so we catch our airplane!',
            feedback_he: 'בואו נשאל איפה שער חמש כדי שנספיק למטוס!',
          },
        ],
      },
    ],
  },
  {
    sim_id: 'sim_new_friend',
    title_en: 'Meeting a New Friend',
    title_he: 'היכרות עם חבר חדש',
    location_en: 'School Town Courtyard',
    location_he: 'חצר עיירת בית הספר',
    difficulty: 1,
    scene_image: DESIGN_TOKENS.mediaPaths.sceneAnimalKingdom,
    world_id: 'school_town',
    essential_words: ['w_myname', 'w_friend', 'w_soccer', 'w_happy'],
    steps: [
      {
        id: 'nf1',
        npc_name: 'Liam',
        npc_role_he: 'חבר חדש מלונדון',
        npc_line_en: 'Hi! My name is Liam. What is your name?',
        npc_line_he: 'היי! קוראים לי ליאם. איך קוראים לך?',
        objective_he: 'הצג את עצמך בנימוס באנגלית',
        options: [
          {
            id: 'nfo1',
            reply_en: 'Hello Liam! Nice to meet you!',
            reply_he: 'שלום ליאם! נעים להכיר אותך!',
            is_best: true,
            feedback_en: 'Warm and friendly greeting!',
            feedback_he: 'פתיחה חמה וידידותית!',
            target_word_id: 'w_myname',
          },
          {
            id: 'nfo2',
            reply_en: 'Where is the supermarket?',
            reply_he: 'איפה הסופרמרקט?',
            is_best: false,
            feedback_en: 'Liam just introduced himself — say hello back!',
            feedback_he: 'ליאם בדיוק הציג את עצמו — בואו נאמר לו שלום בחזרה!',
          },
        ],
      },
      {
        id: 'nf2',
        npc_name: 'Liam',
        npc_role_he: 'חבר חדש מלונדון',
        npc_line_en: 'Do you want to play soccer with me?',
        npc_line_he: 'רוצה לשחק איתי כדורגל?',
        objective_he: 'ענה בשמחה והזמן לשחק יחד',
        options: [
          {
            id: 'nfo3',
            reply_en: 'Yes! I love soccer. Let us play!',
            reply_he: 'כן! אני אוהב כדורגל. בוא נשחק!',
            is_best: true,
            feedback_en: 'Awesome conversation! You made a new English-speaking friend.',
            feedback_he: 'שיחה נהדרת! הכרתם חבר חדש דובר אנגלית.',
            target_word_id: 'w_soccer',
          },
          {
            id: 'nfo4',
            reply_en: 'The menu is on the table.',
            reply_he: 'התפריט על השולחן.',
            is_best: false,
            feedback_en: 'Liam asked about playing soccer — answer him!',
            feedback_he: 'ליאם שאל על משחק כדורגל — בואו נענה לו!',
          },
        ],
      },
    ],
  },
];

export const REAL_LIFE_SIMULATIONS: RealLifeSimulation[] = [
  ...CORE_SIMULATIONS,
  ...EXTRA_SIMULATIONS,
  ...MORE_SIMULATIONS,
];

export const ACHIEVEMENTS: AchievementDef[] = [
  { achievement_id: 'ach_first_word', name_en: 'First Discovery', name_he: 'תגלית ראשונה', description_he: 'למדו את המילה הראשונה שלכם באנגלית', reward_xp: 30, reward_stars: 2, icon_key: 'spark', criteria_type: 'words_introduced', criteria_value: 1 },
  { achievement_id: 'ach_ten_words', name_en: 'Word Explorer', name_he: 'חוקר מילים', description_he: 'פגשו ותרגלו 10 מילים שונות', reward_xp: 75, reward_stars: 5, icon_key: 'compass', criteria_type: 'words_introduced', criteria_value: 10 },
  { achievement_id: 'ach_twenty_words', name_en: 'Vocabulary Builder', name_he: 'בונה אוצר מילים', description_he: 'פגשו 20 מילים בעולמות ההרפתקה', reward_xp: 120, reward_stars: 8, icon_key: 'book', criteria_type: 'words_introduced', criteria_value: 20 },
  { achievement_id: 'ach_fifty_words', name_en: 'Word Champion', name_he: 'אלוף אוצר מילים', description_he: 'פגשו ותרגלו 50 מילים שונות במסע 90 הימים', reward_xp: 220, reward_stars: 14, icon_key: 'star', criteria_type: 'words_introduced', criteria_value: 50 },
  { achievement_id: 'ach_first_mastered', name_en: 'Memory Keeper', name_he: 'שומר הזיכרון', description_he: 'הגיעו לשליטה מלאה במילה אחת אחרי חזרה מרווחת', reward_xp: 100, reward_stars: 6, icon_key: 'star', criteria_type: 'words_mastered', criteria_value: 1 },
  { achievement_id: 'ach_five_mastered', name_en: 'True Master', name_he: 'שליטה אמיתית', description_he: 'הגיעו לשליטה מלאה ב-5 מילים לאורך זמן', reward_xp: 200, reward_stars: 12, icon_key: 'trophy', criteria_type: 'words_mastered', criteria_value: 5 },
  { achievement_id: 'ach_first_story', name_en: 'Story Traveler', name_he: 'מספר סיפורים', description_he: 'השלימו סיפור אינטראקטיבי ראשון', reward_xp: 80, reward_stars: 5, icon_key: 'book', criteria_type: 'stories_done', criteria_value: 1 },
  { achievement_id: 'ach_first_sim', name_en: 'Real-Life Hero', name_he: 'גיבור החיים האמיתיים', description_he: 'השלימו שיחה אמיתית בסימולציה', reward_xp: 90, reward_stars: 6, icon_key: 'airplane', criteria_type: 'simulations_done', criteria_value: 1 },
  { achievement_id: 'ach_brave_voice', name_en: 'Confident Voice', name_he: 'קול בטוח', description_he: 'תרגלו הגייה ודיבור בקול 3 פעמים', reward_xp: 85, reward_stars: 5, icon_key: 'headphones', criteria_type: 'speaking_done', criteria_value: 3 },
];
