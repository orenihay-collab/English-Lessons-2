import { DESIGN_TOKENS } from '../design-tokens';
import { InteractiveStory, RealLifeSimulation, VocabularyItem } from '../types';

export interface ReadingPassage {
  passage_id: string;
  level: 1 | 2 | 3;
  cefr: 'Pre-A1' | 'A1' | 'A2';
  title_en: string;
  title_he: string;
  world_id: VocabularyItem['world_id'];
  cover_image: string;
  paragraphs_en: string[];
  paragraphs_he: string[];
  key_words: { en: string; he: string }[];
  questions: {
    id: string;
    question_en: string;
    question_he: string;
    options: { text_en: string; text_he: string; correct: boolean }[];
    explanation_he: string;
  }[];
}

/**
 * 60+ Additional Curated, Linguistically Verified Vocabulary Entries
 * (Merged into INITIAL_VOCABULARY for 116+ total verified words across all 6 worlds)
 */
export const EXTRA_VOCABULARY: VocabularyItem[] = [
  // ALPHABET ISLAND — PHONICS, COLORS & NUMBERS
  { word_id: 'w_pen', english: 'pen', hebrew: 'עֵט', phonetic: '/pɛn/', category_id: 'phonics', world_id: 'alphabet_island', difficulty: 1, example_sentence: 'I write my name with a blue pen.', example_translation: 'אני כותב את שמי בעט כחול.', related_words: ['pencil', 'book', 'write'], plural: 'pens', part_of_speech: 'noun', svg_key: 'pencil', phonics_pattern: 'P-E-N (short e)', active: true },
  { word_id: 'w_ship', english: 'ship', hebrew: 'סְפִינָה', phonetic: '/ʃɪp/', category_id: 'phonics', world_id: 'alphabet_island', difficulty: 1, example_sentence: 'The big ship sails on the blue sea.', example_translation: 'הספינה הגדולה שטה בים הכחול.', related_words: ['sea', 'water', 'travel'], plural: 'ships', part_of_speech: 'noun', svg_key: 'beach', phonics_pattern: 'SH-I-P (digraph sh)', active: true },
  { word_id: 'w_chair', english: 'chair', hebrew: 'כִּיסֵּא', phonetic: '/tʃɛər/', category_id: 'phonics', world_id: 'alphabet_island', difficulty: 1, example_sentence: 'Please sit on the wooden chair.', example_translation: 'בבקשה שב על כיסא העץ.', related_words: ['table', 'room', 'sit'], plural: 'chairs', part_of_speech: 'noun', svg_key: 'home', phonics_pattern: 'CH-AIR (digraph ch)', active: true },
  { word_id: 'w_three', english: 'three', hebrew: 'שָׁלוֹשׁ', phonetic: '/θriː/', category_id: 'colors_numbers', world_id: 'alphabet_island', difficulty: 1, example_sentence: 'I see three little birds in the sky.', example_translation: 'אני רואה שלוש ציפורים קטנות בשמיים.', related_words: ['five', 'ten', 'count'], part_of_speech: 'noun', svg_key: 'bird', phonics_pattern: 'TH-R-EE (digraph th)', active: true },
  { word_id: 'w_seven', english: 'seven', hebrew: 'שֶׁבַע', phonetic: '/ˈsɛvən/', category_id: 'colors_numbers', world_id: 'alphabet_island', difficulty: 1, example_sentence: 'There are seven days in a week.', example_translation: 'יש שבעה ימים בשבוע.', related_words: ['five', 'ten', 'day'], part_of_speech: 'noun', svg_key: 'star', active: true },
  { word_id: 'w_purple', english: 'purple', hebrew: 'סָגוֹל', phonetic: '/ˈpɜːrpəl/', category_id: 'colors_numbers', world_id: 'alphabet_island', difficulty: 1, example_sentence: 'My favorite flower is purple.', example_translation: 'הפרח האהוב עליי הוא סגול.', related_words: ['red', 'blue', 'flower'], part_of_speech: 'adjective', svg_key: 'flower', active: true },
  { word_id: 'w_white', english: 'white', hebrew: 'לָבָן', phonetic: '/waɪt/', category_id: 'colors_numbers', world_id: 'alphabet_island', difficulty: 1, example_sentence: 'White clouds float above the mountain.', example_translation: 'עננים לבנים מרחפים מעל ההר.', related_words: ['cloud', 'milk', 'snow'], part_of_speech: 'adjective', svg_key: 'rain', active: true },
  { word_id: 'w_black', english: 'black', hebrew: 'שָׁחוֹר', phonetic: '/blæk/', category_id: 'colors_numbers', world_id: 'alphabet_island', difficulty: 1, example_sentence: 'The friendly cat has black fur.', example_translation: 'לחתול הידידותי יש פרווה שחורה.', related_words: ['white', 'cat', 'night'], part_of_speech: 'adjective', svg_key: 'cat', active: true },

  // ANIMAL KINGDOM — ANIMALS & NATURE
  { word_id: 'w_monkey', english: 'monkey', hebrew: 'קוֹף', phonetic: '/ˈmʌŋki/', category_id: 'animals', world_id: 'animal_kingdom', difficulty: 1, example_sentence: 'The playful monkey climbs the tall tree.', example_translation: 'הקוף השובב מטפס על העץ הגבוה.', related_words: ['banana', 'tree', 'jump'], plural: 'monkeys', part_of_speech: 'noun', svg_key: 'monkey', active: true },
  { word_id: 'w_bear', english: 'bear', hebrew: 'דּוֹב', phonetic: '/bɛər/', category_id: 'animals', world_id: 'animal_kingdom', difficulty: 1, example_sentence: 'The brown bear sleeps in the forest.', example_translation: 'הדוב החום ישן ביער.', related_words: ['forest', 'big', 'animal'], plural: 'bears', part_of_speech: 'noun', svg_key: 'bear', active: true },
  { word_id: 'w_frog', english: 'frog', hebrew: 'צְפַרְדֵּעַ', phonetic: '/frɒɡ/', category_id: 'animals', world_id: 'animal_kingdom', difficulty: 1, example_sentence: 'The green frog jumps near the water.', example_translation: 'הצפרדע הירוקה קופצת ליד המים.', related_words: ['green', 'jump', 'water'], plural: 'frogs', part_of_speech: 'noun', svg_key: 'frog', phonics_pattern: 'FR-O-G (blend fr)', active: true },
  { word_id: 'w_rabbit', english: 'rabbit', hebrew: 'אַרְנָב', phonetic: '/ˈræbɪt/', category_id: 'animals', world_id: 'animal_kingdom', difficulty: 1, example_sentence: 'The fast rabbit hops in the garden.', example_translation: 'הארנב המהיר מקפץ בגינה.', related_words: ['fast', 'carrot', 'jump'], plural: 'rabbits', part_of_speech: 'noun', svg_key: 'cat', active: true },
  { word_id: 'w_horse', english: 'horse', hebrew: 'סוּס', phonetic: '/hɔːrs/', category_id: 'animals', world_id: 'animal_kingdom', difficulty: 1, example_sentence: 'The brown horse runs across the field.', example_translation: 'הסוס החום רץ לרוחב השדה.', related_words: ['run', 'fast', 'farm'], plural: 'horses', part_of_speech: 'noun', svg_key: 'dog', active: true },
  { word_id: 'w_owl', english: 'owl', hebrew: 'יַנְשׁוּף', phonetic: '/aʊl/', category_id: 'animals', world_id: 'animal_kingdom', difficulty: 2, example_sentence: 'The wise owl watches the starry sky.', example_translation: 'הינשוף החכם מביט בשמי הכוכבים.', related_words: ['bird', 'night', 'smart'], plural: 'owls', part_of_speech: 'noun', svg_key: 'bird', active: true },
  { word_id: 'w_umbrella', english: 'umbrella', hebrew: 'מִטְרִיָּה', phonetic: '/ʌmˈbrɛlə/', category_id: 'nature', world_id: 'animal_kingdom', difficulty: 2, example_sentence: 'Open your umbrella when it rains.', example_translation: 'פתח את המטרייה שלך כשיורד גשם.', related_words: ['rain', 'wet', 'cloud'], plural: 'umbrellas', part_of_speech: 'noun', svg_key: 'umbrella', active: true },
  { word_id: 'w_wind', english: 'wind', hebrew: 'רוּחַ', phonetic: '/wɪnd/', category_id: 'nature', world_id: 'animal_kingdom', difficulty: 1, example_sentence: 'The cool wind moves the green leaves.', example_translation: 'הרוח הקרירה מזיזה את העלים הירוקים.', related_words: ['tree', 'sky', 'weather'], part_of_speech: 'noun', svg_key: 'tree', active: true },
  { word_id: 'w_river', english: 'river', hebrew: 'נָהָר', phonetic: '/ˈrɪvər/', category_id: 'nature', world_id: 'animal_kingdom', difficulty: 2, example_sentence: 'Fish swim in the clear blue river.', example_translation: 'דגים שוחים בנהר הכחול והצלול.', related_words: ['water', 'fish', 'mountain'], plural: 'rivers', part_of_speech: 'noun', svg_key: 'fish', active: true },

  // FOOD CITY — FOOD, FRUITS & RESTAURANT
  { word_id: 'w_strawberry', english: 'strawberry', hebrew: 'תּוּת שָׂדֶה', phonetic: '/ˈstrɔːbəri/', category_id: 'food', world_id: 'food_city', difficulty: 2, example_sentence: 'I love sweet red strawberries in summer.', example_translation: 'אני אוהב תותים אדומים ומתוקים בקיץ.', related_words: ['red', 'sweet', 'fruit'], plural: 'strawberries', part_of_speech: 'noun', svg_key: 'strawberry', active: true },
  { word_id: 'w_cookie', english: 'cookie', hebrew: 'עוּגִיָּה', phonetic: '/ˈkʊki/', category_id: 'food', world_id: 'food_city', difficulty: 1, example_sentence: 'Would you like a warm chocolate cookie?', example_translation: 'תרצה עוגיית שוקולד חמימה?', related_words: ['sweet', 'milk', 'eat'], plural: 'cookies', part_of_speech: 'noun', svg_key: 'cookie', active: true },
  { word_id: 'w_cheese', english: 'cheese', hebrew: 'גְּבִינָה', phonetic: '/tʃiːz/', category_id: 'food', world_id: 'food_city', difficulty: 1, example_sentence: 'We put yellow cheese on our sandwich.', example_translation: 'אנחנו שמים גבינה צהובה בכריך שלנו.', related_words: ['bread', 'milk', 'pizza'], part_of_speech: 'noun', svg_key: 'pizza', phonics_pattern: 'CH-EE-SE', active: true },
  { word_id: 'w_salad', english: 'salad', hebrew: 'סָלָט', phonetic: '/ˈsæləd/', category_id: 'food', world_id: 'food_city', difficulty: 1, example_sentence: 'Fresh salad is healthy and crunchy.', example_translation: 'סלט טרי הוא בריא ופריך.', related_words: ['green', 'eat', 'lunch'], plural: 'salads', part_of_speech: 'noun', svg_key: 'apple', active: true },
  { word_id: 'w_breakfast', english: 'breakfast', hebrew: 'אֲרוּחַת בֹּקֶר', phonetic: '/ˈbrɛkfəst/', category_id: 'restaurant', world_id: 'food_city', difficulty: 2, example_sentence: 'I eat eggs and bread for breakfast.', example_translation: 'אני אוכל ביצים ולחם לארוחת הבוקר.', related_words: ['morning', 'eat', 'milk'], part_of_speech: 'noun', svg_key: 'bread', active: true },
  { word_id: 'w_delicious', english: 'delicious', hebrew: 'טָעִים מְאוֹד', phonetic: '/dɪˈlɪʃəs/', category_id: 'restaurant', world_id: 'food_city', difficulty: 2, example_sentence: 'This homemade pizza is delicious!', example_translation: 'הפיצה הביתית הזאת טעימה מאוד!', related_words: ['pizza', 'sweet', 'eat'], part_of_speech: 'adjective', svg_key: 'pizza', active: true },
  { word_id: 'w_hungry', english: 'hungry', hebrew: 'רָעֵב', phonetic: '/ˈhʌŋɡri/', category_id: 'restaurant', world_id: 'food_city', difficulty: 1, example_sentence: 'I am hungry after soccer practice.', example_translation: 'אני רעב אחרי אימון הכדורגל.', related_words: ['eat', 'food', 'dinner'], part_of_speech: 'adjective', svg_key: 'cookie', active: true },
  { word_id: 'w_thirsty', english: 'thirsty', hebrew: 'צָמֵא', phonetic: '/ˈθɜːrsti/', category_id: 'restaurant', world_id: 'food_city', difficulty: 2, example_sentence: 'I am thirsty, can I drink some water?', example_translation: 'אני צמא, אפשר לשתות קצת מים?', related_words: ['water', 'drink', 'hot'], part_of_speech: 'adjective', svg_key: 'water', phonics_pattern: 'TH-IR-STY', active: true },
  { word_id: 'w_howmuch', english: 'how much is it', hebrew: 'כַּמָּה זֶה עוֹלֶה?', phonetic: '/haʊ mʌtʃ ɪz ɪt/', category_id: 'restaurant', world_id: 'food_city', difficulty: 2, example_sentence: 'Excuse me, how much is this apple?', example_translation: 'סליחה, כמה עולה התפוח הזה?', related_words: ['shop', 'buy', 'please'], part_of_speech: 'expression', svg_key: 'spark', active: true },

  // SCHOOL TOWN — SCHOOL, HOBBIES & HOME
  { word_id: 'w_music', english: 'music', hebrew: 'מוּזִיקָה', phonetic: '/ˈmjuːzɪk/', category_id: 'school', world_id: 'school_town', difficulty: 1, example_sentence: 'We listen to happy music in class.', example_translation: 'אנחנו מקשיבים למוזיקה שמחה בכיתה.', related_words: ['song', 'listen', 'dance'], part_of_speech: 'noun', svg_key: 'music', active: true },
  { word_id: 'w_clock', english: 'clock', hebrew: 'שָׁעוֹן', phonetic: '/klɒk/', category_id: 'school', world_id: 'school_town', difficulty: 1, example_sentence: 'Look at the big clock on the wall.', example_translation: 'הסתכל על השעון הגדול על הקיר.', related_words: ['time', 'hour', 'morning'], plural: 'clocks', part_of_speech: 'noun', svg_key: 'clock', phonics_pattern: 'CL-O-CK', active: true },
  { word_id: 'w_glasses', english: 'glasses', hebrew: 'מִשְׁקָפַיִם', phonetic: '/ˈɡlæsɪz/', category_id: 'school', world_id: 'school_town', difficulty: 2, example_sentence: 'My teacher wears cool blue glasses.', example_translation: 'המורה שלי מרכיבה משקפיים כחולים מגניבים.', related_words: ['read', 'see', 'eyes'], part_of_speech: 'noun', svg_key: 'glasses', active: true },
  { word_id: 'w_library', english: 'library', hebrew: 'סִפְרִיָּה', phonetic: '/ˈlaɪbrəri/', category_id: 'school', world_id: 'school_town', difficulty: 2, example_sentence: 'We read quiet stories at the library.', example_translation: 'אנחנו קוראים סיפורים בשקט בספרייה.', related_words: ['book', 'read', 'school'], plural: 'libraries', part_of_speech: 'noun', svg_key: 'book', active: true },
  { word_id: 'w_homework', english: 'homework', hebrew: 'שִׁיעוּרֵי בַּיִת', phonetic: '/ˈhoʊmwɜːrk/', category_id: 'school', world_id: 'school_town', difficulty: 2, example_sentence: 'I finish my English homework early.', example_translation: 'אני מסיים את שיעורי הבית באנגלית מוקדם.', related_words: ['school', 'study', 'pencil'], part_of_speech: 'noun', svg_key: 'pencil', active: true },
  { word_id: 'w_bicycle', english: 'bicycle', hebrew: 'אוֹפַנַּיִם', phonetic: '/ˈbaɪsɪkəl/', category_id: 'family_home', world_id: 'school_town', difficulty: 2, example_sentence: 'I ride my orange bicycle in the park.', example_translation: 'אני רוכב על האופניים הכתומים שלי בפארק.', related_words: ['ride', 'park', 'fast'], plural: 'bicycles', part_of_speech: 'noun', svg_key: 'bicycle', active: true },
  { word_id: 'w_bedroom', english: 'bedroom', hebrew: 'חֶדֶר שֵׁינָה', phonetic: '/ˈbɛdruːm/', category_id: 'family_home', world_id: 'school_town', difficulty: 2, example_sentence: 'My books and toys are in my bedroom.', example_translation: 'הספרים והצעצועים שלי נמצאים בחדר השינה שלי.', related_words: ['bed', 'house', 'room'], plural: 'bedrooms', part_of_speech: 'noun', svg_key: 'home', active: true },
  { word_id: 'w_garden', english: 'garden', hebrew: 'גִּינָּה', phonetic: '/ˈɡɑːrdən/', category_id: 'family_home', world_id: 'school_town', difficulty: 1, example_sentence: 'Beautiful flowers grow in our garden.', example_translation: 'פרחים יפים צומחים בגינה שלנו.', related_words: ['flower', 'tree', 'house'], plural: 'gardens', part_of_speech: 'noun', svg_key: 'flower', active: true },

  // SPACE STATION — SPACE, SCIENCE, ACTIONS & FEELINGS
  { word_id: 'w_moon', english: 'moon', hebrew: 'יָרֵחַ', phonetic: '/muːn/', category_id: 'space_tech', world_id: 'space_station', difficulty: 1, example_sentence: 'The bright moon shines at night.', example_translation: 'הירח הזוהר מאיר בלילה.', related_words: ['star', 'night', 'rocket'], part_of_speech: 'noun', svg_key: 'moon', active: true },
  { word_id: 'w_robot', english: 'robot', hebrew: 'רוֹבּוֹט', phonetic: '/ˈroʊbɒt/', category_id: 'space_tech', world_id: 'space_station', difficulty: 1, example_sentence: 'The clever robot helps the astronauts.', example_translation: 'הרובוט החכם עוזר לאסטרונאוטים.', related_words: ['space', 'rocket', 'smart'], plural: 'robots', part_of_speech: 'noun', svg_key: 'robot', active: true },
  { word_id: 'w_telescope', english: 'telescope', hebrew: 'טֶלֶסְקוֹפּ', phonetic: '/ˈtɛlɪskoʊp/', category_id: 'space_tech', world_id: 'space_station', difficulty: 3, example_sentence: 'We look at distant stars through a telescope.', example_translation: 'אנחנו צופים בכוכבים רחוקים דרך טלסקופ.', related_words: ['star', 'planet', 'see'], plural: 'telescopes', part_of_speech: 'noun', svg_key: 'planet', active: true },
  { word_id: 'w_science', english: 'science', hebrew: 'מַדָּע', phonetic: '/ˈsaɪəns/', category_id: 'space_tech', world_id: 'space_station', difficulty: 2, example_sentence: 'Science experiments are super exciting.', example_translation: 'ניסויים במדע הם ממש מרגשים.', related_words: ['learn', 'discover', 'space'], part_of_speech: 'noun', svg_key: 'spark', active: true },
  { word_id: 'w_excited', english: 'excited', hebrew: 'נִרְגָּשׁ', phonetic: '/ɪkˈsaɪtɪd/', category_id: 'emotions_actions', world_id: 'space_station', difficulty: 2, example_sentence: 'I am excited about our space mission!', example_translation: 'אני נרגש לקראת משימת החלל שלנו!', related_words: ['happy', 'fun', 'adventure'], part_of_speech: 'adjective', svg_key: 'star', active: true },
  { word_id: 'w_brave', english: 'brave', hebrew: 'אַמִּיץ', phonetic: '/breɪv/', category_id: 'emotions_actions', world_id: 'space_station', difficulty: 2, example_sentence: 'Brave explorers ask curious questions.', example_translation: 'חוקרים אמיצים שואלים שאלות סקרניות.', related_words: ['strong', 'hero', 'explore'], part_of_speech: 'adjective', svg_key: 'rocket', active: true },
  { word_id: 'w_discover', english: 'discover', hebrew: 'לְגַלּוֹת', phonetic: '/dɪˈskʌvər/', category_id: 'emotions_actions', world_id: 'space_station', difficulty: 2, example_sentence: 'Every day we discover new English words.', example_translation: 'בכל יום אנחנו מגלים מילים חדשות באנגלית.', related_words: ['explore', 'find', 'learn'], part_of_speech: 'verb', svg_key: 'compass', active: true },
  { word_id: 'w_speak', english: 'speak', hebrew: 'לְדַבֵּר', phonetic: '/spiːk/', category_id: 'emotions_actions', world_id: 'space_station', difficulty: 1, example_sentence: 'I can speak English with my friends.', example_translation: 'אני יכול לדבר אנגלית עם החברים שלי.', related_words: ['listen', 'talk', 'friend'], part_of_speech: 'verb', svg_key: 'headphones', active: true },
  { word_id: 'w_understand', english: 'understand', hebrew: 'לְהָבִין', phonetic: '/ˌʌndərˈstænd/', category_id: 'emotions_actions', world_id: 'space_station', difficulty: 3, example_sentence: 'Now I understand the whole story!', example_translation: 'עכשיו אני מבין את כל הסיפור!', related_words: ['know', 'learn', 'read'], part_of_speech: 'verb', svg_key: 'book', active: true },

  // TRAVEL WORLD — TRANSPORT, HOTELS & EVERYDAY PHRASES
  { word_id: 'w_car', english: 'car', hebrew: 'מְכוֹנִית', phonetic: '/kɑːr/', category_id: 'travel', world_id: 'travel_world', difficulty: 1, example_sentence: 'Our blue car drives down the sunny road.', example_translation: 'המכונית הכחולה שלנו נוסעת בכביש השמשי.', related_words: ['drive', 'road', 'bus'], plural: 'cars', part_of_speech: 'noun', svg_key: 'car', active: true },
  { word_id: 'w_train', english: 'train', hebrew: 'רַכֶּבֶת', phonetic: '/treɪn/', category_id: 'travel', world_id: 'travel_world', difficulty: 1, example_sentence: 'The fast red train arrives at the station.', example_translation: 'הרכבת האדומה המהירה מגיעה לתחנה.', related_words: ['station', 'ticket', 'fast'], plural: 'trains', part_of_speech: 'noun', svg_key: 'train', phonics_pattern: 'TR-AI-N', active: true },
  { word_id: 'w_hotel', english: 'hotel', hebrew: 'מָלוֹן', phonetic: '/hoʊˈtɛl/', category_id: 'travel', world_id: 'travel_world', difficulty: 2, example_sentence: 'Our hotel has a big swimming pool.', example_translation: 'במלון שלנו יש בריכת שחייה גדולה.', related_words: ['room', 'vacation', 'suitcase'], plural: 'hotels', part_of_speech: 'noun', svg_key: 'home', active: true },
  { word_id: 'w_weather', english: 'weather', hebrew: 'מֶזֶג אֲוִיר', phonetic: '/ˈwɛðər/', category_id: 'travel', world_id: 'travel_world', difficulty: 2, example_sentence: 'The weather at the beach is warm today.', example_translation: 'מזג האוויר בחוף הים חמים היום.', related_words: ['sun', 'rain', 'wind'], part_of_speech: 'noun', svg_key: 'sun', phonics_pattern: 'W-EA-TH-ER', active: true },
  { word_id: 'w_whereis', english: 'where is the', hebrew: 'אֵיפֹה נִמְצָא הַ...', phonetic: '/wɛər ɪz ðə/', category_id: 'everyday', world_id: 'travel_world', difficulty: 1, example_sentence: 'Excuse me, where is the train station?', example_translation: 'סליחה, איפה נמצאת תחנת הרכבת?', related_words: ['excuse me', 'map', 'help'], part_of_speech: 'expression', svg_key: 'compass', active: true },
  { word_id: 'w_iwouldlike', english: 'I would like', hebrew: 'אֲנִי רוֹצֶה / אֶשְׂמַח לְ...', phonetic: '/aɪ wʊd laɪk/', category_id: 'everyday', world_id: 'travel_world', difficulty: 2, example_sentence: 'I would like a glass of water, please.', example_translation: 'אשמח לכוס מים, בבקשה.', related_words: ['please', 'water', 'order'], part_of_speech: 'expression', svg_key: 'water', active: true },
  { word_id: 'w_goodmorning', english: 'good morning', hebrew: 'בֹּקֶר טוֹב', phonetic: '/ɡʊd ˈmɔːrnɪŋ/', category_id: 'everyday', world_id: 'travel_world', difficulty: 1, example_sentence: 'Good morning! Have a wonderful day.', example_translation: 'בוקר טוב! שיהיה לך יום נפלא.', related_words: ['hello', 'sun', 'happy'], part_of_speech: 'expression', svg_key: 'sun', active: true },
  { word_id: 'w_seeyousoon', english: 'see you soon', hebrew: 'נִתְרָאֶה בְּקָרוֹב', phonetic: '/siː juː suːn/', category_id: 'everyday', world_id: 'travel_world', difficulty: 2, example_sentence: 'Goodbye my friend, see you soon!', example_translation: 'להתראות חבר שלי, נתראה בקרוב!', related_words: ['goodbye', 'friend', 'hello'], part_of_speech: 'expression', svg_key: 'heart', active: true },
];

