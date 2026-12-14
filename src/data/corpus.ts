import type { Difficulty, GameMode, Language, LevelDefinition } from '../types';

const APOSTROPHE_VARIANTS = new Set(["'", '‘', '’', 'ʻ', '`', 'ʼ', 'ʹ']);

export function isApostropheVariant(ch: string): boolean {
  return APOSTROPHE_VARIANTS.has(ch);
}

export function charsMatch(expected: string, actual: string): boolean {
  if (expected === actual) return true;
  if (isApostropheVariant(expected) && isApostropheVariant(actual)) {
    return true;
  }
  return false;
}

export function normalizeInputText(value: string): string {
  // Normalize macOS/mobile smart quotes or double-modifiers cleanly
  return value.replace(/[\u201C\u201D]/g, '"');
}

const LETTERS_BANK: Record<Language, Record<Difficulty, string[]>> = {
  uz: {
    easy: [
      'asdf jkl; fjdk slaj dfjk lsa; asdf jkl;',
      'fjfj dkdk slsl a;a; fjdk slaf jkd; lsaj',
      'asa ala ada aka afa aja das kal fal sal',
      'o‘z o‘q o‘g‘ g‘oz g‘am o‘sha g‘alla o‘lka',
      'qwer uiop tygh asdf jkl; qazx swed cvfr',
    ],
    medium: [
      'o‘qituvchi g‘alaba qo‘shiq to‘g‘ri ko‘ngil bog‘bon',
      'zxcv bnm, ./ qwer tyui op[] asdf ghjk l;\'',
      'shahar chiroq o‘lchov g‘isht mo‘jiza ma’no a’lo',
      'jkl; asdf qwerty uiop zxcv bnm, o‘g‘il so‘z',
      'bosh qosh tosh g‘isht ko‘ch bo‘sh o‘sh g‘o‘r',
    ],
    hard: [
      'O‘zbekiston, g‘urur, ma’rifat, san’at, o‘quvchi; 2026!',
      '1234 5678 90-= !@#$ %^&* ()_+ o‘g‘il-qizlar',
      'Qoraqalpog‘iston: Toshkent — Samarqand; Buxoro, Xiva.',
      'a’zo, ma’suliyat, ta’lim, e’tibor, mo‘tabar, o‘zgarish',
      'F12? 45% + 55% = 100%; "To‘g‘ri yo‘l" — g‘alaba!',
    ],
  },
  en: {
    easy: [
      'asdf jkl; fjdk slaj dfjk lsa; asdf jkl;',
      'fjfj dkdk slsl a;a; fjdk slaf jkd; lsaj',
      'sad lad dad fad ask fall flask salad lass',
      'qwer uiop tygh asdf jkl; zxcv bnm,',
      'jj ff kk dd ll ss aa ;; jk fd ls',
    ],
    medium: [
      'typing swift focus keycap switch spring frame',
      'zxcv bnm, ./ qwer tyui op asdf ghjk l;\'',
      'quick brown jump over lazy dog pack five box',
      'bright crisp light spark glow wave pulse drift',
      'hand home row finger reach tap strike steady',
    ],
    hard: [
      'Alpha-19, Beta_42! (100% / 25ms) = [Fast & Clean];',
      'WPM: 95+ | Accuracy: 99.4% — "Mechanical Precision"',
      '0987 6543 210 -= !@#$ %^&* ()_+ {}[] :;"\' <>?',
      'System.out -> KeyboardHero::start(2026); #speed',
      'Zenith, Quartz, Sphinx, Rhythm & Glyph — 144Hz!',
    ],
  },
  ru: {
    easy: [
      'фыва олдж авыф ждло фыол вадж фыва олдж',
      'аоао флфл ыдыд вжвж фолд ываж длоф',
      'вал лад сад фас дал жал вол дол гол',
      'йцук шщзх фыва олдж ячсм итьб',
      'оаоа лдлд жвжв афыв одлж',
    ],
    medium: [
      'клавиатура скорость точность ритм буква звук',
      'йцукен гшщзхъ фыва пролджэ ячсмить бю.',
      'свежий ветер горы дорога свет экран строка',
      'тренировка пальцы память реакция успех фокус',
      'город утро книга письмо слово мысль задача',
    ],
    hard: [
      'Скорость: 420 зн/мин; Точность — 98,5% (2026 г.)!',
      '№1, «Калибр-7», 100% + 25% = 125%; [Быстрый ввод]',
      'Подъезд, съёмка, объект, вьюга, жёсткий — Ёжик!',
      '1234 5678 90-= !"№; %:?* ()_+ йцук фыва ячсм',
      'Щука, эхо, юность, яблоко, ъезд — финиш!',
    ],
  },
};

