/* English Adventure 3.0 — content data (vocabulary, worlds, stories, dialogs) */
var EA = window.EA = window.EA || {};

EA.WORLDS = [
  {id:'alphabet_island', en:'Alphabet Island', he:'אי האותיות', sub:'צלילים, אותיות, צבעים ומספרים', c:'#f59e0b', x:20, y:30, cats:['phonics','colors','numbers'], art:'letter:a'},
  {id:'animal_kingdom', en:'Animal Kingdom', he:'ממלכת החיות', sub:'חיות, טבע ומזג אוויר', c:'#22c55e', x:50, y:24, cats:['animals','nature'], art:'lion'},
  {id:'food_city', en:'Food City', he:'עיר האוכל', sub:'אוכל, מסעדה וקניות', c:'#f97316', x:80, y:32, cats:['food','restaurant'], art:'pizza'},
  {id:'school_town', en:'School Town', he:'עיירת בית הספר', sub:'כיתה, משפחה, גוף ובגדים', c:'#3b82f6', x:22, y:70, cats:['school','family','body','clothes'], art:'book'},
  {id:'space_station', en:'Space Station', he:'תחנת החלל', sub:'חלל, רגשות ופעולות', c:'#8b5cf6', x:52, y:72, cats:['space','feelings','actions'], art:'rocket'},
  {id:'travel_world', en:'Travel World', he:'עולם הטיולים', sub:'תחבורה, טיולים ומשפטי שיחה', c:'#14b8a6', x:81, y:70, cats:['travel','phrases'], art:'airplane'}
];
EA.CAT_HE = {phonics:'צלילים',colors:'צבעים',numbers:'מספרים',animals:'חיות',nature:'טבע',food:'אוכל',restaurant:'מסעדה',school:'בית ספר',family:'משפחה ובית',body:'גוף',clothes:'בגדים',space:'חלל',feelings:'רגשות',actions:'פעולות',travel:'טיולים',phrases:'משפטי שיחה'};

