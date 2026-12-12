#!/usr/bin/env python3
"""Builds 4 lazy-loaded CEFR curriculum modules (A0, A1, A2, B1):
12 thematic modules x 5 diverse lessons per level = 60 lessons/level = 240 lessons total.
Also validates every single lesson for zero empty fields, zero duplicate options, and valid banks."""
import json
from pathlib import Path

# Each module: (id_num, icon, title, subtitle, guide_list, words_list, sentences_list)
# words_list: [(en, ru, tr), ...] (>= 6 items)
# sentences_list: [(en, ru, blank_word, distractors_3, explain), ...] (>= 4 items)

CURRICULUM = {
  'A0': [
    (1, '👋', 'Приветствия и знакомство', 'Hello, I am, Nice to meet you', [
      '<b>I am (I’m)</b> — «Я есть». В английском глагол-связка нужен всегда: <i>I am Max</i>.',
      '<b>Hello / Hi</b> — привет; <b>Good morning</b> — доброе утро; <b>See you</b> — увидимся.',
      '<b>Nice to meet you</b> — приятно познакомиться; <b>Thank you</b> — спасибо.'
    ], [
      ('Hello', 'Привет', '[хэˈлоу]'),
      ('Good morning', 'Доброе утро', '[гуд ˈмоːниŋ]'),
      ('Good evening', 'Добрый вечер', '[гуд ˈиːвниŋ]'),
      ('My name is', 'Меня зовут', '[май нэйм из]'),
      ('Nice to meet you', 'Приятно познакомиться', '[найс ту миːт ю]'),
      ('Thank you', 'Спасибо', '[θэŋк ю]'),
      ('Please', 'Пожалуйста', '[плиːз]'),
      ('See you', 'Увидимся', '[сиː ю]')
    ], [
      ('My name is Alex', 'Меня зовут Алекс', 'name', ['morning', 'thanks', 'hello'], 'My name is ... — Меня зовут ...'),
      ('Nice to meet you', 'Приятно познакомиться', 'meet', ['see', 'good', 'name'], 'Nice to meet you — вежливая фраза при знакомстве.'),
      ('Good morning everyone', 'Доброе утро всем', 'morning', ['evening', 'night', 'please'], 'Good morning используют утром до полудня.'),
      ('Thank you very much', 'Большое спасибо', 'Thank', ['Please', 'Hello', 'Meet'], 'Thank you very much — большое спасибо.')
    ]),
    (2, '🔢', 'Числа от 1 до 20', 'One, two, ten, twenty', [
      'От 1 до 12 числа уникальны: <i>one, two, three, four, five, six, seven, eight, nine, ten, eleven, twelve</i>.',
      'От 13 до 19 добавляется суффикс <b>-teen</b>: <i>thirteen, fourteen, fifteen</i>.',
      '<b>How many?</b> — «Сколько?» для исчисляемых предметов.'
    ], [
      ('One', 'Один', '[уан]'),
      ('Two', 'Два', '[туː]'),
      ('Three', 'Три', '[θриː]'),
      ('Five', 'Пять', '[файв]'),
      ('Seven', 'Семь', '[ˈсэвн]'),
      ('Ten', 'Десять', '[тэн]'),
      ('Twelve', 'Двенадцать', '[туэлв]'),
      ('Twenty', 'Двадцать', '[ˈтуэнти]')
    ], [
      ('I have two cats', 'У меня две кошки', 'two', ['ten', 'one', 'five'], 'Two — два; с числом > 1 добавляем -s к существительному.'),
      ('She is ten years old', 'Ей десять лет', 'ten', ['two', 'three', 'one'], 'Возраст в английском: She is ten years old.'),
      ('We need five tickets', 'Нам нужно пять билетов', 'five', ['one', 'twelve', 'twenty'], 'Five tickets — пять билетов.'),
      ('Count from one to ten', 'Посчитай от одного до десяти', 'from', ['with', 'for', 'into'], 'From ... to ... — от ... до ...')
    ]),
    (3, '🎨', 'Цвета и простые предметы', 'Red, blue, book, phone', [
      'Прилагательное всегда стоит <b>перед</b> существительным: <i>a red book</i>, а не «a book red».',
      'Артикль <b>a</b> ставится перед согласным звуком (<i>a pen</i>), <b>an</b> — перед гласным (<i>an apple</i>).',
      '<b>What color is it?</b> — «Какого это цвета?»'
    ], [
      ('Red', 'Красный', '[рэд]'),
      ('Blue', 'Синий', '[блуː]'),
      ('Green', 'Зелёный', '[гриːн]'),
      ('White', 'Белый', '[уайт]'),
      ('Black', 'Чёрный', '[блэк]'),
      ('Yellow', 'Жёлтый', '[ˈйелоу]'),
      ('Book', 'Книга', '[бук]'),
      ('Phone', 'Телефон', '[фоун]')
    ], [
      ('I have a blue phone', 'У меня синий телефон', 'blue', ['book', 'pen', 'red'], 'Прилагательное цвета стоит перед предметом.'),
      ('This is a green book', 'Это зелёная книга', 'green', ['black', 'white', 'phone'], 'This is a ... — Это ...'),
      ('My bag is black', 'Моя сумка чёрная', 'black', ['book', 'phone', 'name'], 'После глагола is цвет стоит без артикля.'),
      ('The sun is yellow', 'Солнце жёлтое', 'yellow', ['blue', 'green', 'red'], 'The sun — солнце (уникальный объект, артикль the).')
    ]),
    (4, '👨‍👩‍👧', 'Семья и близкие', 'Mother, father, brother, friend', [
      '<b>My / your / his / her</b> — притяжательные местоимения: <i>my sister, his brother</i>.',
      'Для he/she/it используется <b>is</b> и <b>has</b>: <i>My mother is kind. He has a sister.</i>',
      '<b>Family</b> — семья; <b>parents</b> — родители.'
    ], [
      ('Mother', 'Мама', '[ˈмаðэ]'),
      ('Father', 'Папа', '[ˈфаːðэ]'),
      ('Sister', 'Сестра', '[ˈсистэ]'),
      ('Brother', 'Брат', '[ˈбраðэ]'),
      ('Friend', 'Друг', '[фрэнд]'),
      ('Family', 'Семья', '[ˈфэмили]'),
      ('Son', 'Сын', '[сан]'),
      ('Daughter', 'Дочь', '[ˈдоːтэ]')
    ], [
      ('My sister is at home', 'Моя сестра дома', 'sister', ['brother', 'father', 'friend'], 'At home — дома (устойчивое выражение).'),
      ('He is my best friend', 'Он мой лучший друг', 'friend', ['family', 'mother', 'son'], 'Best friend — лучший друг.'),
      ('I love my family', 'Я люблю свою семью', 'family', ['sister', 'friend', 'father'], 'My family — моя семья.'),
      ('Her brother is tall', 'Её брат высокий', 'brother', ['mother', 'daughter', 'sister'], 'Her — её.')
    ]),
    (5, '🍎', 'Базовая еда и напитки', 'Water, coffee, tea, bread', [
      'Неисчисляемые продукты (<i>water, tea, bread, milk</i>) употребляются без артикля <b>a</b>.',
      '<b>I would like...</b> — вежливое «Я бы хотел(а)...» в кафе.',
      '<b>Some</b> — «немного» в утверждениях: <i>some water</i>.'
    ], [
      ('Water', 'Вода', '[ˈуоːтэ]'),
      ('Coffee', 'Кофе', '[ˈкофи]'),
      ('Tea', 'Чай', '[тиː]'),
      ('Bread', 'Хлеб', '[брэд]'),
      ('Apple', 'Яблоко', '[ˈэпл]'),
      ('Milk', 'Молоко', '[милк]'),
      ('Cheese', 'Сыр', '[чиːз]'),
      ('Soup', 'Суп', '[суːп]')
    ], [
      ('I drink coffee every morning', 'Я пью кофе каждое утро', 'coffee', ['bread', 'apple', 'cheese'], 'Drink — пить.'),
      ('Please give me some water', 'Пожалуйста, дай мне воды', 'water', ['bread', 'cheese', 'apple'], 'Some water — немного воды.'),
      ('She eats an apple', 'Она ест яблоко', 'an', ['a', 'the', 'some'], 'Перед гласным звуком apple ставим an.'),
      ('We like hot tea', 'Мы любим горячий чай', 'tea', ['soup', 'bread', 'cheese'], 'Hot tea — горячий чай.')
    ]),
    (6, '🏠', 'Дом и комнаты', 'House, room, kitchen, bed', [
      '<b>In the room / in the kitchen</b> — предлог <b>in</b> для нахождения внутри помещения.',
      '<b>There is</b> — «есть / находится» для одного предмета: <i>There is a table</i>.',
      '<b>There are</b> — для нескольких предметов: <i>There are two chairs</i>.'
    ], [
      ('House', 'Дом', '[хаус]'),
      ('Room', 'Комната', '[руːм]'),
      ('Kitchen', 'Кухня', '[ˈкичин]'),
      ('Table', 'Стол', '[ˈтэйбл]'),
      ('Chair', 'Стул', '[чеэ]'),
      ('Window', 'Окно', '[ˈуиндоу]'),
      ('Door', 'Дверь', '[доː]'),
      ('Bed', 'Кровать', '[бэд]')
    ], [
      ('My room is very bright', 'Моя комната очень светлая', 'room', ['table', 'chair', 'door'], 'My room is ... — Моя комната ...'),
      ('Open the window please', 'Открой окно, пожалуйста', 'window', ['kitchen', 'house', 'bed'], 'Open the window — открой окно.'),
      ('There is a table here', 'Здесь есть стол', 'is', ['are', 'am', 'be'], 'Для одного предмета используем There is.'),
      ('Close the door at night', 'Закрывай дверь на ночь', 'door', ['room', 'chair', 'table'], 'Close the door — закрой дверь.')
    ]),
    (7, '📅', 'Дни недели и время суток', 'Monday, Friday, today, tomorrow', [
      'Дни недели всегда пишутся с <b>заглавной буквы</b> и идут с предлогом <b>on</b>: <i>on Monday</i>.',
      '<b>Today</b> — сегодня, <b>tomorrow</b> — завтра, <b>yesterday</b> — вчера (без предлога on!).',
      '<b>Weekend</b> — выходные (Saturday и Sunday).'
    ], [
      ('Monday', 'Понедельник', '[ˈмандэй]'),
      ('Wednesday', 'Среда', '[ˈуэнздэй]'),
      ('Friday', 'Пятница', '[ˈфрайдэй]'),
      ('Sunday', 'Воскресенье', '[ˈсандэй]'),
      ('Today', 'Сегодня', '[тэˈдэй]'),
      ('Tomorrow', 'Завтра', '[тэˈмороу]'),
      ('Morning', 'Утро', '[ˈмоːниŋ]'),
      ('Night', 'Ночь', '[найт]')
    ], [
      ('See you on Monday', 'Увидимся в понедельник', 'on', ['in', 'at', 'to'], 'С днями недели всегда предлог on.'),
      ('Today is a good day', 'Сегодня хороший день', 'Today', ['Monday', 'Night', 'Sunday'], 'Today — сегодня.'),
      ('We rest on Sunday', 'Мы отдыхаем в воскресенье', 'Sunday', ['Monday', 'Today', 'Morning'], 'On Sunday — в воскресенье.'),
      ('Call me tomorrow morning', 'Позвони мне завтра утром', 'tomorrow', ['yesterday', 'night', 'friday'], 'Tomorrow morning — завтра утром.')
    ]),
    (8, '☀️', 'Погода и времена года', 'Sun, rain, cold, warm', [
      'О погоде говорим через безличное <b>It is</b>: <i>It is cold. It is sunny.</i>',
      'Времена года идут с предлогом <b>in</b>: <i>in winter, in summer</i>.',
      '<b>It is raining</b> — «Идёт дождь» (прямо сейчас).'
    ], [
      ('Sun', 'Солнце', '[сан]'),
      ('Rain', 'Дождь', '[рэйн]'),
      ('Snow', 'Снег', '[сноу]'),
      ('Cold', 'Холодно', '[коулд]'),
      ('Warm', 'Тепло', '[уоːм]'),
      ('Wind', 'Ветер', '[уинд]'),
      ('Summer', 'Лето', '[ˈсамэ]'),
      ('Winter', 'Зима', '[ˈуинтэ]')
    ], [
      ('It is very cold today', 'Сегодня очень холодно', 'cold', ['sun', 'rain', 'winter'], 'О погоде используем конструкцию It is ...'),
      ('I love warm summer days', 'Я люблю тёплые летние дни', 'summer', ['winter', 'snow', 'cold'], 'Warm summer days — тёплые летние дни.'),
      ('Take an umbrella for rain', 'Возьми зонт от дождя', 'rain', ['sun', 'warm', 'summer'], 'Rain — дождь.'),
      ('In winter we see snow', 'Зимой мы видим снег', 'snow', ['summer', 'warm', 'sun'], 'In winter — зимой.')
    ]),
    (9, '👕', 'Одежда на каждый день', 'Shirt, jacket, shoes, hat', [
      '<b>Shoes, jeans, pants</b> всегда во множественном числе: <i>These shoes are new</i>.',
      '<b>Wear</b> — носить (одежду): <i>I wear a jacket</i>.',
      '<b>Put on</b> — надевать; <b>take off</b> — снимать.'
    ], [
      ('Shirt', 'Рубашка', '[шёːт]'),
      ('Jacket', 'Куртка', '[ˈджэкит]'),
      ('Shoes', 'Обувь / Туфли', '[шуːз]'),
      ('Hat', 'Шапка / Шляпа', '[хэт]'),
      ('Coat', 'Пальто', '[коут]'),
      ('Dress', 'Платье', '[дрэс]'),
      ('Jeans', 'Джинсы', '[джиːнз]'),
      ('Socks', 'Носки', '[сокс]')
    ], [
      ('Put on your warm jacket', 'Надень тёплую куртку', 'jacket', ['shoes', 'socks', 'shirt'], 'Put on — надевать.'),
      ('My new shoes are comfortable', 'Мои новые туфли удобные', 'are', ['is', 'am', 'be'], 'Shoes — множественное число, поэтому are.'),
      ('He wears a white shirt', 'Он носит белую рубашку', 'shirt', ['coat', 'hat', 'socks'], 'Wears — носит (he/she/it + s).'),
      ('Where is my black hat', 'Где моя чёрная шапка', 'hat', ['jeans', 'shoes', 'socks'], 'Where is ... — Где ... (ед. ч.).')
    ]),
    (10, '🐕', 'Животные и природа', 'Dog, cat, bird, tree', [
      'Множественное число обычно образуется добавлением <b>-s</b>: <i>cat → cats, dog → dogs</i>.',
      '<b>Big / small</b> — большой / маленький; <b>fast / slow</b> — быстрый / медленный.',
      '<b>In the park / in the forest</b> — в парке / в лесу.'
    ], [
      ('Dog', 'Собака', '[дог]'),
      ('Cat', 'Кошка', '[кэт]'),
      ('Bird', 'Птица', '[бёːд]'),
      ('Fish', 'Рыба', '[фиш]'),
      ('Tree', 'Дерево', '[триː]'),
      ('Flower', 'Цветок', '[ˈфлауэ]'),
      ('Park', 'Парк', '[паːк]'),
      ('River', 'Река', '[ˈривэ]')
    ], [
      ('The dog runs in the park', 'Собака бегает в парке', 'park', ['fish', 'flower', 'bird'], 'In the park — в парке.'),
      ('A small bird sits on the tree', 'Маленькая птица сидит на дереве', 'tree', ['river', 'cat', 'dog'], 'On the tree — на дереве.'),
      ('My cat likes fresh fish', 'Моя кошка любит свежую рыбу', 'fish', ['tree', 'park', 'flower'], 'Likes — любит.'),
      ('We walk near the river', 'Мы гуляем возле реки', 'river', ['bird', 'cat', 'dog'], 'Near the river — возле реки.')
    ]),
    (11, '🏃', 'Главные глаголы действия', 'Go, eat, sleep, work, read', [
      'В Present Simple для <b>I / you / we / they</b> глагол не меняется: <i>I work, we read</i>.',
      'Для <b>he / she / it</b> добавляется <b>-s</b>: <i>he works, she reads</i>.',
      '<b>Can</b> — «мочь / уметь»: после can глагол всегда без to (<i>I can swim</i>).'
    ], [
      ('Go', 'Идти / Ехать', '[гоу]'),
      ('Eat', 'Есть', '[иːт]'),
      ('Drink', 'Пить', '[дриŋк]'),
      ('Sleep', 'Спать', '[слиːп]'),
      ('Work', 'Работать', '[уёːк]'),
      ('Read', 'Читать', '[риːд]'),
      ('Write', 'Писать', '[райт]'),
      ('Speak', 'Говорить', '[спиːк]')
    ], [
      ('I read a book every evening', 'Я читаю книгу каждый вечер', 'read', ['sleep', 'eat', 'drink'], 'Read a book — читать книгу.'),
      ('We go to work at nine', 'Мы идём на работу в девять', 'work', ['sleep', 'eat', 'read'], 'Go to work — идти на работу.'),
      ('She can speak English well', 'Она хорошо говорит по-английски', 'speak', ['sleep', 'eat', 'drink'], 'После can глагол ставится без -s и без to.'),
      ('They sleep eight hours', 'Они спят восемь часов', 'sleep', ['write', 'read', 'speak'], 'Sleep eight hours — спать восемь часов.')
    ]),
    (12, '❓', 'Первые вопросы и ответы', 'Who, what, where, yes, no', [
      'Вопросительные слова стоят в самом начале: <b>Who</b> (кто), <b>What</b> (что), <b>Where</b> (где).',
      'С глаголом <b>to be</b> вопрос строится перестановкой: <i>Are you ready? Where is it?</i>',
      '<b>Excuse me</b> — «Извините» (чтобы привлечь внимание); <b>Sorry</b> — «Простите».'
    ], [
      ('Who', 'Кто', '[хуː]'),
      ('What', 'Что / Какой', '[уот]'),
      ('Where', 'Где / Куда', '[уээ]'),
      ('When', 'Когда', '[уэн]'),
      ('Why', 'Почему', '[уай]'),
      ('Yes', 'Да', '[йес]'),
      ('No', 'Нет', '[ноу]'),
      ('Sorry', 'Простите', '[ˈсори]')
    ], [
      ('Where are you from', 'Откуда ты', 'Where', ['Who', 'When', 'Why'], 'Where are you from? — Откуда вы/ты?'),
      ('What is your favorite color', 'Какой твой любимый цвет', 'What', ['Who', 'Where', 'When'], 'What is ... — Какой / Что ...'),
      ('Who is that person', 'Кто этот человек', 'Who', ['What', 'Where', 'When'], 'Who — кто (про людей).'),
      ('Excuse me where is the exit', 'Извините, где выход', 'where', ['who', 'why', 'yes'], 'Excuse me — вежливое обращение.')
    ]),
  ],

  'A1': [
    (1, '🌅', 'Распорядок дня (Present Simple)', 'Wake up, shower, breakfast', [
      'Регулярные действия описываем в <b>Present Simple</b>: <i>I wake up at seven</i>.',
      'С точным временем всегда предлог <b>at</b>: <i>at 7:00, at noon, at night</i>.',
      'Частотность ставим перед глаголом: <i>always, usually, often, sometimes, never</i>.'
    ], [
      ('Wake up', 'Просыпаться', '[уэйк ап]'),
      ('Breakfast', 'Завтрак', '[ˈбрэкфэст]'),
      ('Lunch', 'Обед', '[ланч]'),
      ('Dinner', 'Ужин', '[ˈдинэ]'),
      ('Usually', 'Обычно', '[ˈюːжуэли]'),
      ('Always', 'Всегда', '[ˈоːлуэйз]'),
      ('Sometimes', 'Иногда', '[ˈсамтаймз]'),
      ('Never', 'Никогда', '[ˈнэвэ]')
    ], [
      ('I usually wake up at seven', 'Я обычно просыпаюсь в семь', 'at', ['in', 'on', 'to'], 'С точным временем используем предлог at.'),
      ('She always has breakfast early', 'Она всегда завтракает рано', 'has', ['have', 'having', 'is'], 'Для he/she/it глагол have меняется на has.'),
      ('We eat lunch at one', 'Мы обедаем в час', 'lunch', ['breakfast', 'dinner', 'night'], 'Eat lunch / have lunch — обедать.'),
      ('He never drinks coffee at night', 'Он никогда не пьёт кофе ночью', 'never', ['always', 'usually', 'sometimes'], 'Never уже содержит отрицание — not не нужно.')
    ]),
    (2, '🏙️', 'Город и ориентирование', 'Street, station, left, right', [
      '<b>Turn left / turn right</b> — поверните налево / направо; <b>go straight</b> — идите прямо.',
      '<b>Next to</b> — рядом с; <b>opposite</b> — напротив; <b>between</b> — между.',
      '<b>How do I get to...?</b> — «Как мне добраться до...?»'
    ], [
      ('Street', 'Улица', '[стриːт]'),
      ('Station', 'Станция / Вокзал', '[ˈстэйшн]'),
      ('Left', 'Налево', '[лэфт]'),
      ('Right', 'Направо', '[райт]'),
      ('Straight', 'Прямо', '[стрэйт]'),
      ('Near', 'Рядом', '[ниэ]'),
      ('Map', 'Карта', '[мэп]'),
      ('Bridge', 'Мост', '[бридж]')
    ], [
      ('Go straight and turn left', 'Идите прямо и поверните налево', 'left', ['map', 'bridge', 'street'], 'Turn left — поверните налево.'),
      ('The station is near the bridge', 'Станция рядом с мостом', 'near', ['straight', 'left', 'right'], 'Near — рядом с.'),
      ('How do I get to the center', 'Как мне добраться до центра', 'get', ['make', 'take', 'have'], 'How do I get to ... — Как добраться до ...'),
      ('Look at the city map', 'Посмотри на карту города', 'map', ['left', 'straight', 'near'], 'Look at — посмотри на.')
    ]),
    (3, '☕', 'В кафе и ресторане', 'Menu, order, bill, delicious', [
      '<b>I’d like... / Can I have...?</b> — самые естественные способы сделать заказ.',
      '<b>The bill / the check</b> — счёт; <b>tip</b> — чаевые.',
      '<b>Without sugar / with milk</b> — без сахара / с молоком.'
    ], [
      ('Menu', 'Меню', '[ˈмэньюː]'),
      ('Order', 'Заказать / Заказ', '[ˈоːдэ]'),
      ('Bill', 'Счёт', '[бил]'),
      ('Waiter', 'Официант', '[ˈуэйтэ]'),
      ('Delicious', 'Очень вкусный', '[диˈлишэс]'),
      ('Salad', 'Салат', '[ˈсэлэд]'),
      ('Juice', 'Сок', '[джуːс]'),
      ('Sugar', 'Сахар', '[ˈшугэ]')
    ], [
      ('Can I see the menu please', 'Можно посмотреть меню, пожалуйста', 'menu', ['bill', 'sugar', 'juice'], 'Can I see the menu? — Можно меню?'),
      ('I would like coffee without sugar', 'Я бы хотел кофе без сахара', 'without', ['with', 'under', 'from'], 'Without — без.'),
      ('This salad is really delicious', 'Этот салат очень вкусный', 'delicious', ['menu', 'waiter', 'bill'], 'Delicious — очень вкусный.'),
      ('Could we have the bill please', 'Можно нам счёт, пожалуйста', 'bill', ['salad', 'juice', 'sugar'], 'Have the bill — попросить счёт.')
    ]),
    (4, '🛒', 'Покупки и цены', 'Shop, price, cheap, expensive', [
      '<b>How much is it?</b> — «Сколько это стоит?» (ед. ч.); <b>How much are they?</b> (мн. ч.).',
      '<b>Pay by card / pay in cash</b> — оплатить картой / наличными.',
      '<b>Too expensive</b> — слишком дорого.'
    ], [
      ('Shop', 'Магазин', '[шоп]'),
      ('Price', 'Цена', '[прайс]'),
      ('Cheap', 'Дешёвый', '[чиːп]'),
      ('Expensive', 'Дорогой', '[икˈспэнсив]'),
      ('Card', 'Карта', '[каːд]'),
      ('Cash', 'Наличные', '[кэш]'),
      ('Size', 'Размер', '[сайз]'),
      ('Discount', 'Скидка', '[ˈдискаунт]')
    ], [
      ('How much is this jacket', 'Сколько стоит эта куртка', 'much', ['many', 'more', 'some'], 'Для цены всегда How much.'),
      ('Can I pay by card', 'Можно оплатить картой', 'by', ['in', 'on', 'at'], 'Pay by card — оплатить картой; in cash — наличными.'),
      ('Do you have a smaller size', 'У вас есть размер поменьше', 'size', ['price', 'cash', 'shop'], 'Smaller size — размер поменьше.'),
      ('Today there is a big discount', 'Сегодня большая скидка', 'discount', ['card', 'cash', 'size'], 'Big discount — большая скидка.')
    ]),
    (5, '🚌', 'Транспорт и дорога', 'Bus, train, ticket, airport', [
      'С видами транспорта используем <b>by</b> без артикля: <i>by bus, by train, by car</i>, но <b>on foot</b> (пешком).',
      '<b>Get on</b> — сесть в автобус/поезд; <b>get off</b> — выйти.',
      '<b>Take a taxi</b> — взять такси.'
    ], [
      ('Bus', 'Автобус', '[бас]'),
      ('Train', 'Поезд', '[трэйн]'),
      ('Subway', 'Метро', '[ˈсабуэй]'),
      ('Ticket', 'Билет', '[ˈтикит]'),
      ('Airport', 'Аэропорт', '[ˈээпоːт]'),
      ('Taxi', 'Такси', '[ˈтэкси]'),
      ('Fast', 'Быстрый', '[фаːст]'),
      ('Late', 'Поздно / Опаздывать', '[лэйт]')
    ], [
      ('I go to work by subway', 'Я езжу на работу на метро', 'by', ['on', 'in', 'at'], 'By subway / by bus — без артикля.'),
      ('Buy a train ticket online', 'Купи билет на поезд онлайн', 'ticket', ['airport', 'taxi', 'fast'], 'Train ticket — билет на поезд.'),
      ('We need to reach the airport', 'Нам нужно добраться до аэропорта', 'airport', ['ticket', 'bus', 'late'], 'Reach the airport — добраться до аэропорта.'),
      ('Hurry up we are late', 'Поторопись, мы опаздываем', 'late', ['fast', 'bus', 'train'], 'Be late — опаздывать.')
    ]),
    (6, '⏰', 'Который час и расписание', 'Clock, half, quarter, minute', [
      '<b>What time is it?</b> — «Который час?»',
      '<b>Half past seven</b> — 7:30; <b>quarter past</b> — четверть после; <b>quarter to</b> — без четверти.',
      '<b>From 9 to 6</b> — с 9 до 6.'
    ], [
      ('Time', 'Время', '[тайм]'),
      ('Hour', 'Час', '[ˈауэ]'),
      ('Minute', 'Минута', '[ˈминит]'),
      ('Half', 'Половина', '[хаːф]'),
      ('Early', 'Рано', '[ˈёːли]'),
      ('Schedule', 'Расписание', '[ˈшэдьюːл]'),
      ('Wait', 'Ждать', '[уэйт]'),
      ('Start', 'Начинаться', '[стаːт]')
    ], [
      ('What time does the lesson start', 'Во сколько начинается урок', 'start', ['wait', 'half', 'early'], 'После does глагол идёт без -s.'),
      ('Wait five minutes please', 'Подождите пять минут, пожалуйста', 'minutes', ['hours', 'half', 'early'], 'Five minutes — пять минут.'),
      ('The meeting is in one hour', 'Встреча через один час', 'in', ['on', 'at', 'by'], 'In one hour — через один час.'),
      ('Check your work schedule', 'Проверь своё рабочее расписание', 'schedule', ['minute', 'half', 'wait'], 'Work schedule — рабочее расписание.')
    ]),
    (7, '🎨', 'Хобби и свободное время', 'Music, sport, movie, travel', [
      'После <b>like / love / enjoy</b> глагол часто идёт с <b>-ing</b>: <i>I enjoy reading, I like swimming</i>.',
      '<b>Play</b> — с играми и инструментами (<i>play football, play guitar</i>); <b>go</b> — с -ing (<i>go running</i>).',
      '<b>Free time</b> — свободное время.'
    ], [
      ('Music', 'Музыка', '[ˈмьюːзик]'),
      ('Movie', 'Фильм', '[ˈмуːви]'),
      ('Sport', 'Спорт', '[споːт]'),
      ('Travel', 'Путешествовать', '[ˈтрэвл]'),
      ('Game', 'Игра', '[гэйм]'),
      ('Photo', 'Фотография', '[ˈфоутоу]'),
      ('Cook', 'Готовить', '[кук]'),
      ('Swim', 'Плавать', '[суим]')
    ], [
      ('I enjoy listening to music', 'Мне нравится слушать музыку', 'to', ['at', 'in', 'on'], 'Listen to music — слушать музыку (всегда с to).'),
      ('Let us watch a movie tonight', 'Давай посмотрим фильм сегодня вечером', 'movie', ['sport', 'cook', 'swim'], 'Watch a movie — смотреть фильм.'),
      ('She loves to travel abroad', 'Она любит путешествовать за границу', 'travel', ['cook', 'photo', 'game'], 'Travel abroad — путешествовать за границу.'),
      ('He plays video games on weekends', 'Он играет в видеоигры по выходным', 'plays', ['play', 'playing', 'played'], 'Для he добавляем -s: plays.')
    ]),
    (8, '💼', 'Профессии и работа', 'Doctor, teacher, office, boss', [
      'Перед названием профессии в ед. числе ставится артикль <b>a / an</b>: <i>I am a developer. She is an engineer.</i>',
      '<b>Work as a...</b> — работать кем-то; <b>work for...</b> — работать в компании.',
      '<b>Colleague</b> — коллега; <b>team</b> — команда.'
    ], [
      ('Teacher', 'Учитель', '[ˈтиːчэ]'),
      ('Doctor', 'Врач', '[ˈдоктэ]'),
      ('Engineer', 'Инженер', '[ˌэнджиˈниэ]'),
      ('Office', 'Офис', '[ˈофис]'),
      ('Team', 'Команда', '[тиːм]'),
      ('Job', 'Работа / Должность', '[джоб]'),
      ('Manager', 'Менеджер', '[ˈмэниджэ]'),
      ('Salary', 'Зарплата', '[ˈсэлэри]')
    ], [
      ('She works as a doctor', 'Она работает врачом', 'a', ['an', 'the', 'some'], 'Перед профессией на согласный ставим a.'),
      ('He is an experienced engineer', 'Он опытный инженер', 'engineer', ['office', 'salary', 'job'], 'An engineer — инженер.'),
      ('Our team works from home', 'Наша команда работает из дома', 'team', ['salary', 'job', 'doctor'], 'Work from home — работать из дома.'),
      ('I really like my new job', 'Мне очень нравится моя новая работа', 'job', ['office', 'teacher', 'team'], 'New job — новая работа.')
    ]),
    (9, '🩺', 'Здоровье и самочувствие', 'Headache, tired, pharmacy, rest', [
      '<b>I have a headache / a cold</b> — «У меня болит голова / простуда».',
      '<b>I feel tired / better</b> — «Я чувствую себя уставшим / лучше».',
      '<b>You should rest</b> — «Тебе следует отдохнуть» (мягкий совет).'
    ], [
      ('Health', 'Здоровье', '[хэлθ]'),
      ('Headache', 'Головная боль', '[ˈхэдэйк]'),
      ('Tired', 'Уставший', '[ˈтайэд]'),
      ('Medicine', 'Лекарство', '[ˈмэдсин]'),
      ('Pharmacy', 'Аптека', '[ˈфаːмэси]'),
      ('Rest', 'Отдых / Отдыхать', '[рэст]'),
      ('Healthy', 'Здоровый', '[ˈхэлθи]'),
      ('Better', 'Лучше', '[ˈбэтэ]')
    ], [
      ('I feel very tired today', 'Я чувствую себя очень уставшим сегодня', 'tired', ['pharmacy', 'medicine', 'health'], 'Feel tired — чувствовать усталость.'),
      ('You should get some rest', 'Тебе стоит немного отдохнуть', 'should', ['mustn’t', 'am', 'does'], 'Should — мягкий совет («стоит / следует»).'),
      ('Where is the nearest pharmacy', 'Где ближайшая аптека', 'pharmacy', ['headache', 'tired', 'better'], 'Nearest pharmacy — ближайшая аптека.'),
      ('I feel much better now', 'Сейчас я чувствую себя намного лучше', 'better', ['tired', 'headache', 'medicine'], 'Much better — намного лучше.')
    ]),
    (10, '📱', 'Телефон, интернет и гаджеты', 'Laptop, message, wifi, battery', [
      '<b>Send a message</b> — отправить сообщение; <b>charge the phone</b> — зарядить телефон.',
      '<b>On the phone / online</b> — по телефону / онлайн.',
      '<b>Turn on / turn off</b> — включить / выключить устройство.'
    ], [
      ('Laptop', 'Ноутбук', '[ˈлэптоп]'),
      ('Message', 'Сообщение', '[ˈмэсидж]'),
      ('Password', 'Пароль', '[ˈпаːсуёːд]'),
      ('Screen', 'Экран', '[скриːн]'),
      ('Battery', 'Батарея', '[ˈбэтэри]'),
      ('Charge', 'Заряжать', '[чаːдж]'),
      ('Internet', 'Интернет', '[ˈинтэнэт]'),
      ('Download', 'Скачивать', '[ˌдаунˈлоуд]')
    ], [
      ('My phone battery is low', 'Батарея моего телефона разряжена', 'battery', ['password', 'laptop', 'message'], 'Battery is low — заряд на исходе.'),
      ('Send me a short message', 'Отправь мне короткое сообщение', 'message', ['screen', 'charge', 'battery'], 'Send a message — отправить сообщение.'),
      ('Keep your password safe', 'Храни свой пароль в безопасности', 'password', ['laptop', 'screen', 'internet'], 'Keep ... safe — хранить в безопасности.'),
      ('I need to charge my laptop', 'Мне нужно зарядить ноутбук', 'charge', ['download', 'message', 'screen'], 'Charge my laptop — зарядить ноутбук.')
    ]),
    (11, '🔄', 'Сейчас в процессе (Present Continuous)', 'am/is/are + V-ing', [
      '<b>Present Continuous</b> описывает то, что происходит <b>прямо сейчас</b>: <i>I am studying now</i>.',
      'Формула: <b>am / is / are + глагол-ing</b>.',
      'Отрицание: <i>He is not (isn’t) sleeping</i>. Вопрос: <i>Are you working?</i>'
    ], [
      ('Now', 'Сейчас', '[нау]'),
      ('Studying', 'Учусь / Изучаю', '[ˈстадииŋ]'),
      ('Waiting', 'Жду / Ожидаю', '[ˈуэйтиŋ]'),
      ('Cooking', 'Готовлю', '[ˈкукиŋ]'),
      ('Listening', 'Слушаю', '[ˈлисниŋ]'),
      ('Talking', 'Разговариваю', '[ˈтоːкиŋ]'),
      ('Working', 'Работаю', '[ˈуёːкиŋ]'),
      ('Walking', 'Иду пешком', '[ˈуоːкиŋ]')
    ], [
      ('I am studying English right now', 'Я изучаю английский прямо сейчас', 'studying', ['study', 'studied', 'studies'], 'После am/is/are нужен глагол с -ing.'),
      ('She is cooking dinner now', 'Она сейчас готовит ужин', 'is', ['am', 'are', 'be'], 'Для she используется is.'),
      ('Are you waiting for the bus', 'Ты ждёшь автобус', 'waiting', ['wait', 'waited', 'waits'], 'Wait for — ждать чего-то.'),
      ('They are talking on the phone', 'Они разговаривают по телефону', 'are', ['is', 'am', 'do'], 'Для they используется are.')
    ]),
    (12, '😊', 'Описание людей и эмоций', 'Kind, funny, happy, excited', [
      'Для описания характера и внешности используем <b>to be</b>: <i>She is kind and funny</i>.',
      '<b>Very / really / quite</b> усиливают прилагательные: <i>really excited</i>.',
      '<b>Look happy</b> — «выглядеть счастливым».'
    ], [
      ('Kind', 'Добрый', '[кайнд]'),
      ('Funny', 'Смешной / Весёлый', '[ˈфани]'),
      ('Smart', 'Умный', '[смаːт]'),
      ('Friendly', 'Дружелюбный', '[ˈфрэндли]'),
      ('Happy', 'Счастливый', '[ˈхэпи]'),
      ('Busy', 'Занятой', '[ˈбизи]'),
      ('Calm', 'Спокойный', '[каːм]'),
      ('Ready', 'Готовый', '[ˈрэди]')
    ], [
      ('Our neighbors are very friendly', 'Наши соседи очень дружелюбные', 'friendly', ['busy', 'ready', 'calm'], 'Very friendly — очень дружелюбные.'),
      ('Stay calm and breathe slowly', 'Сохраняй спокойствие и дыши медленно', 'calm', ['busy', 'funny', 'kind'], 'Stay calm — сохраняй спокойствие.'),
      ('Are you ready to start', 'Ты готов начать', 'ready', ['kind', 'funny', 'smart'], 'Ready to start — готов начать.'),
      ('He is busy until six', 'Он занят до шести', 'busy', ['happy', 'calm', 'kind'], 'Until six — до шести.')
    ]),
  ],

  'A2': [
    (1, '⏪', 'Прошедшее время (Past Simple)', 'Worked, went, saw, did', [
      'Правильные глаголы в Past Simple получают <b>-ed</b>: <i>work → worked, visit → visited</i>.',
      'Неправильные глаголы меняют форму: <i>go → went, see → saw, buy → bought, have → had</i>.',
      'В вопросах и отрицаниях появляется <b>did / didn’t</b>, а основной глагол возвращается в базовую форму: <i>Did you go?</i>'
    ], [
      ('Yesterday', 'Вчера', '[ˈйестэдэй]'),
      ('Went', 'Пошёл / Поехал', '[уэнт]'),
      ('Saw', 'Видел', '[соː]'),
      ('Bought', 'Купил', '[боːт]'),
      ('Visited', 'Посетил', '[ˈвизитид]'),
      ('Finished', 'Закончил', '[ˈфиништ]'),
      ('Ago', 'Назад (о времени)', '[эˈгоу]'),
      ('Last week', 'На прошлой неделе', '[лаːст уиːк]')
    ], [
      ('We went to the cinema yesterday', 'Мы ходили в кино вчера', 'went', ['go', 'gone', 'going'], 'Went — прошедшая форма от go.'),
      ('Did you finish the task', 'Ты закончил задачу', 'finish', ['finished', 'finishing', 'finishes'], 'После Did глагол стоит в начальной форме.'),
      ('I bought a new book last week', 'Я купил новую книгу на прошлой неделе', 'bought', ['buy', 'buying', 'buys'], 'Bought — прошедшая форма от buy.'),
      ('She visited Rome two years ago', 'Она посетила Рим два года назад', 'ago', ['last', 'before', 'since'], 'Two years ago — два года назад.')
    ]),
    (2, '✈️', 'Путешествия и отель', 'Flight, passport, check-in, luggage', [
      '<b>Check in</b> — заселиться / зарегистрироваться на рейс; <b>check out</b> — выехать из отеля.',
      '<b>Boarding pass</b> — посадочный талон; <b>gate</b> — выход на посадку.',
      '<b>Book a room</b> — забронировать номер.'
    ], [
      ('Flight', 'Рейс', '[флайт]'),
      ('Passport', 'Паспорт', '[ˈпаːспоːт]'),
      ('Luggage', 'Багаж', '[ˈлагидж]'),
      ('Hotel', 'Отель', '[хоуˈтэл]'),
      ('Booking', 'Бронирование', '[ˈбукиŋ]'),
      ('Check-in', 'Регистрация / Заезд', '[ˈчэк ин]'),
      ('Gate', 'Выход на посадку', '[гэйт]'),
      ('Delay', 'Задержка', '[диˈлэй]')
    ], [
      ('I have a hotel booking', 'У меня есть бронь в отеле', 'booking', ['luggage', 'gate', 'delay'], 'Hotel booking — бронь отеля.'),
      ('Our flight has a short delay', 'Наш рейс немного задерживается', 'delay', ['passport', 'hotel', 'gate'], 'Short delay — небольшая задержка.'),
      ('Keep your passport and boarding pass', 'Держите при себе паспорт и посадочный', 'passport', ['luggage', 'hotel', 'delay'], 'Passport — паспорт.'),
      ('Where is the check-in desk', 'Где стойка регистрации', 'desk', ['gate', 'flight', 'luggage'], 'Check-in desk — стойка регистрации.')
    ]),
    (3, '🎯', 'Планы на будущее (going to / will)', 'Going to, will, next month', [
      '<b>be going to + V</b> — заранее запланированные намерения: <i>I’m going to learn English</i>.',
      '<b>will + V</b> — спонтанные решения, обещания и прогнозы: <i>I’ll help you!</i>',
      'Отрицание от will — <b>won’t</b>.'
    ], [
      ('Plan', 'План / Планировать', '[плэн]'),
      ('Next week', 'На следующей неделе', '[нэкст уиːк]'),
      ('Goal', 'Цель', '[гоул]'),
      ('Promise', 'Обещать', '[ˈпромис]'),
      ('Hope', 'Надеяться', '[хоуп]'),
      ('Soon', 'Скоро', '[суːн]'),
      ('Maybe', 'Возможно', '[ˈмэйби]'),
      ('Decide', 'Решать', '[диˈсайд]')
    ], [
      ('I am going to start tomorrow', 'Я собираюсь начать завтра', 'going', ['go', 'went', 'will'], 'Be going to — запланированное действие.'),
      ('Do not worry I will help you', 'Не волнуйся, я тебе помогу', 'will', ['going', 'did', 'am'], 'Will используют для спонтанного обещания помочь.'),
      ('We hope to finish very soon', 'Мы надеемся закончить очень скоро', 'soon', ['ago', 'yesterday', 'last'], 'Very soon — очень скоро.'),
      ('She decided to change her goal', 'Она решила изменить свою цель', 'goal', ['soon', 'maybe', 'plan'], 'Change her goal — изменить цель.')
    ]),
    (4, '⚖️', 'Сравнения (Comparatives & Superlatives)', 'Faster, better, the best', [
      'Короткие прилагательные: <b>-er / the -est</b> (<i>fast → faster → the fastest</i>).',
      'Длинные прилагательные: <b>more / the most</b> (<i>more useful, the most important</i>).',
      'Исключения: <i>good → better → the best</i>; <i>bad → worse → the worst</i>.'
    ], [
      ('Faster', 'Быстрее', '[ˈфаːстэ]'),
      ('Better', 'Лучше', '[ˈбэтэ]'),
      ('Worse', 'Хуже', '[уёːс]'),
      ('The best', 'Лучший', '[ðэ бэст]'),
      ('More useful', 'Более полезный', '[моː ˈюːсфл]'),
      ('Easier', 'Проще', '[ˈиːзиэ]'),
      ('Compare', 'Сравнивать', '[кэмˈпээ]'),
      ('Different', 'Другой / Разный', '[ˈдифрнт]')
    ], [
      ('This route is faster than before', 'Этот маршрут быстрее, чем раньше', 'than', ['then', 'that', 'from'], 'При сравнении всегда используется слово than.'),
      ('Practice makes speaking much easier', 'Практика делает речь намного проще', 'easier', ['easy', 'easiest', 'more easy'], 'Easy → easier (y меняется на ier).'),
      ('This is the best coffee here', 'Это лучший кофе здесь', 'best', ['better', 'good', 'most good'], 'Превосходная степень: the best.'),
      ('Let us compare two different options', 'Давай сравним два разных варианта', 'compare', ['better', 'worse', 'faster'], 'Compare options — сравнить варианты.')
    ]),
    (5, '🤝', 'Вежливые просьбы и советы', 'Could, should, must, have to', [
      '<b>Could you...?</b> — вежливее, чем <i>Can you...?</i>',
      '<b>Have to</b> — внешняя необходимость (правила, график); <b>must</b> — личная важность.',
      '<b>Should / shouldn’t</b> — совет («стоит / не стоит»).'
    ], [
      ('Could', 'Могли бы', '[куд]'),
      ('Should', 'Следует / Стоит', '[шуд]'),
      ('Must', 'Должен', '[маст]'),
      ('Advice', 'Совет', '[эдˈвайс]'),
      ('Polite', 'Вежливый', '[пэˈлайт]'),
      ('Explain', 'Объяснять', '[икˈсплэйн]'),
      ('Repeat', 'Повторять', '[риˈпиːт]'),
      ('Allow', 'Разрешать', '[эˈлау]')
    ], [
      ('Could you repeat that slowly please', 'Не могли бы вы повторить это медленно', 'Could', ['Must', 'Did', 'Are'], 'Could you ... — очень вежливая просьба.'),
      ('You should read the instructions first', 'Вам стоит сначала прочитать инструкцию', 'should', ['mustn’t', 'did', 'were'], 'Should — дружеский совет.'),
      ('I have to wake up early', 'Мне приходится вставать рано', 'to', ['for', 'at', 'in'], 'Have to + глагол — необходимость.'),
      ('Can you explain this rule again', 'Можешь объяснить это правило ещё раз', 'explain', ['repeat', 'allow', 'polite'], 'Explain a rule — объяснить правило.')
    ]),
    (6, '💼', 'Офис, задачи и дедлайны', 'Meeting, deadline, report, reply', [
      '<b>Meet a deadline</b> — уложиться в срок; <b>miss a deadline</b> — пропустить срок.',
      '<b>Reply to an email</b> — ответить на письмо.',
      '<b>In progress</b> — в работе; <b>done</b> — готово.'
    ], [
      ('Meeting', 'Встреча / Созвон', '[ˈмиːтиŋ]'),
      ('Deadline', 'Срок сдачи', '[ˈдэдлайн]'),
      ('Report', 'Отчёт', '[риˈпоːт]'),
      ('Reply', 'Ответить / Ответ', '[риˈплай]'),
      ('Task', 'Задача', '[таːск]'),
      ('Client', 'Клиент', '[ˈклайэнт]'),
      ('Project', 'Проект', '[ˈпроджэкт]'),
      ('Confirm', 'Подтвердить', '[кэнˈфёːм]')
    ], [
      ('Please confirm the meeting time', 'Пожалуйста, подтвердите время встречи', 'confirm', ['report', 'client', 'deadline'], 'Confirm the time — подтвердить время.'),
      ('We must finish before the deadline', 'Мы должны закончить до дедлайна', 'deadline', ['reply', 'meeting', 'client'], 'Before the deadline — до срока.'),
      ('I sent the weekly report today', 'Я отправил еженедельный отчёт сегодня', 'report', ['task', 'project', 'reply'], 'Weekly report — еженедельный отчёт.'),
      ('Wait for the client to reply', 'Дождись ответа клиента', 'reply', ['confirm', 'meeting', 'deadline'], 'Wait for ... to reply — ждать ответа.')
    ]),
    (7, '🏦', 'Деньги, банк и бюджет', 'Budget, save, spend, transfer', [
      '<b>Spend money on</b> — тратить деньги на что-то.',
      '<b>Save money for</b> — копить деньги на что-то.',
      '<b>Pay back</b> — вернуть долг; <b>afford</b> — позволить себе.'
    ], [
      ('Budget', 'Бюджет', '[ˈбаджит]'),
      ('Save', 'Копить / Экономить', '[сэйв]'),
      ('Spend', 'Тратить', '[спэнд]'),
      ('Transfer', 'Перевод / Переводить', '[ˈтрэнсфёː]'),
      ('Account', 'Счёт', '[эˈкаунт]'),
      ('Receipt', 'Чек', '[риˈсиːт]'),
      ('Income', 'Доход', '[ˈинкам]'),
      ('Cost', 'Стоить / Стоимость', '[кост]')
    ], [
      ('We try to save money monthly', 'Мы стараемся откладывать деньги каждый месяц', 'save', ['spend', 'cost', 'receipt'], 'Save money — копить/экономить деньги.'),
      ('Do not spend too much on snacks', 'Не трать слишком много на перекусы', 'on', ['in', 'at', 'by'], 'Spend money on — тратить деньги на.'),
      ('Keep the receipt for the return', 'Сохрани чек для возврата', 'receipt', ['income', 'budget', 'account'], 'Receipt — чек (буква p не читается!).'),
      ('Check your bank account balance', 'Проверь баланс банковского счёта', 'account', ['receipt', 'cost', 'spend'], 'Bank account — банковский счёт.')
    ]),
    (8, '🍳', 'Кухня, рецепты и вкус', 'Ingredient, bake, fry, fresh', [
      '<b>Boil</b> — варить, <b>fry</b> — жарить, <b>bake</b> — запекать, <b>slice</b> — нарезать.',
      '<b>Spicy</b> — острый, <b>sweet</b> — сладкий, <b>salty</b> — солёный, <b>sour</b> — кислый.',
      '<b>Add a little salt</b> — «Добавьте немного соли».'
    ], [
      ('Recipe', 'Рецепт', '[ˈрэсипи]'),
      ('Fresh', 'Свежий', '[фрэш]'),
      ('Sweet', 'Сладкий', '[суиːт]'),
      ('Spicy', 'Острый', '[ˈспайси]'),
      ('Boil', 'Варить / Кипятить', '[бойл]'),
      ('Bake', 'Запекать', '[бэйк]'),
      ('Slice', 'Нарезать ломтиками', '[слайс]'),
      ('Taste', 'Вкус / Пробовать', '[тэйст]')
    ], [
      ('This soup tastes really great', 'Этот суп очень вкусный на вкус', 'tastes', ['boil', 'bake', 'slice'], 'Taste great — быть отличным на вкус.'),
      ('Boil the water for five minutes', 'Вскипяти воду в течение пяти минут', 'Boil', ['Bake', 'Sweet', 'Fresh'], 'Boil the water — вскипятить воду.'),
      ('I prefer spicy food over sweet', 'Я предпочитаю острую еду сладкой', 'spicy', ['boil', 'bake', 'recipe'], 'Spicy food — острая еда.'),
      ('Follow this simple pasta recipe', 'Следуй этому простому рецепту пасты', 'recipe', ['taste', 'slice', 'sweet'], 'Follow a recipe — следовать рецепту.')
    ]),
    (9, '🏠', 'Аренда и обустройство жилья', 'Apartment, rent, neighbor, repair', [
      '<b>Rent an apartment</b> — снимать квартиру; <b>landlord</b> — арендодатель.',
      '<b>Move in</b> — въехать; <b>move out</b> — съехать.',
      '<b>Fix / repair</b> — починить.'
    ], [
      ('Apartment', 'Квартира', '[эˈпаːтмэнт]'),
      ('Rent', 'Аренда / Снимать', '[рэнт]'),
      ('Neighbor', 'Сосед', '[ˈнэйбэ]'),
      ('Floor', 'Этаж / Пол', '[флоː]'),
      ('Key', 'Ключ', '[киː]'),
      ('Repair', 'Ремонт / Чинить', '[риˈпээ]'),
      ('Quiet', 'Тихий', '[ˈкуайэт]'),
      ('Furniture', 'Мебель', '[ˈфёːничэ]')
    ], [
      ('They rent a quiet apartment', 'Они снимают тихую квартиру', 'rent', ['key', 'floor', 'neighbor'], 'Rent an apartment — снимать квартиру.'),
      ('Our flat is on the fifth floor', 'Наша квартира на пятом этаже', 'on', ['in', 'at', 'to'], 'Этаж всегда с предлогом on: on the fifth floor.'),
      ('We need to repair the lock', 'Нам нужно починить замок', 'repair', ['rent', 'quiet', 'floor'], 'Repair — починить.'),
      ('Did you take the house keys', 'Ты взял ключи от дома', 'keys', ['furniture', 'neighbor', 'quiet'], 'House keys — ключи от дома.')
    ]),
    (10, '🎬', 'Культура, кино и книги', 'Plot, character, review, episode', [
      '<b>Be interested in</b> — интересоваться чем-то.',
      '<b>Boring</b> (скучный — о фильме) vs <b>bored</b> (скучающий — о человеке).',
      '<b>Recommend</b> — рекомендовать.'
    ], [
      ('Plot', 'Сюжет', '[плот]'),
      ('Character', 'Персонаж', '[ˈкэриктэ]'),
      ('Episode', 'Серия / Эпизод', '[ˈэписоуд]'),
      ('Review', 'Отзыв / Обзор', '[риˈвьюː]'),
      ('Recommend', 'Рекомендовать', '[ˌрэкэˈмэнд]'),
      ('Exciting', 'Захватывающий', '[икˈсайтиŋ]'),
      ('Boring', 'Скучный', '[ˈбоːриŋ]'),
      ('Author', 'Автор', '[ˈоːθэ]')
    ], [
      ('The movie has an exciting plot', 'У фильма захватывающий сюжет', 'plot', ['author', 'review', 'boring'], 'Exciting plot — захватывающий сюжет.'),
      ('I read a good review online', 'Я прочитал хороший отзыв в сети', 'review', ['episode', 'character', 'author'], 'Read a review — прочитать обзор/отзыв.'),
      ('Can you recommend a short series', 'Можешь порекомендовать короткий сериал', 'recommend', ['boring', 'plot', 'author'], 'Recommend — порекомендовать.'),
      ('We watched the final episode yesterday', 'Мы посмотрели финальную серию вчера', 'episode', ['review', 'author', 'boring'], 'Final episode — финальная серия.')
    ]),
    (11, '🔄', 'Прошедшее длительное (Past Continuous)', 'was/were + V-ing, while, when', [
      '<b>Past Continuous (was/were + V-ing)</b> — фон в прошлом: <i>I was reading when you called</i>.',
      'Длительное действие — <b>Past Continuous</b>, внезапное короткое — <b>Past Simple</b>.',
      '<b>While</b> часто вводит длительный фон: <i>while I was walking</i>.'
    ], [
      ('While', 'В то время как', '[уайл]'),
      ('Suddenly', 'Внезапно', '[ˈсаднли]'),
      ('Was reading', 'Читал (в процессе)', '[уоз ˈриːдиŋ]'),
      ('Were walking', 'Гуляли (в процессе)', '[уёː ˈуоːкиŋ]'),
      ('Happened', 'Случилось', '[ˈхэпнд]'),
      ('Called', 'Позвонил', '[коːлд]'),
      ('Raining', 'Шёл дождь', '[ˈрэйниŋ]'),
      ('Driving', 'Вёл машину', '[ˈдрайвиŋ]')
    ], [
      ('I was reading when you called', 'Я читал, когда ты позвонил', 'was', ['were', 'am', 'did'], 'Для I/he/she/it в Past Continuous используется was.'),
      ('It was raining while we walked', 'Шёл дождь, пока мы шли', 'while', ['ago', 'than', 'until'], 'While — в то время как.'),
      ('They were driving home at eight', 'Они ехали домой в восемь', 'were', ['was', 'are', 'did'], 'Для they/we/you используется were.'),
      ('Suddenly the lights went out', 'Внезапно погас свет', 'Suddenly', ['While', 'Raining', 'Driving'], 'Suddenly — внезапно.')
    ]),
    (12, '📦', 'Посылки, сервисы и поддержка', 'Delivery, order, return, refund', [
      '<b>Track a package</b> — отслеживать посылку.',
      '<b>Out of stock</b> — нет в наличии; <b>in stock</b> — в наличии.',
      '<b>Ask for a refund</b> — запросить возврат средств.'
    ], [
      ('Delivery', 'Доставка', '[диˈливэри]'),
      ('Package', 'Посылка', '[ˈпэкидж]'),
      ('Return', 'Возврат / Вернуть', '[риˈтёːн]'),
      ('Refund', 'Возврат денег', '[ˈриːфанд]'),
      ('Support', 'Поддержка', '[сэˈпоːт]'),
      ('Damaged', 'Повреждённый', '[ˈдэмиджд]'),
      ('Track', 'Отслеживать', '[трэк]'),
      ('Exchange', 'Обмен / Обменять', '[иксˈчэйндж]')
    ], [
      ('You can track your package online', 'Вы можете отслеживать посылку онлайн', 'track', ['refund', 'damaged', 'support'], 'Track a package — отслеживать посылку.'),
      ('The item arrived slightly damaged', 'Товар пришёл слегка повреждённым', 'damaged', ['delivery', 'support', 'track'], 'Arrived damaged — пришёл повреждённым.'),
      ('I contacted customer support today', 'Я связался со службой поддержки сегодня', 'support', ['package', 'refund', 'track'], 'Customer support — служба поддержки.'),
      ('They promised a full refund soon', 'Они пообещали полный возврат средств скоро', 'refund', ['delivery', 'damaged', 'track'], 'Full refund — полный возврат денег.')
    ]),
  ],

  'B1': [
    (1, '🏆', 'Опыт и результат (Present Perfect)', 'Have done, ever, never, already', [
      '<b>Present Perfect (have/has + V3)</b> связывает прошлое с настоящим: опыт или результат к текущему моменту.',
      'Маркеры: <b>ever</b> (когда-либо), <b>never</b>, <b>already</b> (уже), <b>yet</b> (ещё не), <b>just</b> (только что).',
      'Если указано точное время в прошлом (<i>yesterday, in 2022</i>), используем <b>Past Simple</b>, не Perfect!'
    ], [
      ('Already', 'Уже', '[оːлˈрэди]'),
      ('Yet', 'Ещё / Уже (в вопр.)', '[йет]'),
      ('Just', 'Только что', '[джаст]'),
      ('Experience', 'Опыт', '[икˈспиэриэнс]'),
      ('Achieve', 'Достигать', '[эˈчиːв]'),
      ('Improve', 'Улучшать', '[имˈпруːв]'),
      ('Ever', 'Когда-либо', '[ˈэвэ]'),
      ('Since', 'С тех пор как', '[синс]')
    ], [
      ('Have you ever visited Japan', 'Ты когда-нибудь бывал в Японии', 'ever', ['never', 'yet', 'since'], 'Ever ставится в вопросах об опыте.'),
      ('I have already finished the report', 'Я уже закончил отчёт', 'already', ['yet', 'ever', 'since'], 'Already — уже (в утверждениях).'),
      ('She has not replied yet', 'Она ещё не ответила', 'yet', ['already', 'just', 'ever'], 'Yet ставится в конце отрицаний и вопросов.'),
      ('We have worked together since May', 'Мы работаем вместе с мая', 'since', ['for', 'ago', 'yet'], 'Since + точка отсчёта; for + длительность.')
    ]),
    (2, '🔀', 'Условия (1st & 2nd Conditional)', 'If it rains..., If I had...', [
      '<b>1st Conditional (реальное будущее):</b> If + Present Simple, <b>will + V</b> (<i>If I study, I will pass</i>).',
      '<b>2nd Conditional (воображаемое):</b> If + Past Simple, <b>would + V</b> (<i>If I had time, I would travel</i>).',
      'Внутри части с <b>if</b> никогда не ставим will!'
    ], [
      ('Condition', 'Условие', '[кэнˈдишн]'),
      ('Unless', 'Если не', '[анˈлэс]'),
      ('Would', 'Бы (условие)', '[ууд]'),
      ('Result', 'Результат', '[риˈзалт]'),
      ('Opportunity', 'Возможность', '[ˌопэˈтьюːнити]'),
      ('Imagine', 'Представить', '[иˈмэджин]'),
      ('Suppose', 'Предположим', '[сэˈпоуз]'),
      ('Otherwise', 'Иначе', '[ˈаðэуайз]')
    ], [
      ('If you practice daily you will succeed', 'Если будешь практиковаться ежедневно, преуспеешь', 'practice', ['will practice', 'practiced', 'practicing'], 'После if в 1st Conditional стоит Present Simple.'),
      ('If I had more time I would learn', 'Если бы у меня было больше времени, я бы учился', 'would', ['will', 'am', 'did'], '2nd Conditional: If + Past, would + V.'),
      ('We will miss the train unless we hurry', 'Мы опоздаем на поезд, если не поторопимся', 'unless', ['if', 'would', 'otherwise'], 'Unless = if not («если не»).'),
      ('Imagine having such a great opportunity', 'Представь себе такую отличную возможность', 'opportunity', ['condition', 'unless', 'otherwise'], 'Great opportunity — отличная возможность.')
    ]),
    (3, '💻', 'IT, безопасность и цифровая работа', 'Update, backup, privacy, breach', [
      '<b>Back up data</b> — делать резервную копию; <b>two-factor authentication</b> — 2FA.',
      '<b>Encrypt</b> — шифровать; <b>vulnerability</b> — уязвимость; <b>patch</b> — исправление.',
      '<b>Deploy</b> — выкатить в продакшн.'
    ], [
      ('Security', 'Безопасность', '[сиˈкьюэрити]'),
      ('Encrypt', 'Шифровать', '[инˈкрипт]'),
      ('Backup', 'Резервная копия', '[ˈбэкап]'),
      ('Update', 'Обновление', '[апˈдэйт]'),
      ('Privacy', 'Конфиденциальность', '[ˈпрайвэси]'),
      ('Feature', 'Функция', '[ˈфиːчэ]'),
      ('Deploy', 'Развернуть / Выкатить', '[диˈплой]'),
      ('Access', 'Доступ', '[ˈэксэс]')
    ], [
      ('Always encrypt sensitive user data', 'Всегда шифруй чувствительные данные пользователей', 'encrypt', ['deploy', 'backup', 'feature'], 'Encrypt data — шифровать данные.'),
      ('We need a reliable daily backup', 'Нам нужна надёжная ежедневная резервная копия', 'backup', ['privacy', 'access', 'feature'], 'Daily backup — ежедневный бэкап.'),
      ('Restrict access to critical systems', 'Ограничьте доступ к критическим системам', 'access', ['update', 'feature', 'deploy'], 'Restrict access — ограничить доступ.'),
      ('The team deployed a new security update', 'Команда выкатила новое обновление безопасности', 'update', ['privacy', 'backup', 'access'], 'Security update — обновление безопасности.')
    ]),
    (4, '🎤', 'Собеседование и карьера', 'Strength, weakness, skill, remote', [
      '<b>Be responsible for</b> — отвечать за что-то.',
      '<b>Look forward to + V-ing</b> — с нетерпением ждать (<i>I look forward to hearing from you</i>).',
      '<b>Full-time / part-time / remote</b> — полная занятость / частичная / удалёнка.'
    ], [
      ('Interview', 'Собеседование', '[ˈинтэвьюː]'),
      ('Skill', 'Навык', '[скил]'),
      ('Remote', 'Удалённый', '[риˈмоут]'),
      ('Responsible', 'Ответственный', '[риˈспонсэбл]'),
      ('Challenge', 'Вызов / Сложная задача', '[ˈчэлиндж]'),
      ('Strength', 'Сильная сторона', '[стрэŋθ]'),
      ('Career', 'Карьера', '[кэˈриэ]'),
      ('Feedback', 'Обратная связь', '[ˈфиːдбэк]')
    ], [
      ('I am responsible for system security', 'Я отвечаю за безопасность систем', 'for', ['to', 'at', 'with'], 'Responsible for — ответственный за.'),
      ('She prefers remote work with flexible hours', 'Она предпочитает удалённую работу с гибким графиком', 'remote', ['skill', 'feedback', 'career'], 'Remote work — удалённая работа.'),
      ('Thank you for the constructive feedback', 'Спасибо за конструктивную обратную связь', 'feedback', ['interview', 'remote', 'strength'], 'Constructive feedback — конструктивная обратная связь.'),
      ('Every challenge helps build new skills', 'Каждый вызов помогает развивать новые навыки', 'skills', ['remote', 'interview', 'feedback'], 'Build new skills — развивать навыки.')
    ]),
    (5, '🔄', 'Пассивный залог (Passive Voice)', 'Is made, was built, has been sent', [
      '<b>Passive Voice (be + V3)</b> используется, когда важнее сам результат, а не исполнитель.',
      'Настоящее: <i>English is spoken here</i>. Прошедшее: <i>The app was built yesterday</i>.',
      'Исполнителя можно добавить через <b>by</b>: <i>written by the team</i>.'
    ], [
      ('Built', 'Построен', '[билт]'),
      ('Written', 'Написан', '[ˈритн]'),
      ('Delivered', 'Доставлен', '[диˈливэд]'),
      ('Checked', 'Проверен', '[чэкт]'),
      ('Created', 'Создан', '[криˈэйтид]'),
      ('Designed', 'Спроектирован', '[диˈзайнд]'),
      ('Fixed', 'Исправлен', '[фикст]'),
      ('Solved', 'Решён', '[солвд]')
    ], [
      ('The issue was fixed this morning', 'Проблема была исправлена этим утром', 'was', ['is', 'were', 'did'], 'Прошедший пассив ед. ч.: was + V3.'),
      ('All files are checked automatically', 'Все файлы проверяются автоматически', 'checked', ['check', 'checking', 'checks'], 'В пассиве всегда 3-я форма глагола (V3).'),
      ('This platform was designed for learners', 'Эта платформа была спроектирована для учеников', 'designed', ['design', 'designing', 'designs'], 'Was designed — была спроектирована.'),
      ('The problem has finally been solved', 'Проблема наконец была решена', 'solved', ['solve', 'solving', 'solves'], 'Present Perfect Passive: has been + V3.')
    ]),
    (6, '🗣️', 'Мнение, аргументы и дискуссия', 'In my opinion, however, although', [
      'Выражаем мнение: <b>In my opinion / From my point of view / I believe that...</b>',
      'Связки контраста: <b>however</b> (однако), <b>although</b> (хотя), <b>on the other hand</b> (с другой стороны).',
      '<b>Agree with a person / agree on a plan</b>.'
    ], [
      ('Opinion', 'Мнение', '[эˈпиньэн]'),
      ('However', 'Однако', '[хауˈэвэ]'),
      ('Although', 'Хотя', '[оːлˈðоу]'),
      ('Reason', 'Причина / Довод', '[ˈриːзн]'),
      ('Agree', 'Соглашаться', '[эˈгриː]'),
      ('Advantage', 'Преимущество', '[эдˈваːнтидж]'),
      ('Solution', 'Решение', '[сэˈлуːшн]'),
      ('Conclusion', 'Вывод', '[кэнˈклуːжн]')
    ], [
      ('In my opinion this solution works best', 'По моему мнению, это решение работает лучше всего', 'opinion', ['however', 'although', 'agree'], 'In my opinion — по моему мнению.'),
      ('The plan is simple however it takes time', 'План простой, однако он требует времени', 'however', ['opinion', 'agree', 'reason'], 'However — однако.'),
      ('Although it was hard we finished early', 'Хотя было трудно, мы закончили раньше', 'Although', ['However', 'Reason', 'Agree'], 'Although — хотя (вводит придаточное).'),
      ('The main advantage is fast speed', 'Главное преимущество — высокая скорость', 'advantage', ['conclusion', 'opinion', 'reason'], 'Main advantage — главное преимущество.')
    ]),
    (7, '⚡', 'Фразовые глаголы в реальной речи', 'Figure out, give up, look up, set up', [
      '<b>Figure out</b> — разобраться / понять; <b>set up</b> — настроить / организовать.',
      '<b>Give up</b> — сдаваться; <b>keep going</b> — продолжать идти вперёд.',
      '<b>Look up</b> — искать информацию в словаре/сети; <b>find out</b> — выяснить.'
    ], [
      ('Figure out', 'Разобраться / Понять', '[ˈфигэ аут]'),
      ('Set up', 'Настроить', '[сэт ап]'),
      ('Give up', 'Сдаваться', '[гив ап]'),
      ('Find out', 'Выяснить', '[файнд аут]'),
      ('Look up', 'Найти в словаре', '[лук ап]'),
      ('Carry on', 'Продолжать', '[ˈкэри он]'),
      ('Run out', 'Закончиться (о запасе)', '[ран аут]'),
      ('Pick up', 'Подхватить / Забрать', '[пик ап]')
    ], [
      ('Never give up when learning English', 'Никогда не сдавайся, изучая английский', 'up', ['out', 'on', 'off'], 'Give up — сдаваться.'),
      ('We quickly figured out the bug', 'Мы быстро разобрались с ошибкой', 'out', ['up', 'on', 'in'], 'Figure out — разобраться, понять.'),
      ('Let me set up the new server', 'Дай мне настроить новый сервер', 'set', ['give', 'run', 'carry'], 'Set up — настроить.'),
      ('We need to find out the cause', 'Нам нужно выяснить причину', 'find', ['give', 'pick', 'run'], 'Find out — выяснить.')
    ]),
    (8, '📝', 'Деловая переписка и презентации', 'Attach, regarding, clarify, summary', [
      '<b>Regarding...</b> — «Касательно...»; <b>Please find attached...</b> — «Во вложении...».',
      '<b>Clarify</b> — уточнить; <b>follow up</b> — вернуться с обновлением.',
      'Завершение письма: <b>Best regards / Kind regards</b>.'
    ], [
      ('Regarding', 'Касательно', '[риˈгаːдиŋ]'),
      ('Attach', 'Прикрепить файл', '[эˈтэч]'),
      ('Clarify', 'Уточнить', '[ˈклэрифай]'),
      ('Summary', 'Краткое резюме', '[ˈсамэри]'),
      ('Update', 'Обновление статуса', '[ˈапдэйт]'),
      ('Schedule', 'Запланировать', '[ˈшэдьюːл]'),
      ('Regards', 'С уважением', '[риˈгаːдз]'),
      ('Details', 'Подробности', '[ˈдиːтэйлз]')
    ], [
      ('I am writing regarding our next release', 'Я пишу касательно нашего следующего релиза', 'regarding', ['attach', 'regards', 'summary'], 'Regarding — касательно (деловой стиль).'),
      ('Could you clarify the second requirement', 'Не могли бы вы уточнить второе требование', 'clarify', ['attach', 'regards', 'details'], 'Clarify — прояснить, уточнить.'),
      ('Here is a brief summary of results', 'Вот краткое резюме результатов', 'summary', ['attach', 'clarify', 'regarding'], 'Brief summary — краткое резюме.'),
      ('Please attach the document to your email', 'Пожалуйста, прикрепите документ к письму', 'attach', ['clarify', 'summary', 'regards'], 'Attach to — прикрепить к.')
    ]),
    (9, '🧠', 'Привычки, обучение и продуктивность', 'Habit, focus, consistent, memory', [
      '<b>Used to + V</b> — привычка в прошлом, которой больше нет (<i>I used to skip practice</i>).',
      '<b>Be used to + V-ing</b> — «привыкнуть к чему-то» (<i>I am used to studying daily</i>).',
      '<b>Consistent</b> — регулярный, последовательный.'
    ], [
      ('Habit', 'Привычка', '[ˈхэбит]'),
      ('Focus', 'Фокус / Сосредоточиться', '[ˈфоукэс]'),
      ('Consistent', 'Регулярный', '[кэнˈсистэнт]'),
      ('Memory', 'Память', '[ˈмэмэри]'),
      ('Progress', 'Прогресс', '[ˈпроугрэс]'),
      ('Routine', 'Рутина / Режим', '[руːˈтиːн]'),
      ('Effective', 'Эффективный', '[иˈфэктив]'),
      ('Distraction', 'Отвлечение', '[диˈстрэкшн]')
    ], [
      ('Daily repetition is the most effective habit', 'Ежедневное повторение — самая эффективная привычка', 'habit', ['memory', 'distraction', 'focus'], 'Effective habit — эффективная привычка.'),
      ('Turn off notifications to avoid distraction', 'Отключи уведомления, чтобы избежать отвлечений', 'distraction', ['progress', 'routine', 'memory'], 'Avoid distraction — избегать отвлечений.'),
      ('Being consistent brings steady progress', 'Регулярность приносит стабильный прогресс', 'consistent', ['distraction', 'memory', 'habit'], 'Steady progress — стабильный прогресс.'),
      ('Short sessions strengthen long-term memory', 'Короткие сессии укрепляют долговременную память', 'memory', ['routine', 'distraction', 'focus'], 'Long-term memory — долговременная память.')
    ]),
    (10, '🌍', 'Путешествия без проблем и форс-мажоры', 'Insurance, customs, cancel, route', [
      '<b>In case of</b> — в случае чего-либо.',
      '<b>Be supposed to</b> — «должен по плану/расписанию» (<i>The flight was supposed to leave at 6</i>).',
      '<b>Sort out</b> — уладить проблему.'
    ], [
      ('Insurance', 'Страховка', '[инˈшуэрэнс]'),
      ('Customs', 'Таможня', '[ˈкастэмз]'),
      ('Cancel', 'Отменить', '[ˈкэнсл]'),
      ('Route', 'Маршрут', '[руːт]'),
      ('Emergency', 'Экстренный случай', '[иˈмёːджэнси]'),
      ('Alternative', 'Альтернатива', '[оːлˈтёːнэтив]'),
      ('Connection', 'Пересадка / Связь', '[кэˈнэкшн]'),
      ('Confirm', 'Подтверждать', '[кэнˈфёːм]')
    ], [
      ('Always get travel insurance before flying', 'Всегда оформляй туристическую страховку перед перелётом', 'insurance', ['customs', 'route', 'cancel'], 'Travel insurance — туристическая страховка.'),
      ('They had to cancel the evening flight', 'Им пришлось отменить вечерний рейс', 'cancel', ['route', 'customs', 'insurance'], 'Cancel a flight — отменить рейс.'),
      ('Let us find a faster alternative route', 'Давай найдём более быстрый альтернативный маршрут', 'route', ['customs', 'emergency', 'insurance'], 'Alternative route — альтернативный маршрут.'),
      ('We nearly missed our flight connection', 'Мы чуть не опоздали на пересадку', 'connection', ['insurance', 'customs', 'cancel'], 'Flight connection — стыковка / пересадка.')
    ]),
    (11, '📰', 'Новости, технологии и тренды', 'Artificial, reliable, source, impact', [
      '<b>According to...</b> — «Согласно...» (ссылка на источник).',
      '<b>Have an impact on</b> — оказывать влияние на что-то.',
      '<b>Fact-check / reliable source</b> — проверка фактов / надёжный источник.'
    ], [
      ('Source', 'Источник', '[соːс]'),
      ('Reliable', 'Надёжный', '[риˈлайэбл]'),
      ('Impact', 'Влияние', '[ˈимпэкт]'),
      ('Trend', 'Тренд', '[трэнд]'),
      ('Research', 'Исследование', '[риˈсёːч]'),
      ('Device', 'Устройство', '[диˈвайс]'),
      ('Modern', 'Современный', '[ˈмодн]'),
      ('Verify', 'Проверять / Подтверждать', '[ˈвэрифай]')
    ], [
      ('Always verify news from reliable sources', 'Всегда проверяй новости по надёжным источникам', 'reliable', ['modern', 'device', 'trend'], 'Reliable sources — надёжные источники.'),
      ('New tools have a huge impact on work', 'Новые инструменты сильно влияют на работу', 'impact', ['source', 'device', 'verify'], 'Have an impact on — оказывать влияние на.'),
      ('According to recent research users prefer speed', 'Согласно недавнему исследованию, пользователи ценят скорость', 'research', ['device', 'modern', 'verify'], 'According to research — согласно исследованию.'),
      ('Modern devices sync data in seconds', 'Современные устройства синхронизируют данные за секунды', 'devices', ['sources', 'trends', 'impacts'], 'Modern devices — современные устройства.')
    ]),
    (12, '🚀', 'Свободное общение и итоговый B1', 'Fluently, confident, express, milestone', [
      '<b>Reported Speech (косвенная речь):</b> <i>He said (that) he was ready</i> — сдвиг времени назад.',
      '<b>Feel confident about</b> — чувствовать уверенность в чём-то.',
      '<b>Keep practicing</b> — продолжать практиковаться (после keep всегда -ing!).'
    ], [
      ('Fluent', 'Беглый (о речи)', '[ˈфлуːэнт]'),
      ('Confident', 'Уверенный', '[ˈконфидэнт]'),
      ('Express', 'Выражать', '[икˈспрэс]'),
      ('Conversation', 'Разговор / Беседа', '[ˌконвэˈсэйшн]'),
      ('Understand', 'Понимать', '[ˌандэˈстэнд]'),
      ('Natural', 'Естественный', '[ˈнэчрэл]'),
      ('Milestone', 'Важный этап', '[ˈмайлстоун]'),
      ('Success', 'Успех', '[сэкˈсэс]')
    ], [
      ('You can express your thoughts clearly now', 'Теперь ты можешь ясно выражать свои мысли', 'express', ['milestone', 'fluent', 'natural'], 'Express thoughts — выражать мысли.'),
      ('Daily practice makes you feel confident', 'Ежедневная практика даёт чувство уверенности', 'confident', ['conversation', 'milestone', 'express'], 'Feel confident — чувствовать себя уверенно.'),
      ('Finishing B1 is a major milestone', 'Завершение B1 — важный рубеж', 'milestone', ['natural', 'express', 'understand'], 'Major milestone — важный этап.'),
      ('Keep practicing to speak more naturally', 'Продолжай практиковаться, чтобы говорить естественнее', 'practicing', ['practice', 'practiced', 'practices'], 'После keep глагол всегда идёт с -ing.')
    ]),
  ],
}