const WORDS_BANK: Record<Language, Record<Difficulty, string[]>> = {
  uz: {
    easy: [
      'salom', 'kitob', 'maktab', 'qalam', 'olma', 'gul', 'tog‘', 'bog‘', 'uy', 'ko‘l',
      'daryo', 'quyosh', 'yulduz', 'osmon', 'shamol', 'yomg‘ir', 'bahor', 'yoz', 'kuz', 'qish',
      'do‘st', 'ona', 'ota', 'aka', 'opa', 'bola', 'non', 'suv', 'choy', 'osh',
      'yo‘l', 'ko‘cha', 'shahar', 'qishloq', 'daraxt', 'barg', 'qush', 'ot', 'sher', 'o‘t',
      'soat', 'kun', 'tun', 'tong', 'kecha', 'bugun', 'ertaga', 'vaqt', 'ish', 'kuch',
    ],
    medium: [
      'o‘zbekiston', 'klaviatura', 'kompyuter', 'dasturchi', 'texnologiya', 'bilim', 'ilm', 'fan',
      'o‘qituvchi', 'talaba', 'universitet', 'kutubxona', 'tajriba', 'maqsad', 'harakat', 'g‘alaba',
      'ko‘ngil', 'do‘stlik', 'halollik', 'adolat', 'tinchlik', 'ozodlik', 'taraqqiyot', 'kelajak',
      'qo‘shiq', 'musiqa', 'san’at', 'madaniyat', 'tarix', 'xotira', 'fikr', 'g‘oya',
      'to‘g‘ri', 'aniqlik', 'tezlik', 'mashq', 'natija', 'rekord', 'yutuq', 'imkoniyat',
      'boshqaruv', 'tizim', 'loyiha', 'ishonch', 'sabr', 'iroda', 'mahorat', 'qobiliyat',
    ],
    hard: [
      'muvaffaqiyat', 'mas’uliyat', 'e’tirof', 'ma’rifatparvar', 'o‘zlashtirish', 'takomillashtirish',
      'raqamlashtirish', 'hamkorlik', 'barqarorlik', 'mustaqillik', 'qahramonlik', 'ijodkorlik',
      'tashabbuskor', 'intizomlilik', 'izlanuvchanlik', 'sinchkovlik', 'mo‘tabar', 'a’lochilar',
      'xushmuomala', 'bag‘rikenglik', 'g‘amxo‘rlik', 'o‘qimishli', 'zamonaviy', 'innovatsion',
      'arxitektura', 'algoritmlar', 'mikroprotsessor', 'mexanika', 'sinxronizatsiya', 'konfiguratsiya',
      'qoraqalpog‘iston', 'samarqandlik', 'farg‘onalik', 'ko‘rgazmali', 'ta’sirchan', 'o‘zgarmas',
    ],
  },
  en: {
    easy: [
      'time', 'work', 'code', 'play', 'fast', 'hand', 'word', 'line', 'book', 'home',
      'star', 'moon', 'wind', 'rain', 'tree', 'road', 'city', 'lamp', 'desk', 'note',
      'game', 'jump', 'glow', 'blue', 'gold', 'warm', 'cool', 'soft', 'hard', 'true',
      'mind', 'flow', 'calm', 'peak', 'wave', 'sand', 'rock', 'lake', 'bird', 'ship',
      'open', 'move', 'turn', 'keep', 'make', 'find', 'read', 'grow', 'help', 'hope',
    ],
    medium: [
      'keyboard', 'mechanical', 'switch', 'tactile', 'precision', 'velocity', 'accuracy', 'rhythm',
      'practice', 'challenge', 'champion', 'progress', 'streak', 'history', 'profile', 'lighting',
      'ambient', 'spectrum', 'display', 'monitor', 'system', 'network', 'browser', 'storage',
      'project', 'builder', 'designer', 'engineer', 'creator', 'student', 'mentor', 'focus',
      'balance', 'gravity', 'horizon', 'dynamic', 'ceramic', 'anodized', 'aluminum', 'whisper',
      'journey', 'victory', 'pattern', 'morning', 'evening', 'capture', 'measure', 'improve',
    ],
    hard: [
      'synchronization', 'architecture', 'configuration', 'customization', 'responsiveness',
      'ergonomics', 'microcontroller', 'polycarbonate', 'lubrication', 'stabilizer', 'accelerometer',
      'optimization', 'benchmarking', 'infrastructure', 'implementation', 'verification',
      'crystallize', 'quintessential', 'extraordinary', 'phenomenon', 'philosophical',
      'kaleidoscope', 'equilibrium', 'choreography', 'vulnerability', 'acknowledgment',
      'entrepreneurship', 'collaboration', 'transformation', 'sustainability', 'documentation',
    ],
  },
  ru: {
    easy: [
      'дом', 'мир', 'лес', 'река', 'гора', 'небо', 'свет', 'день', 'ночь', 'утро',
      'книга', 'слово', 'рука', 'стол', 'окно', 'море', 'снег', 'дождь', 'ветер', 'луна',
      'город', 'путь', 'мост', 'парк', 'хлеб', 'вода', 'чай', 'друг', 'брат', 'мама',
      'время', 'сила', 'звук', 'цвет', 'знак', 'лист', 'птица', 'рыба', 'сад', 'поле',
      'игра', 'шаг', 'бег', 'старт', 'финиш', 'ключ', 'код', 'экран', 'мышь', 'план',
    ],
    medium: [
      'клавиатура', 'скорость', 'точность', 'механика', 'практика', 'результат', 'рекорд',
      'тренировка', 'внимание', 'развитие', 'программа', 'алгоритм', 'монитор', 'подсветка',
      'технология', 'интерфейс', 'движение', 'гармония', 'победа', 'успех', 'характер',
      'библиотека', 'история', 'горизонт', 'космос', 'планета', 'энергия', 'природа',
      'мастерство', 'дисциплина', 'память', 'логика', 'творчество', 'искусство', 'музыка',
      'открытие', 'качество', 'стандарт', 'комфорт', 'решение', 'будущее', 'надежда',
    ],
    hard: [
      'синхронизация', 'производительность', 'конфигурация', 'оптимизация', 'ответственность',
      'взаимодействие', 'совершенствование', 'инфраструктура', 'электричество', 'эксперимент',
      'программирование', 'достопримечательность', 'самодисциплина', 'сосредоточенность',
      'индивидуальность', 'последовательность', 'независимость', 'многозадачность',
      'преобразование', 'энциклопедия', 'архитектура', 'реализация', 'перспектива',
      'эффективность', 'стабильность', 'непредсказуемость', 'вдохновение', 'профессионализм',
    ],
  },
};

