/* data-v2.js — 8 жизненных ситуаций (быстрые фразы + голосовые диалоги) и 6 YouTube-отрывков (фильмы, мемы, TED) */
window.LQ_V2 = {
  DIALOGUES: [
    {
      id: 'dlg-intro',
      level: 'A0',
      title: 'Знакомство',
      scene: 'Знакомство с новым коллегой или попутчиком.',
      icon: '👋',
      voice: 'en-US-AvaNeural',
      phrases: [
        { en: 'Nice to meet you!', ru: 'Приятно познакомиться!' },
        { en: 'My name is Max.', ru: 'Меня зовут Макс.' },
        { en: 'I am from Russia.', ru: 'Я из России.' },
        { en: 'How are you doing?', ru: 'Как у тебя дела?' }
      ],
      turns: [
        {
          npc: 'Hi! Nice to meet you. What is your name?',
          npcRu: 'Привет! Приятно познакомиться. Как тебя зовут?',
          goalRu: 'Поздоровайтесь и представьтесь (например: Hi, my name is Max / I am Max).',
          expected: 'Hi, my name is Max',
          accept: ['hi my name is', 'hello my name is', 'my name is', 'i am', 'im', 'hi i am', 'hello i am'],
          keywords: ['name', 'am', 'im'],
          hint: 'Скажите: «My name is ...» или «I am ...».',
          errorRule: 'Если пропустить «is» или «am», фраза звучит обрывочно — в английском всегда нужен глагол-связка.'
        },
        {
          npc: 'Where are you from?',
          npcRu: 'Откуда ты?',
          goalRu: 'Назовите страну или город (например: I am from Russia).',
          expected: 'I am from Russia',
          accept: ['i am from', 'im from', 'from russia', 'i come from', 'i live in'],
          keywords: ['from', 'live'],
          hint: 'Используйте предлог «from»: «I am from Russia».',
          errorRule: 'После «I am» для страны обязательно нужен предлог «from» («из»).'
        },
        {
          npc: 'How are you doing today?',
          npcRu: 'Как у тебя дела сегодня?',
          goalRu: 'Ответьте, что всё отлично, и поблагодарите (например: I am great, thank you).',
          expected: 'I am great, thank you',
          accept: ['i am fine', 'i am good', 'i am great', 'im fine', 'im good', 'im great', 'fine thank you', 'good thanks', 'great thanks', 'doing well', 'all good'],
          keywords: ['fine', 'good', 'great', 'well', 'ok', 'okay'],
          hint: 'Подойдёт: «I am fine, thank you» или «I am great, thanks!».',
          errorRule: 'На «How are you doing?» носители отвечают «I am good / great / fine, thanks».'
        }
      ]
    },
    {
      id: 'dlg-coffee',
      level: 'A1',
      title: 'В кафе',
      scene: 'Утро в кофейне. Бариста ждёт Ваш заказ.',
      icon: '☕',
      voice: 'en-US-AndrewNeural',
      phrases: [
        { en: 'Can I have a latte, please?', ru: 'Можно мне латте, пожалуйста?' },
        { en: 'Hot, please.', ru: 'Горячий, пожалуйста.' },
        { en: 'To go, please.', ru: 'С собой, пожалуйста.' },
        { en: 'How much is it?', ru: 'Сколько это стоит?' }
      ],
      turns: [
        {
          npc: 'Good morning! What can I get for you today?',
          npcRu: 'Доброе утро! Что для Вас приготовить сегодня?',
          goalRu: 'Вежливо закажите кофе или чай (например: Can I have a coffee, please?).',
          expected: 'Can I have a coffee, please?',
          accept: ['can i have a coffee', 'i would like a coffee', 'a coffee please', 'one coffee please', 'can i get a latte', 'i want a coffee', 'latte please', 'cappuccino please', 'espresso please', 'tea please'],
          keywords: ['coffee', 'latte', 'cappuccino', 'tea', 'espresso'],
          hint: 'Вежливая формула: «Can I have a coffee, please?» или «I would like a latte».',
          errorRule: 'В кафе вместо сухого «Give me» лучше говорить «Can I have...» или «I would like...».'
        },
        {
          npc: 'Sure! Would you like it hot or iced?',
          npcRu: 'Конечно! Вам горячий или со льдом?',
          goalRu: 'Выберите горячий или со льдом (Hot, please / Iced, please).',
          expected: 'Hot, please',
          accept: ['hot please', 'hot', 'iced please', 'iced', 'cold please', 'i want it hot', 'make it hot', 'make it iced'],
          keywords: ['hot', 'iced', 'cold'],
          hint: 'Скажите просто: «Hot, please» или «Iced, please».',
          errorRule: 'Уточните температуру напитка: «hot» (горячий) или «iced» (со льдом).'
        },
        {
          npc: 'Anything else? Or is that all?',
          npcRu: 'Что-нибудь ещё? Или это всё?',
          goalRu: 'Скажите, что это всё, и спросите цену (That is all, thank you).',
          expected: 'That is all, thank you',
          accept: ['that is all', 'thats all', 'no thank you', 'nothing else', 'how much is it', 'no thanks', 'just that'],
          keywords: ['all', 'no', 'nothing', 'much', 'thanks', 'thank'],
          hint: 'Скажите: «That is all, thank you» или «No, thanks».',
          errorRule: 'Чтобы закрыть заказ, подойдёт «That is all, thanks» или «No, nothing else».'
        }
      ]
    },
    {
      id: 'dlg-restaurant',
      level: 'A1',
      title: 'В ресторане',
      scene: 'Ужин в ресторане: столик, заказ блюда и счёт.',
      icon: '🍽️',
      voice: 'en-US-AvaNeural',
      phrases: [
        { en: 'A table for two, please.', ru: 'Столик на двоих, пожалуйста.' },
        { en: 'Could I see the menu?', ru: 'Можно посмотреть меню?' },
        { en: 'I will have the pasta.', ru: 'Я буду пасту.' },
        { en: 'Could we have the bill, please?', ru: 'Можно нам счёт, пожалуйста?' }
      ],
      turns: [
        {
          npc: 'Good evening! Welcome. Table for how many?',
          npcRu: 'Добрый вечер! Добро пожаловать. Столик на сколько персон?',
          goalRu: 'Попросите столик на одного или двоих (A table for two, please).',
          expected: 'A table for two, please',
          accept: ['a table for two', 'table for two', 'for two please', 'a table for one', 'table for one', 'just one', 'two people'],
          keywords: ['table', 'two', 'one', 'three', 'four'],
          hint: 'Скажите: «A table for two, please» или «Just for one, please».',
          errorRule: 'Для количества гостей используется предлог «for»: «a table FOR two».'
        },
        {
          npc: 'Are you ready to order?',
          npcRu: 'Вы готовы сделать заказ?',
          goalRu: 'Закажите блюдо или попросите минуту (I will have the steak / pasta / salad, please).',
          expected: 'I will have the pasta, please',
          accept: ['i will have', 'ill have', 'i would like', 'can i have', 'pasta', 'steak', 'salad', 'soup', 'chicken', 'fish', 'one minute'],
          keywords: ['have', 'like', 'pasta', 'steak', 'salad', 'soup', 'chicken', 'fish', 'minute'],
          hint: 'Используйте «I will have the pasta, please» или «I would like the salad».',
          errorRule: 'Для спонтанного решения в ресторане носители говорят «I will have...» (не «I am having»).'
        },
        {
          npc: 'How was everything? Would you like dessert?',
          npcRu: 'Как Вам ужин? Хотите десерт?',
          goalRu: 'Похвалите еду и попросите счёт (It was delicious! Could we have the bill, please?).',
          expected: 'It was great. Could we have the bill, please?',
          accept: ['the bill please', 'check please', 'could we have the bill', 'can i have the check', 'it was delicious', 'it was great', 'no thanks just the bill'],
          keywords: ['bill', 'check', 'delicious', 'great', 'good', 'pay'],
          hint: 'Скажите: «It was great! The bill, please» или «Check, please».',
          errorRule: 'Счёт в ресторане — «the bill» (UK) или «the check» (US).'
        }
      ]
    },
    {
      id: 'dlg-hotel',
      level: 'A1',
      title: 'В отеле',
      scene: 'Заселение на стойке ресепшн и вопрос про Wi-Fi.',
      icon: '🏨',
      voice: 'en-US-AvaNeural',
      phrases: [
        { en: 'I have a reservation.', ru: 'У меня есть бронь.' },
        { en: 'What is the Wi-Fi password?', ru: 'Какой пароль от Wi-Fi?' },
        { en: 'What time is breakfast?', ru: 'Во сколько завтрак?' },
        { en: 'Could I check out late?', ru: 'Можно поздний выезд?' }
      ],
      turns: [
        {
          npc: 'Welcome to Grand Hotel! Do you have a reservation?',
          npcRu: 'Добро пожаловать в Гранд Отель! У Вас есть бронь?',
          goalRu: 'Подтвердите бронь (Yes, I have a reservation).',
          expected: 'Yes, I have a reservation',
          accept: ['yes i have a reservation', 'i have a reservation', 'yes i booked a room', 'i have a booking', 'yes'],
          keywords: ['yes', 'reservation', 'booking', 'booked'],
          hint: 'Скажите: «Yes, I have a reservation» или «I booked a room».',
          errorRule: 'Бронь по-английски — «a reservation» или «a booking» (с артиклем «a»).'
        },
        {
          npc: 'Here is your key card. Do you have any questions?',
          npcRu: 'Вот Ваша ключ-карта. Есть ли какие-то вопросы?',
          goalRu: 'Спросите пароль от Wi-Fi или время завтрака (What is the Wi-Fi password?).',
          expected: 'What is the Wi-Fi password?',
          accept: ['what is the wifi password', 'wifi password', 'do you have wifi', 'what time is breakfast', 'when is breakfast'],
          keywords: ['wifi', 'wi fi', 'password', 'breakfast'],
          hint: 'Например: «What is the Wi-Fi password?» или «What time is breakfast?».',
          errorRule: 'В вопросе «What IS the Wi-Fi password?» глагол «is» идёт сразу после «What».'
        }
      ]
    },
    {
      id: 'dlg-shop',
      level: 'A1',
      title: 'В магазине',
      scene: 'Вы выбираете одежду или гаджет и платите на кассе.',
      icon: '🛍️',
      voice: 'en-US-AndrewNeural',
      phrases: [
        { en: 'I am just looking, thanks.', ru: 'Я просто смотрю, спасибо.' },
        { en: 'Do you have a larger size?', ru: 'У Вас есть размер побольше?' },
        { en: 'Can I pay by card?', ru: 'Можно оплатить картой?' },
        { en: 'How much does this cost?', ru: 'Сколько это стоит?' }
      ],
      turns: [
        {
          npc: 'Hi there! Can I help you find anything today?',
          npcRu: 'Привет! Помочь Вам что-нибудь найти сегодня?',
          goalRu: 'Скажите, что просто смотрите, или попросите размер (I am just looking, thanks).',
          expected: 'I am just looking, thank you',
          accept: ['i am just looking', 'im just looking', 'just looking', 'no thanks', 'do you have', 'i am looking for'],
          keywords: ['looking', 'thanks', 'thank', 'size', 'no'],
          hint: 'Самая полезная фраза в магазине: «I am just looking, thanks!».',
          errorRule: '«I am just looking» — Present Continuous, потому что Вы смотрите прямо сейчас.'
        },
        {
          npc: 'Would you like to pay by card or cash?',
          npcRu: 'Будете оплачивать картой или наличными?',
          goalRu: 'Выберите оплату картой или наличными (By card, please / Cash, please).',
          expected: 'By card, please',
          accept: ['by card', 'card please', 'with card', 'credit card', 'cash please', 'by cash', 'in cash'],
          keywords: ['card', 'cash'],
          hint: 'Скажите: «By card, please» или «In cash, please».',
          errorRule: 'Оплата картой — «by card», наличными — «in cash».'
        }
      ]
    },
    {
      id: 'dlg-airport',
      level: 'A2',
      title: 'В аэропорту',
      scene: 'Регистрация на рейс: паспорт, выбор места и гейт.',
      icon: '✈️',
      voice: 'en-US-AndrewNeural',
      phrases: [
        { en: 'Here is my passport.', ru: 'Вот мой паспорт.' },
        { en: 'A window seat, please.', ru: 'Место у окна, пожалуйста.' },
        { en: 'Which gate is it?', ru: 'Какой это выход на посадку?' },
        { en: 'Where is baggage claim?', ru: 'Где выдача багажа?' }
      ],
      turns: [
        {
          npc: 'May I see your passport and ticket, please?',
          npcRu: 'Могу я увидеть Ваш паспорт и билет, пожалуйста?',
          goalRu: 'Передайте документы (Here you go / Here is my passport).',
          expected: 'Here you go, here is my passport',
          accept: ['here you go', 'here you are', 'here is my passport', 'sure here it is', 'yes here is my passport', 'of course'],
          keywords: ['here', 'passport', 'sure', 'course'],
          hint: 'Естественно при передаче: «Here you go!» или «Here is my passport».',
          errorRule: '«Here you go» — стандартная вежливая фраза, когда Вы что-то протягиваете.'
        },
        {
          npc: 'Would you prefer a window seat or an aisle seat?',
          npcRu: 'Предпочитаете место у окна или у прохода?',
          goalRu: 'Выберите место у окна или у прохода (A window seat, please).',
          expected: 'A window seat, please',
          accept: ['window seat', 'a window seat please', 'by the window', 'aisle seat', 'an aisle seat please', 'window please'],
          keywords: ['window', 'aisle'],
          hint: 'Скажите: «A window seat, please» или «An aisle seat, please».',
          errorRule: '«Aisle» (проход) читается как [айл], буква «s» не произносится.'
        },
        {
          npc: 'You are all set! Have a great flight.',
          npcRu: 'Всё готово! Приятного полёта.',
          goalRu: 'Уточните номер гейта или поблагодарите (Which gate is it? Thank you!).',
          expected: 'Thank you, which gate is it?',
          accept: ['which gate is it', 'what gate is it', 'where is the gate', 'thank you', 'thanks a lot', 'thank you very much'],
          keywords: ['gate', 'thank', 'thanks'],
          hint: 'Например: «Which gate is it? Thank you!»',
          errorRule: 'Выход на посадку в аэропорту — «gate» («Which gate is it?»).'
        }
      ]
    },
    {
      id: 'dlg-city',
      level: 'A2',
      title: 'В городе и такси',
      scene: 'Как добраться до центра и поездка на такси.',
      icon: '🚕',
      voice: 'en-US-AvaNeural',
      phrases: [
        { en: 'Take me to the city center, please.', ru: 'Отвезите меня в центр города, пожалуйста.' },
        { en: 'How long will it take?', ru: 'Сколько времени это займёт?' },
        { en: 'Turn left at the corner.', ru: 'Поверните налево на углу.' },
        { en: 'You can stop right here.', ru: 'Можете остановить прямо здесь.' }
      ],
      turns: [
        {
          npc: 'Hello! Where are we heading today?',
          npcRu: 'Здравствуйте! Куда мы сегодня едем?',
          goalRu: 'Назовите пункт назначения (To the city center / hotel / airport, please).',
          expected: 'To the city center, please',
          accept: ['to the city center', 'city center please', 'to the airport', 'to the hotel', 'to the station', 'take me to'],
          keywords: ['center', 'centre', 'airport', 'hotel', 'station', 'downtown'],
          hint: 'Скажите: «To the city center, please» или «To the airport, please».',
          errorRule: 'Направление движения требует предлога «to» («TO the city center»).'
        },
        {
          npc: 'No problem, traffic is light. Should I drop you off at the main entrance?',
          npcRu: 'Без проблем, пробок нет. Высадить Вас у главного входа?',
          goalRu: 'Подтвердите и спросите, сколько займёт дорога (Yes, please! How long will it take?).',
          expected: 'Yes, please. How long will it take?',
          accept: ['yes please', 'yes right there', 'how long will it take', 'how long does it take', 'sure thank you', 'sounds good'],
          keywords: ['yes', 'long', 'take', 'sure', 'good', 'thanks'],
          hint: 'Скажите: «Yes, please. How long will it take?».',
          errorRule: 'Вопрос о длительности поездки: «How long will it take?» (не «How much time?»).'
        }
      ]
    },
    {
      id: 'dlg-standup',
      level: 'B1',
      title: 'Работа и IT',
      scene: 'Короткий рабочий дейли с командой: статус и безопасность.',
      icon: '💻',
      voice: 'en-US-AndrewNeural',
      phrases: [
        { en: 'I finished the security check.', ru: 'Я закончил проверку безопасности.' },
        { en: 'I fixed the issue.', ru: 'Я исправил проблему.' },
        { en: 'Everything is ready to deploy.', ru: 'Всё готово к выкладке.' },
        { en: 'Could you review my changes?', ru: 'Можешь посмотреть мои правки?' }
      ],
      turns: [
        {
          npc: 'Hey! Could you give us a quick update on your task?',
          npcRu: 'Привет! Можешь дать короткий апдейт по своей задаче?',
          goalRu: 'Сообщите статус задачи (I finished the check and fixed the issue).',
          expected: 'I finished the check and fixed the issue',
          accept: ['i finished', 'i have finished', 'i fixed the bug', 'i fixed the issue', 'almost done', 'it is ready', 'in progress', 'working on it', 'completed the task'],
          keywords: ['finished', 'fixed', 'done', 'ready', 'progress', 'working', 'completed'],
          hint: 'Используйте Past Simple или Present Perfect: «I finished the check and fixed the issue».',
          errorRule: 'Для завершённого действия используйте глагол с «-ed»: «finished», «fixed».'
        },
        {
          npc: 'Awesome. Do you need any help before we deploy?',
          npcRu: 'Супер. Тебе нужна какая-то помощь перед деплоем?',
          goalRu: 'Скажите, что всё готово, или попросите ревью (Everything is ready, please review it).',
          expected: 'Everything is ready, please review it',
          accept: ['everything is ready', 'no thanks', 'no i am good', 'all good', 'please review', 'need a review', 'ready to deploy', 'we can deploy'],
          keywords: ['ready', 'review', 'no', 'good', 'deploy'],
          hint: 'Скажите: «Everything is ready, we can deploy» или «No thanks, all good».',
          errorRule: '«Everything» в английском — единственное число, поэтому «Everything IS ready».'
        }
      ]
    }
  ],

  VIDEO_CLIPS: [
    {
      id: 'vid-zoo',
      level: 'A0',
      tag: 'Классика YouTube',
      title: 'Me at the zoo (первое видео YouTube)',
      ytId: 'jNQXAC9IVRw',
      start: 0,
      end: 15,
      quote: 'All right, so here we are in front of the elephants. The cool thing about these guys is that they have really, really, really long trunks.',
      quoteRu: 'Итак, вот мы перед слонами. Крутая штука в этих ребятах — у них очень, очень, очень длинные хоботы.',
      question: 'Что автор называет «the cool thing» у слонов?',
      options: ['У них очень длинные хоботы', 'Они очень быстро бегают', 'Они любят яблоки', 'Они умеют плавать'],
      answer: 'У них очень длинные хоботы',
      explain: '«Really long trunks» — очень длинные хоботы. «In front of» означает «перед чем-то».'
    },
    {
      id: 'vid-shia',
      level: 'A1',
      tag: 'Легендарный мем',
      title: 'Shia LaBeouf — «Just Do It!»',
      ytId: 'ZXsQAXx_ao0',
      start: 0,
      end: 14,
      quote: 'Do it! Just do it! Do not let your dreams be dreams. Yesterday you said tomorrow. So just do it!',
      quoteRu: 'Сделай это! Просто сделай это! Не позволяй мечтам оставаться просто мечтами. Вчера ты сказал «завтра». Так что просто сделай это!',
      question: 'Как переводится знаменитая фраза «Do not let your dreams be dreams»?',
      options: ['Не позволяй мечтам оставаться просто мечтами', 'Никогда не спи слишком долго', 'Не рассказывай никому о планах', 'Забудь вчерашние ошибки'],
      answer: 'Не позволяй мечтам оставаться просто мечтами',
      explain: 'Глагол «let» = «позволять». Конструкция «Yesterday you said tomorrow» тренирует Past Simple.'
    },
    {
      id: 'vid-rick',
      level: 'A1',
      tag: 'Интернет-мем (Рикролл)',
      title: 'Rick Astley — Never Gonna Give You Up',
      ytId: 'dQw4w9WgXcQ',
      start: 43,
      end: 56,
      quote: 'Never gonna give you up, never gonna let you down, never gonna run around and desert you.',
      quoteRu: 'Никогда не брошу тебя, никогда не подведу тебя, никогда не сбегу и не оставлю тебя.',
      question: 'Что означает фразовый глагол «let someone down» в припеве?',
      options: ['Подвести / разочаровать кого-то', 'Отпустить вниз на лифте', 'Позвонить поздно вечером', 'Подарить подарок'],
      answer: 'Подвести / разочаровать кого-то',
      explain: '«Gonna» — разговорное «going to». «Give up» = бросить/сдаться, «let down» = подвести.'
    },
    {
      id: 'vid-shrek',
      level: 'A2',
      tag: 'Сцена из «Шрека»',
      title: 'Smash Mouth — All Star (открытие Шрека)',
      ytId: 'L_jWHffIx5E',
      start: 36,
      end: 49,
      quote: 'Somebody once told me the world is gonna roll me. I am not the sharpest tool in the shed.',
      quoteRu: 'Кто-то однажды сказал мне, что мир меня раздавит. Я не самый острый инструмент в сарае.',
      question: 'Что значит идиома «not the sharpest tool in the shed»?',
      options: ['Не самый сообразительный (шутливо о себе)', 'Сломанный гаечный ключ', 'Слишком быстрый бегун', 'Очень строгий начальник'],
      answer: 'Не самый сообразительный (шутливо о себе)',
      explain: '«Sharp» в разговорном английском часто значит «сообразительный, острый умом».'
    },
    {
      id: 'vid-procrastinator',
      level: 'A2',
      tag: 'Смешной TED-разбор',
      title: 'Tim Urban — В голове прокрастинатора',
      ytId: 'arj7oStGLkU',
      start: 33,
      end: 48,
      quote: 'In college, I was a government major, which means I had to write a lot of papers. A normal student spreads out the work.',
      quoteRu: 'В колледже я учился на политолога, а значит мне приходилось писать много эссе. Обычный студент распределяет работу равномерно.',
      question: 'Что значит фразовый глагол «spread out the work»?',
      options: ['Распределить работу равномерно во времени', 'Бросить работу в последний день', 'Отдать работу коллеге', 'Удалить все черновики'],
      answer: 'Распределить работу равномерно во времени',
      explain: '«Had to» — прошедшее время от «have to» (приходилось). «Spread out» = распределить.'
    },
    {
      id: 'vid-speak',
      level: 'B1',
      tag: 'TED · Навык речи',
      title: 'Julian Treasure — Как говорить, чтобы слушали',
      ytId: 'eIho2S0ZahI',
      start: 10,
      end: 25,
      quote: 'The human voice: it is the instrument we all play. It is the most powerful sound in the world, probably.',
      quoteRu: 'Человеческий голос — это инструмент, на котором мы все играем. Возможно, это самый мощный звук в мире.',
      question: 'Как спикер описывает человеческий голос?',
      options: ['Самый мощный звук в мире, инструмент, на котором играют все', 'Самый сложный музыкальный прибор', 'Звук, который невозможно тренировать', 'Тихий фон для общения'],
      answer: 'Самый мощный звук в мире, инструмент, на котором играют все',
      explain: 'Обратите внимание на превосходную степень: «the most powerful sound in the world».'
    }
  ]
};
