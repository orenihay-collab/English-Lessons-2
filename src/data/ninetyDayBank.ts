import { DESIGN_TOKENS } from '../design-tokens';
import {
  DailyMissionUnit,
  InteractiveStory,
  PlacementQuestion,
  ReadingPassage,
  RealLifeSimulation,
  VocabularyItem,
  WorldZoneId,
} from '../types';

/**
 * Compact verified vocabulary tuple:
 * [id, english, hebrew, phonetic, category_id, world_id, difficulty, example_en, example_he, pos, svg_key, related]
 */
type VocabTuple = [
  string,
  string,
  string,
  string,
  string,
  WorldZoneId,
  1 | 2 | 3,
  string,
  string,
  VocabularyItem['part_of_speech'],
  string,
  string[]
];

const RAW_90_DAY_VOCAB: VocabTuple[] = [
  // =========================================================================
  // WORLD 1: ALPHABET ISLAND (36 more words -> 56 total in Alphabet Island)
  // =========================================================================
  ['w_bag', 'bag', 'תִּיק', '/bæɡ/', 'phonics', 'alphabet_island', 1, 'Put your lunch inside the blue bag.', 'שים את ארוחת הצהריים בתוך התיק הכחול.', 'noun', 'backpack', ['box', 'hat', 'pack']],
  ['w_box', 'box', 'קוּפְסָה', '/bɒks/', 'phonics', 'alphabet_island', 1, 'What treasure is inside the wooden box?', 'איזה אוצר נמצא בתוך קופסת העץ?', 'noun', 'spark', ['bag', 'toy', 'open']],
  ['w_bus', 'bus', 'אוֹטוֹבּוּס', '/bʌs/', 'phonics', 'alphabet_island', 1, 'The yellow school bus stops near my house.', 'האוטובוס הצהוב עוצר ליד הבית שלי.', 'noun', 'car', ['car', 'train', 'road']],
  ['w_cap', 'cap', 'כּוֹבַע מִצְחִיָּה', '/kæp/', 'phonics', 'alphabet_island', 1, 'He wears a red baseball cap in the sun.', 'הוא חובש כובע מצחייה אדום בשמש.', 'noun', 'hat', ['hat', 'sun', 'red']],
  ['w_fan', 'fan', 'מְאַוְורֵר', '/fæn/', 'phonics', 'alphabet_island', 1, 'Turn on the cool fan on a hot day.', 'הדלק את המאוורר הקריר ביום חם.', 'noun', 'spark', ['wind', 'cool', 'hot']],
  ['w_jam', 'jam', 'רִיבָּה', '/dʒæm/', 'phonics', 'alphabet_island', 1, 'I like sweet strawberry jam on fresh bread.', 'אני אוהב ריבת תות מתוקה על לחם טרי.', 'noun', 'strawberry', ['bread', 'sweet', 'breakfast']],
  ['w_key', 'key', 'מַפְתֵּחַ', '/kiː/', 'phonics', 'alphabet_island', 1, 'The golden key opens the secret door.', 'המפתח הזהוב פותח את הדלת הסודית.', 'noun', 'spark', ['door', 'open', 'lock']],
  ['w_leg', 'leg', 'רֶגֶל', '/lɛɡ/', 'phonics', 'alphabet_island', 1, 'My dog lifts its leg to shake hands.', 'הכלב שלי מרים את הרגל כדי ללחוץ יד.', 'noun', 'dog', ['hand', 'foot', 'run']],
  ['w_net', 'net', 'רֶשֶׁת', '/nɛt/', 'phonics', 'alphabet_island', 1, 'The soccer ball flew right into the net!', 'כדור הכדורגל עף ישר לתוך הרשת!', 'noun', 'ball', ['soccer', 'goal', 'ball']],
  ['w_pig', 'pig', 'חֲזִיר', '/pɪɡ/', 'phonics', 'alphabet_island', 1, 'The pink pig plays happily on the farm.', 'החזיר הוורוד משחק בשמחה בחווה.', 'noun', 'bear', ['farm', 'pink', 'animal']],
  ['w_rug', 'rug', 'שָׁטִיחַ', '/rʌɡ/', 'phonics', 'alphabet_island', 1, 'We sit on the soft rug to read a story.', 'אנחנו יושבים על השטיח הרך כדי לקרוא סיפור.', 'noun', 'home', ['room', 'sit', 'soft']],
  ['w_top', 'top', 'סְבִיבוֹן / פִּסְגָּה', '/tɒp/', 'phonics', 'alphabet_island', 1, 'The colorful spinning top turns very fast.', 'הסביבון הצבעוני מסתובב מהר מאוד.', 'noun', 'star', ['spin', 'high', 'toy']],
  ['w_van', 'van', 'מִסְחָרִית', '/væn/', 'phonics', 'alphabet_island', 1, 'A big white van delivers books to our school.', 'מסחרית לבנה גדולה מביאה ספרים לבית הספר שלנו.', 'noun', 'car', ['car', 'bus', 'drive']],
  ['w_web', 'web', 'קוּרֵי עַכָּבִישׁ', '/wɛb/', 'phonics', 'alphabet_island', 1, 'A tiny spider builds a shiny web in the garden.', 'עכביש קטנטן טווה קורים מבריקים בגינה.', 'noun', 'flower', ['spider', 'garden', 'tree']],
  ['w_zip', 'zip', 'רוֹכְסָן', '/zɪp/', 'phonics', 'alphabet_island', 1, 'Please zip up your warm coat before going out.', 'בבקשה סגור את הרוכסן של המעיל לפני היציאה.', 'verb', 'backpack', ['coat', 'close', 'warm']],
  ['w_pink', 'pink', 'וָרוֹד', '/pɪŋk/', 'colors_numbers', 'alphabet_island', 1, 'The pink flamingo stands near the blue lake.', 'הפלמינגו הוורוד עומד ליד האגם הכחול.', 'adjective', 'color_red', ['red', 'purple', 'color']],
  ['w_brown', 'brown', 'חוּם', '/braʊn/', 'colors_numbers', 'alphabet_island', 1, 'A cute brown puppy sleeps on the rug.', 'גור כלבים חום וחמוד ישן על השטיח.', 'adjective', 'bear', ['dog', 'bear', 'wood']],
  ['w_gray', 'gray', 'אָפוֹר', '/ɡreɪ/', 'colors_numbers', 'alphabet_island', 1, 'Big gray clouds bring cool rain in winter.', 'עננים אפורים גדולים מביאים גשם קריר בחורף.', 'adjective', 'rain', ['cloud', 'rain', 'elephant']],
  ['w_gold', 'gold', 'זָהָב', '/ɡoʊld/', 'colors_numbers', 'alphabet_island', 2, 'The winner gets a shiny gold medal!', 'המנצח מקבל מדליית זהב מבריקה!', 'adjective', 'star', ['yellow', 'star', 'prize']],
  ['w_silver', 'silver', 'כֶּסֶף', '/ˈsɪlvər/', 'colors_numbers', 'alphabet_island', 2, 'Our silver rocket gleams under the moon.', 'טיל החלל הכסוף שלנו מנצנץ תחת הירח.', 'adjective', 'moon', ['rocket', 'moon', 'shiny']],
  ['w_one', 'one', 'אֶחָד', '/wʌn/', 'colors_numbers', 'alphabet_island', 1, 'I have one big backpack for school.', 'יש לי ילקוט גדול אחד לבית הספר.', 'noun', 'number_five', ['two', 'three', 'first']],
  ['w_two', 'two', 'שְׁתַּיִם', '/tuː/', 'colors_numbers', 'alphabet_island', 1, 'Two happy dolphins jump above the waves.', 'שני דולפינים שמחים קופצים מעל הגלים.', 'noun', 'number_five', ['one', 'three', 'pair']],
  ['w_four', 'four', 'אַרְבַּע', '/fɔːr/', 'colors_numbers', 'alphabet_island', 1, 'A table has four strong wooden legs.', 'לשולחן יש ארבע רגלי עץ חזקות.', 'noun', 'number_five', ['three', 'five', 'square']],
  ['w_six', 'six', 'שֵׁשׁ', '/sɪks/', 'colors_numbers', 'alphabet_island', 1, 'There are six sweet cookies on the plate.', 'יש שש עוגיות מתוקות על הצלחת.', 'noun', 'cookie', ['five', 'seven', 'count']],
  ['w_eight', 'eight', 'שְׁמוֹנֶה', '/eɪt/', 'colors_numbers', 'alphabet_island', 1, 'An octopus has eight clever arms in the sea.', 'לתמנון יש שמונה זרועות חכמות בים.', 'noun', 'fish', ['seven', 'nine', 'sea']],
  ['w_nine', 'nine', 'תֵּשַׁע', '/naɪn/', 'colors_numbers', 'alphabet_island', 1, 'I count nine twinkling stars in the sky.', 'אני סופר תשעה כוכבים מנצנצים בשמיים.', 'noun', 'star', ['eight', 'ten', 'night']],
  ['w_twenty', 'twenty', 'עֶשְׂרִים', '/ˈtwɛnti/', 'colors_numbers', 'alphabet_island', 2, 'There are twenty friendly students in our class.', 'יש עשרים תלמידים ידידותיים בכיתה שלנו.', 'noun', 'number_ten', ['ten', 'count', 'class']],
  ['w_hundred', 'hundred', 'מֵאָה', '/ˈhʌndrəd/', 'colors_numbers', 'alphabet_island', 2, 'This adventure book has one hundred pages!', 'לספר ההרפתקאות הזה יש מאה עמודים!', 'noun', 'book', ['twenty', 'big', 'number']],
  ['w_circle', 'circle', 'עִיגּוּל', '/ˈsɜːrkəl/', 'phonics', 'alphabet_island', 2, 'Draw a bright yellow circle for the sun.', 'צייר עיגול צהוב ובהיר עבור השמש.', 'noun', 'sun', ['round', 'shape', 'square']],
  ['w_square', 'square', 'רִיבּוּעַ', '/skwɛər/', 'phonics', 'alphabet_island', 2, 'Each window in our house is a neat square.', 'כל חלון בבית שלנו הוא ריבוע מסודר.', 'noun', 'home', ['shape', 'circle', 'box']],
  ['w_triangle', 'triangle', 'מְשׁוּלָּשׁ', '/ˈtraɪæŋɡəl/', 'phonics', 'alphabet_island', 2, 'A slice of hot pizza looks like a triangle.', 'משולש פיצה חמה נראה כמו צורת משולש.', 'noun', 'pizza', ['shape', 'three', 'pizza']],
  ['w_sound', 'sound', 'צְלִיל', '/saʊnd/', 'phonics', 'alphabet_island', 2, 'Listen closely to the first sound of the word.', 'הקשב היטב לצליל הראשון של המילה.', 'noun', 'headphones', ['hear', 'listen', 'music']],
  ['w_letter', 'letter', 'אוֹת / מִכְתָּב', '/ˈlɛtər/', 'phonics', 'alphabet_island', 2, 'Every English word starts with a clear letter.', 'כל מילה באנגלית מתחילה באות ברורה.', 'noun', 'book', ['read', 'write', 'word']],
  ['w_rhyme', 'rhyme', 'חָרוּז', '/raɪm/', 'phonics', 'alphabet_island', 2, 'Cat and hat make a fun English rhyme!', 'חתול וכובע יוצרים חרוז כיפי באנגלית!', 'noun', 'music', ['song', 'sound', 'cat']],
  ['w_whisper', 'whisper', 'לִלְחוֹשׁ', '/ˈwɪspər/', 'phonics', 'alphabet_island', 3, 'We whisper softly inside the quiet library.', 'אנחנו לוחשים בשקט בתוך הספרייה השקטה.', 'verb', 'book', ['quiet', 'speak', 'library']],
  ['w_bright', 'bright', 'בָּהִיר / זוֹהֵר', '/braɪt/', 'phonics', 'alphabet_island', 2, 'The bright lighthouse guides ships safely home.', 'המגדלור הזוהר מכוון את הספינות הביתה בבטחה.', 'adjective', 'sun', ['light', 'sun', 'star']],

  // =========================================================================
  // WORLD 2: ANIMAL KINGDOM (34 more words -> 55 total in Animal Kingdom)
  // =========================================================================
  ['w_tiger', 'tiger', 'נָמֵר', '/ˈtaɪɡər/', 'animals', 'animal_kingdom', 1, 'The orange tiger has bold black stripes.', 'לנמר הכתום יש פסים שחורים בולטים.', 'noun', 'lion', ['lion', 'fast', 'jungle']],
  ['w_zebra', 'zebra', 'זֶבְּרָה', '/ˈziːbrə/', 'animals', 'animal_kingdom', 1, 'A zebra runs quickly across the sunny plain.', 'זברה רצה במהירות על פני המישור השמשי.', 'noun', 'dog', ['horse', 'black', 'white']],
  ['w_panda', 'panda', 'פַּנְדָּה', '/ˈpændə/', 'animals', 'animal_kingdom', 1, 'The gentle panda loves eating green bamboo.', 'הפנדה העדינה אוהבת לאכול במבוק ירוק.', 'noun', 'bear', ['bear', 'black', 'white']],
  ['w_fox', 'fox', 'שׁוּעָל', '/fɒks/', 'animals', 'animal_kingdom', 1, 'A clever red fox hides behind the bushes.', 'שועל אדום וחכם מסתתר מאחורי השיחים.', 'noun', 'dog', ['forest', 'smart', 'tail']],
  ['w_wolf', 'wolf', 'זְאֵב', '/wʊlf/', 'animals', 'animal_kingdom', 2, 'The gray wolf howls at the bright full moon.', 'הזאב האפור מיילל אל הירח המלא והזוהר.', 'noun', 'dog', ['moon', 'forest', 'night']],
  ['w_deer', 'deer', 'צְבִי / אַיָּל', '/dɪər/', 'animals', 'animal_kingdom', 2, 'A quiet deer drinks from the forest river.', 'צבי שקט שותה מנהר היער.', 'noun', 'giraffe', ['forest', 'river', 'fast']],
  ['w_duck', 'duck', 'בַּרְוָוז', '/dʌk/', 'animals', 'animal_kingdom', 1, 'Five yellow ducks swim happily in the pond.', 'חמישה ברווזים צהובים שוחים בשמחה באגם.', 'noun', 'bird', ['water', 'swim', 'bird']],
  ['w_eagle', 'eagle', 'נֶשֶׁר', '/ˈiːɡəl/', 'animals', 'animal_kingdom', 2, 'The strong eagle flies high above the mountains.', 'הנשר החזק דואה גבוה מעל ההרים.', 'noun', 'bird', ['fly', 'sky', 'mountain']],
  ['w_penguin', 'penguin', 'פִּינְגְוִוין', '/ˈpɛŋɡwɪn/', 'animals', 'animal_kingdom', 2, 'The cute penguin slides on the cold white ice.', 'הפינגווין החמוד מחליק על הקרח הלבן והקר.', 'noun', 'bird', ['cold', 'swim', 'snow']],
  ['w_whale', 'whale', 'לִוְויָיתָן', '/weɪl/', 'animals', 'animal_kingdom', 2, 'A giant blue whale sings deep in the ocean.', 'לווייתן כחול ענק שר עמוק באוקיינוס.', 'noun', 'dolphin', ['sea', 'big', 'dolphin']],
  ['w_shark', 'shark', 'כָּרִישׁ', '/ʃɑːrk/', 'animals', 'animal_kingdom', 2, 'The fast shark swims through the deep blue sea.', 'הכריש המהיר שוחה בים הכחול והעמוק.', 'noun', 'fish', ['sea', 'fish', 'swim']],
  ['w_butterfly', 'butterfly', 'פַּרְפַּר', '/ˈbʌtərflaɪ/', 'animals', 'animal_kingdom', 2, 'A colorful butterfly lands on a sweet flower.', 'פרפר צבעוני נוחת על פרח מתוק.', 'noun', 'flower', ['flower', 'fly', 'garden']],
  ['w_bee', 'bee', 'דְּבוֹרָה', '/biː/', 'animals', 'animal_kingdom', 1, 'The busy bee makes sweet golden honey.', 'הדבורה החרוצה מכינה דבש זהוב ומתוק.', 'noun', 'flower', ['honey', 'flower', 'yellow']],
  ['w_camel', 'camel', 'גָּמָל', '/ˈkæməl/', 'animals', 'animal_kingdom', 2, 'A tall camel walks calmly across the warm desert.', 'גמל גבוה הולך בשלווה על פני המדבר החם.', 'noun', 'giraffe', ['desert', 'sand', 'walk']],
  ['w_kangaroo', 'kangaroo', 'קֶנְגּוּרוּ', '/ˌkæŋɡəˈruː/', 'animals', 'animal_kingdom', 2, 'The kangaroo jumps far with its strong legs.', 'הקנגורו קופץ רחוק בעזרת רגליו החזקות.', 'noun', 'frog', ['jump', 'fast', 'baby']],
  ['w_parrot', 'parrot', 'תּוּכִּי', '/ˈpærət/', 'animals', 'animal_kingdom', 2, 'The green parrot can repeat English words!', 'התוכי הירוק יכול לחזור על מילים באנגלית!', 'noun', 'bird', ['bird', 'speak', 'green']],
  ['w_squirrel', 'squirrel', 'סְנַאי', '/ˈskwɪrəl/', 'animals', 'animal_kingdom', 3, 'A tiny squirrel gathers nuts under the oak tree.', 'סנאי קטנטן אוסף אגוזים מתחת לעץ האלון.', 'noun', 'monkey', ['tree', 'forest', 'fast']],
  ['w_hedgehog', 'hedgehog', 'קִיפּוֹד', '/ˈhɛdʒhɒɡ/', 'animals', 'animal_kingdom', 3, 'A friendly hedgehog explores the garden at night.', 'קיפוד ידידותי חוקר את הגינה בלילה.', 'noun', 'bear', ['garden', 'night', 'small']],
  ['w_forest', 'forest', 'יַעַר', '/ˈfɒrɪst/', 'nature', 'animal_kingdom', 1, 'Tall green trees grow in the peaceful forest.', 'עצים ירוקים וגבוהים צומחים ביער השלו.', 'noun', 'tree', ['tree', 'animal', 'green']],
  ['w_cloud', 'cloud', 'עָנָן', '/klaʊd/', 'nature', 'animal_kingdom', 1, 'Look at the fluffy cloud shaped like a dolphin!', 'תסתכל על הענן הרך בצורת דולפין!', 'noun', 'rain', ['sky', 'white', 'rain']],
  ['w_snow', 'snow', 'שֶׁלֶג', '/snoʊ/', 'nature', 'animal_kingdom', 1, 'Soft white snow covers the mountain in winter.', 'שלג לבן ורך מכסה את ההר בחורף.', 'noun', 'rain', ['cold', 'white', 'winter']],
  ['w_rainbow', 'rainbow', 'קֶשֶׁת בֶּעָנָן', '/ˈreɪnboʊ/', 'nature', 'animal_kingdom', 2, 'A bright rainbow appears after the warm rain.', 'קשת בהירה בענן מופיעה אחרי הגשם החמים.', 'noun', 'sun', ['rain', 'sun', 'colors']],
  ['w_leaf', 'leaf', 'עָלֶה', '/liːf/', 'nature', 'animal_kingdom', 1, 'An orange autumn leaf floats down to the ground.', 'עלה סתיו כתום מרחף אל הקרקע.', 'noun', 'tree', ['tree', 'green', 'wind']],
  ['w_ocean', 'ocean', 'אוֹקְיָינוֹס', '/ˈoʊʃən/', 'nature', 'animal_kingdom', 2, 'Dolphins and whales live in the wide ocean.', 'דולפינים ולווייתנים חיים באוקיינוס הרחב.', 'noun', 'beach', ['sea', 'water', 'blue']],
  ['w_desert', 'desert', 'מִדְבָּר', '/ˈdɛzərt/', 'nature', 'animal_kingdom', 2, 'The sunny desert has golden sand and warm wind.', 'במדבר השמשי יש חול זהוב ורוח חמה.', 'noun', 'sun', ['sand', 'camel', 'hot']],
  ['w_island', 'island', 'אִי', '/ˈaɪlənd/', 'nature', 'animal_kingdom', 2, 'Our ship sails toward a sunny green island.', 'הספינה שלנו מפליגה אל אי ירוק ושמשי.', 'noun', 'beach', ['sea', 'beach', 'map']],
  ['w_storm', 'storm', 'סְעָרָה', '/stɔːrm/', 'nature', 'animal_kingdom', 2, 'During a storm we stay cozy inside our house.', 'בזמן סערה אנחנו נשארים נעים בתוך הבית.', 'noun', 'umbrella', ['rain', 'wind', 'cloud']],
  ['w_spring', 'spring', 'אָבִיב', '/sprɪŋ/', 'nature', 'animal_kingdom', 2, 'Colorful flowers bloom everywhere in spring.', 'פרחים צבעוניים פורחים בכל מקום באביב.', 'noun', 'flower', ['flower', 'warm', 'season']],
  ['w_summer', 'summer', 'קַיִץ', '/ˈsʌmər/', 'nature', 'animal_kingdom', 1, 'We swim at the beach every sunny summer.', 'אנחנו שוחים בחוף הים בכל קיץ שמשי.', 'noun', 'sun', ['sun', 'beach', 'hot']],
  ['w_autumn', 'autumn', 'סְתָיו', '/ˈɔːtəm/', 'nature', 'animal_kingdom', 2, 'In autumn the cool wind blows golden leaves.', 'בסתיו הרוח הקרירה מניעה עלים זהובים.', 'noun', 'tree', ['leaf', 'wind', 'cool']],
  ['w_winter', 'winter', 'חוֹרֶף', '/ˈwɪntər/', 'nature', 'animal_kingdom', 1, 'We wear warm coats and hats in winter.', 'אנחנו לובשים מעילים חמים וכובעים בחורף.', 'noun', 'umbrella', ['cold', 'rain', 'snow']],
  ['w_waterfall', 'waterfall', 'מַפַּל מַיִם', '/ˈwɔːtərfɔːl/', 'nature', 'animal_kingdom', 3, 'The sparkling waterfall rushes down the high rocks.', 'מפל המים המנצנץ זורם במורד הסלעים הגבוהים.', 'noun', 'water', ['river', 'water', 'mountain']],
  ['w_habitat', 'habitat', 'סְבִיבַת מִחְיָה', '/ˈhæbɪtæt/', 'nature', 'animal_kingdom', 3, 'A forest is a safe habitat for bears and owls.', 'היער הוא סביבת מחיה בטוחה לדובים ולינשופים.', 'noun', 'tree', ['forest', 'home', 'animal']],
  ['w_protect', 'protect', 'לְהָגֵן', '/prəˈtɛkt/', 'nature', 'animal_kingdom', 3, 'We must protect animals and keep nature clean.', 'עלינו להגן על בעלי החיים ולשמור על הטבע נקי.', 'verb', 'heart', ['save', 'nature', 'care']],

  // =========================================================================
  // WORLD 3: FOOD CITY (33 more words -> 54 total in Food City)
  // =========================================================================
  ['w_grape', 'grape', 'עֵנָב', '/ɡreɪp/', 'food', 'food_city', 1, 'Purple grapes are juicy and fun to share.', 'ענבים סגולים הם עסיסיים וכיף לחלוק אותם.', 'noun', 'strawberry', ['fruit', 'purple', 'sweet']],
  ['w_watermelon', 'watermelon', 'אֲבַטִּיחַ', '/ˈwɔːtərmɛlən/', 'food', 'food_city', 2, 'Cold red watermelon tastes great in summer!', 'אבטיח אדום וקר טעים נהדר בקיץ!', 'noun', 'strawberry', ['summer', 'red', 'sweet']],
  ['w_pear', 'pear', 'אַגָּס', '/pɛər/', 'food', 'food_city', 1, 'I pack a crisp green pear for school snack.', 'אני אורז אגס ירוק ופריך לארוחת עשר.', 'noun', 'apple', ['apple', 'green', 'fruit']],
  ['w_peach', 'peach', 'אֲפַרְסֵק', '/piːtʃ/', 'food', 'food_city', 1, 'This soft yellow peach smells so sweet.', 'לאפרסק הצהוב והרך הזה יש ריח כל כך מתוק.', 'noun', 'orange', ['fruit', 'sweet', 'summer']],
  ['w_mango', 'mango', 'מַנְגּוֹ', '/ˈmæŋɡoʊ/', 'food', 'food_city', 1, 'We blend fresh mango into a cold smoothie.', 'אנחנו מכינים שייק קר ממנגו טרי.', 'noun', 'orange', ['fruit', 'yellow', 'sweet']],
  ['w_carrot', 'carrot', 'גֶּזֶר', '/ˈkærət/', 'food', 'food_city', 1, 'The orange carrot is crunchy and healthy.', 'הגזר הכתום הוא פריך ובריא.', 'noun', 'orange', ['rabbit', 'vegetable', 'orange']],
  ['w_tomato', 'tomato', 'עַגְבָנִיָּה', '/təˈmeɪtoʊ/', 'food', 'food_city', 1, 'We slice fresh red tomatoes for our salad.', 'אנחנו חותכים עגבניות אדומות טריות לסלט שלנו.', 'noun', 'apple', ['salad', 'red', 'pizza']],
  ['w_cucumber', 'cucumber', 'מְלָפְפוֹן', '/ˈkjuːkʌmbər/', 'food', 'food_city', 2, 'Green cucumber adds crunch to breakfast.', 'מלפפון ירוק מוסיף פריכות לארוחת הבוקר.', 'noun', 'apple', ['salad', 'green', 'fresh']],
  ['w_potato', 'potato', 'תַּפּוּחַ אֲדָמָה', '/pəˈteɪtoʊ/', 'food', 'food_city', 2, 'Dad bakes golden potatoes in the oven.', 'אבא אופה תפוחי אדמה זהובים בתנור.', 'noun', 'bread', ['dinner', 'warm', 'cook']],
  ['w_corn', 'corn', 'תִּירָס', '/kɔːrn/', 'food', 'food_city', 1, 'Sweet yellow corn is delicious at dinner.', 'תירס צהוב ומתוק הוא טעים מאוד בארוחת הערב.', 'noun', 'banana', ['yellow', 'sweet', 'eat']],
  ['w_egg', 'egg', 'בֵּיצָה', '/ɛɡ/', 'food', 'food_city', 1, 'I eat a warm egg and toast every morning.', 'אני אוכל ביצה חמה וטוסט בכל בוקר.', 'noun', 'bread', ['breakfast', 'morning', 'cook']],
  ['w_pasta', 'pasta', 'פַּסְטָה', '/ˈpæstə/', 'food', 'food_city', 1, 'Let us cook pasta with red tomato sauce!', 'בואו נבשל פסטה עם רוטב עגבניות אדום!', 'noun', 'pizza', ['dinner', 'tomato', 'cheese']],
  ['w_soup', 'soup', 'מָרָק', '/suːp/', 'food', 'food_city', 1, 'Hot vegetable soup warms us up on rainy days.', 'מרק ירקות חם מחמם אותנו בימים גשומים.', 'noun', 'cup', ['hot', 'winter', 'spoon']],
  ['w_sandwich', 'sandwich', 'כָּרִיךְ', '/ˈsænwɪtʃ/', 'food', 'food_city', 2, 'I made a cheese and cucumber sandwich for school.', 'הכנתי כריך גבינה ומלפפון לבית הספר.', 'noun', 'bread', ['bread', 'cheese', 'lunch']],
  ['w_pancake', 'pancake', 'פַּנְקֵייק', '/ˈpænkeɪk/', 'food', 'food_city', 2, 'On Saturday morning we eat fluffy pancakes!', 'בשבת בבוקר אנחנו אוכלים פנקייקים רכים!', 'noun', 'cookie', ['breakfast', 'sweet', 'honey']],
  ['w_cake', 'cake', 'עוּגָה', '/keɪk/', 'food', 'food_city', 1, 'We sing happy birthday around the chocolate cake.', 'אנחנו שרים יום הולדת שמח סביב עוגת השוקולד.', 'noun', 'cookie', ['sweet', 'party', 'chocolate']],
  ['w_chocolate', 'chocolate', 'שׁוֹקוֹלָד', '/ˈtʃɒklət/', 'food', 'food_city', 2, 'Would you like chocolate or vanilla ice cream?', 'תרצה גלידת שוקולד או וניל?', 'noun', 'icecream', ['sweet', 'cake', 'cookie']],
  ['w_honey', 'honey', 'דְּבַשׁ', '/ˈhʌni/', 'food', 'food_city', 1, 'We dip sweet apple slices into golden honey.', 'אנחנו טובלים פלחי תפוח מתוקים בדבש זהוב.', 'noun', 'apple', ['bee', 'sweet', 'apple']],
  ['w_juice', 'juice', 'מִיץ', '/dʒuːs/', 'food', 'food_city', 1, 'Can I have a cold glass of orange juice?', 'אפשר לקבל כוס קרה של מיץ תפוזים?', 'noun', 'orange', ['drink', 'orange', 'water']],
  ['w_tea', 'tea', 'תֵּה', '/tiː/', 'food', 'food_city', 1, 'Grandma pours warm tea with fresh mint.', 'סבתא מוזגת תה חם עם נענע טרייה.', 'noun', 'cup', ['cup', 'hot', 'drink']],
  ['w_plate', 'plate', 'צַלַּחַת', '/pleɪt/', 'restaurant', 'food_city', 1, 'Please put the hot pizza on the big plate.', 'בבקשה שים את הפיצה החמה על הצלחת הגדולה.', 'noun', 'pizza', ['fork', 'spoon', 'table']],
  ['w_spoon', 'spoon', 'כַּף', '/spuːn/', 'restaurant', 'food_city', 1, 'We eat soup and ice cream with a clean spoon.', 'אנחנו אוכלים מרק וגלידה עם כף נקייה.', 'noun', 'cup', ['fork', 'soup', 'eat']],
  ['w_fork', 'fork', 'מַזְלֵג', '/fɔːrk/', 'restaurant', 'food_city', 1, 'Use your fork to pick up the salad.', 'השתמש במזלג שלך כדי לאכול את הסלט.', 'noun', 'menu', ['spoon', 'plate', 'eat']],
  ['w_napkin', 'napkin', 'מַפִּית', '/ˈnæpkɪn/', 'restaurant', 'food_city', 2, 'Excuse me, could we have one more napkin, please?', 'סליחה, אפשר לקבל עוד מפית אחת, בבקשה?', 'noun', 'menu', ['clean', 'table', 'please']],
  ['w_lunch', 'lunch', 'אֲרוּחַת צָהֳרַיִים', '/lʌntʃ/', 'restaurant', 'food_city', 1, 'After school we eat a healthy lunch at home.', 'אחרי בית הספר אנחנו אוכלים ארוחת צהריים בריאה בבית.', 'noun', 'bread', ['breakfast', 'dinner', 'eat']],
  ['w_dinner', 'dinner', 'אֲרוּחַת עֶרֶב', '/ˈdɪnər/', 'restaurant', 'food_city', 1, 'Our whole family sits together for dinner.', 'כל המשפחה שלנו יושבת יחד לארוחת הערב.', 'noun', 'pizza', ['family', 'kitchen', 'evening']],
  ['w_bakery', 'bakery', 'מַאֲפִיָּה', '/ˈbeɪkəri/', 'restaurant', 'food_city', 2, 'The warm bakery smells like fresh bread and cookies.', 'במאפייה החמימה יש ריח של לחם טרי ועוגיות.', 'noun', 'bread', ['bread', 'cake', 'shop']],
  ['w_waiter', 'waiter', 'מֶלְצַר', '/ˈweɪtər/', 'restaurant', 'food_city', 2, 'The friendly waiter brings our menu and water.', 'המלצר הידידותי מביא לנו את התפריט ואת המים.', 'noun', 'menu', ['menu', 'restaurant', 'order']],
  ['w_bill', 'bill', 'חֶשְׁבּוֹן', '/bɪl/', 'restaurant', 'food_city', 2, 'Excuse me, can we have the bill, please?', 'סליחה, אפשר לקבל את החשבון, בבקשה?', 'noun', 'menu', ['pay', 'restaurant', 'please']],
  ['w_recipe', 'recipe', 'מַתְכּוֹן', '/ˈrɛsəpi/', 'restaurant', 'food_city', 3, 'We follow a fun recipe to bake chocolate cookies.', 'אנחנו עוקבים אחרי מתכון כיפי לאפיית עוגיות שוקולד.', 'noun', 'cookie', ['cook', 'bake', 'kitchen']],
  ['w_healthy', 'healthy', 'בָּרִיא', '/ˈhɛlθi/', 'restaurant', 'food_city', 2, 'Fruits, salad, and water keep our bodies healthy.', 'פירות, סלט ומים שומרים על הגוף שלנו בריא.', 'adjective', 'apple', ['fruit', 'salad', 'strong']],
  ['w_sweet', 'sweet', 'מָתוֹק', '/swiːt/', 'restaurant', 'food_city', 1, 'These red strawberries are naturally sweet!', 'התותים האדומים האלה מתוקים באופן טבעי!', 'adjective', 'strawberry', ['fruit', 'cake', 'honey']],
  ['w_fresh', 'fresh', 'טָרִי', '/frɛʃ/', 'restaurant', 'food_city', 2, 'Fresh bread from the bakery is still warm.', 'לחם טרי מהמאפייה עדיין חמים.', 'adjective', 'bread', ['bread', 'fruit', 'clean']],

  // =========================================================================
  // WORLD 4: SCHOOL TOWN (34 more words -> 52 total in School Town)
  // =========================================================================
  ['w_notebook', 'notebook', 'מַחְבֶּרֶת', '/ˈnoʊtbʊk/', 'school', 'school_town', 1, 'I write new English words in my notebook.', 'אני כותב מילים חדשות באנגלית במחברת שלי.', 'noun', 'book', ['book', 'pencil', 'write']],
  ['w_eraser', 'eraser', 'מַחַק', '/ɪˈreɪsər/', 'school', 'school_town', 2, 'May I borrow your pink eraser, please?', 'אפשר להשאיל את המחק הוורוד שלך, בבקשה?', 'noun', 'pencil', ['pencil', 'school', 'fix']],
  ['w_ruler', 'ruler', 'סַרְגֵּל', '/ˈruːlər/', 'school', 'school_town', 1, 'Use a straight ruler to draw a neat square.', 'השתמש בסרגל ישר כדי לצייר ריבוע מסודר.', 'noun', 'pencil', ['draw', 'math', 'line']],
  ['w_desk', 'desk', 'שׁוּלְחַן תַּלְמִיד', '/dɛsk/', 'school', 'school_town', 1, 'My book and pencil case are on my desk.', 'הספר והקלמר שלי נמצאים על השולחן שלי.', 'noun', 'school', ['chair', 'class', 'school']],
  ['w_board', 'board', 'לוּחַ', '/bɔːrd/', 'school', 'school_town', 1, 'The teacher writes today\'s date on the board.', 'המורה כותבת את התאריך של היום על הלוח.', 'noun', 'school', ['teacher', 'class', 'read']],
  ['w_math', 'math', 'חֶשְׁבּוֹן / מָתֶמָטִיקָה', '/mæθ/', 'school', 'school_town', 1, 'We solve clever number puzzles in math class.', 'אנחנו פותרים חידות מספרים חכמות בשיעור חשבון.', 'noun', 'number_ten', ['number', 'school', 'puzzle']],
  ['w_art', 'art', 'אוֹמָּנוּת', '/ɑːrt/', 'school', 'school_town', 1, 'In art class we paint colorful rainbows.', 'בשיעור אומנות אנחנו מציירים קשתות צבעוניות.', 'noun', 'flower', ['draw', 'paint', 'color']],
  ['w_sport', 'sport', 'סְפּוֹרְט', '/spɔːrt/', 'school', 'school_town', 1, 'Soccer and swimming are my favorite sports.', 'כדורגל ושחייה הם ענפי הספורט האהובים עליי.', 'noun', 'ball', ['soccer', 'run', 'play']],
  ['w_basketball', 'basketball', 'כַּדּוּרְסַל', '/ˈbæskɪtbɔːl/', 'school', 'school_town', 2, 'Alon plays basketball with his friends at recess.', 'אלון משחק כדורסל עם חבריו בהפסקה.', 'noun', 'ball', ['soccer', 'ball', 'jump']],
  ['w_guitar', 'guitar', 'גִּיטָרָה', '/ɡɪˈtɑːr/', 'school', 'school_town', 2, 'She strums a cheerful song on her guitar.', 'היא פורטת שיר שמח על הגיטרה שלה.', 'noun', 'music', ['music', 'song', 'play']],
  ['w_piano', 'piano', 'פְּסַנְתֵּר', '/piˈænoʊ/', 'school', 'school_town', 2, 'Learning a new melody on the piano is fun.', 'ללמוד מנגינה חדשה בפסנתר זה ממש כיף.', 'noun', 'music', ['music', 'play', 'sound']],
  ['w_question', 'question', 'שְׁאֵלָה', '/ˈkwɛstʃən/', 'school', 'school_town', 2, 'Raise your hand when you have a great question.', 'הרם את היד כשיש לך שאלה מצוינת.', 'noun', 'school', ['answer', 'ask', 'learn']],
  ['w_answer', 'answer', 'תְּשׁוּבָה', '/ˈænsər/', 'school', 'school_town', 2, 'Think carefully before choosing the best answer.', 'חשוב היטב לפני שאתה בוחר את התשובה הטובה ביותר.', 'noun', 'spark', ['question', 'right', 'think']],
  ['w_story', 'story', 'סִיפּוּר', '/ˈstɔːri/', 'school', 'school_town', 1, 'Before sleep we read an exciting English story.', 'לפני השינה אנחנו קוראים סיפור מרתק באנגלית.', 'noun', 'book', ['book', 'read', 'adventure']],
  ['w_read', 'read', 'לִקְרוֹא', '/riːd/', 'school', 'school_town', 1, 'I can read a full English page by myself!', 'אני יכול לקרוא עמוד שלם באנגלית בעצמי!', 'verb', 'book', ['book', 'story', 'learn']],
  ['w_write', 'write', 'לִכְתּוֹב', '/raɪt/', 'school', 'school_town', 1, 'We write short postcards to our grandparents.', 'אנחנו כותבים גלויות קצרות לסבא ולסבתא.', 'verb', 'pencil', ['pencil', 'notebook', 'letter']],
  ['w_draw', 'draw', 'לְצַיֵּיר', '/drɔː/', 'school', 'school_town', 1, 'Eitan loves to draw rockets and friendly dinosaurs.', 'איתן אוהב לצייר טילים ודינוזאורים ידידותיים.', 'verb', 'pencil', ['art', 'pencil', 'color']],
  ['w_mother', 'mother', 'אִמָּא', '/ˈmʌðər/', 'family_home', 'school_town', 1, 'My mother reads bedtime stories with us.', 'אמא שלי קוראת איתנו סיפורים לפני השינה.', 'noun', 'heart', ['family', 'father', 'home']],
  ['w_father', 'father', 'אַבָּא', '/ˈfɑːðər/', 'family_home', 'school_town', 1, 'My father teaches us how to ride bicycles.', 'אבא שלי מלמד אותנו איך לרכוב על אופניים.', 'noun', 'heart', ['family', 'mother', 'home']],
  ['w_sister', 'sister', 'אָחוֹת', '/ˈsɪstər/', 'family_home', 'school_town', 1, 'His little sister loves singing English songs.', 'אחותו הקטנה אוהבת לשיר שירים באנגלית.', 'noun', 'friend', ['brother', 'family', 'home']],
  ['w_grandma', 'grandma', 'סָבְתָא', '/ˈɡrænmɑː/', 'family_home', 'school_town', 1, 'Grandma bakes the most delicious apple cake!', 'סבתא אופה את עוגת התפוחים הכי טעימה!', 'noun', 'heart', ['grandpa', 'family', 'cake']],
  ['w_grandpa', 'grandpa', 'סָבָּא', '/ˈɡrænpɑː/', 'family_home', 'school_town', 1, 'Grandpa tells funny stories about his travels.', 'סבא מספר סיפורים מצחיקים על הטיולים שלו.', 'noun', 'glasses', ['grandma', 'family', 'story']],
  ['w_window', 'window', 'חַלּוֹן', '/ˈwɪndoʊ/', 'family_home', 'school_town', 1, 'Open the window to feel the cool morning breeze.', 'פתח את החלון כדי להרגיש את רוח הבוקר הקרירה.', 'noun', 'home', ['door', 'room', 'sun']],
  ['w_door', 'door', 'דֶּלֶת', '/dɔːr/', 'family_home', 'school_town', 1, 'Please knock gently before opening the door.', 'בבקשה דפוק בעדינות לפני שאתה פותח את הדלת.', 'noun', 'home', ['window', 'key', 'house']],
  ['w_table', 'table', 'שׁוּלְחָן', '/ˈteɪbəl/', 'family_home', 'school_town', 1, 'We set the plates and cups on the dinner table.', 'אנחנו עורכים את הצלחות והכוסות על שולחן האוכל.', 'noun', 'home', ['chair', 'kitchen', 'dinner']],
  ['w_pillow', 'pillow', 'כָּרִית', '/ˈpɪloʊ/', 'family_home', 'school_town', 2, 'My soft blue pillow helps me sleep well.', 'הכרית הכחולה והרכה שלי עוזרת לי לישון טוב.', 'noun', 'bed', ['bed', 'bedroom', 'sleep']],
  ['w_lamp', 'lamp', 'מְנוֹרָה', '/læmp/', 'family_home', 'school_town', 1, 'Turn on the desk lamp so you can read clearly.', 'הדלק את מנורת השולחן כדי שתוכל לקרוא בבירור.', 'noun', 'sun', ['light', 'desk', 'night']],
  ['w_mirror', 'mirror', 'מַרְאָה', '/ˈmɪrər/', 'family_home', 'school_town', 2, 'I smile at myself in the bathroom mirror.', 'אני מחייך אל עצמי במראת האמבטיה.', 'noun', 'glasses', ['see', 'room', 'smile']],
  ['w_morning', 'morning', 'בֹּקֶר', '/ˈmɔːrnɪŋ/', 'family_home', 'school_town', 1, 'Every morning we brush our teeth and eat breakfast.', 'בכל בוקר אנחנו מצחצחים שיניים ואוכלים ארוחת בוקר.', 'noun', 'sun', ['sun', 'breakfast', 'clock']],
  ['w_evening', 'evening', 'עֶרֶב', '/ˈiːvnɪŋ/', 'family_home', 'school_town', 2, 'In the evening our family plays board games together.', 'בערב המשפחה שלנו משחקת משחקי קופסה יחד.', 'noun', 'moon', ['dinner', 'night', 'home']],
  ['w_weekend', 'weekend', 'סוֹף שָׁבוּעַ', '/ˈwiːkɛnd/', 'family_home', 'school_town', 2, 'On the weekend we ride bicycles in the park.', 'בסוף השבוע אנחנו רוכבים על אופניים בפארק.', 'noun', 'bicycle', ['Saturday', 'park', 'family']],
  ['w_together', 'together', 'יַחַד', '/təˈɡɛðər/', 'family_home', 'school_town', 2, 'Alon and Eitan learn English together every day.', 'אלון ואיתן לומדים אנגלית יחד בכל יום.', 'expression', 'friend', ['friend', 'family', 'team']],
  ['w_practice', 'practice', 'לְהִתְאַמֵּן', '/ˈpræktɪs/', 'school', 'school_town', 2, 'Daily practice makes speaking English easy and fun!', 'אימון יומי הופך את הדיבור באנגלית לקל ומהנה!', 'verb', 'spark', ['learn', 'try', 'study']],
  ['w_improve', 'improve', 'לְהִשְׁתַּפֵּר', '/ɪmˈpruːv/', 'school', 'school_town', 3, 'Every time you listen and repeat, you improve!', 'בכל פעם שאתה מקשיב וחוזר, אתה משתפר!', 'verb', 'star', ['practice', 'better', 'grow']],

  // =========================================================================
  // WORLD 5: SPACE STATION (36 more words -> 53 total in Space Station)
  // =========================================================================
  ['w_astronaut', 'astronaut', 'אַסְטְרוֹנָאוּט', '/ˈæstrənɔːt/', 'space_tech', 'space_station', 2, 'The brave astronaut floats inside the space station.', 'האסטרונאוט האמיץ מרחף בתוך תחנת החלל.', 'noun', 'rocket', ['space', 'rocket', 'helmet']],
  ['w_galaxy', 'galaxy', 'גָּלַקְסִיָּה', '/ˈɡæləksi/', 'space_tech', 'space_station', 3, 'Billions of bright stars shine in our galaxy.', 'מיליארדי כוכבים זוהרים מאירים בגלקסיה שלנו.', 'noun', 'star', ['star', 'space', 'planet']],
  ['w_comet', 'comet', 'כּוֹכָב שָׁבִיט', '/ˈkɒmɪt/', 'space_tech', 'space_station', 2, 'A glowing icy comet races across the night sky.', 'כוכב שביט קפוא וזוהר טס לרוחב שמי הלילה.', 'noun', 'star', ['star', 'sky', 'fast']],
  ['w_satellite', 'satellite', 'לַוְויָין', '/ˈsætəlaɪt/', 'space_tech', 'space_station', 3, 'A silver satellite orbits high above Earth.', 'לוויין כסוף מקיף גבוה מעל כדור הארץ.', 'noun', 'planet', ['space', 'earth', 'signal']],
  ['w_earth', 'Earth', 'כַּדּוּר הָאָרֶץ', '/ɜːrθ/', 'space_tech', 'space_station', 1, 'Earth looks like a sparkling blue marble from space.', 'כדור הארץ נראה כמו גולה כחולה מנצנצת מהחלל.', 'noun', 'planet', ['planet', 'blue', 'home']],
  ['w_gravity', 'gravity', 'כּוֹחַ מְשִׁיכָה', '/ˈɡrævɪti/', 'space_tech', 'space_station', 3, 'Without gravity, pencils float in the air!', 'ללא כוח משיכה, עפרונות מרחפים באוויר!', 'noun', 'planet', ['float', 'space', 'science']],
  ['w_orbit', 'orbit', 'מַסְלוּל הֶקֵּף', '/ˈɔːrbɪt/', 'space_tech', 'space_station', 3, 'The moon moves in a smooth orbit around Earth.', 'הירח נע במסלול הקפה חלק סביב כדור הארץ.', 'noun', 'moon', ['moon', 'planet', 'circle']],
  ['w_computer', 'computer', 'מַחְשֵׁב', '/kəmˈpjuːtər/', 'space_tech', 'space_station', 1, 'I practice English games on my computer.', 'אני מתרגל משחקים באנגלית במחשב שלי.', 'noun', 'robot', ['screen', 'keyboard', 'tech']],
  ['w_tablet', 'tablet', 'טַאבְּלֶט', '/ˈtæblət/', 'space_tech', 'space_station', 1, 'You can tap the glowing tablet to hear any word.', 'אפשר להקיש על הטאבלט הזוהר כדי לשמוע כל מילה.', 'noun', 'robot', ['computer', 'screen', 'learn']],
  ['w_camera', 'camera', 'מַצְלֵמָה', '/ˈkæmərə/', 'space_tech', 'space_station', 1, 'We take clear photos of stars with our camera.', 'אנחנו מצלמים תמונות ברורות של כוכבים במצלמה שלנו.', 'noun', 'glasses', ['photo', 'see', 'travel']],
  ['w_battery', 'battery', 'סוֹלְלָה', '/ˈbætəri/', 'space_tech', 'space_station', 2, 'The robot needs a full battery for its mission.', 'הרובוט צריך סוללה מלאה למשימה שלו.', 'noun', 'robot', ['energy', 'power', 'robot']],
  ['w_energy', 'energy', 'אֶנֶרְגְּיָה', '/ˈɛnərdʒi/', 'space_tech', 'space_station', 2, 'Sunlight gives clean solar energy to the station.', 'אור השמש נותן אנרגיה סולארית נקייה לתחנה.', 'noun', 'sun', ['sun', 'power', 'strong']],
  ['w_magnet', 'magnet', 'מַגְנֵט', '/ˈmæɡnət/', 'space_tech', 'space_station', 2, 'A strong magnet pulls small metal paperclips.', 'מגנט חזק מושך אטבי מתכת קטנים.', 'noun', 'spark', ['science', 'pull', 'metal']],
  ['w_experiment', 'experiment', 'נִיסּוּי', '/ɪkˈspɛrɪmənt/', 'space_tech', 'space_station', 3, 'Today we try a fun water experiment in science.', 'היום אנחנו עורכים ניסוי מים כיפי במדע.', 'noun', 'spark', ['science', 'discover', 'learn']],
  ['w_invent', 'invent', 'לְהַמְצִיא', '/ɪnˈvɛnt/', 'space_tech', 'space_station', 2, 'One day I want to invent a flying bicycle!', 'יום אחד אני רוצה להמציא אופניים מעופפים!', 'verb', 'robot', ['build', 'create', 'idea']],
  ['w_curious', 'curious', 'סַקְרָן', '/ˈkjʊəriəs/', 'emotions_actions', 'space_station', 2, 'Curious minds ask how the stars stay bright.', 'מוחות סקרנים שואלים איך הכוכבים נשארים זוהרים.', 'adjective', 'star', ['question', 'explore', 'smart']],
  ['w_proud', 'proud', 'גֵּאֶה', '/praʊd/', 'emotions_actions', 'space_station', 2, 'I feel proud when I finish a tricky English quiz!', 'אני מרגיש גאה כשאני מסיים מבחן מאתגר באנגלית!', 'adjective', 'star', ['happy', 'win', 'great']],
  ['w_calm', 'calm', 'רָגוּעַ', '/kɑːm/', 'emotions_actions', 'space_station', 2, 'Take a deep calm breath before speaking.', 'קח נשימה עמוקה ורגועה לפני שאתה מדבר.', 'adjective', 'moon', ['quiet', 'peace', 'relax']],
  ['w_surprised', 'surprised', 'מוּפְתָּע', '/sərˈpraɪzd/', 'emotions_actions', 'space_station', 2, 'Navi was surprised to see a shooting star!', 'נאבי הופתע לראות כוכב נופל!', 'adjective', 'spark', ['happy', 'wow', 'star']],
  ['w_tired', 'tired', 'עָיֵיף', '/ˈtaɪərd/', 'emotions_actions', 'space_station', 1, 'After playing soccer all day, I feel tired.', 'אחרי משחק כדורגל כל היום, אני מרגיש עייף.', 'adjective', 'bed', ['sleep', 'rest', 'night']],
  ['w_strong', 'strong', 'חָזָק', '/strɒŋ/', 'emotions_actions', 'space_station', 1, 'Daily exercise makes our muscles strong.', 'פעילות יומיומית הופכת את השרירים שלנו לחזקים.', 'adjective', 'lion', ['healthy', 'brave', 'fast']],
  ['w_clever', 'clever', 'חָכָם / פִּיקֵּחַ', '/ˈklɛvər/', 'emotions_actions', 'space_station', 2, 'That was a very clever way to solve the puzzle!', 'זו הייתה דרך חכמה מאוד לפתור את החידה!', 'adjective', 'robot', ['smart', 'think', 'idea']],
  ['w_kind', 'kind', 'טוֹב לֵב / נָדִיב', '/kaɪnd/', 'emotions_actions', 'space_station', 1, 'A kind friend always shares and helps others.', 'חבר טוב לב תמיד חולק ועוזר לאחרים.', 'adjective', 'heart', ['friend', 'help', 'nice']],
  ['w_jump', 'jump', 'לִקְפּוֹץ', '/dʒʌmp/', 'emotions_actions', 'space_station', 1, 'On the moon astronauts can jump very high!', 'על הירח אסטרונאוטים יכולים לקפוץ גבוה מאוד!', 'verb', 'frog', ['run', 'play', 'high']],
  ['w_run', 'run', 'לָרוּץ', '/rʌn/', 'emotions_actions', 'space_station', 1, 'We run fast across the sunny soccer field.', 'אנחנו רצים מהר לרוחב מגרש הכדורגל השמשי.', 'verb', 'ball', ['fast', 'jump', 'sport']],
  ['w_swim', 'swim', 'לִשְׂחוֹת', '/swɪm/', 'emotions_actions', 'space_station', 1, 'Fish and dolphins swim smoothly in the blue sea.', 'דגים ודולפינים שוחים בחלקות בים הכחול.', 'verb', 'fish', ['water', 'sea', 'pool']],
  ['w_fly', 'fly', 'לָעוּף / לָטוּס', '/flaɪ/', 'emotions_actions', 'space_station', 1, 'Birds and airplanes fly high above the clouds.', 'ציפורים ומטוסים טסים גבוה מעל העננים.', 'verb', 'airplane', ['sky', 'bird', 'rocket']],
  ['w_think', 'think', 'לַחְשׁוֹב', '/θɪŋk/', 'emotions_actions', 'space_station', 1, 'Pause and think carefully about the right word.', 'עצור וחשוב היטב על המילה הנכונה.', 'verb', 'spark', ['idea', 'clever', 'answer']],
  ['w_remember', 'remember', 'לִזְכּוֹר', '/rɪˈmɛmbər/', 'emotions_actions', 'space_station', 2, 'I remember the English words I learned last week!', 'אני זוכר את המילים באנגלית שלמדתי בשבוע שעבר!', 'verb', 'book', ['learn', 'memory', 'know']],
  ['w_create', 'create', 'לִיצוֹר', '/kriˈeɪt/', 'emotions_actions', 'space_station', 2, 'Let us create our own English space story!', 'בואו ניצור סיפור חלל משלנו באנגלית!', 'verb', 'spark', ['build', 'invent', 'draw']],
  ['w_solve', 'solve', 'לִפְתּוֹר', '/sɒlv/', 'emotions_actions', 'space_station', 2, 'Together we can solve every mystery on the map.', 'יחד אנחנו יכולים לפתור כל תעלומה במפה.', 'verb', 'compass', ['puzzle', 'answer', 'think']],
  ['w_share', 'share', 'לַחְלוֹק / לְשַׁתֵּף', '/ʃɛər/', 'emotions_actions', 'space_station', 1, 'It feels good to share cookies with a friend.', 'זה מרגיש טוב לחלוק עוגיות עם חבר.', 'verb', 'heart', ['kind', 'friend', 'together']],
  ['w_laugh', 'laugh', 'לִצְחוֹק', '/læf/', 'emotions_actions', 'space_station', 1, 'Funny jokes make the whole family laugh out loud.', 'בדיחות מצחיקות גורמות לכל המשפחה לצחוק בקול.', 'verb', 'sun', ['happy', 'smile', 'fun']],
  ['w_smile', 'smile', 'לְחַיֵּיךְ', '/smaɪl/', 'emotions_actions', 'space_station', 1, 'A warm smile says welcome in every language.', 'חיוך חם אומר ברוכים הבאים בכל שפה.', 'verb', 'heart', ['happy', 'laugh', 'friendly']],
  ['w_celebrate', 'celebrate', 'לַחְגּוֹג', '/ˈsɛlɪbreɪt/', 'emotions_actions', 'space_station', 3, 'Let us celebrate finishing ninety days of English!', 'בואו נחגוג סיום של תשעים ימי אנגלית!', 'verb', 'star', ['party', 'happy', 'win']],
  ['w_succeed', 'succeed', 'לְהַצְלִיחַ', '/səkˈsiːd/', 'emotions_actions', 'space_station', 3, 'When you keep trying, you always succeed!', 'כשאתה ממשיך לנסות, אתה תמיד מצליח!', 'verb', 'star', ['win', 'try', 'proud']],

  // =========================================================================
  // WORLD 6: TRAVEL WORLD (37 more words -> 53 total in Travel World)
  // =========================================================================
  ['w_airport', 'airport', 'שְׂדֵה תְּעוּפָה', '/ˈɛərpɔːrt/', 'travel', 'travel_world', 1, 'Our family arrives early at the busy airport.', 'המשפחה שלנו מגיעה מוקדם לשדה התעופה העמוס.', 'noun', 'airplane', ['airplane', 'passport', 'gate']],
  ['w_pilot', 'pilot', 'טַיָּיס', '/ˈpaɪlət/', 'travel', 'travel_world', 1, 'The smiling pilot welcomes everyone onto the plane.', 'הטייס המחייך מברך את כולם לעלייה למטוס.', 'noun', 'airplane', ['airplane', 'fly', 'sky']],
  ['w_gate', 'gate', 'שַׁעַר עֲלִיָּה', '/ɡeɪt/', 'travel', 'travel_world', 1, 'Our flight to London boards at Gate Seven.', 'הטיסה שלנו ללונדון עולה משער שבע.', 'noun', 'ticket', ['airport', 'ticket', 'number']],
  ['w_luggage', 'luggage', 'כְּבוּדָּה / מִזְוָודוֹת', '/ˈlʌɡɪdʒ/', 'travel', 'travel_world', 2, 'We pick up our blue luggage after landing.', 'אנחנו אוספים את הכבודה הכחולה שלנו אחרי הנחיתה.', 'noun', 'suitcase', ['suitcase', 'bag', 'airport']],
  ['w_station', 'station', 'תַּחֲנָה', '/ˈsteɪʃən/', 'travel', 'travel_world', 2, 'The red express train leaves the station at nine.', 'הרכבת האדומה המהירה יוצאת מהתחנה בתשע.', 'noun', 'train', ['train', 'ticket', 'clock']],
  ['w_bridge', 'bridge', 'גֶּשֶׁר', '/brɪdʒ/', 'travel', 'travel_world', 2, 'We walked across the famous bridge over the river.', 'חצינו ברגל את הגשר המפורסם מעל הנהר.', 'noun', 'river', ['river', 'city', 'walk']],
  ['w_museum', 'museum', 'מוּזֵיאוֹן', '/mjuːˈziːəm/', 'travel', 'travel_world', 2, 'We saw giant dinosaur bones at the science museum!', 'ראינו עצמות דינוזאור ענקיות במוזיאון המדע!', 'noun', 'book', ['science', 'city', 'explore']],
  ['w_castle', 'castle', 'טִירָה', '/ˈkæsəl/', 'travel', 'travel_world', 2, 'An ancient stone castle stands on the green hill.', 'טירת אבן עתיקה ניצבת על הגבעה הירוקה.', 'noun', 'home', ['king', 'story', 'travel']],
  ['w_park', 'park', 'פָּארְק', '/pɑːrk/', 'travel', 'travel_world', 1, 'Children play soccer and ride bikes in the park.', 'ילדים משחקים כדורגל ורוכבים על אופניים בפארק.', 'noun', 'tree', ['tree', 'play', 'bicycle']],
  ['w_zoo', 'zoo', 'גַּן חַיּוֹת', '/zuː/', 'travel', 'travel_world', 1, 'We visited the giraffes and elephants at the zoo.', 'ביקרנו את הג׳ירפות והפילים בגן החיות.', 'noun', 'giraffe', ['animal', 'lion', 'elephant']],
  ['w_city', 'city', 'עִיר', '/ˈsɪti/', 'travel', 'travel_world', 1, 'Bright lights shine across the big city at night.', 'אורות בהירים מאירים ברחבי העיר הגדולה בלילה.', 'noun', 'home', ['street', 'museum', 'bus']],
  ['w_street', 'street', 'רְחוֹב', '/striːt/', 'travel', 'travel_world', 1, 'Look left and right before crossing the street.', 'הסתכל שמאלה וימינה לפני חציית הרחוב.', 'noun', 'car', ['city', 'walk', 'safe']],
  ['w_left', 'left', 'שְׂמֹאלָה', '/lɛft/', 'travel', 'travel_world', 1, 'Turn left at the bakery to reach the park.', 'פנה שמאלה ליד המאפייה כדי להגיע לפארק.', 'noun', 'compass', ['right', 'map', 'direction']],
  ['w_right', 'right', 'יָמִינָה', '/raɪt/', 'travel', 'travel_world', 1, 'The ice cream shop is right on the corner!', 'חנות הגלידה נמצאת ממש בפינה מימין!', 'noun', 'compass', ['left', 'map', 'straight']],
  ['w_straight', 'straight', 'יָשָׁר', '/streɪt/', 'travel', 'travel_world', 2, 'Walk straight ahead for two minutes.', 'לך ישר קדימה במשך שתי דקות.', 'adjective', 'compass', ['left', 'right', 'walk']],
  ['w_north', 'north', 'צָפוֹן', '/nɔːrθ/', 'travel', 'travel_world', 2, 'The red needle on the compass always points north.', 'המחט האדומה במצפן מצביעה תמיד צפונה.', 'noun', 'compass', ['south', 'compass', 'map']],
  ['w_south', 'south', 'דָּרוֹם', '/saʊθ/', 'travel', 'travel_world', 2, 'In autumn many birds fly south to warmer lands.', 'בסתיו ציפורים רבות עפות דרומה לארצות חמות יותר.', 'noun', 'bird', ['north', 'warm', 'fly']],
  ['w_boat', 'boat', 'סִירָה', '/boʊt/', 'travel', 'travel_world', 1, 'We rowed a little wooden boat on the calm lake.', 'חתרנו בסירת עץ קטנה על האגם השקט.', 'noun', 'beach', ['ship', 'water', 'sea']],
  ['w_taxi', 'taxi', 'מוֹנִית', '/ˈtæksi/', 'travel', 'travel_world', 1, 'A yellow taxi drove us safely to our hotel.', 'מונית צהובה הסיעה אותנו בבטחה למלון שלנו.', 'noun', 'car', ['car', 'hotel', 'city']],
  ['w_subway', 'subway', 'רַכֶּבֶת תַּחְתִּית', '/ˈsʌbweɪ/', 'travel', 'travel_world', 2, 'The fast subway travels right underneath the city.', 'הרכבת התחתית המהירה נוסעת ממש מתחת לעיר.', 'noun', 'train', ['train', 'city', 'station']],
  ['w_vacation', 'vacation', 'חוּפְשָׁה', '/veɪˈkeɪʃən/', 'travel', 'travel_world', 2, 'Our summer vacation by the beach was unforgettable!', 'חופשת הקיץ שלנו ליד הים הייתה בלתי נשכחת!', 'noun', 'beach', ['travel', 'hotel', 'summer']],
  ['w_postcard', 'postcard', 'גְּלוּיָה', '/ˈpoʊstkɑːrd/', 'travel', 'travel_world', 2, 'We sent a colorful postcard from London to Grandma.', 'שלחנו גלויה צבעונית מלונדון לסבתא.', 'noun', 'map', ['letter', 'travel', 'family']],
  ['w_souvenir', 'souvenir', 'מַזְכֶּרֶת', '/ˌsuːvəˈnɪər/', 'travel', 'travel_world', 3, 'I bought a tiny London bus as a fun souvenir.', 'קניתי אוטובוס לונדוני קטנטן כמזכרת כיפית.', 'noun', 'car', ['gift', 'shop', 'travel']],
  ['w_doctor', 'doctor', 'רוֹפֵא / רוֹפָאָה', '/ˈdɒktər/', 'everyday', 'travel_world', 1, 'The kind doctor checks my throat and smiles.', 'הרופאה הנחמדה בודקת את הגרון שלי ומחייכת.', 'noun', 'heart', ['help', 'healthy', 'care']],
  ['w_pharmacy', 'pharmacy', 'בֵּית מִרְקַחַת', '/ˈfɑːrməsi/', 'everyday', 'travel_world', 3, 'Excuse me, is there a pharmacy near the hotel?', 'סליחה, יש בית מרקחת ליד המלון?', 'noun', 'heart', ['doctor', 'help', 'city']],
  ['w_nicetomeetyou', 'nice to meet you', 'נָעִים מְאוֹד לְהַכִּיר', '/naɪs tuː miːt juː/', 'everyday', 'travel_world', 1, 'Hello! My name is Eitan. Nice to meet you!', 'שלום! קוראים לי איתן. נעים מאוד להכיר!', 'expression', 'friend', ['hello', 'friend', 'my name is']],
  ['w_howareyou', 'how are you', 'מָה שְׁלוֹמְךָ?', '/haʊ ɑːr juː/', 'everyday', 'travel_world', 1, 'Good morning! How are you feeling today?', 'בוקר טוב! מה שלומך היום?', 'expression', 'sun', ['hello', 'fine', 'happy']],
  ['w_iamfine', 'I am great', 'שְׁלוֹמִי מְצוּיָּין', '/aɪ æm ɡreɪt/', 'everyday', 'travel_world', 1, 'I am great, thank you! And how are you?', 'שלומי מצוין, תודה! ומה שלומך?', 'expression', 'star', ['happy', 'thank you', 'good']],
  ['w_yourewelcome', 'you are welcome', 'עַל לֹא דָּבָר', '/jʊər ˈwɛlkəm/', 'everyday', 'travel_world', 1, 'Thank you for helping me! You are welcome!', 'תודה שעזרת לי! על לא דבר!', 'expression', 'heart', ['thank you', 'please', 'polite']],
  ['w_sorry', 'I am sorry', 'אֲנִי מִצְטַעֵר / סְלִיחָה', '/aɪ æm ˈsɒri/', 'everyday', 'travel_world', 1, 'I am sorry, I dropped my pencil by mistake.', 'סליחה, הפלתי את העיפרון שלי בטעות.', 'expression', 'heart', ['excuse me', 'polite', 'kind']],
  ['w_speak_slowly', 'please speak slowly', 'אֶפְשָׁר לְדַבֵּר לְאַט?', '/pliːz spiːk ˈsloʊli/', 'everyday', 'travel_world', 2, 'Excuse me, could you please speak slowly?', 'סליחה, תוכל בבקשה לדבר לאט?', 'expression', 'headphones', ['listen', 'understand', 'please']],
  ['w_whattime', 'what time is it', 'מָה הַשָּׁעָה?', '/wɒt taɪm ɪz ɪt/', 'everyday', 'travel_world', 2, 'Excuse me, what time is it right now?', 'סליחה, מה השעה עכשיו?', 'expression', 'clock', ['clock', 'hour', 'time']],
  ['w_letusgo', 'let us go', 'בּוֹאוּ נֵצֵא לַדֶּרֶךְ', '/lɛt ʌs ɡoʊ/', 'everyday', 'travel_world', 1, 'Grab your backpack and compass — let us go!', 'קח את הילקוט והמצפן — בואו נצא לדרך!', 'expression', 'compass', ['adventure', 'travel', 'ready']],
  ['w_goodnight', 'good night', 'לַיְלָה טוֹב', '/ɡʊd naɪt/', 'everyday', 'travel_world', 1, 'Good night and sweet dreams, see you tomorrow!', 'לילה טוב וחלומות מתוקים, נתראה מחר!', 'expression', 'moon', ['sleep', 'moon', 'bed']],
  ['w_adventure', 'adventure', 'הַרְפַּתְקָה', '/ədˈvɛntʃər/', 'everyday', 'travel_world', 2, 'Every new English lesson is an exciting adventure!', 'כל שיעור אנגלית חדש הוא הרפתקה מרגשת!', 'noun', 'compass', ['explore', 'map', 'travel']],
  ['w_journey', 'journey', 'מַסָּע', '/ˈdʒɜːrni/', 'everyday', 'travel_world', 3, 'Enjoy every step of your ninety-day English journey!', 'תיהנה מכל צעד במסע תשעים הימים שלך באנגלית!', 'noun', 'airplane', ['travel', 'adventure', 'explore']],
  ['w_direction', 'direction', 'כִּיוּוּן', '/daɪˈrɛkʃən/', 'everyday', 'travel_world', 3, 'Our golden compass always shows the right direction.', 'המצפן הזהוב שלנו תמיד מראה את הכיוון הנכון.', 'noun', 'compass', ['north', 'left', 'right']],
];