/* en | he | category | difficulty | pos (n/a/v/p) | art | example | example (he) */
EA.RAW_VOCAB = `
cat|חתול|phonics|1|n|cat|The cat sits on the mat.|החתול יושב על השטיח.
hat|כובע|phonics|1|n|hat|I have a red hat.|יש לי כובע אדום.
sun|שמש|phonics|1|n|sun|The sun is hot.|השמש חמה.
bed|מיטה|phonics|1|n|bed|I sleep in my bed.|אני ישן במיטה שלי.
cup|כוס|phonics|1|n|cup|The cup is on the table.|הכוס על השולחן.
map|מפה|phonics|1|n|map|We look at the map.|אנחנו מסתכלים על המפה.
pen|עט|phonics|1|n|pen|I write with a pen.|אני כותב בעט.
bag|תיק|phonics|1|n|backpack|My bag is big.|התיק שלי גדול.
box|קופסה|phonics|1|n|box|The toy is in the box.|הצעצוע בקופסה.
bus|אוטובוס|phonics|1|n|bus|We go to school by bus.|אנחנו נוסעים לבית הספר באוטובוס.
pig|חזיר|phonics|1|n|pig|The pig is pink.|החזיר ורוד.
fox|שועל|phonics|1|n|fox|The fox is fast.|השועל מהיר.
fan|מאוורר|phonics|1|n|fan|Turn on the fan.|תדליק את המאוורר.
red|אדום|colors|1|a|color:#ef4444|The apple is red.|התפוח אדום.
blue|כחול|colors|1|a|color:#3b82f6|The sky is blue.|השמיים כחולים.
green|ירוק|colors|1|a|color:#22c55e|The frog is green.|הצפרדע ירוקה.
yellow|צהוב|colors|1|a|color:#facc15|The banana is yellow.|הבננה צהובה.
purple|סגול|colors|1|a|color:#8b5cf6|I like purple flowers.|אני אוהב פרחים סגולים.
pink|ורוד|colors|1|a|color:#ec4899|Her dress is pink.|השמלה שלה ורודה.
black|שחור|colors|1|a|color:#111827|The night is black.|הלילה שחור.
white|לבן|colors|1|a|color:#f8fafc|Snow is white.|השלג לבן.
brown|חום|colors|1|a|color:#92400e|The bear is brown.|הדוב חום.
one|אחת|numbers|1|n|num:1|I have one nose.|יש לי אף אחד.
two|שתיים|numbers|1|n|num:2|I have two eyes.|יש לי שתי עיניים.
three|שלוש|numbers|1|n|num:3|I see three birds.|אני רואה שלוש ציפורים.
four|ארבע|numbers|1|n|num:4|A dog has four legs.|לכלב יש ארבע רגליים.
five|חמש|numbers|1|n|num:5|I have five fingers.|יש לי חמש אצבעות.
six|שש|numbers|1|n|num:6|There are six eggs.|יש שש ביצים.
seven|שבע|numbers|1|n|num:7|A week has seven days.|בשבוע יש שבעה ימים.
eight|שמונה|numbers|1|n|num:8|I am eight years old.|אני בן שמונה.
nine|תשע|numbers|1|n|num:9|I see nine stars.|אני רואה תשעה כוכבים.
ten|עשר|numbers|1|n|num:10|I have ten toes.|יש לי עשר אצבעות ברגליים.
dog|כלב|animals|1|n|dog|My dog likes to run.|הכלב שלי אוהב לרוץ.
fish|דג|animals|1|n|fish|The fish swims in the water.|הדג שוחה במים.
bird|ציפור|animals|1|n|bird|The bird can fly.|הציפור יכולה לעוף.
lion|אריה|animals|1|n|lion|The lion is strong.|האריה חזק.
elephant|פיל|animals|2|n|elephant|The elephant is very big.|הפיל גדול מאוד.
monkey|קוף|animals|1|n|monkey|The monkey eats a banana.|הקוף אוכל בננה.
frog|צפרדע|animals|1|n|frog|The frog can jump.|הצפרדע יכולה לקפוץ.
bear|דוב|animals|1|n|bear|The bear sleeps in winter.|הדוב ישן בחורף.
rabbit|ארנב|animals|1|n|rabbit|The rabbit eats a carrot.|הארנב אוכל גזר.
horse|סוס|animals|1|n|horse|The horse runs fast.|הסוס רץ מהר.
cow|פרה|animals|1|n|cow|The cow gives us milk.|הפרה נותנת לנו חלב.
duck|ברווז|animals|1|n|duck|The duck swims in the pond.|הברווז שוחה בבריכה.
turtle|צב|animals|2|n|turtle|The turtle is slow.|הצב איטי.
giraffe|ג'ירפה|animals|2|n|giraffe|The giraffe has a long neck.|לג'ירפה יש צוואר ארוך.
owl|ינשוף|animals|1|n|owl|The owl flies at night.|הינשוף עף בלילה.
snake|נחש|animals|1|n|snake|The snake is long.|הנחש ארוך.
bee|דבורה|animals|1|n|bee|The bee makes honey.|הדבורה מכינה דבש.
butterfly|פרפר|animals|2|n|butterfly|The butterfly is on the flower.|הפרפר על הפרח.
mouse|עכבר|animals|1|n|mouse|The mouse is small.|העכבר קטן.
penguin|פינגווין|animals|2|n|penguin|The penguin lives in the cold.|הפינגווין חי בקור.
whale|לווייתן|animals|2|n|whale|The whale is in the sea.|הלווייתן בים.
tiger|נמר|animals|2|n||The tiger has stripes.|לנמר יש פסים.
sheep|כבשה|animals|1|n||The sheep is white.|הכבשה לבנה.
zebra|זברה|animals|2|n||The zebra is black and white.|הזברה שחורה ולבנה.
dolphin|דולפין|animals|2|n||The dolphin is smart.|הדולפין חכם.
tree|עץ|nature|1|n|tree|The tree is tall.|העץ גבוה.
flower|פרח|nature|1|n|flower|I give mom a flower.|אני נותן לאמא פרח.
rain|גשם|nature|1|n|rain|I like the rain.|אני אוהב את הגשם.
cloud|ענן|nature|1|n|cloud|The cloud is white.|הענן לבן.
mountain|הר|nature|2|n|mountain|We climb the mountain.|אנחנו מטפסים על ההר.
sea|ים|nature|1|n|sea|We swim in the sea.|אנחנו שוחים בים.
snow|שלג|nature|1|n|snow|The snow is cold.|השלג קר.
rainbow|קשת בענן|nature|2|n|rainbow|I see a rainbow.|אני רואה קשת בענן.
leaf|עלה|nature|1|n|leaf|The leaf is green.|העלה ירוק.
river|נהר|nature|2|n||Fish live in the river.|דגים חיים בנהר.
forest|יער|nature|2|n||The forest has many trees.|ביער יש הרבה עצים.
wind|רוח|nature|2|n||The wind is strong today.|הרוח חזקה היום.
hot|חם|nature|1|a||It is hot today.|חם היום.
cold|קר|nature|1|a||The water is cold.|המים קרים.
apple|תפוח|food|1|n|apple|I eat a red apple.|אני אוכל תפוח אדום.
banana|בננה|food|1|n|banana|The banana is yellow.|הבננה צהובה.
orange|תפוז|food|1|n|orange|I drink orange juice.|אני שותה מיץ תפוזים.
strawberry|תות|food|2|n|strawberry|I love strawberries.|אני אוהב תותים.
grapes|ענבים|food|1|n|grapes|The grapes are sweet.|הענבים מתוקים.
bread|לחם|food|1|n|bread|We eat bread for breakfast.|אנחנו אוכלים לחם בארוחת בוקר.
milk|חלב|food|1|n|milk|I drink milk.|אני שותה חלב.
water|מים|food|1|n|water|Can I have water, please?|אפשר מים, בבקשה?
cake|עוגה|food|1|n|cake|Happy birthday! Here is a cake.|יום הולדת שמח! הנה עוגה.
ice cream|גלידה|food|1|n|icecream|I want chocolate ice cream.|אני רוצה גלידת שוקולד.
pizza|פיצה|food|1|n|pizza|We eat pizza on Friday.|אנחנו אוכלים פיצה ביום שישי.
egg|ביצה|food|1|n|egg|I eat an egg in the morning.|אני אוכל ביצה בבוקר.
cheese|גבינה|food|1|n|cheese|The mouse likes cheese.|העכבר אוהב גבינה.
cookie|עוגייה|food|1|n|cookie|Can I have a cookie?|אפשר עוגייה?
juice|מיץ|food|1|n|juice|The juice is cold.|המיץ קר.
carrot|גזר|food|1|n|carrot|The rabbit likes the carrot.|הארנב אוהב את הגזר.
tomato|עגבנייה|food|2|n||I put a tomato in the salad.|אני שם עגבנייה בסלט.
soup|מרק|food|1|n||The soup is hot.|המרק חם.
rice|אורז|food|1|n||We eat rice and chicken.|אנחנו אוכלים אורז ועוף.
chocolate|שוקולד|food|2|n||Chocolate is sweet.|שוקולד מתוק.
sandwich|כריך|food|2|n||I have a sandwich for lunch.|יש לי כריך לארוחת צהריים.
breakfast|ארוחת בוקר|food|2|n||We eat breakfast at seven.|אנחנו אוכלים ארוחת בוקר בשבע.
please|בבקשה|restaurant|1|p||Water, please.|מים, בבקשה.
thank you|תודה|restaurant|1|p||Thank you for the cake!|תודה על העוגה!
menu|תפריט|restaurant|2|n||Can I see the menu, please?|אפשר לראות את התפריט, בבקשה?
I would like|הייתי רוצה|restaurant|2|p||I would like a pizza, please.|הייתי רוצה פיצה, בבקשה.
how much is it|כמה זה עולה|restaurant|2|p||Excuse me, how much is it?|סליחה, כמה זה עולה?
delicious|טעים מאוד|restaurant|2|a||This soup is delicious!|המרק הזה טעים מאוד!
hungry|רעב|restaurant|1|a||I am hungry.|אני רעב.
thirsty|צמא|restaurant|2|a||I am thirsty. Can I have water?|אני צמא. אפשר מים?
plate|צלחת|restaurant|1|n||The pizza is on the plate.|הפיצה על הצלחת.
spoon|כף|restaurant|1|n||I eat soup with a spoon.|אני אוכל מרק בכף.
book|ספר|school|1|n|book|I read a book.|אני קורא ספר.
pencil|עיפרון|school|1|n|pencil|I draw with a pencil.|אני מצייר בעיפרון.
backpack|ילקוט|school|2|n|backpack|My books are in my backpack.|הספרים שלי בילקוט.
teacher|מורה|school|1|n||My teacher is nice.|המורה שלי נחמדה.
friend|חבר|school|1|n||He is my best friend.|הוא החבר הכי טוב שלי.
ball|כדור|school|1|n|ball|Let's play with the ball.|בוא נשחק בכדור.
clock|שעון|school|1|n|clock|The clock is on the wall.|השעון על הקיר.
chair|כיסא|school|1|n|chair|Sit on the chair, please.|שב על הכיסא, בבקשה.
table|שולחן|school|1|n|table|The book is on the table.|הספר על השולחן.
computer|מחשב|school|2|n|computer|I play games on the computer.|אני משחק במשחקים במחשב.
notebook|מחברת|school|2|n|book|I write in my notebook.|אני כותב במחברת שלי.
ruler|סרגל|school|2|n||I draw a line with a ruler.|אני מותח קו עם סרגל.
class|כיתה|school|1|n||My class is big.|הכיתה שלי גדולה.
read|לקרוא|school|1|v||I like to read stories.|אני אוהב לקרוא סיפורים.
write|לכתוב|school|1|v||I can write my name.|אני יודע לכתוב את השם שלי.
draw|לצייר|school|1|v||I draw a house.|אני מצייר בית.
play|לשחק|school|1|v||We play in the park.|אנחנו משחקים בפארק.
mother|אמא|family|1|n||My mother makes dinner.|אמא שלי מכינה ארוחת ערב.
father|אבא|family|1|n||My father reads to me.|אבא שלי מקריא לי.
brother|אח|family|1|n||My brother is ten.|אח שלי בן עשר.
sister|אחות|family|1|n||My sister likes to sing.|אחותי אוהבת לשיר.
baby|תינוק|family|1|n||The baby is sleeping.|התינוק ישן.
grandma|סבתא|family|1|n||Grandma bakes a cake.|סבתא אופה עוגה.
grandpa|סבא|family|1|n||Grandpa tells stories.|סבא מספר סיפורים.
family|משפחה|family|1|n||I love my family.|אני אוהב את המשפחה שלי.
house|בית|family|1|n|house|Our house is white.|הבית שלנו לבן.
door|דלת|family|1|n|door|Close the door, please.|סגור את הדלת, בבקשה.
window|חלון|family|1|n|window|Open the window.|תפתח את החלון.
kitchen|מטבח|family|2|n||Mom is in the kitchen.|אמא במטבח.
garden|גינה|family|2|n|flower|We play in the garden.|אנחנו משחקים בגינה.
hand|יד|body|1|n|hand|Raise your hand.|תרים את היד.
eye|עין|body|1|n|eye|Close your eyes.|תעצום את העיניים.
nose|אף|body|1|n||I smell with my nose.|אני מריח עם האף.
ear|אוזן|body|1|n||I hear with my ears.|אני שומע עם האוזניים.
mouth|פה|body|1|n||Open your mouth.|תפתח את הפה.
foot|כף רגל|body|1|n||My foot is in the shoe.|כף הרגל שלי בנעל.
head|ראש|body|1|n||I wear a hat on my head.|אני חובש כובע על הראש.
hair|שיער|body|1|n||Her hair is long.|השיער שלה ארוך.
shirt|חולצה|clothes|1|n|shirt|My shirt is blue.|החולצה שלי כחולה.
shoes|נעליים|clothes|1|n|shoe|Put on your shoes.|תנעל את הנעליים.
dress|שמלה|clothes|1|n||She has a new dress.|יש לה שמלה חדשה.
socks|גרביים|clothes|1|n||My socks are warm.|הגרביים שלי חמות.
coat|מעיל|clothes|2|n||Wear a coat. It is cold.|תלבש מעיל. קר.
glasses|משקפיים|clothes|2|n|glasses|Grandpa wears glasses.|סבא מרכיב משקפיים.
rocket|טיל|space|1|n|rocket|The rocket flies to the moon.|הטיל טס לירח.
planet|כוכב לכת|space|2|n|planet|Earth is our planet.|כדור הארץ הוא כוכב הלכת שלנו.
moon|ירח|space|1|n|moon|The moon is bright tonight.|הירח בהיר הלילה.
star|כוכב|space|1|n|star|I see a star in the sky.|אני רואה כוכב בשמיים.
robot|רובוט|space|1|n|robot|The robot can talk.|הרובוט יודע לדבר.
earth|כדור הארץ|space|2|n|earth|We live on Earth.|אנחנו גרים על כדור הארץ.
sky|שמיים|space|1|n|cloud|The sky is blue.|השמיים כחולים.
astronaut|אסטרונאוט|space|2|n|rocket|The astronaut is in space.|האסטרונאוט בחלל.
space|חלל|space|2|n|planet|There are many stars in space.|יש הרבה כוכבים בחלל.
telescope|טלסקופ|space|3|n||I look at the moon with a telescope.|אני מסתכל על הירח בטלסקופ.
happy|שמח|feelings|1|a|face:happy|I am happy today.|אני שמח היום.
sad|עצוב|feelings|1|a|face:sad|The boy is sad.|הילד עצוב.
angry|כועס|feelings|1|a|face:angry|Don't be angry.|אל תכעס.
tired|עייף|feelings|1|a|face:tired|I am tired. I want to sleep.|אני עייף. אני רוצה לישון.
scared|מפחד|feelings|1|a|face:scared|The cat is scared of the dog.|החתול מפחד מהכלב.
surprised|מופתע|feelings|2|a|face:surprised|I am surprised!|אני מופתע!
excited|נרגש|feelings|2|a|face:happy|I am excited about the trip.|אני נרגש לקראת הטיול.
brave|אמיץ|feelings|2|a||The brave girl climbs the tree.|הילדה האמיצה מטפסת על העץ.
proud|גאה|feelings|2|a||I am proud of you.|אני גאה בך.
run|לרוץ|actions|1|v||I can run fast.|אני יכול לרוץ מהר.
jump|לקפוץ|actions|1|v||The frog can jump high.|הצפרדע יכולה לקפוץ גבוה.
swim|לשחות|actions|1|v||I swim in the pool.|אני שוחה בבריכה.
fly|לעוף|actions|1|v||Birds can fly.|ציפורים יכולות לעוף.
eat|לאכול|actions|1|v||We eat dinner together.|אנחנו אוכלים ארוחת ערב יחד.
drink|לשתות|actions|1|v||I drink water.|אני שותה מים.
sleep|לישון|actions|1|v||I sleep at night.|אני ישן בלילה.
sing|לשיר|actions|1|v||We sing a song.|אנחנו שרים שיר.
dance|לרקוד|actions|1|v||They dance at the party.|הם רוקדים במסיבה.
listen|להקשיב|actions|1|v||Listen to the teacher.|תקשיב למורה.
speak|לדבר|actions|2|v||I can speak English.|אני יודע לדבר אנגלית.
look|להסתכל|actions|1|v||Look at the rainbow!|תסתכל על הקשת!
open|לפתוח|actions|1|v||Open the box.|תפתח את הקופסה.
help|לעזור|actions|1|v||Can you help me?|אתה יכול לעזור לי?
car|מכונית|travel|1|n|car|Dad drives the car.|אבא נוהג במכונית.
train|רכבת|travel|1|n|train|The train is fast.|הרכבת מהירה.
airplane|מטוס|travel|1|n|airplane|The airplane flies in the sky.|המטוס טס בשמיים.
boat|סירה|travel|1|n|boat|We sail in a boat.|אנחנו שטים בסירה.
bicycle|אופניים|travel|2|n|bicycle|I ride my bicycle.|אני רוכב על האופניים שלי.
ticket|כרטיס|travel|2|n|ticket|Here is my ticket.|הנה הכרטיס שלי.
passport|דרכון|travel|2|n|passport|Show me your passport, please.|תראה לי את הדרכון שלך, בבקשה.
suitcase|מזוודה|travel|2|n|suitcase|My suitcase is heavy.|המזוודה שלי כבדה.
hotel|מלון|travel|2|n|house|Our hotel is near the beach.|המלון שלנו ליד החוף.
beach|חוף ים|travel|1|n|beach|We play on the beach.|אנחנו משחקים בחוף.
umbrella|מטרייה|travel|2|n|umbrella|Take an umbrella. It is raining.|קח מטרייה. יורד גשם.
airport|שדה תעופה|travel|2|n|airplane|We go to the airport.|אנחנו נוסעים לשדה התעופה.
left|שמאלה|travel|2|p||Turn left at the park.|פנה שמאלה ליד הפארק.
right|ימינה|travel|2|p||The hotel is on the right.|המלון מימין.
city|עיר|travel|2|n||London is a big city.|לונדון היא עיר גדולה.
street|רחוב|travel|2|n||Look before you cross the street.|תסתכל לפני שאתה חוצה את הרחוב.
hello|שלום|phrases|1|p||Hello! How are you?|שלום! מה שלומך?
goodbye|להתראות|phrases|1|p||Goodbye, see you tomorrow!|להתראות, נתראה מחר!
good morning|בוקר טוב|phrases|1|p|sun|Good morning, Mom!|בוקר טוב, אמא!
good night|לילה טוב|phrases|1|p|moon|Good night and sweet dreams.|לילה טוב וחלומות מתוקים.
how are you|מה שלומך|phrases|1|p||Hi Dan, how are you?|היי דן, מה שלומך?
I am fine|אני בסדר|phrases|1|p||I am fine, thank you.|אני בסדר, תודה.
my name is|קוראים לי|phrases|1|p||Hello, my name is Alon.|שלום, קוראים לי אלון.
excuse me|סליחה|phrases|2|p||Excuse me, where is the bus?|סליחה, איפה האוטובוס?
sorry|מצטער|phrases|1|p||I am sorry.|אני מצטער.
yes|כן|phrases|1|p||Yes, I like it!|כן, אני אוהב את זה!
no|לא|phrases|1|p||No, thank you.|לא, תודה.
where is|איפה|phrases|2|p||Where is my ball?|איפה הכדור שלי?
can you help me|אתה יכול לעזור לי|phrases|2|p||Excuse me, can you help me?|סליחה, אתה יכול לעזור לי?
nice to meet you|נעים להכיר|phrases|2|p||Hi, I am Eitan. Nice to meet you!|היי, אני איתן. נעים להכיר!
see you soon|נתראה בקרוב|phrases|2|p||Bye bye, see you soon!|ביי ביי, נתראה בקרוב!
`;

