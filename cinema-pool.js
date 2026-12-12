/* SnakeSpeak v2.3 — Пул из 36 проверенных клипов (Кино, Мемы, Песни) + авторотация 10 клипов каждый час */
window.CINEMA_POOL = [
  /* ==================== 🎬 КИНО (12) ==================== */
  {
    id: 'mv-matrix', cat: 'movie', level: 'A1', icon: '🕶️', dur: '0:12',
    title: 'The Matrix — «There is no spoon»',
    source: 'The Matrix (1999)', ytId: 'vKQi3bBA1y8', start: 28, end: 40,
    en: 'Unfortunately, no one can be told what the Matrix is. You have to see it for yourself.',
    ru: 'К сожалению, невозможно объяснить, что такое Матрица. Ты должен увидеть это сам.',
    quiz: { q: 'Что значит «for yourself» в этой фразе?', options: ['самостоятельно / своими глазами', 'для своего друга', 'навсегда'], ans: 0, note: '«see it for yourself» — устойчивое выражение «убедиться самому».' }
  },
  {
    id: 'mv-forrest', cat: 'movie', level: 'A0', icon: '🍫', dur: '0:11',
    title: 'Forrest Gump — «Box of chocolates»',
    source: 'Forrest Gump (1994)', ytId: 'bLvqoHBptjg', start: 22, end: 33,
    en: 'Life is like a box of chocolates. You never know what you are gonna get.',
    ru: 'Жизнь — как коробка шоколадных конфет. Никогда не знаешь, какая начинка тебе попадётся.',
    quiz: { q: 'Что за сокращение «gonna» в живой речи?', options: ['going to (собираться)', 'gone to (ушёл)', 'got to (должен)'], ans: 0, note: 'В разговорном английском «going to» почти всегда звучит как «gonna».' }
  },
  {
    id: 'mv-darkknight', cat: 'movie', level: 'A2', icon: '🦇', dur: '0:12',
    title: 'The Dark Knight — «Why so serious?»',
    source: 'The Dark Knight (2008)', ytId: 'EXeTwQWrcwY', start: 18, end: 30,
    en: 'Whatever does not kill you simply makes you stranger.',
    ru: 'Всё, что тебя не убивает, просто делает тебя страннее.',
    quiz: { q: 'Как переводится «Whatever» в начале фразы?', options: ['Всё, что бы ни...', 'Когда бы ни...', 'Где бы ни...'], ans: 0, note: '«Whatever» = «что бы ни / всё, что».' }
  },
  {
    id: 'mv-inception', cat: 'movie', level: 'A2', icon: '🌀', dur: '0:13',
    title: 'Inception — «An idea is like a virus»',
    source: 'Inception (2010)', ytId: 'YoHD9XEInc0', start: 15, end: 28,
    en: 'What is the most resilient parasite? An idea.',
    ru: 'Какой паразит самый живучий? Идея.',
    quiz: { q: 'Что означает прилагательное «resilient»?', options: ['живучий / устойчивый', 'невидимый', 'медленный'], ans: 0, note: '«resilient» часто используют и про людей, и про системы — «стойкий, живучий».' }
  },
  {
    id: 'mv-interstellar', cat: 'movie', level: 'A2', icon: '🚀', dur: '0:14',
    title: 'Interstellar — «We used to look up»',
    source: 'Interstellar (2014)', ytId: 'zSWdZVtXT7E', start: 20, end: 34,
    en: 'We used to look up at the sky and wonder at our place in the stars.',
    ru: 'Раньше мы смотрели на небо и задумывались о нашем месте среди звёзд.',
    quiz: { q: 'Зачем здесь конструкция «used to»?', options: ['привычка в прошлом («раньше делали»)', 'действие в будущем', 'приказ'], ans: 0, note: '«used to + глагол» — «раньше регулярно делал (а сейчас нет)».' }
  },
  {
    id: 'mv-endgame', cat: 'movie', level: 'A1', icon: '🛡️', dur: '0:12',
    title: 'Avengers: Endgame — «Whatever it takes»',
    source: 'Avengers: Endgame (2019)', ytId: 'TcMBFSGVi1c', start: 95, end: 107,
    en: 'Some people move on, but not us. Whatever it takes.',
    ru: 'Некоторые люди идут дальше, но не мы. Любой ценой.',
    quiz: { q: 'Что значит фразовый глагол «move on»?', options: ['двигаться дальше / оставить прошлое', 'переехать в другой город', 'подвинуться'], ans: 0, note: '«move on» — очень частая разговорная фраза: «жить дальше».' }
  },
  {
    id: 'mv-shawshank', cat: 'movie', level: 'B1', icon: '🕊️', dur: '0:13',
    title: 'Shawshank Redemption — «Hope is a good thing»',
    source: 'The Shawshank Redemption', ytId: '6hB3S9bIaco', start: 40, end: 53,
    en: 'Hope is a good thing, maybe the best of things, and no good thing ever dies.',
    ru: 'Надежда — хорошая штука, может быть, лучшая из всех, и хорошие вещи никогда не умирают.',
    quiz: { q: 'Как переводится «no good thing ever dies»?', options: ['ничто хорошее никогда не умирает', 'хорошие вещи иногда уходят', 'надежда умирает первой'], ans: 0, note: 'В английском отрицание ставится один раз: «no ... ever» = «никогда не».' }
  },
  {
    id: 'mv-dune', cat: 'movie', level: 'A2', icon: '🏜️', dur: '0:12',
    title: 'Dune — «Fear is the mind-killer»',
    source: 'Dune (2021)', ytId: 'n9xhJrPXop4', start: 38, end: 50,
    en: 'I must not fear. Fear is the mind-killer.',
    ru: 'Я не должен бояться. Страх убивает разум.',
    quiz: { q: 'Что выражает модальный глагол «must not»?', options: ['строгий запрет («не должен»)', 'мягкий совет', 'просьбу о помощи'], ans: 0, note: '«must not / mustn\'t» — твёрдое правило или запрет.' }
  },
  {
    id: 'mv-oppenheimer', cat: 'movie', level: 'B1', icon: '⚛️', dur: '0:13',
    title: 'Oppenheimer — «Can you hear the music?»',
    source: 'Oppenheimer (2023)', ytId: 'uYPbbksJxIg', start: 22, end: 35,
    en: 'Theory will only take you so far.',
    ru: 'Теория доведёт тебя лишь до определённого предела.',
    quiz: { q: 'Что значит идиома «only take you so far»?', options: ['поможет лишь до определённого момента', 'отвезёт очень далеко', 'заберёт всё время'], ans: 0, note: 'Классное B1-выражение: «одной теории недостаточно».' }
  },
  {
    id: 'mv-batman', cat: 'movie', level: 'A1', icon: '🌃', dur: '0:11',
    title: 'The Batman — «It is not just a signal»',
    source: 'The Batman (2022)', ytId: 'mqqft2x_Aa4', start: 18, end: 29,
    en: 'It is not just a call. It is a warning.',
    ru: 'Это не просто зов. Это предупреждение.',
    quiz: { q: 'Как переводится слово «warning»?', options: ['предупреждение', 'приглашение', 'обещание'], ans: 0, note: 'От глагола «to warn» — предупреждать.' }
  },
  {
    id: 'mv-starwars', cat: 'movie', level: 'A1', icon: '⚔️', dur: '0:11',
    title: 'Star Wars — «Breathe. Just breathe.»',
    source: 'Star Wars', ytId: 'Q0CbN8sfihY', start: 12, end: 23,
    en: 'Breathe. Just breathe. Now reach out. What do you see?',
    ru: 'Дыши. Просто дыши. Теперь потянись. Что ты видишь?',
    quiz: { q: 'Что значит фразовый глагол «reach out»?', options: ['протянуть руку / связаться', 'выйти из комнаты', 'закрыть глаза'], ans: 0, note: 'В деловом английском «reach out» также значит «написать / связаться с кем-то».' }
  },
  {
    id: 'mv-procrastinator', cat: 'movie', level: 'B1', icon: '🐒', dur: '0:14',
    title: 'TED — «Instant Gratification Monkey»',
    source: 'Tim Urban (TED)', ytId: 'arj7oStGLkU', start: 215, end: 229,
    en: 'Inside the mind of a procrastinator, there is a rational decision-maker and a monkey.',
    ru: 'В голове прокрастинатора живут рациональный руководитель и обезьянка.',
    quiz: { q: 'Кто такой «decision-maker»?', options: ['тот, кто принимает решения', 'тот, кто всё откладывает', 'учитель английского'], ans: 0, note: 'Составное существительное: «decision» (решение) + «maker» (делающий).' }
  },

  /* ==================== 😂 МЕМЫ (12) ==================== */
  {
    id: 'mm-zoo', cat: 'meme', level: 'A0', icon: '🐘', dur: '0:11',
    title: 'Me at the zoo — Первое видео YouTube',
    source: 'YouTube Classic (2005)', ytId: 'jNQXAC9IVRw', start: 0, end: 11,
    en: 'All right, so here we are in front of the elephants.',
    ru: 'Итак, вот мы прямо перед слонами.',
    quiz: { q: 'Что означает предлог «in front of»?', options: ['перед / напротив', 'позади', 'внутри'], ans: 0, note: '«in front of the elephants» — перед слонами.' }
  },
  {
    id: 'mm-justdoit', cat: 'meme', level: 'A0', icon: '💪', dur: '0:10',
    title: 'Shia LaBeouf — «Just do it!»',
    source: 'Viral Meme', ytId: 'ZXsQAXx_ao0', start: 0, end: 10,
    en: 'Do not let your dreams be dreams. Yesterday you said tomorrow. So just do it!',
    ru: 'Не позволяй своим мечтам оставаться мечтами. Вчера ты сказал «завтра». Просто сделай это!',
    quiz: { q: 'Как переводится «Yesterday you said tomorrow»?', options: ['Вчера ты сказал «завтра»', 'Завтра ты забудешь вчера', 'Вчера было поздно'], ans: 0, note: '«said» — прошедшая форма глагола «say» (сказал).' }
  },
  {
    id: 'mm-gethelp', cat: 'meme', level: 'A0', icon: '🏀', dur: '0:08',
    title: 'Michael Jordan — «Stop it. Get some help.»',
    source: 'Iconic Meme', ytId: '9Deg7VrpHbM', start: 0, end: 8,
    en: 'Stop it. Get some help.',
    ru: 'Прекрати. Обратись за помощью.',
    quiz: { q: 'Зачем здесь слово «some» перед «help»?', options: ['обозначает неисчисляемое «немного / какую-нибудь»', 'значит «очень много»', 'это прошедшее время'], ans: 0, note: '«Get some help / Get some rest» — очень естественная разговорная модель.' }
  },
  {
    id: 'mm-duck', cat: 'meme', level: 'A0', icon: '🦆', dur: '0:12',
    title: 'The Duck Song — «Got any grapes?»',
    source: 'Viral Animation', ytId: 'MtN1YnoL46Q', start: 10, end: 22,
    en: 'Hey! Got any grapes? No, we just sell lemonade.',
    ru: 'Эй! Есть виноград? Нет, мы продаём только лимонад.',
    quiz: { q: 'Полная форма вопроса «Got any grapes?» — это...', options: ['Have you got any grapes?', 'Are you got grapes?', 'Did you get grapes?'], ans: 0, note: 'В живой речи «Have you» часто сокращают до одного «Got...?».' }
  },
  {
    id: 'mm-friday', cat: 'meme', level: 'A0', icon: '📅', dur: '0:11',
    title: 'Friday — «Gotta get down on Friday»',
    source: 'Internet Classic', ytId: 'kfVsfOSbJY0', start: 44, end: 55,
    en: 'It is Friday, Friday! Everybody is looking forward to the weekend.',
    ru: 'Сегодня пятница! Все с нетерпением ждут выходных.',
    quiz: { q: 'Что означает фраза «look forward to»?', options: ['с нетерпением ждать чего-то', 'смотреть в окно', 'забыть о чём-то'], ans: 0, note: '«I look forward to...» — суперполезная фраза и для жизни, и для писем!' }
  },
  {
    id: 'mm-chocolate', cat: 'meme', level: 'A1', icon: '🌧️', dur: '0:11',
    title: 'Chocolate Rain — «Some stay dry»',
    source: 'Tay Zonday Meme', ytId: 'EwTZ2xpQwpA', start: 6, end: 17,
    en: 'Chocolate rain. Some stay dry and others feel the pain.',
    ru: 'Шоколадный дождь. Одни остаются сухими, а другие чувствуют боль.',
    quiz: { q: 'Что значит глагол «stay» в фразе «stay dry»?', options: ['оставаться (сухим)', 'стоять', 'уходить'], ans: 0, note: '«stay + прилагательное» = оставаться каким-то (stay calm, stay safe).' }
  },
  {
    id: 'mm-heyy', cat: 'meme', level: 'A1', icon: '🌈', dur: '0:12',
    title: 'HEYYEYAAEYAAA — «What is going on?»',
    source: 'Viral Meme', ytId: 'ZZ5LpwO-An4', start: 18, end: 30,
    en: 'And I say: hey, what is going on?',
    ru: 'И я говорю: эй, что здесь происходит?',
    quiz: { q: 'Как переводится вопрос «What is going on?»?', options: ['Что происходит? / Как дела?', 'Куда ты идёшь?', 'Который час?'], ans: 0, note: 'Синоним «What is happening?» — одно из самых частых приветствий.' }
  },
  {
    id: 'mm-gummy', cat: 'meme', level: 'A0', icon: '🐻', dur: '0:10',
    title: 'The Gummy Bear Song — «I am a gummy bear»',
    source: 'Viral Meme', ytId: 'astISOttCQ0', start: 16, end: 26,
    en: 'Oh, I am a gummy bear! Yes, I am a yummy, funny gummy bear!',
    ru: 'О, я мармеладный мишка! Да, я вкусный, смешной мармеладный мишка!',
    quiz: { q: 'Что значит разговорное слово «yummy»?', options: ['вкусный / ням-ням', 'жёлтый', 'большой'], ans: 0, note: '«yummy» — разговорный синоним «delicious» (вкусный).' }
  },
  {
    id: 'mm-speak', cat: 'meme', level: 'B1', icon: '🎙️', dur: '0:13',
    title: 'How to Speak — «The human voice»',
    source: 'Julian Treasure (TED)', ytId: 'eIho2S0ZahI', start: 0, end: 13,
    en: 'The human voice: it is the instrument we all play.',
    ru: 'Человеческий голос — это инструмент, на котором играем мы все.',
    quiz: { q: 'Почему «play» здесь без предлога «on»?', options: ['в английском говорят «play an instrument» напрямую', 'это опечатка', 'предлог стоит в начале'], ans: 0, note: '«play the guitar», «play an instrument» — всегда без «on»!' }
  },
  {
    id: 'mm-cats', cat: 'meme', level: 'A0', icon: '🐱', dur: '0:10',
    title: 'Funny Cats — «Wait for it!»',
    source: 'Viral Cats', ytId: 'hY7m5jjJ9mM', start: 10, end: 20,
    en: 'Look at this cat! Wait for it... No way!',
    ru: 'Посмотри на этого кота! Сейчас будет... Да ладно!',
    quiz: { q: 'Что означает восклицание «No way!»?', options: ['Да ладно! / Не может быть!', 'Нет дороги', 'Не знаю'], ans: 0, note: '«No way!» — эмоциональное удивление в разговорной речи.' }
  },
  {
    id: 'mm-rick2', cat: 'meme', level: 'A1', icon: '🕺', dur: '0:11',
    title: 'RickRoll — «You know the rules»',
    source: 'Classic Meme', ytId: 'oHg5SJYRHA0', start: 20, end: 31,
    en: 'You know the rules, and so do I.',
    ru: 'Ты знаешь правила, и я тоже.',
    quiz: { q: 'Что значит конструкция «and so do I»?', options: ['и я тоже', 'и я так не думаю', 'а я не знаю'], ans: 0, note: '«So do I» — короткий красивый способ сказать «и я тоже».' }
  },
  {
    id: 'mm-sax', cat: 'meme', level: 'A1', icon: '🎷', dur: '0:10',
    title: 'Epic Sax Guy — «Keep the rhythm»',
    source: 'Eurovision Meme', ytId: 'kxopViU98Xo', start: 0, end: 10,
    en: 'Once you hear this tune, you cannot get it out of your head.',
    ru: 'Стоит услышать эту мелодию — и ты не сможешь выбросить её из головы.',
    quiz: { q: 'Что значит «get it out of your head»?', options: ['выбросить из головы / забыть', 'надеть на голову', 'придумать идею'], ans: 0, note: '«I can\'t get this song out of my head» — «эта песня заела у меня в голове».' }
  },

  /* ==================== 🎵 ПЕСНИ (12) ==================== */
  {
    id: 'sg-rick', cat: 'song', level: 'A1', icon: '🎤', dur: '0:12',
    title: 'Rick Astley — Never Gonna Give You Up',
    source: '80s Hit', ytId: 'dQw4w9WgXcQ', start: 43, end: 55,
    en: 'Never gonna give you up, never gonna let you down.',
    ru: 'Никогда от тебя не откажусь, никогда тебя не подведу.',
    quiz: { q: 'Что значит фразовый глагол «let someone down»?', options: ['подвести / разочаровать кого-то', 'отпустить вниз', 'позвонить позже'], ans: 0, note: '«give up» = сдаваться, «let down» = подвести.' }
  },
  {
    id: 'sg-allstar', cat: 'song', level: 'A1', icon: '⭐', dur: '0:12',
    title: 'Smash Mouth — All Star (Shrek)',
    source: 'Shrek OST', ytId: 'L_jWHffIx5E', start: 35, end: 47,
    en: 'Somebody once told me the world is gonna roll me.',
    ru: 'Кто-то однажды сказал мне, что мир меня прогнёт.',
    quiz: { q: 'Как переводится слово «once» в этой строчке?', options: ['однажды', 'всегда', 'никогда'], ans: 0, note: '«once» может значить и «один раз», и «однажды».' }
  },
  {
    id: 'sg-queen', cat: 'song', level: 'A1', icon: '👑', dur: '0:13',
    title: 'Queen — Bohemian Rhapsody',
    source: 'Rock Classic', ytId: 'fJ9rUzIMcZQ', start: 0, end: 13,
    en: 'Is this the real life? Is this just fantasy?',
    ru: 'Это реальная жизнь? Или это просто фантазия?',
    quiz: { q: 'Почему в вопросе глагол «Is» стоит на первом месте?', options: ['в вопросах с глаголом «to be» он выносится вперёд', 'это поэтическая ошибка', 'так говорят только в прошлом'], ans: 0, note: 'Утверждение: «This is real» → Вопрос: «Is this real?».' }
  },
  {
    id: 'sg-uptown', cat: 'song', level: 'A1', icon: '🕺', dur: '0:12',
    title: 'Mark Ronson & Bruno Mars — Uptown Funk',
    source: 'Pop Hit', ytId: 'OPf0YbXqDm0', start: 54, end: 66,
    en: 'Don\'t believe me, just watch!',
    ru: 'Не веришь мне? Просто смотри!',
    quiz: { q: 'Чем «watch» отличается от «look»?', options: ['watch — смотреть на что-то в движении (шоу, видео)', 'watch — только про часы', 'разницы нет'], ans: 0, note: '«watch TV / watch a movie / just watch!» — наблюдать за действием.' }
  },
  {
    id: 'sg-shape', cat: 'song', level: 'A1', icon: '🎸', dur: '0:12',
    title: 'Ed Sheeran — Shape of You',
    source: 'Pop Hit', ytId: 'JGwWNGJdvx8', start: 53, end: 65,
    en: 'I am in love with the shape of you.',
    ru: 'Я влюблён в твои очертания.',
    quiz: { q: 'Как сказать «быть влюблённым в кого-то»?', options: ['be in love with', 'be on love to', 'be at love for'], ans: 0, note: 'Запоминаем связку предлогов: «in love with».' }
  },
  {
    id: 'sg-adele', cat: 'song', level: 'A1', icon: '📞', dur: '0:13',
    title: 'Adele — Hello',
    source: 'Pop Ballad', ytId: 'YQHsXMglC9A', start: 76, end: 89,
    en: 'Hello, it is me. I was wondering if after all these years you would like to meet.',
    ru: 'Привет, это я. Я думала, не захочешь ли ты встретиться спустя все эти годы.',
    quiz: { q: 'Что за вежливый оборот «I was wondering if...»?', options: ['«Мне было интересно / я хотела спросить...»', '«Я точно знаю, что...»', '«Я забыла...»'], ans: 0, note: 'Идеальный вежливый заход для просьбы на уровне A2–B1!' }
  },
  {
    id: 'sg-stars', cat: 'song', level: 'A2', icon: '✨', dur: '0:12',
    title: 'OneRepublic — Counting Stars',
    source: 'Pop Rock', ytId: 'hT_nvWreIhg', start: 35, end: 47,
    en: 'Lately I have been losing sleep, dreaming about the things that we could be.',
    ru: 'В последнее время я потерял сон, мечтая о том, кем мы могли бы стать.',
    quiz: { q: 'Что означает слово «Lately»?', options: ['в последнее время', 'слишком поздно', 'раньше всех'], ans: 0, note: 'Осторожно с ложным другом: «late» = поздно, а «lately» = в последнее время!' }
  },
  {
    id: 'sg-seeyou', cat: 'song', level: 'A1', icon: '🚗', dur: '0:12',
    title: 'Wiz Khalifa & Charlie Puth — See You Again',
    source: 'Furious 7 OST', ytId: 'RgKAFK5djSk', start: 10, end: 22,
    en: 'It has been a long day without you, my friend.',
    ru: 'Это был долгий день без тебя, мой друг.',
    quiz: { q: 'Как переводится предлог «without»?', options: ['без', 'вместе с', 'внутри'], ans: 0, note: '«with» = с, «without» = без (coffee without sugar).' }
  },
  {
    id: 'sg-faded', cat: 'song', level: 'A1', icon: '🎧', dur: '0:12',
    title: 'Alan Walker — Faded',
    source: 'Electronic Hit', ytId: '60ItHLz5WEA', start: 42, end: 54,
    en: 'Where are you now? Was it all in my fantasy?',
    ru: 'Где ты сейчас? Неужели всё это было лишь в моих фантазиях?',
    quiz: { q: 'Что значит «Where are you now?»?', options: ['Где ты сейчас?', 'Кто ты сейчас?', 'Когда ты придёшь?'], ans: 0, note: '«Where» — где/куда, «When» — когда, «Who» — кто.' }
  },
  {
    id: 'sg-shake', cat: 'song', level: 'A1', icon: '💃', dur: '0:11',
    title: 'Taylor Swift — Shake It Off',
    source: 'Pop Hit', ytId: 'nfWlot6h_JM', start: 40, end: 51,
    en: 'Cause the players gonna play, and the haters gonna hate. Shake it off!',
    ru: 'Ведь игроки будут играть, а хейтеры — хейтить. Просто стряхни это с себя!',
    quiz: { q: 'Что значит идиома «Shake it off»?', options: ['не бери в голову / отпусти негатив', 'потрясти бутылку', 'выключить свет'], ans: 0, note: 'Разговорное «shake it off» = не зацикливаться на критике или неудаче.' }
  },
  {
    id: 'sg-roar', cat: 'song', level: 'A2', icon: '🐯', dur: '0:12',
    title: 'Katy Perry — Roar',
    source: 'Pop Hit', ytId: 'CevxZvSJLk8', start: 78, end: 90,
    en: 'I got the eye of the tiger, a fighter, dancing through the fire.',
    ru: 'У меня взгляд тигра, бойца, танцующего сквозь огонь.',
    quiz: { q: 'Как переводится предлог «through»?', options: ['сквозь / через', 'вокруг', 'под'], ans: 0, note: '«through» = сквозь (go through difficulties — пройти через трудности).' }
  },
  {
    id: 'sg-sugar', cat: 'song', level: 'A0', icon: '🍰', dur: '0:11',
    title: 'Maroon 5 — Sugar',
    source: 'Pop Hit', ytId: '09R8_2nJtjg', start: 50, end: 61,
    en: 'Yes, please! Won\'t you come and put it down on me?',
    ru: 'Да, пожалуйста! Подойди же ко мне!',
    quiz: { q: 'Какое слово отвечает за вежливую просьбу?', options: ['please', 'down', 'come'], ans: 0, note: '«Yes, please!» — самый вежливый и естественный ответ на предложение.' }
  }
];