export const NINETY_DAY_EXTRA_VOCAB: VocabularyItem[] = RAW_90_DAY_VOCAB.map(
  ([
    word_id,
    english,
    hebrew,
    phonetic,
    category_id,
    world_id,
    difficulty,
    example_sentence,
    example_translation,
    part_of_speech,
    svg_key,
    related_words,
  ]) => ({
    word_id,
    english,
    hebrew,
    phonetic,
    category_id,
    world_id,
    difficulty,
    example_sentence,
    example_translation,
    related_words,
    part_of_speech,
    svg_key,
    active: true,
  })
);

/**
 * 7 Additional Graded Reading Passages (Combined with 5 in expandedCurriculum = 12 Passages Pre-A1 to A2/B1)
 */
export const MORE_READING_PASSAGES: ReadingPassage[] = [
  {
    passage_id: 'rp_l1_lighthouse_letters',
    level: 1,
    cefr: 'Pre-A1',
    title_en: 'The Bright Lighthouse Map',
    title_he: 'מפת המגדלור הזוהר',
    world_id: 'alphabet_island',
    cover_image: DESIGN_TOKENS.mediaPaths.worldMap,
    paragraphs_en: [
      'Eitan finds a yellow treasure map inside a small wooden box. On the map, he sees a bright lighthouse, a red ship, and three blue stars.',
      'He puts on his red cap and walks to the sunny beach. Next to a big rock, he finds a shiny golden key and smiles happily!',
    ],
    paragraphs_he: [
      'איתן מוצא מפת אוצר צהובה בתוך קופסת עץ קטנה. על המפה הוא רואה מגדלור זוהר, ספינה אדומה ושלושה כוכבים כחולים.',
      'הוא חובש את כובע המצחייה האדום שלו והולך אל חוף הים השמשי. ליד סלע גדול, הוא מוצא מפתח זהב מבריק ומחייך בשמחה!',
    ],
    key_words: [
      { en: 'wooden box', he: 'קופסת עץ' },
      { en: 'lighthouse', he: 'מגדלור' },
      { en: 'red cap', he: 'כובע מצחייה אדום' },
      { en: 'golden key', he: 'מפתח זהוב' },
    ],
    questions: [
      {
        id: 'q1',
        question_en: 'Where did Eitan find the treasure map?',
        question_he: 'איפה איתן מצא את מפת האוצר?',
        options: [
          { text_en: 'Inside a small wooden box', text_he: 'בתוך קופסת עץ קטנה', correct: true },
          { text_en: 'Inside a purple bus', text_he: 'בתוך אוטובוס סגול', correct: false },
          { text_en: 'Under a bed', text_he: 'מתחת למיטה', correct: false },
        ],
        explanation_he: 'במשפט הראשון כתוב: "Eitan finds a yellow treasure map inside a small wooden box."',
      },
      {
        id: 'q2',
        question_en: 'What did he find next to the big rock?',
        question_he: 'מה הוא מצא ליד הסלע הגדול?',
        options: [
          { text_en: 'A cup of milk', text_he: 'כוס חלב', correct: false },
          { text_en: 'A shiny golden key', text_he: 'מפתח זהב מבריק', correct: true },
          { text_en: 'A green frog', text_he: 'צפרדע ירוקה', correct: false },
        ],
        explanation_he: 'במשפט האחרון כתוב: "he finds a shiny golden key".',
      },
    ],
  },
  {
    passage_id: 'rp_l1_school_band',
    level: 1,
    cefr: 'Pre-A1',
    title_en: 'Music Day at School Town',
    title_he: 'יום המוזיקה בעיירת בית הספר',
    world_id: 'school_town',
    cover_image: DESIGN_TOKENS.mediaPaths.sceneAnimalKingdom,
    paragraphs_en: [
      'Today is Music Day at School Town! Maya plays a cheerful song on her guitar, and Tom plays the black and white piano.',
      'Their teacher claps her hands and smiles. All twenty students sing together and laugh in the sunny classroom.',
    ],
    paragraphs_he: [
      'היום הוא יום המוזיקה בעיירת בית הספר! מאיה מנגנת שיר שמח בגיטרה שלה, ותום מנגן בפסנתר השחור והלבן.',
      'המורה שלהם מוחאת כפיים ומחייכת. כל עשרים התלמידים שרים יחד וצוחקים בכיתה השמשית.',
    ],
    key_words: [
      { en: 'guitar', he: 'גיטרה' },
      { en: 'piano', he: 'פסנתר' },
      { en: 'twenty students', he: 'עשרים תלמידים' },
      { en: 'together', he: 'יחד' },
    ],
    questions: [
      {
        id: 'q1',
        question_en: 'What instrument does Maya play?',
        question_he: 'על איזה כלי נגינה מאיה מנגנת?',
        options: [
          { text_en: 'Guitar', text_he: 'גיטרה', correct: true },
          { text_en: 'Piano', text_he: 'פסנתר', correct: false },
          { text_en: 'Clock', text_he: 'שעון', correct: false },
        ],
        explanation_he: 'בטקסט כתוב: "Maya plays a cheerful song on her guitar."',
      },
      {
        id: 'q2',
        question_en: 'How many students sing together?',
        question_he: 'כמה תלמידים שרים יחד?',
        options: [
          { text_en: 'Five', text_he: 'חמישה', correct: false },
          { text_en: 'Ten', text_he: 'עשרה', correct: false },
          { text_en: 'Twenty', text_he: 'עשרים', correct: true },
        ],
        explanation_he: 'כתוב: "All twenty students sing together".',
      },
    ],
  },
  {
    passage_id: 'rp_l2_bakery_morning',
    level: 2,
    cefr: 'A1',
    title_en: 'Saturday Morning at the Bakery',
    title_he: 'בוקר שבת במאפייה',
    world_id: 'food_city',
    cover_image: DESIGN_TOKENS.mediaPaths.sceneFoodCity,
    paragraphs_en: [
      'Every Saturday morning, Alon and his father walk down the sunny street to the local bakery. The warm smell of fresh bread and chocolate cookies fills the air.',
      'Alon looks at the menu and asks politely: "Good morning! Could we have fresh bread, two fluffy pancakes, and a jar of golden honey, please?" The baker smiles and adds a sweet strawberry cookie as a weekend gift.',
    ],
    paragraphs_he: [
      'בכל שבת בבוקר, אלון ואבא שלו הולכים ברחוב השמשי אל המאפייה השכונתית. הריח החם של לחם טרי ועוגיות שוקולד ממלא את האוויר.',
      'אלון מביט בתפריט ושואל בנימוס: "בוקר טוב! אפשר בבקשה לחם טרי, שני פנקייקים רכים וצנצנת דבש זהוב?" האופה מחייך ומוסיף עוגיית תות מתוקה כמתנת סוף שבוע.',
    ],
    key_words: [
      { en: 'bakery', he: 'מאפייה' },
      { en: 'fresh bread', he: 'לחם טרי' },
      { en: 'fluffy pancakes', he: 'פנקייקים רכים' },
      { en: 'weekend gift', he: 'מתנת סוף שבוע' },
    ],
    questions: [
      {
        id: 'q1',
        question_en: 'When do Alon and his father visit the bakery?',
        question_he: 'מתי אלון ואבא שלו מבקרים במאפייה?',
        options: [
          { text_en: 'Every Saturday morning', text_he: 'בכל שבת בבוקר', correct: true },
          { text_en: 'Every Monday night', text_he: 'בכל שני בלילה', correct: false },
          { text_en: 'Only in winter', text_he: 'רק בחורף', correct: false },
        ],
        explanation_he: 'הפתיחה מספרת: "Every Saturday morning, Alon and his father walk... to the local bakery."',
      },
      {
        id: 'q2',
        question_en: 'What extra gift does the baker add?',
        question_he: 'איזו מתנה נוספת האופה מוסיף?',
        options: [
          { text_en: 'Hot tomato soup', text_he: 'מרק עגבניות חם', correct: false },
          { text_en: 'A sweet strawberry cookie', text_he: 'עוגיית תות מתוקה', correct: true },
          { text_en: 'A green cucumber', text_he: 'מלפפון ירוק', correct: false },
        ],
        explanation_he: 'בסוף הטקסט: "adds a sweet strawberry cookie as a weekend gift."',
      },
    ],
  },
  {
    passage_id: 'rp_l2_ocean_whales',
    level: 2,
    cefr: 'A1',
    title_en: 'Songs of the Blue Ocean',
    title_he: 'השירים של האוקיינוס הכחול',
    world_id: 'animal_kingdom',
    cover_image: DESIGN_TOKENS.mediaPaths.sceneAnimalKingdom,
    paragraphs_en: [
      'Deep inside the wide blue ocean, giant whales sing gentle songs that travel for many kilometers underwater. Nearby, playful dolphins jump through sparkling waves while green sea turtles glide calmly past colorful coral.',
      'Young ocean explorers ride a quiet boat with cameras and notebooks. They want to learn about every sea habitat and help protect the water so fish and whales stay healthy and safe.',
    ],
    paragraphs_he: [
      'עמוק בתוך האוקיינוס הכחול והרחב, לווייתנים ענקיים שרים שירים עדינים שנודדים קילומטרים רבים מתחת למים. בקרבת מקום, דולפינים שובבים קופצים דרך גלים מנצנצים בעוד צבי ים ירוקים גולשים בשלווה ליד אלמוגים צבעוניים.',
      'חוקרי ים צעירים שטים בסירה שקטה עם מצלמות ומחברות. הם רוצים ללמוד על כל סביבת מחיה ימית ולעזור להגן על המים כדי שהדגים והלווייתנים יישארו בריאים ובטוחים.',
    ],
    key_words: [
      { en: 'giant whales', he: 'לווייתנים ענקיים' },
      { en: 'sparkling waves', he: 'גלים מנצנצים' },
      { en: 'sea habitat', he: 'סביבת מחיה ימית' },
      { en: 'protect', he: 'להגן' },
    ],
    questions: [
      {
        id: 'q1',
        question_en: 'What do giant whales do deep inside the ocean?',
        question_he: 'מה עושים הלווייתנים הענקיים עמוק באוקיינוס?',
        options: [
          { text_en: 'They sing gentle songs underwater', text_he: 'הם שרים שירים עדינים מתחת למים', correct: true },
          { text_en: 'They ride yellow bicycles', text_he: 'הם רוכבים על אופניים צהובים', correct: false },
          { text_en: 'They climb tall mountains', text_he: 'הם מטפסים על הרים גבוהים', correct: false },
        ],
        explanation_he: 'בטקסט כתוב: "giant whales sing gentle songs that travel for many kilometers underwater."',
      },
      {
        id: 'q2',
        question_en: 'Why do the young explorers take a boat with notebooks?',
        question_he: 'למה החוקרים הצעירים יוצאים בסירה עם מחברות?',
        options: [
          { text_en: 'To build a castle', text_he: 'כדי לבנות טירה', correct: false },
          { text_en: 'To learn about sea habitats and protect the water', text_he: 'כדי ללמוד על סביבות מחיה ימיות ולהגן על המים', correct: true },
          { text_en: 'To deliver pizza', text_he: 'כדי לחלק פיצה', correct: false },
        ],
        explanation_he: 'בפסקה השנייה: "learn about every sea habitat and help protect the water".',
      },
    ],
  },
  {
    passage_id: 'rp_l3_gravity_lab',
    level: 3,
    cefr: 'A2',
    title_en: 'Floating Pencils on the Space Station',
    title_he: 'עפרונות מרחפים בתחנת החלל',
    world_id: 'space_station',
    cover_image: DESIGN_TOKENS.mediaPaths.worldMap,
    paragraphs_en: [
      'Life in orbit around Earth is very different from life in our classroom. Because there is almost no gravity inside the Space Station, astronauts cannot simply leave a pencil or a notebook on a desk — it would float right across the room!',
      'Instead, the crew attaches magnets and special clips to their tools and science tablets. Every morning they run solar energy experiments, check the silver satellites outside, and share exciting photos of our glowing blue planet with curious students back on Earth.',
    ],
    paragraphs_he: [
      'החיים במסלול ההקפה סביב כדור הארץ שונים מאוד מהחיים בכיתה שלנו. מכיוון שכמעט אין כוח משיכה בתוך תחנת החלל, אסטרונאוטים אינם יכולים פשוט להניח עיפרון או מחברת על שולחן — הם ירחפו מיד לרוחב החדר!',
      'במקום זאת, הצוות מצמיד מגנטים ותפסנים מיוחדים לכלים ולטאבלטים המדעיים שלהם. בכל בוקר הם עורכים ניסויים באנרגיה סולארית, בודקים את הלוויינים הכסופים בחוץ ומשתפים תמונות מרגשות של כוכב הלכת הכחול שלנו עם תלמידים סקרנים בכדור הארץ.',
    ],
    key_words: [
      { en: 'in orbit', he: 'במסלול הקפה' },
      { en: 'gravity', he: 'כוח משיכה' },
      { en: 'solar energy', he: 'אנרגיה סולארית' },
      { en: 'satellites', he: 'לוויינים' },
    ],
    questions: [
      {
        id: 'q1',
        question_en: 'Why do pencils float inside the Space Station?',
        question_he: 'למה עפרונות מרחפים בתוך תחנת החלל?',
        options: [
          { text_en: 'Because there is almost no gravity', text_he: 'כי כמעט אין שם כוח משיכה', correct: true },
          { text_en: 'Because the wind blows inside', text_he: 'כי יש רוח חזקה בפנים', correct: false },
          { text_en: 'Because they are made of honey', text_he: 'כי הם עשויים מדבש', correct: false },
        ],
        explanation_he: 'כתוב במפורש: "Because there is almost no gravity inside the Space Station".',
      },
      {
        id: 'q2',
        question_en: 'How do astronauts keep their tools from floating away?',
        question_he: 'איך האסטרונאוטים מונעים מהכלים שלהם לרחף?',
        options: [
          { text_en: 'They hide them in pillows', text_he: 'הם מחביאים אותם בכריות', correct: false },
          { text_en: 'They attach magnets and special clips', text_he: 'הם מצמידים מגנטים ותפסנים מיוחדים', correct: true },
          { text_en: 'They tie them to a giraffe', text_he: 'הם קושרים אותם לג׳ירפה', correct: false },
        ],
        explanation_he: 'בפסקה השנייה: "the crew attaches magnets and special clips to their tools".',
      },
    ],
  },
  {
    passage_id: 'rp_l3_london_bridge',
    level: 3,
    cefr: 'A2',
    title_en: 'Postcards from a Rainy Day in London',
    title_he: 'גלויות מיום גשום בלונדון',
    world_id: 'travel_world',
    cover_image: DESIGN_TOKENS.mediaPaths.worldMap,
    paragraphs_en: [
      'After riding the fast red subway across London, our family stepped out near a famous stone bridge and opened our big umbrellas because light rain had started to fall. Even in the rain, the busy city felt magical!',
      'First we explored the science museum and photographed a giant dinosaur skeleton. Later, we walked straight ahead, turned left at the corner, and picked out two London bus souvenirs and colorful postcards to send home to Grandpa and Grandma.',
    ],
    paragraphs_he: [
      'אחרי נסיעה ברכבת התחתית האדומה והמהירה ברחבי לונדון, המשפחה שלנו יצאה ליד גשר אבן מפורסם ופתחה את המטריות הגדולות כי גשם קל החל לרדת. גם בגשם, העיר התוססת הרגישה קסומה!',
      'קודם חקרנו את מוזיאון המדע וצילמנו שלד דינוזאור ענק. אחר כך הלכנו ישר קדימה, פנינו שמאלה בפינה ובחרנו שתי מזכרות של אוטובוס לונדוני וגלויות צבעוניות לשלוח הביתה לסבא ולסבתא.',
    ],
    key_words: [
      { en: 'subway', he: 'רכבת תחתית' },
      { en: 'stone bridge', he: 'גשר אבן' },
      { en: 'science museum', he: 'מוזיאון המדע' },
      { en: 'souvenirs', he: 'מזכרות' },
    ],
    questions: [
      {
        id: 'q1',
        question_en: 'Why did the family open their umbrellas?',
        question_he: 'למה המשפחה פתחה את המטריות?',
        options: [
          { text_en: 'Because light rain had started to fall', text_he: 'כי גשם קל החל לרדת', correct: true },
          { text_en: 'Because snow covered the train', text_he: 'כי שלג כיסה את הרכבת', correct: false },
          { text_en: 'Because they went swimming', text_he: 'כי הם הלכו לשחות', correct: false },
        ],
        explanation_he: 'בפסקה הראשונה: "opened our big umbrellas because light rain had started to fall."',
      },
      {
        id: 'q2',
        question_en: 'Who did they choose postcards for?',
        question_he: 'למי הם בחרו גלויות?',
        options: [
          { text_en: 'The waiter at the bistro', text_he: 'למלצר במסעדה', correct: false },
          { text_en: 'Grandpa and Grandma', text_he: 'לסבא ולסבתא', correct: true },
          { text_en: 'The airport pilot', text_he: 'לטייס בשדה התעופה', correct: false },
        ],
        explanation_he: 'בסוף הטקסט: "colorful postcards to send home to Grandpa and Grandma."',
      },
    ],
  },
  {
    passage_id: 'rp_l3_young_inventors',
    level: 3,
    cefr: 'A2',
    title_en: 'The Young Inventors Club',
    title_he: 'מועדון הממציאים הצעירים',
    world_id: 'school_town',
    cover_image: DESIGN_TOKENS.mediaPaths.sceneFoodCity,
    paragraphs_en: [
      'Every Thursday afternoon, five curious friends meet in the School Town library for the Young Inventors Club. Their goal is to invent simple, smart ideas that help their school and protect nature.',
      'This week, they created a solar battery lamp for the school garden and wrote clear English instructions in their notebooks so students from other countries can build one too. Their teacher said: "When you practice together and share ideas, you can succeed at anything!"',
    ],
    paragraphs_he: [
      'בכל יום חמישי אחר הצהריים, חמישה חברים סקרנים נפגשים בספריית עיירת בית הספר למועדון הממציאים הצעירים. המטרה שלהם היא להמציא רעיונות פשוטים וחכמים שעוזרים לבית הספר ומגינים על הטבע.',
      'השבוע הם יצרו מנורת סוללה סולארית לגינת בית הספר וכתבו הוראות ברורות באנגלית במחברות שלהם כדי שתלמידים ממדינות אחרות יוכלו לבנות אחת גם כן. המורה שלהם אמרה: "כשאתם מתאמנים יחד ומשתפים רעיונות, אתם יכולים להצליח בכל דבר!"',
    ],
    key_words: [
      { en: 'inventors', he: 'ממציאים' },
      { en: 'solar battery lamp', he: 'מנורת סוללה סולארית' },
      { en: 'instructions', he: 'הוראות' },
      { en: 'succeed', he: 'להצליח' },
    ],
    questions: [
      {
        id: 'q1',
        question_en: 'Where does the Young Inventors Club meet?',
        question_he: 'איפה נפגש מועדון הממציאים הצעירים?',
        options: [
          { text_en: 'In the School Town library', text_he: 'בספריית עיירת בית הספר', correct: true },
          { text_en: 'At the airport gate', text_he: 'בשער שדה התעופה', correct: false },
          { text_en: 'In a desert cave', text_he: 'במערה במדבר', correct: false },
        ],
        explanation_he: 'כתוב: "five curious friends meet in the School Town library".',
      },
      {
        id: 'q2',
        question_en: 'Why did they write the instructions in English?',
        question_he: 'למה הם כתבו את ההוראות באנגלית?',
        options: [
          { text_en: 'So students from other countries can build one too', text_he: 'כדי שתלמידים ממדינות אחרות יוכלו לבנות אחת גם כן', correct: true },
          { text_en: 'To order chocolate cake', text_he: 'כדי להזמין עוגת שוקולד', correct: false },
          { text_en: 'To catch the morning bus', text_he: 'כדי להספיק לאוטובוס הבוקר', correct: false },
        ],
        explanation_he: 'כתוב: "so students from other countries can build one too."',
      },
    ],
  },
];