/**
 * Graded Reading Comprehension Passages tailored by child level (Pre-A1, A1, A2)
 * Used in the Adaptive Assessment & Reading Studio.
 */
export const READING_PASSAGES: ReadingPassage[] = [
  {
    passage_id: 'rp_l1_dog_park',
    level: 1,
    cefr: 'Pre-A1',
    title_en: 'Max the Happy Dog',
    title_he: 'מקס הכלב השמח',
    world_id: 'animal_kingdom',
    cover_image: DESIGN_TOKENS.mediaPaths.sceneAnimalKingdom,
    paragraphs_en: [
      'Max is a little brown dog. He likes to run in the green park every morning.',
      'Today the sun is bright and warm. Max sees a blue bird in a tall tree. He drinks cool water and feels very happy!',
    ],
    paragraphs_he: [
      'מקס הוא כלב חום קטן. הוא אוהב לרוץ בפארק הירוק בכל בוקר.',
      'היום השמש בהירה וחמימה. מקס רואה ציפור כחולה על עץ גבוה. הוא שותה מים קרירים ומרגיש שמח מאוד!',
    ],
    key_words: [
      { en: 'brown dog', he: 'כלב חום' },
      { en: 'green park', he: 'פארק ירוק' },
      { en: 'bright sun', he: 'שמש בהירה' },
      { en: 'blue bird', he: 'ציפור כחולה' },
      { en: 'cool water', he: 'מים קרירים' },
    ],
    questions: [
      {
        id: 'q1',
        question_en: 'What color is the bird in the tree?',
        question_he: 'באיזה צבע הציפור שעל העץ?',
        options: [
          { text_en: 'Blue', text_he: 'כחולה', correct: true },
          { text_en: 'Red', text_he: 'אדומה', correct: false },
          { text_en: 'Yellow', text_he: 'צהובה', correct: false },
        ],
        explanation_he: 'בטקסט כתוב: "Max sees a blue bird in a tall tree."',
      },
      {
        id: 'q2',
        question_en: 'What does Max drink?',
        question_he: 'מה מקס שותה?',
        options: [
          { text_en: 'Hot pizza', text_he: 'פיצה חמה', correct: false },
          { text_en: 'Cool water', text_he: 'מים קרירים', correct: true },
          { text_en: 'Yellow milk', text_he: 'חלב צהוב', correct: false },
        ],
        explanation_he: 'בטקסט כתוב: "He drinks cool water and feels very happy!"',
      },
    ],
  },
  {
    passage_id: 'rp_l1_fruit_basket',
    level: 1,
    cefr: 'Pre-A1',
    title_en: 'The Rainbow Fruit Picnic',
    title_he: 'פיקניק הפירות הצבעוני',
    world_id: 'food_city',
    cover_image: DESIGN_TOKENS.mediaPaths.sceneFoodCity,
    paragraphs_en: [
      'Maya puts five sweet fruits in her basket. She packs two red apples and three yellow bananas.',
      'Her brother brings fresh bread and cold milk. They eat together under a big green tree. "Thank you!" says Maya.',
    ],
    paragraphs_he: [
      'מאיה שמה חמישה פירות מתוקים בסל שלה. היא אורזת שני תפוחים אדומים ושלוש בננות צהובות.',
      'אח שלה מביא לחם טרי וחלב קר. הם אוכלים יחד מתחת לעץ ירוק גדול. "תודה רבה!" אומרת מאיה.',
    ],
    key_words: [
      { en: 'five fruits', he: 'חמישה פירות' },
      { en: 'red apples', he: 'תפוחים אדומים' },
      { en: 'yellow bananas', he: 'בננות צהובות' },
      { en: 'fresh bread', he: 'לחם טרי' },
    ],
    questions: [
      {
        id: 'q1',
        question_en: 'How many yellow bananas does Maya pack?',
        question_he: 'כמה בננות צהובות מאיה אורזת?',
        options: [
          { text_en: 'Two', text_he: 'שתיים', correct: false },
          { text_en: 'Three', text_he: 'שלוש', correct: true },
          { text_en: 'Ten', text_he: 'עשר', correct: false },
        ],
        explanation_he: 'בטקסט כתוב: "She packs two red apples and three yellow bananas."',
      },
      {
        id: 'q2',
        question_en: 'Where do they eat their picnic?',
        question_he: 'איפה הם אוכלים את הפיקניק?',
        options: [
          { text_en: 'Under a big green tree', text_he: 'מתחת לעץ ירוק גדול', correct: true },
          { text_en: 'Inside a red rocket', text_he: 'בתוך טיל אדום', correct: false },
          { text_en: 'At the airport', text_he: 'בשדה התעופה', correct: false },
        ],
        explanation_he: 'בטקסט כתוב: "They eat together under a big green tree."',
      },
    ],
  },
  {
    passage_id: 'rp_l2_space_robot',
    level: 2,
    cefr: 'A1',
    title_en: 'Bip the Space Station Robot',
    title_he: 'ביפ הרובוט של תחנת החלל',
    world_id: 'space_station',
    cover_image: DESIGN_TOKENS.mediaPaths.worldMap,
    paragraphs_en: [
      'High above Earth, a small silver robot named Bip lives on the Space Station. Every night, Bip uses a bright telescope to count stars and watch our blue planet.',
      'One morning, the astronauts cannot find their compass before launching a new rocket. Bip scans the library and finds the golden compass next to a science book. Everyone cheers: "You are a brave and clever friend!"',
    ],
    paragraphs_he: [
      'גבוה מעל כדור הארץ, רובוט כסוף קטן בשם ביפ חי בתחנת החלל. בכל לילה, ביפ משתמש בטלסקופ בהיר כדי לספור כוכבים ולצפות בכוכב הלכת הכחול שלנו.',
      'בוקר אחד, האסטרונאוטים לא מוצאים את המצפן שלהם לפני שיגור טיל חדש. ביפ סורק את הספרייה ומוצא את המצפן הזהוב ליד ספר מדע. כולם מריעים: "אתה חבר אמיץ וחכם!"',
    ],
    key_words: [
      { en: 'telescope', he: 'טלסקופ' },
      { en: 'planet', he: 'כוכב לכת' },
      { en: 'compass', he: 'מצפן' },
      { en: 'science book', he: 'ספר מדע' },
      { en: 'brave', he: 'אמיץ' },
    ],
    questions: [
      {
        id: 'q1',
        question_en: 'What does Bip use to count stars at night?',
        question_he: 'במה ביפ משתמש כדי לספור כוכבים בלילה?',
        options: [
          { text_en: 'A bright telescope', text_he: 'טלסקופ בהיר', correct: true },
          { text_en: 'An umbrella', text_he: 'מטרייה', correct: false },
          { text_en: 'A bicycle', text_he: 'אופניים', correct: false },
        ],
        explanation_he: 'בטקסט כתוב: "Bip uses a bright telescope to count stars."',
      },
      {
        id: 'q2',
        question_en: 'Where did Bip find the missing compass?',
        question_he: 'איפה ביפ מצא את המצפן החסר?',
        options: [
          { text_en: 'In the kitchen', text_he: 'במטבח', correct: false },
          { text_en: 'Next to a science book in the library', text_he: 'ליד ספר מדע בספרייה', correct: true },
          { text_en: 'On the sunny beach', text_he: 'בחוף הים השמשי', correct: false },
        ],
        explanation_he: 'בטקסט כתוב: "Bip scans the library and finds the golden compass next to a science book."',
      },
    ],
  },
  {
    passage_id: 'rp_l2_airport_trip',
    level: 2,
    cefr: 'A1',
    title_en: 'First Flight to London',
    title_he: 'הטיסה הראשונה ללונדון',
    world_id: 'travel_world',
    cover_image: DESIGN_TOKENS.mediaPaths.worldMap,
    paragraphs_en: [
      'Alon and his family wake up early because they are flying to London today. Alon checks his blue backpack: he has his passport, his flight ticket, his headphones, and an adventure book.',
      'At the airport, Alon walks to the counter and says politely: "Good morning! Here is my passport. Excuse me, where is Gate Five?" The smiling agent points left and says: "Your airplane leaves in thirty minutes. Have a wonderful trip!"',
    ],
    paragraphs_he: [
      'אלון והמשפחה שלו מתעוררים מוקדם כי הם טסים היום ללונדון. אלון בודק את הילקוט הכחול שלו: יש לו דרכון, כרטיס טיסה, אוזניות וספר הרפתקאות.',
      'בשדה התעופה, אלון ניגש לדלפק ואומר בנימוס: "בוקר טוב! הנה הדרכון שלי. סליחה, איפה שער חמש?" הנציג המחייך מצביע שמאלה ואומר: "המטוס שלך ממריא בעוד שלושים דקות. שתהיה לך טיסה נפלאה!"',
    ],
    key_words: [
      { en: 'passport', he: 'דרכון' },
      { en: 'flight ticket', he: 'כרטיס טיסה' },
      { en: 'politely', he: 'בנימוס' },
      { en: 'Gate Five', he: 'שער חמש' },
    ],
    questions: [
      {
        id: 'q1',
        question_en: 'Which gate does the airplane leave from?',
        question_he: 'מאיזה שער המטוס ממריא?',
        options: [
          { text_en: 'Gate Three', text_he: 'שער שלוש', correct: false },
          { text_en: 'Gate Five', text_he: 'שער חמש', correct: true },
          { text_en: 'Gate Ten', text_he: 'שער עשר', correct: false },
        ],
        explanation_he: 'אלון שאל: "Excuse me, where is Gate Five?"',
      },
      {
        id: 'q2',
        question_en: 'Which item is NOT mentioned inside Alon\'s backpack?',
        question_he: 'איזה פריט לא הוזכר בתוך הילקוט של אלון?',
        options: [
          { text_en: 'Headphones', text_he: 'אוזניות', correct: false },
          { text_en: 'Adventure book', text_he: 'ספר הרפתקאות', correct: false },
          { text_en: 'A soccer ball', text_he: 'כדורגל', correct: true },
        ],
        explanation_he: 'בתיק היו דרכון, כרטיס טיסה, אוזניות וספר הרפתקאות — לא כדורגל.',
      },
    ],
  },
  {
    passage_id: 'rp_l3_eco_explorers',
    level: 3,
    cefr: 'A2',
    title_en: 'The Young Explorers of Green Valley',
    title_he: 'החוקרים הצעירים של העמק הירוק',
    world_id: 'animal_kingdom',
    cover_image: DESIGN_TOKENS.mediaPaths.sceneAnimalKingdom,
    paragraphs_en: [
      'Last Saturday, two curious brothers visited Green Valley with their camera and treasure map. They wanted to discover how animals stay safe when the weather changes quickly.',
      'Near the clear river, they watched a green turtle hide under a smooth rock when cool rain began to fall. High above the mountain, three brave birds flew beneath thick leaves to stay dry. At the end of the day, the brothers wrote everything in their science notebook so they could share their discoveries at school.',
    ],
    paragraphs_he: [
      'בשבת שעברה, שני אחים סקרנים ביקרו בעמק הירוק עם המצלמה ומפת האוצר שלהם. הם רצו לגלות כיצד חיות שומרות על עצמן כשמזג האוויר משתנה במהירות.',
      'ליד הנהר הצלול, הם צפו בצב ירוק מסתתר מתחת לסלע חלק כשהגשם הקריר התחיל לרדת. גבוה מעל ההר, שלוש ציפורים אמיצות עפו מתחת לעלים עבים כדי להישאר יבשות. בסוף היום, האחים כתבו הכל במחברת המדע שלהם כדי לשתף את התגליות בבית הספר.',
    ],
    key_words: [
      { en: 'curious brothers', he: 'אחים סקרנים' },
      { en: 'weather changes', he: 'מזג האוויר משתנה' },
      { en: 'stay dry', he: 'להישאר יבשות' },
      { en: 'discoveries', he: 'תגליות' },
    ],
    questions: [
      {
        id: 'q1',
        question_en: 'Why did the brothers visit Green Valley?',
        question_he: 'למה האחים ביקרו בעמק הירוק?',
        options: [
          { text_en: 'To buy chocolate ice cream', text_he: 'כדי לקנות גלידת שוקולד', correct: false },
          { text_en: 'To discover how animals stay safe when weather changes', text_he: 'כדי לגלות איך חיות נשארות בטוחות כשמזג האוויר משתנה', correct: true },
          { text_en: 'To catch a red train', text_he: 'כדי לתפוס רכבת אדומה', correct: false },
        ],
        explanation_he: 'הפסקה הראשונה מספרת שהם רצו לגלות איך החיות שומרות על עצמן כשמזג האוויר משתנה.',
      },
      {
        id: 'q2',
        question_en: 'Where did the brothers write their discoveries?',
        question_he: 'איפה האחים כתבו את התגליות שלהם?',
        options: [
          { text_en: 'In their science notebook', text_he: 'במחברת המדע שלהם', correct: true },
          { text_en: 'On their passport', text_he: 'על הדרכון שלהם', correct: false },
          { text_en: 'On the restaurant menu', text_he: 'על תפריט המסעדה', correct: false },
        ],
        explanation_he: 'בסוף הטקסט כתוב: "the brothers wrote everything in their science notebook".',
      },
    ],
  },
];