EA.CAT_WORLD = {};
EA.WORLDS.forEach(function(w){ w.cats.forEach(function(c){ EA.CAT_WORLD[c]=w.id; }); });
EA.VOCAB = EA.RAW_VOCAB.trim().split('\n').map(function(line){
  var p=line.split('|');
  return {id:'w_'+p[0].toLowerCase().replace(/[^a-z]+/g,'_'), en:p[0], he:p[1], cat:p[2], d:+p[3], pos:p[4], art:p[5]||'', ex:p[6], exHe:p[7], world:EA.CAT_WORLD[p[2]]};
});
EA.WORD = {}; EA.VOCAB.forEach(function(w){ EA.WORD[w.id]=w; });

/* Transfer sentences: NEW contexts (not the example sentence) used to test usage. {w} = target word */
EA.TRANSFER = {
  n:['I can see the {w}.','Where is the {w}?','Look at the {w}!','This is my {w}.','I like the {w}.'],
  a:['The ball is {w}.','I feel {w} today.','It is very {w}.'],
  v:['I like to {w}.','Can you {w}?','Let us {w} together.'],
  p:['"{w}," says Navi.']
};
EA.TRANSFER_HE = {
  n:['אני רואה את ה{h}.','איפה ה{h}?','תסתכל על ה{h}!','זה ה{h} שלי.','אני אוהב את ה{h}.'],
  a:['הכדור {h}.','אני מרגיש {h} היום.','זה מאוד {h}.'],
  v:['אני אוהב {h}.','אתה יכול {h}?','בוא {h} ביחד.'],
  p:['"{h}", אומר נאבי.']
};