const SENTENCES_BANK: Record<Language, Record<Difficulty, string[]>> = {
  uz: {
    easy: [
      'Bugun havo juda ochiq va quyosh iliq nur sochmoqda.',
      'Kitob o‘qish insonning tafakkurini kengaytiradi.',
      'Har kuni ozgina mashq qilish katta natija beradi.',
      'Do‘stlik va halollik hayotdagi eng muhim qadriyatdir.',
      'Yangi bilimlarni o‘rganish uchun sabr va qiziqish kerak.',
      'Bog‘da bahor gullari chiroyli bo‘lib ochildi.',
      'Tez yozish ko‘nikmasi ish va o‘qishda vaqtni tejaydi.',
      'Tonggi salqin havoda sayr qilish sog‘liqqa foydali.',
    ],
    medium: [
      'Klaviaturada o‘n barmoq bilan yozish diqqatni matnga qaratish imkonini beradi.',
      'O‘zbekistonning qadimiy shaharlari o‘zining go‘zal me’morchiligi bilan mashhur.',
      'To‘g‘ri o‘tirish va qo‘llarni erkin tutish charchoqni sezilarli kamaytiradi.',
      'Avval aniqlikka e’tibor bering, tezlik esa muntazam mashq bilan o‘zi keladi.',
      'Dasturlashda toza kod yozish xatolarni tez topishga yordam beradi.',
      'Har bir g‘alaba kichik qadamlardan va qat’iy intizomdan boshlanadi.',
      'Mexanik klaviaturaning aniq bosilishi yozish ritmini his qilishga ko‘maklashadi.',
      'G‘ayrat bilan qilingan mehnat albatta o‘z samarasini ko‘rsatadi.',
    ],
    hard: [
      'Ma’rifat va zamonaviy texnologiyalarni uyg‘unlashtirgan jamiyat tez taraqqiy etadi.',
      'A’lo darajadagi natijaga erishish uchun xatolarni tahlil qilish va o‘z ustida ishlash zarur.',
      'O‘zbek lotin alifbosidagi o‘ va g‘ harflarini tez hamda bexato terish amaliyot talab qiladi.',
      'Samarqand, Buxoro va Xiva kabi tarixiy maskanlar jahon madaniyatining noyob durdonalaridir.',
      'Mas’uliyatli yondashuv, izchil rejalashtirish va sinchkovlik har qanday loyihani muvaffaqiyatga olib keladi.',
      '2026-yilda raqamli ko‘nikmalar, ayniqsa tezkor matn terish va mantiqiy fikrlash yanada qadrlanmoqda.',
    ],
  },
  en: {
    easy: [
      'The quick brown fox jumps over the lazy dog near the river.',
      'Daily practice builds muscle memory and steady typing rhythm.',
      'Keep your eyes on the screen and let your fingers find the keys.',
      'Clean habits in the morning set the tone for a productive day.',
      'Small improvements every day add up to remarkable speed over time.',
      'A calm mind makes fewer mistakes when typing long paragraphs.',
      'Good lighting and comfortable posture make typing feel effortless.',
      'Every expert started slowly before mastering fast keystrokes.',
    ],
    medium: [
      'Accuracy always comes before raw speed when training your fingers for touch typing.',
      'Mechanical switches provide crisp tactile feedback that helps you sense every actuation.',
      'Developing a consistent cadence prevents sudden bursts of errors under time pressure.',
      'Modern web applications run smoothly in the browser without relying on external servers.',
      'Reviewing which keys slow you down turns weak spots into reliable strengths.',
      'Clear contrast and balanced spacing allow your eyes to read ahead while typing.',
      'True mastery appears when your thoughts flow straight onto the page without hesitation.',
      'Each finger owns a dedicated zone on the home row so hand travel stays minimal.',
    ],
    hard: [
      'Precision engineering combines low-latency actuation, sculpted PBT keycaps, and balanced acoustics.',
      'Whenever you encounter unfamiliar punctuation like brackets, semicolons, or quotes, slow down slightly to preserve 98% accuracy.',
      'Touch typists achieve 90+ WPM not by rushing individual words, but by eliminating pauses between transitions.',
      'In 2026, crafting responsive software requires careful attention to layout stability, typography, and accessible controls.',
      'Real-time telemetry tracks net words per minute, raw character throughput, and per-key error distributions locally.',
      'Consistent rhythm across alternating left-hand and right-hand bigrams unlocks effortless high-speed flow.',
    ],
  },
  ru: {
    easy: [
      'Быстрая печать помогает экономить время в учёбе и работе.',
      'Держите пальцы на домашнем ряду и смотрите только на экран.',
      'Спокойный ритм снижает количество опечаток при наборе текста.',
      'Ежедневная тренировка по десять минут даёт отличный результат.',
      'Утренний свет падал на тихую улицу и зелёный парк.',
      'Точность важнее скорости на первых этапах обучения.',
      'Хорошая осанка помогает долго работать без усталости.',
      'Чистый код и ясные мысли всегда идут рядом.',
    ],
    medium: [
      'Слепая десятипальцевая печать позволяет переносить мысли на экран почти мгновенно.',
      'Механическая клавиатура даёт чёткий отклик и помогает выдерживать ровный темп.',
      'Регулярный анализ трудных букв быстро устраняет повторяющиеся ошибки.',
      'Сначала выработайте уверенную точность, а высокая скорость придёт следом.',
      'Сбалансированное расположение рук уменьшает лишние движения по клавиатуре.',
      'Концентрация на следующем слове делает переход между строками плавным.',
      'Практика на разных языках развивает гибкость внимания и память пальцев.',
      'Чёткий шрифт и контрастная подсветка снижают нагрузку на глаза.',
    ],
    hard: [
      'Профессиональная скорость выше 80 слов в минуту достигается за счёт плавных переходов между слогами.',
      'Работа со знаками препинания, кавычками и цифрами требует уверенного контроля правого мизинца.',
      'В 2026 году локальные веб-приложения обеспечивают мгновенный отклик без задержек сети.',
      'Системный подход к тренировкам объединяет разминку букв, темповые слова и цельные предложения.',
      'Исключение случайных нажатий повышает чистую скорость гораздо быстрее, чем слепая гонка за рекордом.',
      'Твёрдая буква «ъ», мягкая «ь» и буква «ё» заслуживают отдельного внимания в сложных текстах.',
    ],
  },
};