/**
 * 3 Additional Interactive Branching Stories (Total = 6 Stories across all 6 worlds)
 */
export const MORE_STORIES: InteractiveStory[] = [
  {
    story_id: 'story_lighthouse_rhyme',
    title_en: 'The Singing Lighthouse of Alphabet Island',
    title_he: 'המגדלור המזמר של אי האותיות',
    world_id: 'alphabet_island',
    difficulty: 1,
    cover_image: DESIGN_TOKENS.mediaPaths.worldMap,
    target_words: ['w_hat', 'w_cat', 'w_key', 'w_bright', 'w_rhyme'],
    scenes: [
      {
        id: 'lh1',
        speaker: 'Navi',
        english_text: 'Welcome to Alphabet Island! A playful black cat wearing a red hat sits by the bright lighthouse door holding a golden key.',
        hebrew_text: 'ברוכים הבאים לאי האותיות! חתול שחור שובב שחובש כובע אדום יושב ליד דלת המגדלור הזוהר ומחזיק מפתח זהוב.',
        highlighted_words: ['w_cat', 'w_hat', 'w_bright', 'w_key'],
        choice_prompt_en: 'How should we wake up the singing lighthouse?',
        choice_prompt_he: 'איך נעיר את המגדלור המזמר?',
        choices: [
          {
            id: 'lhc1',
            label_en: 'Say a funny English rhyme: Cat in a Hat!',
            label_he: 'נאמר חרוז מצחיק באנגלית: Cat in a Hat!',
            reaction_en: 'Ding-dong! The lighthouse lamp glows bright gold and plays a cheerful melody!',
            reaction_he: 'דינג-דונג! מנורת המגדלור נדלקת בזהב בוהק ומנגנת מנגינה שמחה!',
          },
          {
            id: 'lhc2',
            label_en: 'Count five sparkling stars with the cat',
            label_he: 'נספור חמישה כוכבים מנצנצים עם החתול',
            reaction_en: 'One, two, three, four, five! The silver stairs light up to welcome us inside!',
            reaction_he: 'אחת, שתיים, שלוש, ארבע, חמש! המדרגות הכסופות נדלקות כדי לקבל את פנינו!',
          },
        ],
      },
      {
        id: 'lh2',
        speaker: 'Navi',
        english_text: 'At the top of the tower, we find a silver compass and a shiny map showing all six islands of English Adventure!',
        hebrew_text: 'בראש המגדל אנחנו מוצאים מצפן כסוף ומפה מבריקה שמראה את כל ששת האיים של הרפתקת האנגלית!',
        highlighted_words: ['w_compass', 'w_map', 'w_silver'],
        comprehension: {
          question_en: 'What was the playful cat holding by the door?',
          question_he: 'מה החתול השובב החזיק ליד הדלת?',
          options: [
            { label_en: 'A golden key', label_he: 'מפתח זהוב', is_correct: true },
            { label_en: 'Hot tomato soup', label_he: 'מרק עגבניות חם', is_correct: false },
            { label_en: 'A purple bicycle', label_he: 'אופניים סגולים', is_correct: false },
          ],
        },
      },
    ],
  },
  {
    story_id: 'story_school_mystery',
    title_en: 'The Missing Notebook Mystery',
    title_he: 'תעלומת המחברת הנעלמת',
    world_id: 'school_town',
    difficulty: 2,
    cover_image: DESIGN_TOKENS.mediaPaths.sceneAnimalKingdom,
    target_words: ['w_notebook', 'w_library', 'w_guitar', 'w_friend', 'w_solve'],
    scenes: [
      {
        id: 'sm1',
        speaker: 'Navi',
        english_text: 'Oh no! Before class starts, our friend Leo cannot find his blue English notebook. Let us help him solve the mystery together!',
        hebrew_text: 'אוי לא! לפני שהשיעור מתחיל, חבר שלנו ליאו לא מוצא את מחברת האנגלית הכחולה שלו. בואו נעזור לו לפתור את התעלומה יחד!',
        highlighted_words: ['w_friend', 'w_notebook', 'w_solve', 'w_together'],
        choice_prompt_en: 'Where should we look first in School Town?',
        choice_prompt_he: 'איפה נחפש קודם בעיירת בית הספר?',
        choices: [
          {
            id: 'smc1',
            label_en: 'Check the quiet library table',
            label_he: 'נבדוק על שולחן הספרייה השקטה',
            reaction_en: 'We whisper softly in the library and spot a yellow pencil clue pointing toward the music room!',
            reaction_he: 'אנחנו לוחשים בשקט בספרייה ומוצאים רמז של עיפרון צהוב שמצביע לעבר חדר המוזיקה!',
          },
          {
            id: 'smc2',
            label_en: 'Look beside the classroom guitar',
            label_he: 'נבדוק ליד הגיטרה בכיתה',
            reaction_en: 'Aha! Next to the guitar sits Leo\'s blue notebook with a note: "Ready for Music Day!"',
            reaction_he: 'אהה! ליד הגיטרה מונחת המחברת הכחולה של ליאו עם פתק: "מוכן ליום המוזיקה!"',
          },
        ],
      },
      {
        id: 'sm2',
        speaker: 'Navi',
        english_text: 'Leo smiles brightly and says: "Thank you, kind friends! You helped me solve the mystery just in time for class!"',
        hebrew_text: 'ליאו מחייך בגדול ואומר: "תודה רבה, חברים טובי לב! עזרתם לי לפתור את התעלומה בדיוק בזמן לשיעור!"',
        highlighted_words: ['w_kind', 'w_smile', 'w_thankyou'],
        comprehension: {
          question_en: 'What was Leo looking for before class?',
          question_he: 'מה ליאו חיפש לפני השיעור?',
          options: [
            { label_en: 'His blue English notebook', label_he: 'את מחברת האנגלית הכחולה שלו', is_correct: true },
            { label_en: 'A brown camel', label_he: 'גמל חום', is_correct: false },
            { label_en: 'A red submarine', label_he: 'צוללת אדומה', is_correct: false },
          ],
        },
      },
    ],
  },
  {
    story_id: 'story_london_train',
    title_en: 'Express Train to Castle Hill',
    title_he: 'רכבת אקספרס אל גבעת הטירה',
    world_id: 'travel_world',
    difficulty: 2,
    cover_image: DESIGN_TOKENS.mediaPaths.worldMap,
    target_words: ['w_train', 'w_station', 'w_castle', 'w_bridge', 'w_postcard'],
    scenes: [
      {
        id: 'lt1',
        speaker: 'Navi',
        english_text: 'All aboard! At the busy train station, we show our tickets and hop onto the fast red train crossing a grand bridge toward Castle Hill.',
        hebrew_text: 'כולם לעלות! בתחנת הרכבת ההומה אנחנו מציגים את הכרטיסים ועולים על הרכבת האדומה המהירה שחוצה גשר מרשים בדרך לגבעת הטירה.',
        highlighted_words: ['w_station', 'w_ticket', 'w_train', 'w_bridge', 'w_castle'],
        choice_prompt_en: 'We arrived at Castle Hill! What is our first stop?',
        choice_prompt_he: 'הגענו לגבעת הטירה! מה התחנה הראשונה שלנו?',
        choices: [
          {
            id: 'ltc1',
            label_en: 'Explore the dinosaur museum',
            label_he: 'נחקור את מוזיאון הדינוזאורים',
            reaction_en: 'Incredible! We snap ten awesome photos with our camera and learn three new science words!',
            reaction_he: 'מדהים! אנחנו מצלמים עשר תמונות נהדרות במצלמה ולומדים שלוש מילים חדשות במדע!',
          },
          {
            id: 'ltc2',
            label_en: 'Write a postcard at the sunny park',
            label_he: 'נכתוב גלויה בפארק השמשי',
            reaction_en: 'Wonderful! Grandma and Grandpa will be so proud to read our English postcard!',
            reaction_he: 'נפלא! סבא וסבתא יהיו כל כך גאים לקרוא את הגלויה שלנו באנגלית!',
          },
        ],
      },
      {
        id: 'lt2',
        speaker: 'Navi',
        english_text: 'Before heading back to our hotel, we pick a colorful souvenir and say: "What an unforgettable adventure!"',
        hebrew_text: 'לפני שחוזרים למלון שלנו, אנחנו בוחרים מזכרת צבעונית ואומרים: "איזו הרפתקה בלתי נשכחת!"',
        highlighted_words: ['w_hotel', 'w_souvenir', 'w_adventure'],
        comprehension: {
          question_en: 'How did we travel to Castle Hill?',
          question_he: 'איך נסענו אל גבעת הטירה?',
          options: [
            { label_en: 'On a fast red train', label_he: 'ברכבת אדומה מהירה', is_correct: true },
            { label_en: 'On a sleepy turtle', label_he: 'על צב ישנוני', is_correct: false },
            { label_en: 'In a cup of tea', label_he: 'בתוך כוס תה', is_correct: false },
          ],
        },
      },
    ],
  },
];