LESSON_KINDS = [
  ('1', '📖', 'Новые слова'),
  ('2', '💬', 'Фразы и грамматика'),
  ('3', '🎧', 'На слух'),
  ('4', '✍️', 'Сборка и перевод'),
  ('5', '🏆', 'Зачёт модуля'),
]

def unique_opts(correct, pool):
  opts = [correct]
  for x in pool:
    if x != correct and x not in opts:
      opts.append(x)
    if len(opts) == 4:
      break
  # Deterministic shuffle-like order based on string hash
  h = sum(ord(c) for c in correct) % 4
  return opts[h:] + opts[:h]

def build_tiles_bank(sentence, extra_words):
  tokens = sentence.split()
  bank = list(tokens)
  for w in extra_words:
    clean = w.split()[0]
    if clean not in bank:
      bank.append(clean)
    if len(bank) >= len(tokens) + 2:
      break
  return bank

def build_level_units(level, modules):
  units = []
  all_en = [w[0] for m in modules for w in m[5]]
  all_ru = [w[1] for m in modules for w in m[5]]

  for m_idx, (num, icon, title, subtitle, guide, words, sents) in enumerate(modules):
    mod_id = f'{level.lower()}-m{num}'
    w_objs = [{'en': en, 'ru': ru, 'tr': tr} for en, ru, tr in words]
    en_pool = [w[0] for w in words] + all_en
    ru_pool = [w[1] for w in words] + all_ru

    for l_idx, (l_num, l_icon, l_name) in enumerate(LESSON_KINDS):
      # Keep very first A0 lesson as 'a0-1' for guest & legacy compatibility
      if level == 'A0' and num == 1 and l_idx == 0:
        uid = 'a0-1'
      else:
        uid = f'{level.lower()}-m{num}-l{l_num}'

      qs = []
      if l_idx == 0:
        # Lesson 1: Новые слова (choice EN->RU, pairs, choice RU->EN, listen, choice)
        w0, w1, w2, w3, w4, w5 = words[0], words[1], words[2], words[3], words[4], words[5]
        qs.append({
          'type': 'choice', 'prompt': f'Что означает «{w0[0]}»?', 'speak': w0[0],
          'options': unique_opts(w0[1], ru_pool), 'answer': w0[1],
          'explain': f'{w0[0]} {w0[2]} — {w0[1]}.'
        })
        qs.append({
          'type': 'pairs', 'prompt': 'Соедините новые слова с переводом',
          'pairs': [[w0[0], w0[1]], [w1[0], w1[1]], [w2[0], w2[1]], [w3[0], w3[1]]]
        })
        qs.append({
          'type': 'choice', 'prompt': f'Как сказать по-английски «{w4[1]}»?', 'speak': w4[0],
          'options': unique_opts(w4[0], en_pool), 'answer': w4[0],
          'explain': f'«{w4[1]}» переводится как {w4[0]} {w4[2]}.'
        })
        qs.append({
          'type': 'listen', 'prompt': 'Прослушайте и выберите слово', 'speak': w5[0],
          'options': unique_opts(w5[0], en_pool), 'answer': w5[0],
          'explain': f'{w5[0]} — {w5[1]}.'
        })
        w6 = words[6]
        qs.append({
          'type': 'choice', 'prompt': f'Выберите перевод слова «{w6[0]}»', 'speak': w6[0],
          'options': unique_opts(w6[1], ru_pool), 'answer': w6[1],
          'explain': f'{w6[0]} {w6[2]} — {w6[1]}.'
        })

      elif l_idx == 1:
        # Lesson 2: Фразы и грамматика (fill-in choice x2, tiles x2, choice)
        s0, s1, s2, s3 = sents[0], sents[1], sents[2], sents[3]
        blank0 = s0[0].replace(s0[2], '___', 1)
        blank1 = s1[0].replace(s1[2], '___', 1)
        qs.append({
          'type': 'choice', 'prompt': f'Заполните пропуск: «{blank0}» ({s0[1]})', 'speak': s0[0],
          'options': unique_opts(s0[2], s0[3]), 'answer': s0[2], 'explain': s0[4]
        })
        qs.append({
          'type': 'tiles', 'prompt': f'Соберите фразу: «{s0[1]}»', 'target': s0[0],
          'bank': build_tiles_bank(s0[0], en_pool), 'speak': s0[0], 'explain': s0[4]
        })
        qs.append({
          'type': 'choice', 'prompt': f'Выберите правильное слово: «{blank1}» ({s1[1]})', 'speak': s1[0],
          'options': unique_opts(s1[2], s1[3]), 'answer': s1[2], 'explain': s1[4]
        })
        qs.append({
          'type': 'tiles', 'prompt': f'Соберите фразу: «{s2[1]}»', 'target': s2[0],
          'bank': build_tiles_bank(s2[0], en_pool), 'speak': s2[0], 'explain': s2[4]
        })
        w7 = words[7]
        qs.append({
          'type': 'choice', 'prompt': f'Как переводится «{w7[0]}»?', 'speak': w7[0],
          'options': unique_opts(w7[1], ru_pool), 'answer': w7[1],
          'explain': f'{w7[0]} {w7[2]} — {w7[1]}.'
        })

      elif l_idx == 2:
        # Lesson 3: На слух (listen x3, pairs, tiles with audio)
        s0, s1, s2, s3 = sents[0], sents[1], sents[2], sents[3]
        qs.append({
          'type': 'listen', 'prompt': 'Послушайте и выберите верное слово', 'speak': words[2][0],
          'options': unique_opts(words[2][0], en_pool), 'answer': words[2][0],
          'explain': f'{words[2][0]} — {words[2][1]}.'
        })
        qs.append({
          'type': 'listen', 'prompt': 'Что вы услышали?', 'speak': words[6][0],
          'options': unique_opts(words[6][1], ru_pool), 'answer': words[6][1],
          'explain': f'{words[6][0]} — {words[6][1]}.'
        })
        qs.append({
          'type': 'pairs', 'prompt': 'Закрепите пары слов из модуля',
          'pairs': [[words[4][0], words[4][1]], [words[5][0], words[5][1]], [words[6][0], words[6][1]], [words[7][0], words[7][1]]]
        })
        qs.append({
          'type': 'listen', 'prompt': 'Прослушайте фразу и выберите перевод', 'speak': s1[0],
          'options': unique_opts(s1[1], [x[1] for x in sents] + ru_pool), 'answer': s1[1], 'explain': s1[4]
        })
        qs.append({
          'type': 'tiles', 'prompt': f'Прослушайте и соберите: «{s3[1]}»', 'target': s3[0],
          'bank': build_tiles_bank(s3[0], en_pool), 'speak': s3[0], 'explain': s3[4]
        })

      elif l_idx == 3:
        # Lesson 4: Сборка и перевод (tiles, type, choice fill-in, tiles, type)
        s0, s1, s2, s3 = sents[0], sents[1], sents[2], sents[3]
        blank2 = s2[0].replace(s2[2], '___', 1)
        qs.append({
          'type': 'tiles', 'prompt': f'Переведите и соберите: «{s1[1]}»', 'target': s1[0],
          'bank': build_tiles_bank(s1[0], en_pool), 'speak': s1[0], 'explain': s1[4]
        })
        qs.append({
          'type': 'type', 'prompt': f'Напишите по-английски: «{words[1][1]}»',
          'answer': words[1][0], 'speak': words[1][0],
          'explain': f'Правильно: {words[1][0]} {words[1][2]}.'
        })
        qs.append({
          'type': 'choice', 'prompt': f'Вставьте слово: «{blank2}» ({s2[1]})', 'speak': s2[0],
          'options': unique_opts(s2[2], s2[3]), 'answer': s2[2], 'explain': s2[4]
        })
        qs.append({
          'type': 'tiles', 'prompt': f'Соберите предложение: «{s3[1]}»', 'target': s3[0],
          'bank': build_tiles_bank(s3[0], en_pool), 'speak': s3[0], 'explain': s3[4]
        })
        qs.append({
          'type': 'type', 'prompt': f'Введите перевод слова «{words[3][1]}»',
          'answer': words[3][0], 'speak': words[3][0],
          'explain': f'{words[3][0]} — {words[3][1]}.'
        })

      else:
        # Lesson 5: 🏆 Зачёт модуля (6 mixed mastery questions across all 5 types)
        s0, s1, s2, s3 = sents[0], sents[1], sents[2], sents[3]
        blank3 = s3[0].replace(s3[2], '___', 1)
        qs.append({
          'type': 'choice', 'prompt': f'Зачёт: «{blank3}» ({s3[1]})', 'speak': s3[0],
          'options': unique_opts(s3[2], s3[3]), 'answer': s3[2], 'explain': s3[4]
        })
        qs.append({
          'type': 'pairs', 'prompt': 'Зачёт: соедините ключевые слова модуля',
          'pairs': [[words[0][0], words[0][1]], [words[2][0], words[2][1]], [words[5][0], words[5][1]], [words[7][0], words[7][1]]]
        })
        qs.append({
          'type': 'listen', 'prompt': 'Зачёт на слух: выберите перевод фразы', 'speak': s2[0],
          'options': unique_opts(s2[1], [x[1] for x in sents] + ru_pool), 'answer': s2[1], 'explain': s2[4]
        })
        qs.append({
          'type': 'tiles', 'prompt': f'Зачёт: соберите «{s0[1]}»', 'target': s0[0],
          'bank': build_tiles_bank(s0[0], en_pool), 'speak': s0[0], 'explain': s0[4]
        })
        qs.append({
          'type': 'type', 'prompt': f'Зачёт: напишите по-английски «{words[4][1]}»',
          'answer': words[4][0], 'speak': words[4][0],
          'explain': f'{words[4][0]} {words[4][2]} — {words[4][1]}.'
        })
        qs.append({
          'type': 'choice', 'prompt': f'Финальный вопрос модуля: «{s1[1]}»', 'speak': s1[0],
          'options': unique_opts(s1[0], [x[0] for x in sents]), 'answer': s1[0], 'explain': s1[4]
        })

      units.append({
        'id': uid,
        'level': level,
        'modId': mod_id,
        'modNum': num,
        'modTitle': title,
        'modIcon': icon,
        'lessonNum': int(l_num),
        'icon': l_icon if l_idx == 4 else icon,
        'title': f'{l_name}',
        'subtitle': f'{title} · Урок {l_num}/5',
        'guide': guide,
        'words': w_objs if l_idx in (0, 4) else w_objs[:4],
        'lessons': qs
      })
  return units