export const LEVELS: LevelDefinition[] = [
  {
    id: 'lvl-1',
    number: 1,
    titleUz: 'Boshlang‘ich qator (Home Row)',
    subtitleUz: 'ASDF va JKL; asosiy barmoq joylashuvi',
    targetWpm: 20,
    minAccuracy: 88,
    mode: 'letters',
    difficulty: 'easy',
    focusKeys: ['a', 's', 'd', 'f', 'j', 'k', 'l', ';'],
    promptByLang: {
      uz: 'asdf jkl; fjdk slaj asdf jkl; fjdk slaf jkd; lsaj',
      en: 'asdf jkl; fjdk slaj sad lad dad ask fall flask salad',
      ru: 'фыва олдж авыф ждло фыол вадж вал лад сад дал',
    },
  },
  {
    id: 'lvl-2',
    number: 2,
    titleUz: 'Yuqori qator harflari',
    subtitleUz: 'Q W E R T Y U I O P harflariga chiqish',
    targetWpm: 25,
    minAccuracy: 88,
    mode: 'letters',
    difficulty: 'easy',
    focusKeys: ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
    promptByLang: {
      uz: 'qwer uiop tygh qol tur yoz ota qator uyqu poyezd ter',
      en: 'qwer uiop type your word quiet power route write tower',
      ru: 'йцук шщзх гшщз кенг узор свет урок перо ключ шторм',
    },
  },
  {
    id: 'lvl-3',
    number: 3,
    titleUz: 'Pastki qator va muvozanat',
    subtitleUz: 'Z X C V B N M harflari bilan to‘liq nazorat',
    targetWpm: 28,
    minAccuracy: 90,
    mode: 'letters',
    difficulty: 'medium',
    focusKeys: ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
    promptByLang: {
      uz: 'zxcv bnm, zamon baxt navo makon vazn chaman manzil',
      en: 'zxcv bnm, zoom calm vibe box next move branch canvas',
      ru: 'ячсм итьб мир час брат мяч сон тема звук башня',
    },
  },
  {
    id: 'lvl-4',
    number: 4,
    titleUz: 'O‘zbekcha o‘, g‘ va tutuq belgisi',
    subtitleUz: 'Milliy lotin alifbosi maxsus belgilari',
    targetWpm: 30,
    minAccuracy: 90,
    mode: 'words',
    difficulty: 'medium',
    focusKeys: ['o', 'g', "'"],
    promptByLang: {
      uz: 'o‘zbekiston g‘alaba to‘g‘ri ko‘ngil bog‘bon qo‘shiq ma’no a’lo o‘qituvchi',
      en: "it's don't won't can't they're we're you've let's o'clock",
      ru: 'подъезд съёмка объект вьюга ёжик жёлтый звёзды шёлк',
    },
  },
  {
    id: 'lvl-5',
    number: 5,
    titleUz: 'Kundalik qisqa so‘zlar oqimi',
    subtitleUz: 'Tanaffussiz ritmik so‘z terish mashqi',
    targetWpm: 35,
    minAccuracy: 92,
    mode: 'words',
    difficulty: 'easy',
    promptByLang: {
      uz: 'salom kitob maktab quyosh osmon shamol daryo bahor do‘st vaqt kuch natija',
      en: 'time work code play fast hand word line book home star moon wind rain',
      ru: 'дом мир лес река гора небо свет день ночь утро книга слово рука стол',
    },
  },
  {
    id: 'lvl-6',
    number: 6,
    titleUz: 'Katta harflar va Shift texnikasi',
    subtitleUz: 'Ikkala qo‘l bilan Shift almashinuvi',
    targetWpm: 38,
    minAccuracy: 92,
    mode: 'sentences',
    difficulty: 'medium',
    promptByLang: {
      uz: 'Toshkent, Samarqand va Buxoro shaharlari tarixiy obidalarga boydir.',
      en: 'London, Tokyo, and Tashkent connect creators across every timezone.',
      ru: 'Москва, Ташкент и Самарканд хранят богатую историю культуры.',
    },
  },
  {
    id: 'lvl-7',
    number: 7,
    titleUz: 'Raqamlar va tinish belgilari',
    subtitleUz: 'Yuqori raqam qatori hamda nuqta-vergul',
    targetWpm: 40,
    minAccuracy: 92,
    mode: 'sentences',
    difficulty: 'hard',
    promptByLang: {
      uz: '2026-yil 14-dekabr: 100% aniqlik, 45 ta so‘z va 0 ta xato!',
      en: 'Sprint #7 (2026): target 40+ WPM, 95% accuracy, & zero panic!',
      ru: 'Этап №7 (2026): цель 40+ слов/мин, 95% точности и 0 ошибок!',
    },
  },
  {
    id: 'lvl-8',
    number: 8,
    titleUz: 'Ravon gaplarni ko‘chirish',
    subtitleUz: 'Tabiiy jumlalar orqali ko‘z bilan oldindan o‘qish',
    targetWpm: 48,
    minAccuracy: 94,
    mode: 'sentences',
    difficulty: 'medium',
    promptByLang: {
      uz: 'Avval aniqlikka e’tibor bering, tezlik esa muntazam mashq bilan o‘zi keladi.',
      en: 'Accuracy always comes before raw speed when training your fingers for touch typing.',
      ru: 'Сначала выработайте уверенную точность, а высокая скорость придёт следом.',
    },
  },
  {
    id: 'lvl-9',
    number: 9,
    titleUz: 'Texnik va dasturchi atamalari',
    subtitleUz: 'Murakkab bo‘g‘inli uzun so‘zlar',
    targetWpm: 55,
    minAccuracy: 94,
    mode: 'words',
    difficulty: 'hard',
    promptByLang: {
      uz: 'dasturlash texnologiya algoritmlar sinxronizatsiya konfiguratsiya muvaffaqiyat',
      en: 'architecture configuration synchronization optimization benchmark precision',
      ru: 'программирование оптимизация конфигурация синхронизация производительность',
    },
  },
  {
    id: 'lvl-10',
    number: 10,
    titleUz: 'Grandmaster sprint',
    subtitleUz: 'Yuqori tezlik va mukammal aniqlik sinovi',
    targetWpm: 65,
    minAccuracy: 95,
    mode: 'sentences',
    difficulty: 'hard',
    promptByLang: {
      uz: 'Ma’rifat va zamonaviy texnologiyalarni uyg‘unlashtirgan jamiyat tez taraqqiy etadi. A’lo natija intizomdan boshlanadi.',
      en: 'Touch typists achieve high speed not by rushing single words, but by keeping an effortless, unbroken rhythm across every transition.',
      ru: 'Профессиональная скорость достигается не спешкой, а плавным и уверенным ритмом без лишних возвратов и ошибок.',
    },
  },
];