/* Interactive stories — each line has optional choices; final comprehension questions give "use" evidence */
EA.STORIES = [
  {id:'s_park', world:'animal_kingdom', level:1, en:'Max in the Park', he:'מקס בפארק', words:['w_dog','w_bird','w_tree','w_ball','w_happy'],
   lines:[
    {en:'Max is a little brown dog.',he:'מקס הוא כלב חום וקטן.'},
    {en:'He runs to the park with a red ball.',he:'הוא רץ לפארק עם כדור אדום.'},
    {en:'A blue bird sits in a tall tree.',he:'ציפור כחולה יושבת על עץ גבוה.'},
    {en:'"Hello, bird!" says Max.',he:'"שלום, ציפור!" אומר מקס.'},
    {en:'The bird sings a song. Max is happy.',he:'הציפור שרה שיר. מקס שמח.'}],
   q:[{en:'What color is the ball?',he:'באיזה צבע הכדור?',a:['red','blue','green'],ok:0},
      {en:'Where is the bird?',he:'איפה הציפור?',a:['in a tree','in the sea','in a car'],ok:0},
      {en:'How does Max feel?',he:'איך מקס מרגיש?',a:['sad','happy','tired'],ok:1}]},
  {id:'s_picnic', world:'food_city', level:1, en:'The Rainbow Picnic', he:'הפיקניק הצבעוני', words:['w_apple','w_banana','w_bread','w_milk','w_grapes'],
   lines:[
    {en:'Maya has a big basket.',he:'למאיה יש סל גדול.'},
    {en:'She puts in two red apples and three yellow bananas.',he:'היא שמה בו שני תפוחים אדומים ושלוש בננות צהובות.'},
    {en:'Her brother brings bread and cold milk.',he:'אחיה מביא לחם וחלב קר.'},
    {en:'They sit under a green tree and eat purple grapes.',he:'הם יושבים מתחת לעץ ירוק ואוכלים ענבים סגולים.'},
    {en:'"This is delicious!" says Maya.',he:'"זה טעים מאוד!" אומרת מאיה.'}],
   q:[{en:'How many bananas?',he:'כמה בננות?',a:['two','three','five'],ok:1},
      {en:'What does the brother bring?',he:'מה האח מביא?',a:['bread and milk','pizza','ice cream'],ok:0},
      {en:'What color are the grapes?',he:'באיזה צבע הענבים?',a:['green','purple','red'],ok:1}]},
  {id:'s_space', world:'space_station', level:2, en:'Bip the Space Robot', he:'ביפ רובוט החלל', words:['w_robot','w_moon','w_star','w_rocket','w_brave'],
   lines:[
    {en:'Bip is a small silver robot.',he:'ביפ הוא רובוט קטן בצבע כסף.'},
    {en:'Every night, Bip counts the stars near the moon.',he:'בכל לילה ביפ סופר את הכוכבים ליד הירח.'},
    {en:'One day, the astronauts cannot find the rocket key.',he:'יום אחד האסטרונאוטים לא מוצאים את המפתח של הטיל.'},
    {en:'Bip looks under the table and finds it!',he:'ביפ מחפש מתחת לשולחן ומוצא אותו!'},
    {en:'"You are a brave and clever friend," they say.',he:'"אתה חבר אמיץ וחכם," הם אומרים.'}],
   q:[{en:'What does Bip count?',he:'מה ביפ סופר?',a:['cars','stars','apples'],ok:1},
      {en:'Where is the key?',he:'איפה המפתח?',a:['under the table','on the moon','in a box'],ok:0},
      {en:'What kind of friend is Bip?',he:'איזה חבר ביפ?',a:['brave and clever','sad and tired','angry'],ok:0}]},
  {id:'s_trip', world:'travel_world', level:2, en:'First Flight to London', he:'הטיסה הראשונה ללונדון', words:['w_airplane','w_passport','w_ticket','w_suitcase','w_excuse_me'],
   lines:[
    {en:'Alon and his family go to the airport.',he:'אלון והמשפחה שלו נוסעים לשדה התעופה.'},
    {en:'He has his passport, his ticket and a blue suitcase.',he:'יש לו דרכון, כרטיס ומזוודה כחולה.'},
    {en:'"Excuse me, where is gate five?" asks Alon.',he:'"סליחה, איפה שער חמש?" שואל אלון.'},
    {en:'"Turn left, please," says the woman with a smile.',he:'"פנה שמאלה, בבקשה," אומרת האישה בחיוך.'},
    {en:'The airplane flies up into the clouds. Hello, London!',he:'המטוס ממריא אל העננים. שלום, לונדון!'}],
   q:[{en:'Where does the family go?',he:'לאן המשפחה נוסעת?',a:['to the beach','to the airport','to school'],ok:1},
      {en:'What color is the suitcase?',he:'באיזה צבע המזוודה?',a:['blue','red','yellow'],ok:0},
      {en:'Which way is gate five?',he:'לאיזה כיוון שער חמש?',a:['right','left','up'],ok:1}]},
  {id:'s_school', world:'school_town', level:1, en:'Music Day', he:'יום המוזיקה', words:['w_teacher','w_class','w_sing','w_friend','w_happy'],
   lines:[
    {en:'Today is Music Day at school.',he:'היום יום המוזיקה בבית הספר.'},
    {en:'The teacher has a big drum.',he:'למורה יש תוף גדול.'},
    {en:'The class can sing and dance.',he:'הכיתה יכולה לשיר ולרקוד.'},
    {en:'Eitan sings with his friend Tom.',he:'איתן שר עם חבר שלו, תום.'},
    {en:'Everyone is happy. What a fun day!',he:'כולם שמחים. איזה יום כיף!'}],
   q:[{en:'What day is it?',he:'איזה יום היום?',a:['Music Day','Pizza Day','Sport Day'],ok:0},
      {en:'Who sings with Eitan?',he:'מי שר עם איתן?',a:['his teacher','his friend Tom','his dog'],ok:1},
      {en:'How does everyone feel?',he:'איך כולם מרגישים?',a:['happy','scared','cold'],ok:0}]}
];