/**
 * 2 Additional Real-Life Simulations (Total = 6 Simulations)
 */
export const MORE_SIMULATIONS: RealLifeSimulation[] = [
  {
    sim_id: 'sim_directions_city',
    title_en: 'Asking for Directions in London',
    title_he: 'שאלת כיוונים בעיר בחו״ל',
    location_en: 'Travel World City Square',
    location_he: 'כיכר העיר — עולם הטיולים',
    difficulty: 2,
    scene_image: DESIGN_TOKENS.mediaPaths.worldMap,
    world_id: 'travel_world',
    essential_words: ['w_excuseme', 'w_whereis', 'w_museum', 'w_left', 'w_thankyou'],
    steps: [
      {
        id: 'dc1',
        npc_name: 'Officer Emma',
        npc_role_he: 'מדריכת תיירים בלונדון',
        npc_line_en: 'Good afternoon! Welcome to London Square. Can I help you find a place today?',
        npc_line_he: 'אחר צהריים טובים! ברוכים הבאים לכיכר לונדון. אפשר לעזור לך למצוא מקום היום?',
        objective_he: 'שאל בנימוס איפה נמצא מוזיאון המדע',
        options: [
          {
            id: 'dco1',
            reply_en: 'Excuse me, where is the science museum, please?',
            reply_he: 'סליחה, איפה נמצא מוזיאון המדע, בבקשה?',
            is_best: true,
            feedback_en: 'Polite, natural, and crystal clear!',
            feedback_he: 'מנומס, טבעי וברור כשמש!',
            target_word_id: 'w_museum',
          },
          {
            id: 'dco2',
            reply_en: 'My pillow is very soft.',
            reply_he: 'הכרית שלי רכה מאוד.',
            is_best: false,
            feedback_en: 'Let us ask Emma where the science museum is!',
            feedback_he: 'בואו נשאל את אמה איפה מוזיאון המדע!',
          },
        ],
      },
      {
        id: 'dc2',
        npc_name: 'Officer Emma',
        npc_role_he: 'מדריכת תיירים בלונדון',
        npc_line_en: 'Walk straight across the bridge, then turn left at the bakery! Did you catch that?',
        npc_line_he: 'לכו ישר על פני הגשר, ואז פנו שמאלה ליד המאפייה! הבנתם את הדרך?',
        objective_he: 'אשר שהבנת והודה לה באנגלית',
        options: [
          {
            id: 'dco3',
            reply_en: 'Yes, straight across the bridge and turn left. Thank you!',
            reply_he: 'כן, ישר על פני הגשר ולפנות שמאלה. תודה רבה!',
            is_best: true,
            feedback_en: 'Awesome listening and speaking skills!',
            feedback_he: 'כישורי האזנה ודיבור מדהימים!',
            target_word_id: 'w_left',
          },
          {
            id: 'dco4',
            reply_en: 'Good night, sweet dreams!',
            reply_he: 'לילה טוב, חלומות מתוקים!',
            is_best: false,
            feedback_en: 'It is sunny afternoon! Try repeating the directions and saying Thank you.',
            feedback_he: 'עכשיו אחר צהריים! נסו לחזור על הכיוונים ולהגיד תודה.',
          },
        ],
      },
    ],
  },
  {
    sim_id: 'sim_space_mission_control',
    title_en: 'Space Station Radio Call',
    title_he: 'שיחת קשר בתחנת החלל',
    location_en: 'Orbital Space Control',
    location_he: 'חדר הבקרה של תחנת החלל',
    difficulty: 2,
    scene_image: DESIGN_TOKENS.mediaPaths.worldMap,
    world_id: 'space_station',
    essential_words: ['w_rocket', 'w_battery', 'w_telescope', 'w_astronaut', 'w_letusgo'],
    steps: [
      {
        id: 'sc1',
        npc_name: 'Commander Maya',
        npc_role_he: 'מפקדת תחנת החלל',
        npc_line_en: 'Hello Space Explorer! Are our rocket batteries full and ready for launch?',
        npc_line_he: 'שלום חוקר חלל! האם סוללות הטיל שלנו מלאות ומוכנות לשיגור?',
        objective_he: 'דווח שהסוללות מלאות ושאנחנו מוכנים לשיגור',
        options: [
          {
            id: 'sco1',
            reply_en: 'Yes Commander! The battery is full and we are ready. Let us go!',
            reply_he: 'כן המפקדת! הסוללה מלאה ואנחנו מוכנים. בואו נצא לדרך!',
            is_best: true,
            feedback_en: 'Mission Control approves! Clear astronaut English!',
            feedback_he: 'חדר הבקרה מאשר! אנגלית ברורה של אסטרונאוטים!',
            target_word_id: 'w_battery',
          },
          {
            id: 'sco2',
            reply_en: 'I want strawberry jam on bread.',
            reply_he: 'אני רוצה ריבת תות על לחם.',
            is_best: false,
            feedback_en: 'Tasty snack, but Commander Maya needs a rocket status report first!',
            feedback_he: 'נשנוש טעים, אבל המפקדת מאיה צריכה קודם דיווח על הטיל!',
          },
        ],
      },
      {
        id: 'sc2',
        npc_name: 'Commander Maya',
        npc_role_he: 'מפקדת תחנת החלל',
        npc_line_en: 'Great! Look through the telescope — what bright planet do you see?',
        npc_line_he: 'נהדר! הביטו דרך הטלסקופ — איזה כוכב לכת בהיר אתם רואים?',
        objective_he: 'תאר את כדור הארץ הכחול והירח הזוהר',
        options: [
          {
            id: 'sco3',
            reply_en: 'I see our blue planet Earth and the bright silver moon!',
            reply_he: 'אני רואה את כוכב הלכת הכחול כדור הארץ ואת הירח הכסוף והזוהר!',
            is_best: true,
            feedback_en: 'Spectacular space report! You earned your Astronaut badge!',
            feedback_he: 'דיווח חלל מרהיב! הרווחתם את תג האסטרונאוט!',
            target_word_id: 'w_earth',
          },
          {
            id: 'sco4',
            reply_en: 'Where is the supermarket?',
            reply_he: 'איפה הסופרמרקט?',
            is_best: false,
            feedback_en: 'There are no supermarkets in orbit! Tell Maya what planet you see.',
            feedback_he: 'אין סופרמרקטים בחלל! ספרו למאיה איזה כוכב לכת אתם רואים.',
          },
        ],
      },
    ],
  },
];