// Anti-repetition shuffle bag cache in memory per session
const recentIndicesMap = new Map<string, number[]>();

function pickNonRepeatingIndex(key: string, length: number): number {
  if (length <= 1) return 0;
  const history = recentIndicesMap.get(key) ?? [];
  const candidates: number[] = [];
  const blockCount = Math.min(history.length, Math.max(1, length - 1));
  const blocked = new Set(history.slice(-blockCount));

  for (let i = 0; i < length; i += 1) {
    if (!blocked.has(i)) candidates.push(i);
  }
  const pool = candidates.length > 0 ? candidates : Array.from({ length }, (_, i) => i);
  const chosen = pool[Math.floor(Math.random() * pool.length)];
  const nextHistory = [...history, chosen].slice(-Math.max(2, Math.floor(length * 0.7)));
  recentIndicesMap.set(key, nextHistory);
  return chosen;
}

export function generateWordsText(
  language: Language,
  difficulty: Difficulty,
  wordCount = 24,
): string {
  const bank = WORDS_BANK[language][difficulty];
  const bag = [...bank];
  // Fisher-Yates shuffle so words never repeat back-to-back
  for (let i = bag.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }

  const chosen: string[] = [];
  let idx = 0;
  while (chosen.length < wordCount) {
    if (idx >= bag.length) {
      idx = 0;
      for (let i = bag.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [bag[i], bag[j]] = [bag[j], bag[i]];
      }
    }
    const candidate = bag[idx];
    if (chosen[chosen.length - 1] !== candidate) {
      chosen.push(candidate);
    }
    idx += 1;
  }
  return chosen.join(' ');
}