/* Детерминированный выбор ровно 10 клипов на текущий час (баланс Кино/Мемы/Песни, приоритет непройденных) */
window.getHourlyCinemaBatch = function (nowMs, doneMap) {
  var hourSlot = Math.floor((nowMs || Date.now()) / 3600000);
  var pool = window.CINEMA_POOL || [];
  doneMap = doneMap || {};

  function hashIdx(str, seed) {
    var h = (seed * 2654435761) >>> 0;
    for (var i = 0; i < str.length; i++) {
      h = Math.imul(h ^ str.charCodeAt(i), 16777619) >>> 0;
    }
    return h;
  }

  function pickCat(cat, count) {
    var list = pool.filter(function (c) { return c.cat === cat; });
    list.sort(function (a, b) {
      var da = doneMap[a.id] ? 1 : 0;
      var db = doneMap[b.id] ? 1 : 0;
      if (da !== db) return da - db; // непройденные в приоритете
      return hashIdx(a.id, hourSlot) - hashIdx(b.id, hourSlot);
    });
    return list.slice(0, count);
  }

  // Ровно 10 клипов: 3–4 из каждой категории, меняются каждый час
  var mod = hourSlot % 3;
  var nMovie = mod === 0 ? 4 : 3;
  var nMeme = mod === 1 ? 4 : 3;
  var nSong = 10 - nMovie - nMeme;
  var batch = pickCat('movie', nMovie).concat(pickCat('meme', nMeme), pickCat('song', nSong));
  batch.sort(function (a, b) { return hashIdx(a.id + 'mix', hourSlot) - hashIdx(b.id + 'mix', hourSlot); });

  var nextHourMs = (hourSlot + 1) * 3600000;
  return { hourSlot: hourSlot, hourBucket: hourSlot, nextHourMs: nextHourMs, nextUpdateMs: Math.max(0, nextHourMs - (nowMs || Date.now())), items: batch, clips: batch };
};