/**
 * 10-Question Multi-Skill Placement Check (Listening, Vocabulary, Grammar, Reading, Speaking)
 * Accurately places Alon or Eitan into Pre-A1, A1, A2, or B1 and computes 5-skill starting profile.
 */
export const PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  {
    id: 'pl_1',
    skill: 'vocabulary',
    difficulty: 1,
    prompt_en: 'What does the word "apple" mean?',
    prompt_he: 'מה הפירוש של המילה "apple"?',
    audio_en: 'apple. I eat a sweet red apple.',
    options: [
      { text_en: 'Apple', text_he: 'תפוח', correct: true },
      { text_en: 'Dog', text_he: 'כלב', correct: false },
      { text_en: 'Book', text_he: 'ספר', correct: false },
    ],
    explanation_he: 'Apple = תפוח.',
  },
  {
    id: 'pl_2',
    skill: 'listening',
    difficulty: 1,
    prompt_en: 'Listen carefully! Which animal did you hear?',
    prompt_he: 'הקשיבו למשפט ובחרו איזו חיה הוזכרה בו:',
    audio_en: 'The green turtle walks slowly near the water.',
    options: [
      { text_en: 'A green turtle', text_he: 'צב ירוק', correct: true },
      { text_en: 'A brown bear', text_he: 'דוב חום', correct: false },
      { text_en: 'A fast tiger', text_he: 'נמר מהיר', correct: false },
    ],
    explanation_he: 'במשפט שמענו: "The green turtle walks slowly".',
  },
  {
    id: 'pl_3',
    skill: 'grammar',
    difficulty: 1,
    prompt_en: 'Choose the right word: "I ___ a friendly dog."',
    prompt_he: 'השלימו את המשפט הנכון באנגלית:',
    audio_en: 'I have a friendly dog.',
    options: [
      { text_en: 'have', text_he: 'יש לי (have)', correct: true },
      { text_en: 'are', text_he: 'הם (are)', correct: false },
      { text_en: 'is', text_he: 'הוא (is)', correct: false },
    ],
    explanation_he: 'עם I אומרים "I have" (יש לי).',
  },
  {
    id: 'pl_4',
    skill: 'speaking',
    difficulty: 1,
    prompt_en: 'Say this polite phrase out loud (Hebrew-accent friendly!):',
    prompt_he: 'הקשיבו וחזרו בקול על משפט הנימוס (או הקלידו אותו אם אין מיקרופון):',
    audio_en: 'Thank you very much',
    speaking_target: 'Thank you very much',
    explanation_he: 'בצליל TH של Thank מניחים את קצה הלשון בעדינות בין השיניים.',
  },
  {
    id: 'pl_5',
    skill: 'vocabulary',
    difficulty: 2,
    prompt_en: 'At the airport, what do you show before boarding an airplane?',
    prompt_he: 'בשדה התעופה, מה מציגים לפני שעולים למטוס?',
    audio_en: 'Here is my passport and my flight ticket, please.',
    options: [
      { text_en: 'Passport and ticket', text_he: 'דרכון וכרטיס טיסה', correct: true },
      { text_en: 'Pillow and soup', text_he: 'כרית ומרק', correct: false },
      { text_en: 'Eraser and carrot', text_he: 'מחק וגזר', correct: false },
    ],
    explanation_he: 'בשדה התעופה מציגים passport (דרכון) ו-ticket (כרטיס).',
  },
  {
    id: 'pl_6',
    skill: 'reading',
    difficulty: 2,
    prompt_en: 'Read: "Maya packed two red apples and three yellow bananas in her basket." How many fruits are in her basket?',
    prompt_he: 'קראו את המשפט באנגלית: כמה פירות בסך הכל יש בסל של מאיה?',
    audio_en: 'Maya packed two red apples and three yellow bananas in her basket.',
    options: [
      { text_en: 'Five fruits', text_he: 'חמישה פירות (2 + 3)', correct: true },
      { text_en: 'Three fruits', text_he: 'שלושה פירות', correct: false },
      { text_en: 'Ten fruits', text_he: 'עשרה פירות', correct: false },
    ],
    explanation_he: 'שני תפוחים (two) ועוד שלוש בננות (three) = חמישה פירות (five).',
  },
  {
    id: 'pl_7',
    skill: 'listening',
    difficulty: 2,
    prompt_en: 'Listen to the question and choose the best polite reply:',
    prompt_he: 'הקשיבו לשאלה באנגלית ובחרו את התשובה הכי מתאימה:',
    audio_en: 'Would you like chocolate ice cream or cold orange juice?',
    options: [
      { text_en: 'I would like chocolate ice cream, please.', text_he: 'אשמח לגלידת שוקולד, בבקשה.', correct: true },
      { text_en: 'Turn left at the bridge.', text_he: 'פנה שמאלה בגשר.', correct: false },
      { text_en: 'My backpack is heavy.', text_he: 'הילקוט שלי כבד.', correct: false },
    ],
    explanation_he: 'השאלה הציעה גלידת שוקולד או מיץ תפוזים — התשובה המנומסת היא "I would like..., please."',
  },
  {
    id: 'pl_8',
    skill: 'grammar',
    difficulty: 3,
    prompt_en: 'Choose the best past-tense sentence:',
    prompt_he: 'בחרו את המשפט הנכון בזמן עבר (מה עשינו אתמול):',
    audio_en: 'Yesterday we visited the science museum and walked across the bridge.',
    options: [
      { text_en: 'Yesterday we visited the science museum.', text_he: 'אתמול ביקרנו במוזיאון המדע.', correct: true },
      { text_en: 'Yesterday we visiting the science museum.', text_he: 'מבנה חסר פועל עזר', correct: false },
      { text_en: 'Yesterday we will visited the museum.', text_he: 'ערבוב עתיד ועבר', correct: false },
    ],
    explanation_he: 'בזמן עבר רגיל מוסיפים -ed לפועל: visited.',
  },
  {
    id: 'pl_9',
    skill: 'reading',
    difficulty: 3,
    prompt_en: 'Read: "Because there is almost no gravity on the Space Station, astronauts use magnets to keep their tools safe." Why do they use magnets?',
    prompt_he: 'קראו את המשפט: מדוע האסטרונאוטים משתמשים במגנטים בתחנת החלל?',
    audio_en: 'Because there is almost no gravity on the Space Station, astronauts use magnets to keep their tools safe.',
    options: [
      { text_en: 'So their tools do not float away', text_he: 'כדי שהכלים שלהם לא ירחפו בגלל חוסר כוח משיכה', correct: true },
      { text_en: 'To cook hot pizza faster', text_he: 'כדי לאפות פיצה מהר יותר', correct: false },
      { text_en: 'To open an umbrella in rain', text_he: 'כדי לפתוח מטרייה בגשם', correct: false },
    ],
    explanation_he: 'המילה Because (מכיוון ש...) מסבירה את הסיבה: כמעט אין כוח משיכה (gravity).',
  },
  {
    id: 'pl_10',
    skill: 'speaking',
    difficulty: 2,
    prompt_en: 'Final Speaking Challenge! Read this full sentence out loud:',
    prompt_he: 'אתגר דיבור מסכם! הקשיבו למשפט וחזרו עליו בקול:',
    audio_en: 'Excuse me, where is the train station?',
    speaking_target: 'Excuse me, where is the train station?',
    explanation_he: 'משפט מעולה לטיולים בחו״ל! שימו לב לצליל W המעוגל במילה where.',
  },
];