export function generatePrompt(
  mode: GameMode,
  language: Language,
  difficulty: Difficulty,
): string {
  if (mode === 'letters') {
    const list = LETTERS_BANK[language][difficulty];
    const index = pickNonRepeatingIndex(`letters:${language}:${difficulty}`, list.length);
    return list[index];
  }

  if (mode === 'words') {
    const count = difficulty === 'easy' ? 18 : difficulty === 'medium' ? 24 : 28;
    return generateWordsText(language, difficulty, count);
  }

  if (mode === 'sentences') {
    const list = SENTENCES_BANK[language][difficulty];
    const first = pickNonRepeatingIndex(`sent:${language}:${difficulty}`, list.length);
    if (difficulty === 'easy') {
      return list[first];
    }
    const second = pickNonRepeatingIndex(`sent:${language}:${difficulty}`, list.length);
    return second !== first ? `${list[first]} ${list[second]}` : list[first];
  }

  if (mode === 'timed') {
    // Rich continuous stream for timed competition
    return generateWordsText(language, difficulty, 70);
  }

  return SENTENCES_BANK[language][difficulty][0];
}

export function getDailyChallengePrompt(dateStr: string, language: Language): {
  title: string;
  prompt: string;
  difficulty: Difficulty;
  targetWpm: number;
} {
  let hash = 0;
  for (let i = 0; i < dateStr.length; i += 1) {
    hash = (hash * 31 + dateStr.charCodeAt(i)) >>> 0;
  }
  const sentences = [
    ...SENTENCES_BANK[language].medium,
    ...SENTENCES_BANK[language].hard,
  ];
  const idxA = hash % sentences.length;
  const idxB = (hash + 3) % sentences.length;
  const prompt =
    idxA === idxB ? sentences[idxA] : `${sentences[idxA]} ${sentences[idxB]}`;

  return {
    title: `Kundalik mashq · ${dateStr}`,
    prompt,
    difficulty: 'medium',
    targetWpm: 45,
  };
}