/* Real-life dialogs (simulations) */
EA.DIALOGS = [
  {id:'d_icecream', world:'food_city', en:'Ordering Ice Cream', he:'מזמינים גלידה', npc:'Marco', npcHe:'מרקו, מוכר הגלידה', words:['w_ice_cream','w_please','w_thank_you'],
   steps:[
    {npc:'Hello! What would you like today?',npcHe:'שלום! מה תרצה היום?',goal:'בקש גלידת שוקולד בנימוס',
     opts:[{en:'I would like chocolate ice cream, please.',ok:1},{en:'My dog is brown.',ok:0},{en:'Good night!',ok:0}]},
    {npc:'Small or big?',npcHe:'קטנה או גדולה?',goal:'בחר גודל ואמור בבקשה',
     opts:[{en:'Small, please.',ok:1},{en:'Where is the airport?',ok:0},{en:'I am a robot.',ok:0}]},
    {npc:'Here you go! Enjoy!',npcHe:'בבקשה! תיהנה!',goal:'הודה למוכר',
     opts:[{en:'Thank you very much!',ok:1},{en:'Turn left.',ok:0},{en:'I am tired.',ok:0}]}]},
  {id:'d_friend', world:'school_town', en:'A New Friend', he:'חבר חדש', npc:'Liam', npcHe:'ליאם, ילד מלונדון', words:['w_hello','w_my_name_is','w_nice_to_meet_you','w_play'],
   steps:[
    {npc:'Hi! My name is Liam. What is your name?',npcHe:'היי! קוראים לי ליאם. איך קוראים לך?',goal:'הצג את עצמך',
     opts:[{en:'Hello! My name is {name}.',ok:1},{en:'I am hungry.',ok:0},{en:'The sun is hot.',ok:0}]},
    {npc:'Nice to meet you! How are you?',npcHe:'נעים להכיר! מה שלומך?',goal:'ענה מה שלומך',
     opts:[{en:'I am fine, thank you!',ok:1},{en:'Seven apples.',ok:0},{en:'Open the door.',ok:0}]},
    {npc:'Do you want to play ball with me?',npcHe:'רוצה לשחק איתי בכדור?',goal:'הסכם בשמחה',
     opts:[{en:'Yes! Let us play together!',ok:1},{en:'The cow gives milk.',ok:0},{en:'Goodbye forever.',ok:0}]}]},
  {id:'d_airport', world:'travel_world', en:'At the Airport', he:'בשדה התעופה', npc:'Dana', npcHe:'דנה, דיילת קרקע', words:['w_passport','w_ticket','w_excuse_me','w_left'],
   steps:[
    {npc:'Good morning! Your passport and ticket, please.',npcHe:'בוקר טוב! דרכון וכרטיס, בבקשה.',goal:'הגש דרכון וכרטיס',
     opts:[{en:'Here is my passport and my ticket.',ok:1},{en:'I like pizza.',ok:0},{en:'The fish swims.',ok:0}]},
    {npc:'Thank you. Your gate is number five.',npcHe:'תודה. השער שלך מספר חמש.',goal:'שאל איפה השער',
     opts:[{en:'Excuse me, where is gate five?',ok:1},{en:'My hat is red.',ok:0},{en:'I am a teacher.',ok:0}]},
    {npc:'Go straight and turn left.',npcHe:'לך ישר ופנה שמאלה.',goal:'הודה וחזור על ההוראה',
     opts:[{en:'Turn left. Thank you!',ok:1},{en:'Good night, moon.',ok:0},{en:'I am angry.',ok:0}]}]},
  {id:'d_shop', world:'food_city', en:'At the Market', he:'בשוק', npc:'Maya', npcHe:'מאיה, מוכרת בשוק', words:['w_apple','w_how_much_is_it','w_please','w_excuse_me'],
   steps:[
    {npc:'Hi there! Can I help you?',npcHe:'היי! אפשר לעזור?',goal:'בקש תפוחים',
     opts:[{en:'Yes, I would like three apples, please.',ok:1},{en:'The rocket is fast.',ok:0},{en:'I sleep at night.',ok:0}]},
    {npc:'Here are three red apples.',npcHe:'הנה שלושה תפוחים אדומים.',goal:'שאל כמה זה עולה',
     opts:[{en:'Thank you. How much is it?',ok:1},{en:'Where is my mother?',ok:0},{en:'I can fly.',ok:0}]},
    {npc:'It is five shekels.',npcHe:'זה חמישה שקלים.',goal:'שלם והיפרד בנימוס',
     opts:[{en:'Here you are. Goodbye!',ok:1},{en:'The bear is brown.',ok:0},{en:'Turn left.',ok:0}]}]}
];