/**
 * Generates 90 genuinely distinct daily curriculum units (3 full months!)
 * cycling across all 6 worlds (15 unique themed days per world), ensuring
 * every single day teaches a distinct slice of vocabulary from its world.
 */
const WORLD_CYCLE: WorldZoneId[] = [
  'alphabet_island',
  'animal_kingdom',
  'food_city',
  'school_town',
  'space_station',
  'travel_world',
];

const WORLD_THEMES: Record<WorldZoneId, { en: string; he: string; tip: string }[]> = {
  alphabet_island: [
    { en: 'Lighthouse CVC Sparks', he: 'צלילי המגדלור הראשונים', tip: 'הקשיבו לצליל הקצר באמצע המילה (a, e, u) וחזרו בקול.' },
    { en: 'Rainbow Colors Palette', he: 'פלטת הצבעים של האי', tip: 'חברו כל צבע לחפץ שאתם רואים סביבכם בחדר.' },
    { en: 'Counting Treasures 1–10', he: 'ספירת אוצרות 1 עד 10', tip: 'במילה three הניחו את קצה הלשון בעדינות בין השיניים.' },
    { en: 'Secret Phonics Blends', he: 'צירופי אותיות קסומים (SH/CH)', tip: 'SH נשמעת כמו "ש" רכה, ו-CH כמו "צ׳" ברורה.' },
    { en: 'Backpack & Box Words', he: 'מילות תיק וקופסה קצרות', tip: 'מילים בנות 3 אותיות קל מאוד לקרוא צליל-אחר-צליל.' },
    { en: 'Rhyming Beach Parade', he: 'מצעד החרוזים על החוף', tip: 'מילים מתחרזות חולקות את אותו סיום — למשל cat ו-hat!' },
    { en: 'Shiny Gold & Silver', he: 'צבעים מיוחדים ונוצצים', tip: 'נסו לתאר צעצוע אהוב בעזרת שני צבעים באנגלית.' },
    { en: 'Shapes Around Us', he: 'צורות גיאומטריות באנגלית', tip: 'חפשו עיגול (circle), ריבוע (square) ומשולש (triangle) בבית.' },
    { en: 'Big Numbers Challenge', he: 'מספרים גדולים עד מאה', tip: 'תרגלו לספור בעשרות: ten, twenty... עד hundred!' },
    { en: 'Rhyme & Rhythm Lab', he: 'מעבדת צליל וחרוז', tip: 'הקריאו כל משפט פעם אחת לאט ופעם אחת בקצב רגיל.' },
    { en: 'Whisper & Bright Words', he: 'מילות אור ולחישה', tip: 'במילה whisper עגלו את השפתיים בצליל W.' },
    { en: 'Island Word Builders', he: 'בוני המילים של האי', tip: 'נסו להרכיב את המילה בלי להציץ ברמז!' },
    { en: 'Phonics Explorer Sprint', he: 'ספרינט פוניקה מהיר', tip: 'הקשיבו לצליל הראשון של כל מילה כדי לזהות אותה במהירות.' },
    { en: 'Alphabet Master Review', he: 'חזרת אלופים באי האותיות', tip: 'חזרה מרווחת נועלת את המילים בזיכרון לטווח ארוך.' },
    { en: 'Lighthouse Grand Finale', he: 'גמר המגדלור הזוהר', tip: 'הקריאו היום את כל המשפטים המלאים בקול בטוח!' },
  ],
  animal_kingdom: [
    { en: 'Friendly Pets Valley', he: 'עמק חיות המחמד', tip: 'תארו כל חיה במשפט קצר: צבע + שם החיה.' },
    { en: 'Safari Giants Walk', he: 'טיול הענקים בספארי', tip: 'שימו לב להגייה של elephant ושל giraffe.' },
    { en: 'Wings in the Sky', he: 'כנפיים בשמיים', tip: 'השתמשו בפועל can: A blue bird can fly!' },
    { en: 'Ocean Swimmers Cove', he: 'מפרץ שחייני הים', tip: 'שמתם לב? הרבים של fish הוא עדיין fish!' },
    { en: 'Jungle Stripes & Roars', he: 'פסים ושאגות בג׳ונגל', tip: 'חזרו אחרי המילים tiger ו-zebra בקול מודגש.' },
    { en: 'Forest Friends Trail', he: 'שביל חברי היער', tip: 'באנגלית האות R רכה ועגולה (fox, bear, deer).' },
    { en: 'Pond & Meadow Hoppers', he: 'קפצני האגם והאחו', tip: 'חברו את החיה לפעולה שלה: frog jumps, duck swims.' },
    { en: 'Ice & Desert Wonders', he: 'פלאי הקרח והמדבר', tip: 'השוו בין חיות קור (penguin) לחיות מדבר (camel).' },
    { en: 'Garden Wings & Bees', he: 'פרפרים ודבורים בגינה', tip: 'butterfly היא מילה מורכבת: butter + fly!' },
    { en: 'Weather & Rainy Days', he: 'מזג האוויר וימי גשם', tip: 'במילה weather שימו לב לצליל W בהתחלה ו-TH באמצע.' },
    { en: 'Four Seasons Journey', he: 'מסע ארבע העונות', tip: 'איזו עונה אתם הכי אוהבים? Spring, summer, autumn או winter?' },
    { en: 'Rivers & Waterfalls', he: 'נהרות ומפלי מים', tip: 'waterfall = water + fall (מים נופלים) — קל לזכור!' },
    { en: 'Wild Habitats Explorer', he: 'חוקרי סביבות המחיה', tip: 'חשבו איזו חיה גרה ביער (forest) ואיזו בים (ocean).' },
    { en: 'Protect Our Planet', he: 'שומרים על הטבע והחיות', tip: 'תרגלו קריאת משפטים ארוכים יותר עם כפתור "לאט".' },
    { en: 'Animal Kingdom Crown', he: 'כתר ממלכת החיות', tip: 'כל הכבוד! בדקו היום כמה חיות אתם יודעים להגות לבד.' },
  ],
  food_city: [
    { en: 'Sweet Fruit Stand', he: 'דוכן הפירות המתוקים', tip: 'כשאומרים פרי אחד שמתחיל ב-a/o אומרים an apple, an orange.' },
    { en: 'Morning Drinks & Milk', he: 'משקאות הבוקר המרעננים', tip: 'במילה water עגלו שפתיים ב-W כדי שתישמע טבעית.' },
    { en: 'Gelateria & Pizza Plaza', he: 'כיכר הפיצה והגלידה', tip: 'תמיד כיף להוסיף please בסוף כל הזמנה!' },
    { en: 'Polite Magic Words', he: 'מילות הקסם והנימוס', tip: 'please ו-thank you פותחות כל דלת בחו״ל.' },
    { en: 'Crunchy Veggie Market', he: 'שוק הירקות הפריכים', tip: 'בנו משפט טעים: I like fresh carrot and tomato salad.' },
    { en: 'Sunny Breakfast Table', he: 'שולחן ארוחת הבוקר', tip: 'breakfast = break + fast (שבירת צום הלילה).' },
    { en: 'Bakery Sweet Treats', he: 'מטעמי המאפייה החמה', tip: 'התאמנו לשאול בנימוס: Would you like a cookie?' },
    { en: 'Setting the Table', he: 'עורכים את השולחן באנגלית', tip: 'שננו יחד: plate (צלחת), spoon (כף), fork (מזלג).' },
    { en: 'Hungry & Thirsty Check', he: 'רעב או צמא?', tip: 'ב-thirsty זכרו את צליל TH הרך בתחילת המילה.' },
    { en: 'Dinner with Family', he: 'ארוחת ערב משפחתית', tip: 'ספרו באנגלית מה אכלתם היום לצהריים או לערב.' },
    { en: 'Little Chef Recipes', he: 'מתכונים של שפים צעירים', tip: 'במילה recipe ה-e בסוף נשמעת ("רֶסֶפִּי").' },
    { en: 'Supermarket Treasure Hunt', he: 'חיפוש אוצרות בסופרמרקט', tip: 'תרגלו לשאול: How much is it? וכמה זה עולה.' },
    { en: 'Restaurant Pro Order', he: 'הזמנה מקצועית במסעדה', tip: 'התחילו תמיד ב-"I would like..., please."' },
    { en: 'Healthy & Fresh Menu', he: 'תפריט בריא וטרי', tip: 'ב-healthy יש צליל TH באמצע המילה — נסו במיקרופון!' },
    { en: 'Food City Master Chef', he: 'מאסטר שף של עיר האוכל', tip: 'שלב נהדר להיכנס גם לסימולציית המסעדה באזור ההרפתקה.' },
  ],
  school_town: [
    { en: 'Ready in My Backpack', he: 'מוכן בתוך הילקוט', tip: 'backpack = back (גב) + pack (תיק) — תיק גב!' },
    { en: 'Classroom Friends & Fun', he: 'חברים וכיף בכיתה', tip: 'אמרו משפט על חבר טוב שלכם: I play soccer with my friend.' },
    { en: 'My Warm Family', he: 'המשפחה האוהבת שלי', tip: 'במילים mother, father ו-brother ה-TH נשמעת רכה וקולית.' },
    { en: 'Rooms Around the House', he: 'חדרים ופינות בבית', tip: 'bedroom = bed + room (חדר המיטה).' },
    { en: 'Time, Music & Library', he: 'שעון, מוזיקה וספרייה', tip: 'בדקו בשעון מה השעה ונסו לומר את המספר באנגלית.' },
    { en: 'Desk & Drawing Kit', he: 'ערכת השולחן והציור', tip: 'בקשו חפץ בנימוס: May I borrow your eraser, please?' },
    { en: 'Math, Art & Sports Day', he: 'יום חשבון, אומנות וספורט', tip: 'איזה שיעור אתם הכי אוהבים בבית הספר?' },
    { en: 'School Band Melody', he: 'מנגינת להקת בית הספר', tip: 'האזינו לקצב המילים guitar ו-piano.' },
    { en: 'Curious Questions & Answers', he: 'שאלות סקרניות ותשובות', tip: 'האות W ב-answer היא שקטה ("אַנְסֶר").' },
    { en: 'Reading & Writing Club', he: 'מועדון הקריאה והכתיבה', tip: 'ה-W ב-write שקטה — קוראים כמו right!' },
    { en: 'Grandma & Grandpa Visit', he: 'ביקור אצל סבא וסבתא', tip: 'ספרו משפט אחד באנגלית על סבא או סבתא.' },
    { en: 'Cozy Bedroom & Light', he: 'חדר נעים ומנורת קריאה', tip: 'תרגלו להבדיל בין window (חלון) ל-door (דלת).' },
    { en: 'Morning to Weekend Flow', he: 'מהבוקר עד סוף השבוע', tip: 'weekend = week + end (סוף השבוע).' },
    { en: 'Practice Makes Progress', he: 'אימון מביא התקדמות', tip: 'כל 5 דקות תרגול ביום בונות ביטחון אמיתי!' },
    { en: 'School Town Honor Star', he: 'כוכב ההצטיינות של בית הספר', tip: 'מומלץ לקרוא היום את סיפור תעלומת המחברת.' },
  ],
  space_station: [
    { en: 'Rocket Launch Countdown', he: 'ספירה לאחור לשיגור הטיל', tip: 'ספרו לאחור באנגלית: Five, four, three, two, one, go!' },
    { en: 'Moon, Stars & Robots', he: 'ירח, כוכבים ורובוטים', tip: 'תרגלו את הצליל הארוך ב-moon לעומת הצליל הקצר ב-sun.' },
    { en: 'Feelings of an Explorer', he: 'רגשות של חוקר חלל', tip: 'שאלו את עצמכם היום: How do I feel? Happy? Excited? Proud?' },
    { en: 'Action Verbs Ignition', he: 'מנועי פעולות באנגלית', tip: 'פעלים (explore, listen, build) הם הלב של כל משפט.' },
    { en: 'Astronauts & Galaxies', he: 'אסטרונאוטים וגלקסיות', tip: 'פרקו מילים ארוכות להברות: as-tro-naut, ga-la-xy.' },
    { en: 'Earth, Gravity & Orbit', he: 'כדור הארץ, משיכה ומסלול', tip: 'במילה Earth סיימו בצליל TH עדין.' },
    { en: 'Tech Lab: Tablets & Cameras', he: 'מעבדת מחשבים ומצלמות', tip: 'שימו לב למילים שדומות לעברית אך נהגות אחרת באנגלית.' },
    { en: 'Solar Energy & Magnets', he: 'אנרגיה סולארית ומגנטים', tip: 'חברו מדע לאנגלית: Sunlight gives clean energy.' },
    { en: 'Brave & Clever Minds', he: 'מוחות אמיצים וחכמים', tip: 'תארו גיבור אהוב בעזרת brave, clever ו-kind.' },
    { en: 'Move, Jump & Swim', he: 'זזים, קופצים ושוחים', tip: 'עשו את התנועה תוך כדי שאתם אומרים jump, run, fly!' },
    { en: 'Think, Solve & Create', he: 'חושבים, פותרים ויוצרים', tip: 'במילה think אל תשכחו את צליל TH בהתחלה.' },
    { en: 'Kindness in Space', he: 'חברות וטוב לב בחלל', tip: 'ה-GH ב-laugh נשמעת כמו F ("לאף")!' },
    { en: 'Science Experiment Day', he: 'יום הניסויים המדעיים', tip: 'קראו היום את קטע הקריאה על העפרונות המרחפים.' },
    { en: 'Memory & Discovery Boost', he: 'טורבו זיכרון ותגליות', tip: 'I remember! אמרו זאת בגאווה כשאתם מזהים מילה ותיקה.' },
    { en: 'Galaxy Commander Badge', he: 'תג מפקד הגלקסיה', tip: 'מוכנים לחגוג (celebrate) ולהצליח (succeed)!' },
  ],
  travel_world: [
    { en: 'Passport & Boarding Gate', he: 'דרכון ושער העלייה למטוס', tip: 'תרגלו בקול: Here is my passport, please.' },
    { en: 'Planes, Trains & Cars', he: 'מטוסים, רכבות ומכוניות', tip: 'הבדילו בין train (רכבת) ל-rain (גשם)!' },
    { en: 'Polite Traveler Phrases', he: 'משפטי מפתח למטייל המנומס', tip: 'Excuse me היא הדרך הכי נעימה לפנות לכל אדם בחו״ל.' },
    { en: 'Beach & Sunny Hotel', he: 'חוף הים והמלון השמשי', tip: 'ה-EA ב-beach היא צליל אי ארוך ("בִּיץ׳").' },
    { en: 'Airport Pilot & Luggage', he: 'הטייס והמזוודות בטרמינל', tip: 'luggage (כבודה) היא מילה כללית — לא מוסיפים לה s.' },
    { en: 'Museums, Bridges & Castles', he: 'מוזיאונים, גשרים וטירות', tip: 'ה-T במילה castle שקטה ("קַאסֶל")!' },
    { en: 'City Streets, Parks & Zoo', he: 'רחובות העיר, פארקים וגן חיות', tip: 'ציירו בראש מפה של השכונה שלכם ותארו אותה באנגלית.' },
    { en: 'Compass Directions: Left & Right', he: 'כיוונים: שמאלה, ימינה וישר', tip: 'הצביעו בידיים בזמן שאתם אומרים left, right, straight!' },
    { en: 'Boats, Taxis & Subway', he: 'סירות, מוניות ורכבת תחתית', tip: 'subway = sub (מתחת) + way (דרך) = רכבת תחתית.' },
    { en: 'Vacation Postcards & Gifts', he: 'גלויות ומזכרות מהחופשה', tip: 'נסו לכתוב משפט גלויה קצר באנגלית לסבא וסבתא.' },
    { en: 'Helping Hands & Doctor', he: 'עזרה, רופא ובית מרקחת', tip: 'במילה pharmacy הצירוף PH נשמע כמו F ("פארמסי").' },
    { en: 'Making Global Friends', he: 'מכירים חברים מכל העולם', tip: 'חברו רצף שיחה: Hello! How are you? I am great!' },
    { en: 'Speak Slowly & Ask Time', he: 'לבקש לדבר לאט ולשאול מה השעה', tip: 'תמיד מותר להגיד בחו״ל: Please speak slowly!' },
    { en: 'Grand World Adventure', he: 'המסע הגדול סביב העולם', tip: 'שחקו בסימולציית שדה התעופה או הכיוונים בלונדון.' },
    { en: 'Day 90 World Champion!', he: 'אלוף העולם — יום 90!', tip: 'סיימתם מסע שלם של 3 חודשים! המשיכו עם קטעי Gemini AI חדשים בכל יום.' },
  ],
};