export function computeTypingMetrics(params: {
  target: string;
  typed: string;
  elapsedMs: number;
  totalKeystrokes: number;
  errorKeystrokes: number;
}) {
  const { target, typed, elapsedMs, totalKeystrokes, errorKeystrokes } = params;
  const len = Math.min(typed.length, target.length);
  let correctChars = 0;
  let activeErrors = 0;

  for (let i = 0; i < len; i += 1) {
    if (charsMatch(target[i], typed[i])) {
      correctChars += 1;
    } else {
      activeErrors += 1;
    }
  }

  const minutes = Math.max(elapsedMs / 60000, 1 / 60); // avoid extreme spike in first 1 second
  const effectiveMinutes = elapsedMs >= 1000 ? elapsedMs / 60000 : minutes;

  const wpm = elapsedMs < 400 ? 0 : Math.round(correctChars / 5 / effectiveMinutes);
  const rawWpm =
    elapsedMs < 400 ? 0 : Math.round(totalKeystrokes / 5 / effectiveMinutes);
  const cpm = elapsedMs < 400 ? 0 : Math.round(correctChars / effectiveMinutes);

  const accuracy =
    totalKeystrokes > 0
      ? Math.max(
          0,
          Math.min(
            100,
            Math.round(((totalKeystrokes - errorKeystrokes) / totalKeystrokes) * 100),
          ),
        )
      : 100;

  return {
    correctChars,
    activeErrors,
    wpm,
    rawWpm,
    cpm,
    accuracy,
    elapsedSec: Math.round(elapsedMs / 100) / 10,
  };
}