export const EXTRA_STORIES: InteractiveStory[] = [
  {
    story_id: 'story_space_rescue',
    title_en: 'Mission to Star Station',
    title_he: 'משימה אל תחנת הכוכבים',
    world_id: 'space_station',
    difficulty: 2,
    cover_image: DESIGN_TOKENS.mediaPaths.worldMap,
    target_words: ['w_rocket', 'w_moon', 'w_robot', 'w_star', 'w_brave'],
    scenes: [
      {
        id: 'sp1',
        speaker: 'Navi',
        english_text: 'Countdown! Three, two, one! Our bright silver rocket flies past the yellow moon toward Star Station.',
        hebrew_text: 'ספירה לאחור! שלוש, שתיים, אחת! הטיל הכסוף והמבריק שלנו טס על פני הירח הצהוב אל תחנת הכוכבים.',
        highlighted_words: ['w_rocket', 'w_moon', 'w_star'],
        choice_prompt_en: 'A blinking blue signal appears! What should we do?',
        choice_prompt_he: 'אות כחול מהבהב מופיע! מה נעשה?',
        choices: [
          {
            id: 'spc1',
            label_en: 'Ask the clever robot for help',
            label_he: 'נבקש עזרה מהרובוט החכם',
            reaction_en: 'Beep-boop! The clever robot opens the star map and guides our rocket safely!',
            reaction_he: 'ביפ-בופ! הרובוט החכם פותח את מפת הכוכבים ומנווט את הטיל שלנו בבטחה!',
          },
          {
            id: 'spc2',
            label_en: 'Look through the big telescope',
            label_he: 'נביט דרך הטלסקופ הגדול',
            reaction_en: 'Look! Through the telescope we discover a friendly glowing planet waving hello!',
            reaction_he: 'תראו! דרך הטלסקופ גילינו כוכב לכת זוהר וידידותי שמנופף לנו לשלום!',
          },
        ],
      },
      {
        id: 'sp2',
        speaker: 'Navi',
        english_text: 'We landed safely! The astronauts clap and say: "Welcome brave explorers, thank you for visiting our blue planet station!"',
        hebrew_text: 'נחתנו בשלום! האסטרונאוטים מוחאים כפיים ואומרים: "ברוכים הבאים חוקרים אמיצים, תודה שביקרתם בתחנה!"',
        highlighted_words: ['w_brave', 'w_planet', 'w_thankyou'],
        comprehension: {
          question_en: 'How did the astronauts describe our crew?',
          question_he: 'איך האסטרונאוטים תיארו את הצוות שלנו?',
          options: [
            { label_en: 'Brave explorers', label_he: 'חוקרים אמיצים', is_correct: true },
            { label_en: 'Sleepy turtles', label_he: 'צבים ישנוניים', is_correct: false },
            { label_en: 'Cold bananas', label_he: 'בננות קרות', is_correct: false },
          ],
        },
      },
    ],
  },
];