def validate_units(level, units):
  assert len(units) == 60, f'{level}: expected 60 lessons, got {len(units)}'
  seen_ids = set()
  for u in units:
    assert u['id'] not in seen_ids, f'Duplicate unit id: {u["id"]}'
    seen_ids.add(u['id'])
    assert len(u['lessons']) >= 5, f'{u["id"]}: too few questions'
    for q in u['lessons']:
      assert q.get('prompt'), f'{u["id"]}: empty prompt'
      t = q['type']
      if t in ('choice', 'listen'):
        opts = q['options']
        assert len(opts) == 4 and len(set(opts)) == 4, f'{u["id"]}: bad options {opts}'
        assert q['answer'] in opts, f'{u["id"]}: answer not in options'
        if t == 'listen':
          assert q.get('speak'), f'{u["id"]}: empty speak'
      elif t == 'pairs':
        ps = q['pairs']
        assert len(ps) == 4 and len(set(x[0] for x in ps)) == 4 and len(set(x[1] for x in ps)) == 4
      elif t == 'tiles':
        for tok in q['target'].split():
          assert tok in q['bank'], f'{u["id"]}: token {tok} missing from bank'
      elif t == 'type':
        assert q.get('answer') and q.get('speak')

out_dir = Path('/workspace/lingo-quest/curriculum')
total = 0
for lv, mods in CURRICULUM.items():
  units = build_level_units(lv, mods)
  validate_units(lv, units)
  total += len(units)
  js = (
    f'/* SnakeSpeak Curriculum {lv} — 12 modules x 5 lessons = 60 lessons (lazy-loaded) */\n'
    f'window.LQ_LEVELS = window.LQ_LEVELS || {{}};\n'
    f'window.LQ_LEVELS[{json.dumps(lv)}] = {json.dumps(units, ensure_ascii=False)};\n'
  )
  fp = out_dir / f'{lv.lower()}.js'
  fp.write_text(js, encoding='utf-8')
  print(f'{lv}: {len(units)} lessons, {sum(len(u["lessons"]) for u in units)} questions, {len(js.encode("utf-8"))/1024:.1f} KB -> {fp.name}')

print(f'TOTAL VALIDATED: {total} lessons across 4 levels (0 integrity errors)')