EA.BADGES = [
  {id:'b_first', he:'צעד ראשון', en:'First Step', desc:'השלמת משימה יומית ראשונה', test:function(s){return s.missions>=1;}},
  {id:'b_week', he:'שבוע של הרפתקאות', en:'Adventure Week', desc:'7 ימים עם משימה', test:function(s){return s.daysDone>=7;}},
  {id:'b_recall10', he:'זוכר מהראש', en:'Memory Maker', desc:'10 מילים שאתה שולף לבד', test:function(s){return s.recalls>=10;}},
  {id:'b_use10', he:'משתמש באנגלית', en:'Word User', desc:'10 מילים במשפטים חדשים', test:function(s){return s.uses>=10;}},
  {id:'b_master5', he:'שליטה אמיתית', en:'True Master', desc:'5 מילים בשליטה מלאה (גם אחרי שבוע)', test:function(s){return s.mastered>=5;}},
  {id:'b_master25', he:'אלוף המילים', en:'Word Champion', desc:'25 מילים בשליטה מלאה', test:function(s){return s.mastered>=25;}},
  {id:'b_voice', he:'קול בטוח', en:'Brave Voice', desc:'5 תרגולי דיבור מוצלחים', test:function(s){return s.speaks>=5;}},
  {id:'b_story', he:'קורא סיפורים', en:'Story Reader', desc:'סיימת סיפור', test:function(s){return s.stories>=1;}},
  {id:'b_talk', he:'מדבר בעולם', en:'Real Talker', desc:'סיימת שיחה אמיתית', test:function(s){return s.dialogs>=1;}}
];

/* Child tracks — different paths, shared world */
EA.TRACKS = {
  eitan:{cats:['phonics','colors','numbers','animals','food','family','body','feelings','school','clothes','nature','actions','phrases','space','travel','restaurant'], newPerDay:4, tasks:9, typing:false, focus:['listening','speaking','vocab']},
  alon:{cats:['phrases','animals','food','school','family','feelings','actions','nature','space','travel','restaurant','clothes','body','colors','numbers','phonics'], newPerDay:6, tasks:12, typing:true, focus:['reading','writing','speaking']}
};
