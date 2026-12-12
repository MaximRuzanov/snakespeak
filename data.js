/* data.js — учебная программа SnakeSpeak (A0 → A1 → A2 → B1) + адаптивный банк теста уровня */
window.LQ_DATA = (function () {
  'use strict';

  var LEVELS = [
    { id: 'A0', name: 'A0 · С нуля', desc: 'Алфавит звуков, приветствия, базовые слова и фразы' },
    { id: 'A1', name: 'A1 · Базовый', desc: 'Повседневная речь, Present Simple, еда, город и время' },
    { id: 'A2', name: 'A2 · Разговорный', desc: 'Прошедшее и будущее время, поездки, работа и планы' },
    { id: 'B1', name: 'B1 · Уверенный', desc: 'Present Perfect, условные фразы, IT и свободное общение' }
  ];

  var UNITS = [
    /* ===================== A0 ===================== */
    {
      id: 'a0-1', level: 'A0', icon: '👋', title: 'Приветствия и знакомство',
      subtitle: 'Hello, I am, Nice to meet you',
      guide: [
        '<b>I am (I’m)</b> — «Я есть». В английском глагол-связка нужен всегда: <i>I am Max</i> (не просто «I Max»).',
        '<b>Hello / Hi</b> — привет; <b>Good morning</b> — доброе утро; <b>Bye / See you</b> — пока / увидимся.',
        '<b>Nice to meet you</b> — приятно познакомиться; <b>Thank you / Thanks</b> — спасибо.'
      ],
      words: [
        { en: 'Hello', ru: 'Привет / Здравствуйте', tr: '[хэˈлоу]' },
        { en: 'Good morning', ru: 'Доброе утро', tr: '[гуд ˈмоːниŋ]' },
        { en: 'My name is', ru: 'Меня зовут', tr: '[май нэйм из]' },
        { en: 'Nice to meet you', ru: 'Приятно познакомиться', tr: '[найс ту миːт ю]' },
        { en: 'Thank you', ru: 'Спасибо', tr: '[θэŋк ю]' },
        { en: 'See you', ru: 'Увидимся', tr: '[сиː ю]' }
      ],
      lessons: [
        { type: 'choice', prompt: 'Как сказать «Доброе утро»?', speak: 'Good morning', options: ['Good morning', 'Good night', 'See you', 'Thank you'], answer: 'Good morning', explain: 'Good morning — доброе утро; Good night — спокойной ночи.' },
        { type: 'pairs', prompt: 'Соедините пары слов', pairs: [['Hello', 'Привет'], ['Thank you', 'Спасибо'], ['Please', 'Пожалуйста'], ['Bye', 'Пока']] },
        { type: 'tiles', prompt: 'Соберите фразу: «Меня зовут Алекс»', target: 'My name is Alex', bank: ['My', 'name', 'is', 'Alex', 'you', 'am'], speak: 'My name is Alex', explain: 'My name is ... — стандартная формула знакомства.' },
        { type: 'listen', prompt: 'Послушайте и выберите, что прозвучало', speak: 'Nice to meet you', options: ['Nice to meet you', 'How are you', 'Good evening', 'See you tomorrow'], answer: 'Nice to meet you', explain: 'Nice to meet you — приятно познакомиться.' },
        { type: 'choice', prompt: 'Выберите правильный вариант: «Я из России»', options: ['I am from Russia', 'I from Russia', 'Me is Russia', 'I are from Russia'], answer: 'I am from Russia', explain: 'С местоимением I всегда используется форма глагола am (I am).' },
        { type: 'tiles', prompt: 'Переведите на английский: «Как дела?»', target: 'How are you', bank: ['How', 'are', 'you', 'is', 'name'], speak: 'How are you', explain: 'С you всегда используется форма are: How are you?' },
        { type: 'listen', prompt: 'Послушайте и соберите услышанную фразу', speak: 'I am fine thank you', mode: 'tiles', target: 'I am fine thank you', bank: ['I', 'am', 'fine', 'thank', 'you', 'bad'], explain: 'I am fine, thank you — у меня всё хорошо, спасибо.' },
        { type: 'choice', prompt: 'Что означает «See you soon»?', speak: 'See you soon', options: ['Скоро увидимся', 'Доброе утро', 'Меня зовут', 'Извините'], answer: 'Скоро увидимся', explain: 'Soon — скоро. See you soon — скоро увидимся.' }
      ]
    },
    {
      id: 'a0-2', level: 'A0', icon: '🔢', title: 'Числа, цвета и вещи',
      subtitle: 'a / an, one–ten, базовые предметы',
      guide: [
        '<b>Артикль a / an</b> ставится перед одним предметом: <b>a book</b> (перед согласным звуком), <b>an apple</b> (перед гласным звуком).',
        '<b>This is ...</b> — «Это ...» (близкий предмет): <i>This is a red cup</i>.',
        'Прилагательное всегда стоит <b>перед</b> существительным: <i>a blue pen</i> (синяя ручка).'
      ],
      words: [
        { en: 'a book', ru: 'книга', tr: '[э бук]' },
        { en: 'an apple', ru: 'яблоко', tr: '[эн ˈэпл]' },
        { en: 'water', ru: 'вода', tr: '[ˈвоːтэ]' },
        { en: 'a phone', ru: 'телефон', tr: '[э фоун]' },
        { en: 'green', ru: 'зелёный', tr: '[гриːн]' },
        { en: 'blue', ru: 'синий', tr: '[блуː]' }
      ],
      lessons: [
        { type: 'choice', prompt: 'Выберите верный артикль: «___ apple»', options: ['an apple', 'a apple', 'am apple', 'is apple'], answer: 'an apple', explain: 'Перед гласным звуком (apple) ставим артикль an.' },
        { type: 'pairs', prompt: 'Соедините цвета и предметы', pairs: [['Red', 'Красный'], ['Blue', 'Синий'], ['Book', 'Книга'], ['Water', 'Вода']] },
        { type: 'tiles', prompt: 'Соберите фразу: «Это новая книга»', target: 'This is a new book', bank: ['This', 'is', 'a', 'new', 'book', 'an'], speak: 'This is a new book', explain: 'This is a + прилагательное + существительное.' },
        { type: 'listen', prompt: 'Послушайте и выберите перевод', speak: 'Three green apples', options: ['Три зелёных яблока', 'Две синие книги', 'Пять красных чашек', 'Одно яблоко'], answer: 'Три зелёных яблока', explain: 'Three (три) green (зелёных) apples (яблока).' },
        { type: 'choice', prompt: 'Как сказать «Мой телефон»?', options: ['My phone', 'I phone', 'Me phone', 'Phone my'], answer: 'My phone', explain: 'Притяжательное местоимение my (мой) ставится перед существительным.' },
        { type: 'tiles', prompt: 'Соберите фразу: «У меня есть вода»', target: 'I have water', bank: ['I', 'have', 'water', 'am', 'a'], speak: 'I have water', explain: 'I have — у меня есть. Перед неисчисляемой водой артикль a не нужен.' },
        { type: 'choice', prompt: 'Какое число идёт после seven?', options: ['eight', 'six', 'nine', 'ten'], answer: 'eight', explain: 'Счёт: six (6), seven (7), eight (8), nine (9), ten (10).' },
        { type: 'tiles', prompt: 'Соберите фразу: «Это синяя чашка»', target: 'It is a blue cup', bank: ['It', 'is', 'a', 'blue', 'cup', 'red'], speak: 'It is a blue cup', explain: 'It is a ... — это (о предмете).' }
      ]
    },
    {
      id: 'a0-3', level: 'A0', icon: '🏡', title: 'Семья и дом',
      subtitle: 'he / she / we, глагол to be',
      guide: [
        'Формы глагола <b>to be</b>: <b>I am</b>, <b>he / she / it is</b>, <b>you / we / they are</b>.',
        'Для вопроса просто вынесите глагол вперёд: <i>He is at home → Is he at home?</i>',
        '<b>at home</b> — дома (без артикля).'
      ],
      words: [
        { en: 'family', ru: 'семья', tr: '[ˈфэмэли]' },
        { en: 'mother', ru: 'мама', tr: '[ˈмаðэ]' },
        { en: 'brother', ru: 'брат', tr: '[ˈбраðэ]' },
        { en: 'at home', ru: 'дома', tr: '[эт хоум]' },
        { en: 'friend', ru: 'друг', tr: '[фрэнд]' },
        { en: 'happy', ru: 'счастливый / довольный', tr: '[ˈхэпи]' }
      ],
      lessons: [
        { type: 'choice', prompt: 'Заполните пропуск: «She ___ my sister»', options: ['is', 'am', 'are', 'be'], answer: 'is', explain: 'С he / she / it всегда используется форма is.' },
        { type: 'pairs', prompt: 'Соедините слова о семье', pairs: [['Mother', 'Мама'], ['Father', 'Папа'], ['Friend', 'Друг'], ['Home', 'Дом']] },
        { type: 'tiles', prompt: 'Соберите фразу: «Мы сейчас дома»', target: 'We are at home now', bank: ['We', 'are', 'at', 'home', 'now', 'is'], speak: 'We are at home now', explain: 'We are at home now — с we используется форма are.' },
        { type: 'listen', prompt: 'Послушайте и выберите верный перевод', speak: 'My brother is very happy', options: ['Мой брат очень счастлив', 'Моя мама на работе', 'Мой друг в школе', 'Мой брат устал'], answer: 'Мой брат очень счастлив', explain: 'My brother is very happy.' },
        { type: 'choice', prompt: 'Как правильно спросить «Они дома?»', options: ['Are they at home?', 'Is they at home?', 'They are at home?', 'Am they at home?'], answer: 'Are they at home?', explain: 'В вопросе форма are выносится перед подлежащим they.' },
        { type: 'tiles', prompt: 'Соберите фразу: «Он мой лучший друг»', target: 'He is my best friend', bank: ['He', 'is', 'my', 'best', 'friend', 'are'], speak: 'He is my best friend', explain: 'Best friend — лучший друг.' },
        { type: 'choice', prompt: 'Выберите верную пару местоимение + глагол', options: ['They are', 'He are', 'We is', 'I is'], answer: 'They are', explain: 'They are — единственно верная связка.' },
        { type: 'tiles', prompt: 'Соберите фразу: «Это моя семья»', target: 'This is my family', bank: ['This', 'is', 'my', 'family', 'are'], speak: 'This is my family', explain: 'This is my family.' }
      ]
    },

    /* ===================== A1 ===================== */
    {
      id: 'a1-1', level: 'A1', icon: '☕', title: 'Кафе и еда',
      subtitle: 'I would like, Present Simple, заказы',
      guide: [
        '<b>I would like ... (I’d like)</b> — вежливое «Я бы хотел(а)...», лучший способ сделать заказ в кафе.',
        'В <b>Present Simple</b> к глаголу с <b>he / she / it</b> добавляется окончание <b>-s</b>: <i>I drink coffee, she drinks tea</i>.',
        '<b>How much is it?</b> — «Сколько это стоит?»'
      ],
      words: [
        { en: 'coffee', ru: 'кофе', tr: '[ˈкофи]' },
        { en: 'breakfast', ru: 'завтрак', tr: '[ˈбрэкфэст]' },
        { en: 'I would like', ru: 'я бы хотел(а)', tr: '[ай вуд лайк]' },
        { en: 'the bill', ru: 'счёт', tr: '[ðэ бил]' },
        { en: 'delicious', ru: 'вкусный', tr: '[диˈлишэс]' },
        { en: 'without sugar', ru: 'без сахара', tr: '[виˈðаут ˈшугэ]' }
      ],
      lessons: [
        { type: 'choice', prompt: 'Как вежливо заказать кофе в кафе?', options: ['I would like a coffee, please', 'Give coffee me', 'I wanting coffee', 'Coffee I am'], answer: 'I would like a coffee, please', explain: 'I would like ... please — вежливая стандартная фраза заказа.' },
        { type: 'pairs', prompt: 'Соедините слова по теме «Еда»', pairs: [['Breakfast', 'Завтрак'], ['Sugar', 'Сахар'], ['The bill', 'Счёт'], ['Delicious', 'Вкусный']] },
        { type: 'tiles', prompt: 'Соберите фразу: «Она пьёт чай без сахара»', target: 'She drinks tea without sugar', bank: ['She', 'drinks', 'tea', 'without', 'sugar', 'drink'], speak: 'She drinks tea without sugar', explain: 'С местоимением she глагол получает окончание -s: drinks.' },
        { type: 'listen', prompt: 'Послушайте и выберите, что попросил гость', speak: 'Can I have the bill please', options: ['Попросил счёт', 'Заказал завтрак', 'Спросил дорогу', 'Попросил воду'], answer: 'Попросил счёт', explain: 'Can I have the bill, please? — Можно счёт, пожалуйста?' },
        { type: 'choice', prompt: 'Как спросить «Сколько это стоит?»', options: ['How much is it?', 'How many is it?', 'What price are it?', 'How cost it?'], answer: 'How much is it?', explain: 'О цене всегда спрашивают How much is it?' },
        { type: 'tiles', prompt: 'Соберите фразу: «Я не ем мясо»', target: 'I do not eat meat', bank: ['I', 'do', 'not', 'eat', 'meat', 'am'], speak: 'I do not eat meat', explain: 'Отрицание в Present Simple с I строится через do not (don’t).' },
        { type: 'choice', prompt: 'Заполните пропуск: «He ___ coffee every morning»', options: ['drinks', 'drink', 'drinking', 'is drink'], answer: 'drinks', explain: 'Регулярное действие с he → Present Simple с окончанием -s (drinks).' },
        { type: 'tiles', prompt: 'Соберите фразу: «Этот суп очень вкусный»', target: 'This soup is very delicious', bank: ['This', 'soup', 'is', 'very', 'delicious', 'are'], speak: 'This soup is very delicious', explain: 'Soup — единственное число, поэтому is.' }
      ]
    },
    {
      id: 'a1-2', level: 'A1', icon: '⏰', title: 'Распорядок дня и время',
      subtitle: 'Do / Does, предлоги at / in / on',
      guide: [
        'Предлоги времени: <b>at</b> + точное время (<i>at 7 o’clock</i>), <b>on</b> + день недели (<i>on Monday</i>), <b>in</b> + часть дня (<i>in the morning</i>).',
        'Вопросы в Present Simple: <b>Do</b> с I/you/we/they, <b>Does</b> с he/she/it (и тогда у основного глагола <b>-s</b> исчезает: <i>Does he work?</i>).'
      ],
      words: [
        { en: 'wake up', ru: 'просыпаться', tr: '[вэйк ап]' },
        { en: 'every day', ru: 'каждый день', tr: '[ˈэври дэй]' },
        { en: 'on Monday', ru: 'в понедельник', tr: '[он ˈмандэй]' },
        { en: 'in the evening', ru: 'вечером', tr: '[ин ðи ˈиːвниŋ]' },
        { en: 'work', ru: 'работать / работа', tr: '[вёːк]' },
        { en: 'usually', ru: 'обычно', tr: '[ˈюːжуэли]' }
      ],
      lessons: [
        { type: 'choice', prompt: 'Выберите правильный предлог: «I wake up ___ 7 o’clock»', options: ['at', 'in', 'on', 'to'], answer: 'at', explain: 'С точным временем всегда используется предлог at.' },
        { type: 'pairs', prompt: 'Соедините выражения времени', pairs: [['Every day', 'Каждый день'], ['On Monday', 'В понедельник'], ['In the evening', 'Вечером'], ['Usually', 'Обычно']] },
        { type: 'tiles', prompt: 'Соберите вопрос: «Ты работаешь по субботам?»', target: 'Do you work on Saturdays', bank: ['Do', 'you', 'work', 'on', 'Saturdays', 'Does'], speak: 'Do you work on Saturdays', explain: 'С you нужен вспомогательный глагол Do, а с днями недели — on.' },
        { type: 'listen', prompt: 'Послушайте и выберите верное утверждение', speak: 'He usually reads in the evening', options: ['Он обычно читает вечером', 'Он всегда бегает утром', 'Он работает ночью', 'Он спит днём'], answer: 'Он обычно читает вечером', explain: 'He usually reads in the evening.' },
        { type: 'choice', prompt: 'Выберите грамматически верный вопрос', options: ['Does she live here?', 'Does she lives here?', 'Do she live here?', 'Is she live here?'], answer: 'Does she live here?', explain: 'После Does основной глагол стоит в начальной форме без -s (live).' },
        { type: 'tiles', prompt: 'Соберите фразу: «Я учу английский каждый день»', target: 'I study English every day', bank: ['I', 'study', 'English', 'every', 'day', 'studies'], speak: 'I study English every day', explain: 'С I глагол study без окончания -s.' },
        { type: 'choice', prompt: 'Какой предлог нужен с «Friday»?', options: ['on Friday', 'in Friday', 'at Friday', 'by Friday'], answer: 'on Friday', explain: 'С днями недели всегда используется предлог on.' },
        { type: 'tiles', prompt: 'Соберите фразу: «Она не работает вечером»', target: 'She does not work in the evening', bank: ['She', 'does', 'not', 'work', 'in', 'the', 'evening'], speak: 'She does not work in the evening', explain: 'Отрицание с she → does not + глагол без -s.' }
      ]
    },
    {
      id: 'a1-3', level: 'A1', icon: '🗺️', title: 'Город и навигация',
      subtitle: 'There is / There are, где находится',
      guide: [
        '<b>There is</b> — «там есть / имеется» (один предмет), <b>There are</b> — несколько предметов: <i>There is a park near here</i>.',
        '<b>Excuse me, where is ...?</b> — «Извините, где находится...?»',
        '<b>Turn left / Turn right / Go straight</b> — поверните налево / направо / идите прямо.'
      ],
      words: [
        { en: 'near here', ru: 'рядом / поблизости', tr: '[ниэ хиэ]' },
        { en: 'turn left', ru: 'повернуть налево', tr: '[тёːн лэфт]' },
        { en: 'go straight', ru: 'идти прямо', tr: '[гоу стрэйт]' },
        { en: 'station', ru: 'станция / вокзал', tr: '[ˈстэйшн]' },
        { en: 'street', ru: 'улица', tr: '[стриːт]' },
        { en: 'between', ru: 'между', tr: '[биˈтвиːн]' }
      ],
      lessons: [
        { type: 'choice', prompt: 'Заполните пропуск: «___ two cafes on this street»', options: ['There are', 'There is', 'It is', 'They is'], answer: 'There are', explain: 'Two cafes — множественное число, поэтому There are.' },
        { type: 'pairs', prompt: 'Соедините направления', pairs: [['Turn left', 'Налево'], ['Turn right', 'Направо'], ['Go straight', 'Идите прямо'], ['Near here', 'Рядом']] },
        { type: 'tiles', prompt: 'Соберите вопрос: «Извините, где станция?»', target: 'Excuse me where is the station', bank: ['Excuse', 'me', 'where', 'is', 'the', 'station', 'are'], speak: 'Excuse me where is the station', explain: 'Excuse me, where is the ...? — вежливый способ спросить дорогу.' },
        { type: 'listen', prompt: 'Послушайте и выберите, куда идти', speak: 'Go straight and turn right', options: ['Прямо и направо', 'Налево и назад', 'Только налево', 'Остановиться у парка'], answer: 'Прямо и направо', explain: 'Go straight (идите прямо) and turn right (и поверните направо).' },
        { type: 'choice', prompt: 'Что означает «The bank is between the cafe and the park»?', options: ['Банк между кафе и парком', 'Банк напротив парка', 'Банк за кафе', 'Кафе внутри банка'], answer: 'Банк между кафе и парком', explain: 'Between A and B — между A и B.' },
        { type: 'tiles', prompt: 'Соберите фразу: «Здесь рядом есть аптека»', target: 'There is a pharmacy near here', bank: ['There', 'is', 'a', 'pharmacy', 'near', 'here', 'are'], speak: 'There is a pharmacy near here', explain: 'Один объект (a pharmacy) → There is.' },
        { type: 'choice', prompt: 'Как сказать «напротив отеля»?', options: ['opposite the hotel', 'under the hotel', 'into the hotel', 'from the hotel'], answer: 'opposite the hotel', explain: 'Opposite — напротив.' },
        { type: 'tiles', prompt: 'Соберите фразу: «Станция находится на этой улице»', target: 'The station is on this street', bank: ['The', 'station', 'is', 'on', 'this', 'street'], speak: 'The station is on this street', explain: 'С улицей используется предлог on (on this street).' }
      ]
    },

    /* ===================== A2 ===================== */
    {
      id: 'a2-1', level: 'A2', icon: '✈️', title: 'Путешествия и Past Simple',
      subtitle: 'Прошедшее время: -ed, went, saw, did',
      guide: [
        'В <b>Past Simple</b> правильные глаголы получают <b>-ed</b> (<i>visited, booked</i>), а неправильные меняют форму (<i>go → went, see → saw, buy → bought</i>).',
        'Вопросы и отрицания строятся через <b>did / didn’t</b> + начальная форма глагола: <i>Did you visit Rome? I didn’t go</i>.'
      ],
      words: [
        { en: 'flight', ru: 'рейс / перелёт', tr: '[флайт]' },
        { en: 'luggage', ru: 'багаж', tr: '[ˈлагидж]' },
        { en: 'went', ru: 'поехал / пошёл (от go)', tr: '[вэнт]' },
        { en: 'booked', ru: 'забронировал', tr: '[букт]' },
        { en: 'last week', ru: 'на прошлой неделе', tr: '[лаːст виːк]' },
        { en: 'boarding pass', ru: 'посадочный талон', tr: '[ˈбоːдиŋ паːс]' }
      ],
      lessons: [
        { type: 'choice', prompt: 'Поставьте глагол go в прошедшее время: «Yesterday we ___ to the airport»', options: ['went', 'goed', 'go', 'going'], answer: 'went', explain: 'Go — неправильный глагол: go → went.' },
        { type: 'pairs', prompt: 'Соедините пары глаголов и слов', pairs: [['go → went', 'пошёл'], ['see → saw', 'увидел'], ['luggage', 'багаж'], ['flight', 'рейс']] },
        { type: 'tiles', prompt: 'Соберите фразу: «Я забронировал отель вчера»', target: 'I booked a hotel yesterday', bank: ['I', 'booked', 'a', 'hotel', 'yesterday', 'book'], speak: 'I booked a hotel yesterday', explain: 'Yesterday указывает на Past Simple → booked.' },
        { type: 'listen', prompt: 'Послушайте и выберите верный перевод', speak: 'Did you enjoy your trip', options: ['Тебе понравилась поездка?', 'Когда твой рейс?', 'Где твой багаж?', 'Ты купил билет?'], answer: 'Тебе понравилась поездка?', explain: 'Did you enjoy your trip? — Тебе понравилась поездка?' },
        { type: 'type', prompt: 'Переведите на английский: «Я не видел его вчера»', hint: 'Используйте didn’t see', answers: ['I did not see him yesterday', "I didn't see him yesterday"], explain: 'После did not (didn’t) глагол возвращается в начальную форму see (не saw).' },
        { type: 'choice', prompt: 'Выберите правильный вопрос в прошедшем времени', options: ['Where did you stay?', 'Where did you stayed?', 'Where you stayed?', 'Where were you stay?'], answer: 'Where did you stay?', explain: 'Did уже показывает прошедшее время, поэтому stay без -ed.' },
        { type: 'tiles', prompt: 'Соберите фразу: «Наш рейс прибыл вовремя»', target: 'Our flight arrived on time', bank: ['Our', 'flight', 'arrived', 'on', 'time', 'arrive'], speak: 'Our flight arrived on time', explain: 'On time — вовремя, без опоздания.' },
        { type: 'type', prompt: 'Впишите форму Past Simple глагола buy: «She ___ two tickets»', hint: 'Неправильный глагол buy → ...', answers: ['bought', 'She bought two tickets'], explain: 'Buy → bought (купила).' }
      ]
    },
    {
      id: 'a2-2', level: 'A2', icon: '📅', title: 'Планы и будущее время',
      subtitle: 'will vs be going to, сравнения',
      guide: [
        '<b>be going to</b> — заранее принятый план или намерение: <i>I’m going to learn English</i>.',
        '<b>will</b> — спонтанное решение в момент речи или прогноз: <i>I’ll call you later</i>.',
        'Сравнение: короткие прилагательные + <b>-er</b> (<i>faster</i>), длинные — <b>more + прил.</b> (<i>more useful</i>).'
      ],
      words: [
        { en: 'tomorrow', ru: 'завтра', tr: '[туˈмороу]' },
        { en: 'going to', ru: 'собираться (сделать)', tr: '[ˈгоуиŋ ту]' },
        { en: 'meeting', ru: 'встреча / созвон', tr: '[ˈмиːтиŋ]' },
        { en: 'faster', ru: 'быстрее', tr: '[ˈфаːстэ]' },
        { en: 'better', ru: 'лучше', tr: '[ˈбэтэ]' },
        { en: 'next month', ru: 'в следующем месяце', tr: '[нэкст манθ]' }
      ],
      lessons: [
        { type: 'choice', prompt: 'Вы запланировали поездку заранее. Как сказать правильно?', options: ['I am going to visit Kazan next month', 'I going visit Kazan next month', 'I am go to visit Kazan', 'I visited Kazan next month'], answer: 'I am going to visit Kazan next month', explain: 'Для готового плана используется am/is/are + going to + глагол.' },
        { type: 'pairs', prompt: 'Соедините степени сравнения', pairs: [['good → better', 'лучше'], ['fast → faster', 'быстрее'], ['next month', 'в след. месяце'], ['meeting', 'встреча']] },
        { type: 'tiles', prompt: 'Соберите фразу: «Я позвоню тебе позже»', target: 'I will call you later', bank: ['I', 'will', 'call', 'you', 'later', 'calling'], speak: 'I will call you later', explain: 'Спонтанное обещание в момент речи → will + глагол.' },
        { type: 'listen', prompt: 'Послушайте и выберите смысл фразы', speak: 'This laptop is faster than my old one', options: ['Этот ноутбук быстрее старого', 'Этот ноутбук тяжелее старого', 'Этот ноутбук сломался', 'Я продал старый ноутбук'], answer: 'Этот ноутбук быстрее старого', explain: 'Faster than — быстрее, чем.' },
        { type: 'type', prompt: 'Переведите: «Завтра мы собираемся работать из дома»', hint: 'We are going to work...', answers: ['We are going to work from home tomorrow', "We're going to work from home tomorrow", 'Tomorrow we are going to work from home'], explain: 'We are going to work from home tomorrow.' },
        { type: 'choice', prompt: 'Выберите верную сравнительную форму от «interesting»', options: ['more interesting', 'interestinger', 'most interesting', 'more interestinger'], answer: 'more interesting', explain: 'Длинные прилагательные образуют сравнение через more.' },
        { type: 'tiles', prompt: 'Соберите вопрос: «Во сколько начнётся встреча?»', target: 'What time will the meeting start', bank: ['What', 'time', 'will', 'the', 'meeting', 'start'], speak: 'What time will the meeting start', explain: 'В вопросе will ставится перед подлежащим the meeting.' },
        { type: 'type', prompt: 'Впишите сравнительную форму от good: «Today is ___ than yesterday»', hint: 'Исключение: good → ...', answers: ['better', 'Today is better than yesterday'], explain: 'Good → better (лучше) → the best (лучший).' }
      ]
    },
    {
      id: 'a2-3', level: 'A2', icon: '💼', title: 'Работа, письма и просьбы',
      subtitle: 'Could you, should, have to',
      guide: [
        '<b>Could you ...?</b> — вежливая деловая просьба: <i>Could you send me the file?</i>',
        '<b>should</b> — совет («следует / стоит»): <i>You should check this setting</i>.',
        '<b>have to</b> — необходимость по обстоятельствам («приходится / нужно»): <i>I have to finish this report today</i>.'
      ],
      words: [
        { en: 'deadline', ru: 'срок сдачи / дедлайн', tr: '[ˈдэдлайн]' },
        { en: 'report', ru: 'отчёт', tr: '[риˈпоːт]' },
        { en: 'schedule', ru: 'расписание', tr: '[ˈшэдьюːл]' },
        { en: 'Could you', ru: 'не могли бы Вы', tr: '[куд ю]' },
        { en: 'have to', ru: 'вынужден / нужно', tr: '[хэв ту]' },
        { en: 'colleague', ru: 'коллега', tr: '[ˈколиːг]' }
      ],
      lessons: [
        { type: 'choice', prompt: 'Как вежливо попросить коллегу прислать файл?', options: ['Could you send me the file, please?', 'Send file me now', 'Should you sending the file?', 'You must to send file'], answer: 'Could you send me the file, please?', explain: 'Could you + глагол — вежливый стандарт в рабочей переписке.' },
        { type: 'pairs', prompt: 'Соедините рабочую лексику', pairs: [['Deadline', 'Срок сдачи'], ['Report', 'Отчёт'], ['Schedule', 'Расписание'], ['Colleague', 'Коллега']] },
        { type: 'tiles', prompt: 'Соберите фразу: «Мне нужно закончить отчёт сегодня»', target: 'I have to finish the report today', bank: ['I', 'have', 'to', 'finish', 'the', 'report', 'today'], speak: 'I have to finish the report today', explain: 'Have to + глагол выражает рабочую необходимость.' },
        { type: 'listen', prompt: 'Послушайте и выберите суть совета', speak: 'You should back up your files every week', options: ['Стоит делать резервные копии каждую неделю', 'Нужно удалить все старые файлы', 'Не открывайте почту по выходным', 'Поменяйте ноутбук'], answer: 'Стоит делать резервные копии каждую неделю', explain: 'Back up — делать резервную копию; should — дружеский совет.' },
        { type: 'type', prompt: 'Переведите: «Не могли бы Вы повторить это?»', hint: 'Could you repeat...', answers: ['Could you repeat that', 'Could you repeat it', 'Could you please repeat that'], explain: 'Could you repeat that? — очень полезная фраза на созвонах.' },
        { type: 'choice', prompt: 'Выберите верную форму: «He ___ check the schedule»', options: ['has to', 'have to', 'having to', 'must to'], answer: 'has to', explain: 'С he / she / it используется has to (а после must частица to не ставится).' },
        { type: 'tiles', prompt: 'Соберите фразу: «Мы должны соблюдать дедлайн»', target: 'We must meet the deadline', bank: ['We', 'must', 'meet', 'the', 'deadline', 'to'], speak: 'We must meet the deadline', explain: 'Meet the deadline — уложиться в срок.' },
        { type: 'type', prompt: 'Впишите модальный глагол совета: «You ___ test it before release»', hint: 'следует / стоит (6 букв)', answers: ['should', 'You should test it before release'], explain: 'Should выражает рекомендацию или совет.' }
      ]
    },

    /* ===================== B1 ===================== */
    {
      id: 'b1-1', level: 'B1', icon: '🏆', title: 'Опыт и Present Perfect',
      subtitle: 'have/has + V3, already, yet, since, for',
      guide: [
        '<b>Present Perfect (have/has + 3-я форма)</b> связывает прошлое с результатом сейчас: <i>I have already finished the task</i>.',
        '<b>for</b> + длительность (<i>for three years</i>), <b>since</b> + точка старта (<i>since 2024</i>).',
        '<b>already</b> — уже (в утверждении), <b>yet</b> — ещё/уже (в отрицании и вопросе в конце фразы).'
      ],
      words: [
        { en: 'already', ru: 'уже', tr: '[оːлˈрэди]' },
        { en: 'not yet', ru: 'ещё нет', tr: '[нот йэт]' },
        { en: 'experience', ru: 'опыт', tr: '[икˈспиэриэнс]' },
        { en: 'since', ru: 'с (какого-то момента)', tr: '[синс]' },
        { en: 'improve', ru: 'улучшать', tr: '[имˈпруːв]' },
        { en: 'recently', ru: 'недавно', tr: '[ˈриːснтли]' }
      ],
      lessons: [
        { type: 'choice', prompt: 'Заполните пропуск: «I have lived here ___ 2022»', options: ['since', 'for', 'from', 'during'], answer: 'since', explain: 'С точкой отсчёта (2022) в Present Perfect используется since.' },
        { type: 'pairs', prompt: 'Соедините маркеры Present Perfect', pairs: [['Already', 'Уже'], ['Recently', 'Недавно'], ['Experience', 'Опыт'], ['Improve', 'Улучшать']] },
        { type: 'tiles', prompt: 'Соберите фразу: «Я уже отправил обновление»', target: 'I have already sent the update', bank: ['I', 'have', 'already', 'sent', 'the', 'update', 'send'], speak: 'I have already sent the update', explain: 'Send → sent (3-я форма); already ставится между have и sent.' },
        { type: 'listen', prompt: 'Послушайте и выберите верное понимание', speak: 'She has not replied to my message yet', options: ['Она ещё не ответила на сообщение', 'Она только что ответила', 'Она удалила сообщение', 'Она позвонит завтра'], answer: 'Она ещё не ответила на сообщение', explain: 'Has not replied ... yet — ещё не ответила.' },
        { type: 'type', prompt: 'Переведите: «Ты когда-нибудь был в Лондоне?»', hint: 'Have you ever been...', answers: ['Have you ever been to London'], explain: 'Об опыте спрашивают через Have you ever been to ...?' },
        { type: 'choice', prompt: 'Выберите верный вариант: «We have worked together ___ five months»', options: ['for', 'since', 'ago', 'until'], answer: 'for', explain: 'Для периода длительности (five months) нужен предлог for.' },
        { type: 'tiles', prompt: 'Соберите фразу: «Он значительно улучшил свой английский»', target: 'He has greatly improved his English', bank: ['He', 'has', 'greatly', 'improved', 'his', 'English', 'have'], speak: 'He has greatly improved his English', explain: 'С he используется has + V3 (improved).' },
        { type: 'type', prompt: 'Впишите 3-ю форму глагола write: «I have ___ a new guide»', hint: 'write → wrote → ...', answers: ['written', 'I have written a new guide'], explain: 'Write → wrote → written.' }
      ]
    },
    {
      id: 'b1-2', level: 'B1', icon: '🔐', title: 'IT, технологии и безопасность',
      subtitle: 'Условные предложения (1st & 2nd Conditional)',
      guide: [
        '<b>1-й тип условия (реальная ситуация):</b> If + Present Simple, will + глагол. <i>If you use 2FA, your account will be safer.</i>',
        '<b>2-й тип условия (воображаемая ситуация):</b> If + Past Simple, would + глагол. <i>If I had more time, I would build an app.</i>',
        'После <b>If</b> в русском есть «будет», но в английском <b>will не ставится</b>!'
      ],
      words: [
        { en: 'password', ru: 'пароль', tr: '[ˈпаːсвёːд]' },
        { en: 'update', ru: 'обновление / обновить', tr: '[апˈдэйт]' },
        { en: 'reliable', ru: 'надёжный', tr: '[риˈлайэбл]' },
        { en: 'vulnerability', ru: 'уязвимость', tr: '[валнэрэˈбилити]' },
        { en: 'deploy', ru: 'развернуть / выкатить', tr: '[диˈплой]' },
        { en: 'data breach', ru: 'утечка данных', tr: '[ˈдэйтэ бриːч]' }
      ],
      lessons: [
        { type: 'choice', prompt: 'Выберите верное условие 1-го типа', options: ['If you enable 2FA, your account will be safer', 'If you will enable 2FA, your account will be safer', 'If you enabled 2FA, your account will be safer', 'If you enable 2FA, your account would be safer'], answer: 'If you enable 2FA, your account will be safer', explain: 'В части с if используется Present Simple (enable), а will — только во второй части.' },
        { type: 'pairs', prompt: 'Соедините IT-термины', pairs: [['Reliable', 'Надёжный'], ['Vulnerability', 'Уязвимость'], ['Deploy', 'Выкатить в прод'], ['Data breach', 'Утечка данных']] },
        { type: 'tiles', prompt: 'Соберите фразу: «Если бы у меня было больше времени, я бы выучил Python»', target: 'If I had more time I would learn Python', bank: ['If', 'I', 'had', 'more', 'time', 'I', 'would', 'learn', 'Python'], speak: 'If I had more time I would learn Python', explain: '2-й тип условия: If + Past Simple (had), ... would + глагол.' },
        { type: 'listen', prompt: 'Послушайте и выберите, о чём предупреждение', speak: 'Never reuse the same password across different services', options: ['Никогда не используйте один и тот же пароль на разных сервисах', 'Меняйте пароль каждый час', 'Записывайте пароли в открытый файл', 'Отключите обновления системы'], answer: 'Никогда не используйте один и тот же пароль на разных сервисах', explain: 'Reuse — использовать повторно; across different services — на разных сервисах.' },
        { type: 'type', prompt: 'Переведите: «Если мы найдём ошибку, мы исправим её сегодня»', hint: 'If we find a bug, we will...', answers: ['If we find a bug we will fix it today', 'If we find an error we will fix it today', "If we find a bug we'll fix it today"], explain: '1-й тип условия: If we find ..., we will fix ...' },
        { type: 'choice', prompt: 'Заполните пропуск (2-й тип): «What would you do if the server ___ down?»', options: ['went', 'goes', 'will go', 'has gone'], answer: 'went', explain: 'Во 2-м типе условия после if стоит Past Simple (go → went).' },
        { type: 'tiles', prompt: 'Соберите фразу: «Обновление исправляет критическую уязвимость»', target: 'The update fixes a critical vulnerability', bank: ['The', 'update', 'fixes', 'a', 'critical', 'vulnerability'], speak: 'The update fixes a critical vulnerability', explain: 'Fixes — исправляет (Present Simple для the update).' },
        { type: 'type', prompt: 'Впишите глагол (1-й тип): «If it ___ well, we will launch tomorrow»', hint: 'work в форме для it', answers: ['works', 'If it works well we will launch tomorrow'], explain: 'В условии 1-го типа с it ставим Present Simple → works.' }
      ]
    },
    {
      id: 'b1-3', level: 'B1', icon: '💬', title: 'Свободное общение и аргументы',
      subtitle: 'Passive Voice, связки although / however',
      guide: [
        '<b>Пассивный залог (be + V3)</b> важен, когда фокус на действии, а не на исполнителе: <i>The app was built in one week</i>.',
        '<b>Although</b> — «хотя» (в начале придаточного), <b>However</b> — «однако» (обычно в начале нового предложения).',
        '<b>In my opinion / On the other hand</b> — отличные связки для структурированной речи на B1.'
      ],
      words: [
        { en: 'although', ru: 'хотя', tr: '[оːлˈðоу]' },
        { en: 'however', ru: 'однако', tr: '[хауˈэвэ]' },
        { en: 'solution', ru: 'решение', tr: '[сэˈлуːшн]' },
        { en: 'in my opinion', ru: 'по моему мнению', tr: '[ин май эˈпиньэн]' },
        { en: 'was created', ru: 'был создан', tr: '[воз криˈэйтид]' },
        { en: 'effective', ru: 'эффективный', tr: '[иˈфэктив]' }
      ],
      lessons: [
        { type: 'choice', prompt: 'Выберите верный пассивный залог: «This course ___ by experts»', options: ['was designed', 'designed', 'was designing', 'is design'], answer: 'was designed', explain: 'Пассив в прошлом: was/were + 3-я форма глагола (designed).' },
        { type: 'pairs', prompt: 'Соедините связки уровня B1', pairs: [['Although', 'Хотя'], ['However', 'Однако'], ['Solution', 'Решение'], ['Effective', 'Эффективный']] },
        { type: 'tiles', prompt: 'Соберите фразу: «Хотя задача была сложной, мы справились»', target: 'Although the task was difficult we succeeded', bank: ['Although', 'the', 'task', 'was', 'difficult', 'we', 'succeeded'], speak: 'Although the task was difficult we succeeded', explain: 'Although вводит уступку («хотя»), и после него не ставится but.' },
        { type: 'listen', prompt: 'Послушайте и выберите главную мысль', speak: 'In my opinion regular short practice is more effective than rare marathons', options: ['Регулярная короткая практика эффективнее редких марафонов', 'Нужно заниматься раз в месяц по 5 часов', 'Практика вообще не важна', 'Лучше учить только грамматику'], answer: 'Регулярная короткая практика эффективнее редких марафонов', explain: 'Regular short practice is more effective than rare marathons.' },
        { type: 'type', prompt: 'Переведите: «Это приложение было создано для практики»', hint: 'This app was created...', answers: ['This app was created for practice', 'This application was created for practice'], explain: 'Пассивный залог: was created (было создано).' },
        { type: 'choice', prompt: 'Какое слово логично заполнит пропуск? «The plan looked simple. ___, it took more time.»', options: ['However', 'Because', 'Although', 'During'], answer: 'However', explain: 'However («Однако») вводит контраст в начале нового предложения.' },
        { type: 'tiles', prompt: 'Соберите фразу: «Нам нужно найти простое решение»', target: 'We need to find a simple solution', bank: ['We', 'need', 'to', 'find', 'a', 'simple', 'solution'], speak: 'We need to find a simple solution', explain: 'Need to find — нужно найти.' },
        { type: 'type', prompt: 'Впишите связку «хотя»: «___ it was late, we finished the lesson»', hint: '8 букв, начинается на Al...', answers: ['Although', 'Although it was late we finished the lesson'], explain: 'Although — хотя.' }
      ]
    }
  ];

  /* Адаптивный банк для теста на определение уровня (по 4 вопроса на каждый из 4 уровней) */
  var PLACEMENT_BANK = {
    A0: [
      { id: 'p-a0-1', level: 'A0', type: 'choice', prompt: 'Как переводится «Thank you»?', speak: 'Thank you', options: ['Спасибо', 'Извините', 'Доброе утро', 'До свидания'], answer: 'Спасибо', explain: 'Thank you — спасибо.' },
      { id: 'p-a0-2', level: 'A0', type: 'choice', prompt: 'Выберите верный вариант: «I ___ Max»', options: ['am', 'is', 'are', 'be'], answer: 'am', explain: 'С I всегда используется am.' },
      { id: 'p-a0-3', level: 'A0', type: 'choice', prompt: 'Выберите артикль: «___ orange»', options: ['an', 'a', 'is', 'are'], answer: 'an', explain: 'Перед гласным звуком ставится an.' },
      { id: 'p-a0-4', level: 'A0', type: 'tiles', prompt: 'Соберите фразу: «Мы дома»', target: 'We are at home', bank: ['We', 'are', 'at', 'home', 'is'], explain: 'We are at home.' }
    ],
    A1: [
      { id: 'p-a1-1', level: 'A1', type: 'choice', prompt: 'Заполните пропуск: «She ___ coffee every morning»', options: ['drinks', 'drink', 'drinking', 'is drink'], answer: 'drinks', explain: 'В Present Simple с she добавляется -s.' },
      { id: 'p-a1-2', level: 'A1', type: 'choice', prompt: 'Выберите верный предлог: «The meeting is ___ Monday»', options: ['on', 'at', 'in', 'to'], answer: 'on', explain: 'С днями недели используется on.' },
      { id: 'p-a1-3', level: 'A1', type: 'choice', prompt: 'Выберите верный вопрос', options: ['Does he work here?', 'Does he works here?', 'Do he work here?', 'Is he work here?'], answer: 'Does he work here?', explain: 'После Does глагол идёт без -s.' },
      { id: 'p-a1-4', level: 'A1', type: 'tiles', prompt: 'Соберите фразу: «Сколько это стоит?»', target: 'How much is it', bank: ['How', 'much', 'is', 'it', 'many'], explain: 'How much is it? — вопрос о цене.' }
    ],
    A2: [
      { id: 'p-a2-1', level: 'A2', type: 'choice', prompt: 'Поставьте глагол в Past Simple: «We ___ to Sochi last summer»', options: ['went', 'goed', 'go', 'have go'], answer: 'went', explain: 'Go → went (неправильный глагол).' },
      { id: 'p-a2-2', level: 'A2', type: 'choice', prompt: 'Заполните пропуск: «This method is ___ than the old one»', options: ['more effective', 'effectiver', 'most effective', 'more effectiver'], answer: 'more effective', explain: 'С длинными прилагательными используется more.' },
      { id: 'p-a2-3', level: 'A2', type: 'choice', prompt: 'Выберите верный вопрос в прошедшем времени', options: ['Did you finish the task?', 'Did you finished the task?', 'Were you finish the task?', 'Do you finished the task?'], answer: 'Did you finish the task?', explain: 'После Did основной глагол в начальной форме.' },
      { id: 'p-a2-4', level: 'A2', type: 'type', prompt: 'Переведите: «Не могли бы Вы помочь мне?»', hint: 'Could you help...', answers: ['Could you help me', 'Could you please help me'], explain: 'Could you help me? — вежливая просьба.' }
    ],
    B1: [
      { id: 'p-b1-1', level: 'B1', type: 'choice', prompt: 'Заполните пропуск: «I have known him ___ 2020»', options: ['since', 'for', 'from', 'ago'], answer: 'since', explain: 'С точкой отсчёта в Present Perfect ставится since.' },
      { id: 'p-b1-2', level: 'B1', type: 'choice', prompt: 'Выберите верное условие 1-го типа', options: ['If it rains, we will stay inside', 'If it will rain, we will stay inside', 'If it rained, we will stay inside', 'If it rains, we would stay inside'], answer: 'If it rains, we will stay inside', explain: 'После if не используется will.' },
      { id: 'p-b1-3', level: 'B1', type: 'choice', prompt: 'Выберите верный пассивный залог: «The bug ___ yesterday»', options: ['was fixed', 'fixed', 'has fixed', 'was fixing'], answer: 'was fixed', explain: 'Пассив в прошедшем: was/were + V3.' },
      { id: 'p-b1-4', level: 'B1', type: 'type', prompt: 'Впишите форму 2-го типа условия: «If I ___ more time, I would travel»', hint: 'have в Past Simple', answers: ['had', 'If I had more time I would travel'], explain: 'Во 2-м типе условия после if используется Past Simple (had).' }
    ]
  };

  return { LEVELS: LEVELS, UNITS: UNITS, PLACEMENT_BANK: PLACEMENT_BANK };
})();