export function buildNinetyDayMissions(allVocabulary: VocabularyItem[]): DailyMissionUnit[] {
  const byWorld: Record<WorldZoneId, VocabularyItem[]> = {
    alphabet_island: [],
    animal_kingdom: [],
    food_city: [],
    school_town: [],
    space_station: [],
    travel_world: [],
  };

  allVocabulary.forEach((v) => {
    if (v.active && byWorld[v.world_id]) {
      byWorld[v.world_id].push(v);
    }
  });

  const worldCursors: Record<WorldZoneId, number> = {
    alphabet_island: 0,
    animal_kingdom: 0,
    food_city: 0,
    school_town: 0,
    space_station: 0,
    travel_world: 0,
  };

  const missions: DailyMissionUnit[] = [];

  for (let day = 1; day <= 90; day++) {
    const worldId = WORLD_CYCLE[(day - 1) % WORLD_CYCLE.length];
    const unitIndexInWorld = Math.floor((day - 1) / WORLD_CYCLE.length); // 0..14
    const pool = byWorld[worldId];
    const themes = WORLD_THEMES[worldId];
    const theme = themes[unitIndexInWorld % themes.length];

    // Pick a distinct rotating window of 5 words from this world's 50+ words
    const start = worldCursors[worldId];
    const picked: string[] = [];
    if (pool.length > 0) {
      const step = Math.max(3, Math.floor(pool.length / 15));
      for (let i = 0; i < Math.min(5, pool.length); i++) {
        picked.push(pool[(start + i) % pool.length].word_id);
      }
      worldCursors[worldId] = (start + step) % pool.length;
    }

    missions.push({
      day,
      world_id: worldId,
      title_en: theme.en,
      title_he: theme.he,
      focus_he: `יום ${day} מתוך 90 · ${picked.length} מילות מיקוד + חזרה מרווחת ודיבור`,
      word_ids: picked,
      tip_he: theme.tip,
    });
  }

  return missions;
}