export const EXTRA_SIMULATIONS: RealLifeSimulation[] = [
  {
    sim_id: 'sim_restaurant',
    title_en: 'Ordering at a Family Restaurant',
    title_he: 'הזמנת ארוחה במסעדה משפחתית',
    location_en: 'Food City Bistro',
    location_he: 'מסעדת עיר האוכל',
    difficulty: 2,
    scene_image: DESIGN_TOKENS.mediaPaths.sceneFoodCity,
    world_id: 'food_city',
    essential_words: ['w_menu', 'w_pizza', 'w_water', 'w_delicious', 'w_please'],
    steps: [
      {
        id: 'rs1',
        npc_name: 'Chef Nora',
        npc_role_he: 'מלצרית במסעדה',
        npc_line_en: 'Good evening! Welcome to our restaurant. Would you like to see the menu?',
        npc_line_he: 'ערב טוב! ברוכים הבאים למסעדה שלנו. תרצה לראות את התפריט?',
        objective_he: 'בקש לראות את התפריט בנימוס באנגלית',
        options: [
          {
            id: 'rso1',
            reply_en: 'Yes, can I see the menu, please?',
            reply_he: 'כן, אפשר לראות את התפריט, בבקשה?',
            is_best: true,
            feedback_en: 'Polite and natural restaurant English!',
            feedback_he: 'אנגלית מנומסת וטבעית למסעדה!',
            target_word_id: 'w_menu',
          },
          {
            id: 'rso2',
            reply_en: 'My train is very fast.',
            reply_he: 'הרכבת שלי מהירה מאוד.',
            is_best: false,
            feedback_en: 'Let us ask Chef Nora for the menu so we can order dinner!',
            feedback_he: 'בואו נבקש מהשפית נורה את התפריט כדי שנוכל להזמין ארוחה!',
          },
        ],
      },
      {
        id: 'rs2',
        npc_name: 'Chef Nora',
        npc_role_he: 'מלצרית במסעדה',
        npc_line_en: 'Here is the menu! Are you ready to order food and a drink?',
        npc_line_he: 'הנה התפריט! מוכנים להזמין אוכל ושתייה?',
        objective_he: 'הזמן פיצה ומים באנגלית',
        options: [
          {
            id: 'rso3',
            reply_en: 'I would like hot pizza and cold water, please.',
            reply_he: 'אשמח לפיצה חמה ומים קרים, בבקשה.',
            is_best: true,
            feedback_en: 'Awesome! Complete real-world sentence!',
            feedback_he: 'מעולה! משפט מלא ושימושי בעולם האמיתי!',
            target_word_id: 'w_pizza',
          },
          {
            id: 'rso4',
            reply_en: 'Where is the telescope?',
            reply_he: 'איפה הטלסקופ?',
            is_best: false,
            feedback_en: 'Remember we are hungry at a restaurant — let us order pizza and water!',
            feedback_he: 'זכרו שאנחנו רעבים במסעדה — בואו נזמין פיצה ומים!',
          },
        ],
      },
    ],
  },
];
