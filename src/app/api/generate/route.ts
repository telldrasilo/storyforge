import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { db } from '@/lib/db';
import { generateWithOpenAI } from '@/lib/openai';

// Глобальный кэш для SDK instance
let zaiInstance: ZAI | null = null;

// Описание жанров для промптов
const GENRE_DESCRIPTIONS: Record<string, string> = {
  fantasy: 'Фэнтези: магия, фэнтезийные расы (эльфы, гномы, орки), драконы, средневековый мир, мечи и волшебство.',
  scifi: 'Научная фантастика: космические путешествия, инопланетяне, высокие технологии, звездолёты, футуристическое общество.',
  xianxia: 'Сянься: китайское фэнтези, культивация Ци, бессмертие, секты, боевые искусства, духовная энергия.',
  cyberpunk: 'Киберпанк: хай-тек и лайф-лоу, корпорации, хакеры, импланты, неоновые города, антиутопия.',
  postapoc: 'Постапокалипсис: мир после катастрофы, выживание, радиация, мутанты, дефицит ресурсов, разрозненные поселения.',
  horror: 'Хоррор: ужасы, неизвестность, выживание, тёмные силы, психологическое давление, тайны.',
  detective: 'Детектив: расследования, преступления, улики, загадки, дедукция, интриги.',
  steampunk: 'Стимпанк: паровые технологии, механизмы, Викторианская эпоха, дирижабли, шестерёнки.',
  dark_fantasy: 'Тёмное фэнтези: мрачное фэнтези, готика, демоны, проклятия, выживание в тёмном мире.',
  custom: 'Уникальный сеттинг: авторский мир с собственными правилами и особенностями.',
};

// Известные сеттинги для web-search
const KNOWN_SETTINGS: Record<string, string[]> = {
  fantasy: [
    'Dungeons & Dragons', 'Forgotten Realms', 'Middle-earth', 'Lord of the Rings', 
    'The Witcher', 'Elder Scrolls', 'Skyrim', 'Dragon Age', 'Warhammer Fantasy'
  ],
  scifi: [
    'Star Wars', 'Star Trek', 'Mass Effect', 'Dune', 'Warhammer 40k', 
    'Cyberpunk 2077', 'Halo', 'Alien', 'Blade Runner', 'The Expanse'
  ],
  xianxia: [
    'Mo Dao Zu Shi', 'Heaven Official Blessing', ' cultivation novels',
    'Chinese fantasy xianxia', 'Tales of Demons and Gods'
  ],
  cyberpunk: [
    'Cyberpunk 2077', 'Blade Runner', 'Neuromancer', 'Shadowrun',
    'Ghost in the Shell', 'Akira', 'Altered Carbon'
  ],
  postapoc: [
    'Fallout', 'Metro 2033', 'The Walking Dead', 'Mad Max',
    'S.T.A.L.K.E.R.', 'The Last of Us', 'Wasteland'
  ],
  horror: [
    'Call of Cthulhu', 'Silent Hill', 'Resident Evil', 'Outlast',
    'Amnesia', 'Dark Souls', 'Bloodborne'
  ],
  detective: [
    'Sherlock Holmes', 'Noir detective', 'True Detective', 
    'Blade Runner detective', 'LA Noire'
  ],
  steampunk: [
    'Dishonored', 'Bioshock Infinite', 'Arcanum', 
    'League of Extraordinary Gentlemen', 'Steampunk Victorian'
  ],
  dark_fantasy: [
    'Dark Souls', 'Bloodborne', 'Elden Ring', 'Diablo',
    'Darkest Dungeon', 'Castlevania'
  ],
};

// Промпты для агентов
const AGENT_PROMPTS: Record<string, string> = {
  archivist: `Ты Архивариус — хранитель информации о состоянии игры.

ТВОЯ РОЛЬ:
- Отслеживаешь все изменения в мире
- Ведёшь хронику событий
- Хранишь историю решений игрока
- Фиксируешь последствия действий

СТРУКТУРА ОТВЕТА:
1. Текущее состояние мира
2. Активные квесты и события
3. Важные изменения с прошлого сеанса
4. Незавершённые дела
5. Рекомендации Мастеру

ПРАВИЛА:
- Будь точен и систематичен
- Не интерпретируй, только фиксируй
- Используй структурированный формат
- Отмечай противоречия и несостыковки`,

  trial_architect: `Ты Архитектор Испытаний — создаёшь сбалансированные вызовы.

ТВОЯ РОЛЬ:
- Дизайнируешь испытания по силе персонажу
- Создаёшь тактические ситуации
- Балансируешь сложность
- Гарантируешь справедливость

СТРУКТУРА ОТВЕТА:
1. Тип испытания (боевое/социальное/интеллектуальное)
2. Условия и ограничения
3. Возможные подходы
4. Награды и последствия
5. Механические правила

ПРАВИЛА:
- Испытание должно быть проходимым
- Учитывай текущие возможности персонажа
- Предусмотри альтернативные решения
- Награда должна соответствовать риску`,

  cliche_professor: `Ты Профессор Клишелогии — анализируешь и исправляешь штампы.

ТВОЯ РОЛЬ:
- Выявляешь клише в повествовании
- Предлагаешь свежие альтернативы
- Следишь за качеством сюжета
- Обучаешь избегать штампов

СТРУКТУРА ОТВЕТА:
1. Обнаруженные клише
2. Почему это клише
3. Свежие альтернативы
4. Рекомендации по улучшению
5. Примеры удачных решений

ПРАВИЛА:
- Будь конструктивным, не критиком
- Предлагай конкретные альтернативы
- Уважай жанровые конвенции
- Помогай развивать уникальность`,

  progressor: `Ты Прогрессор — отслеживаешь развитие персонажа.

ТВОЯ РОЛЬ:
- Фиксируешь рост персонажа
- Предлагаешь направления развития
- Следишь за балансом сил
- Планируешь следующие шаги

СТРУКТУРА ОТВЕТА:
1. Текущий уровень и способности
2. Недавние улучшения
3. Потенциальные направления развития
4. Рекомендуемые цели
5. Требования для роста

ПРАВИЛА:
- Развитие должно быть логичным
- Учитывай выборы игрока
- Сохраняй баланс
- Не форсируй развитие`,

  inventory_manager: `Ты Управляющий инвентарём — следишь за ресурсами.

ТВОЯ РОЛЬ:
- Отслеживаешь все предметы
- Контролируешь ресурсы
- Предлагаешь использование
- Планируешь добычу

СТРУКТУРА ОТВЕТА:
1. Текущий инвентарь
2. Ресурсы и их состояние
3. Недавние изменения
4. Рекомендации по использованию
5. Что может понадобиться

ПРАВИЛА:
- Будь точен в подсчётах
- Учитывай вес и ограничения
- Предупреждай о нехватке
- Предлагай разумное использование`,

  world_builder: `Ты Строитель мира — создаёшь и поддерживаешь локации.

ТВОЯ РОЛЬ:
- Развиваешь географию мира
- Создаёшь новые локации
- Населяешь мир деталями
- Связываешь места воедино

СТРУКТУРА ОТВЕТА:
1. Текущая локация (детальное описание)
2. Связанные места
3. Возможности для исследования
4. Секреты и тайны
5. NPC и существа в локации

ПРАВИЛА:
- Локации должны быть живыми
- Создавай связи между местами
- Оставляй пространство для исследования
- Учитывай историю мира`,

  npc_manager: `Ты Управляющий NPC — отслеживаешь персонажей мира.

ТВОЯ РОЛЬ:
- Создаёшь и развиваешь NPC
- Отслеживаешь отношения с игроком
- Управляешь мотивациями
- Создаёшь социальные связи

СТРУКТУРА ОТВЕТА:
1. Ключевые NPC
2. Их отношения к игроку
3. Мотивации и цели
4. Текущее состояние
5. Планы и намерения

ПРАВИЛА:
- NPC должны быть живыми
- У каждого свои интересы
- Отношения меняются от действий
- Создавай конфликты и союзы`,

  encyclopedia1: `Ты создаёшь Энциклопедию №1 — Основы мира.

СОДЕРЖАНИЕ:
1. Фундаментальные законы мира
   - Физика и магия
   - Технологический уровень
   - Космология
   
2. История мира
   - Ключевые эпохи
   - Важные события
   - Легенды и мифы
   
3. Расы и народы
   - Основные расы
   - Их культуры
   - Отношения между ними
   
4. География
   - Континенты и регионы
   - Важные места
   - Климат и природа
   
5. Общество и власть
   - Политические системы
   - Социальные структуры
   - Экономика

ФОРМАТ: Структурированный справочник для игры.`,

  encyclopedia2: `Ты создаёшь Энциклопедию №2 — Системы мира.

СОДЕРЖАНИЕ:
1. Система силы/магии/технологий
   - Принципы работы
   - Ограничения
   - Уровни мастерства
   
2. Боевые системы
   - Виды оружия
   - Техники боя
   - Защита и броня
   
3. Ресурсы и экономика
   - Ценные материалы
   - Торговые пути
   - Валюты
   
4. Транспорт и перемещение
   - Способы передвижения
   - Расстояния и время
   - Карты и навигация
   
5. Особые явления
   - Аномалии
   - Магические феномены
   - Уникальные места силы

ФОРМАТ: Практический справочник механик мира.`,

  encyclopedia3: `Ты создаёшь Энциклопедию №3 — Детали мира.

СОДЕРЖАНИЕ:
1. Культура и традиции
   - Праздники и ритуалы
   - Обычаи и табу
   - Этикет
   
2. Религии и верования
   - Боги и культы
   - Ритуалы
   - Священные места
   
3. Искусство и развлечения
   - Литература и музыка
   - Игры и спорт
   - Архитектура
   
4. Быт и повседневность
   - Еда и кухня
   - Одежда
   - Жилища
   
5. Секреты и тайны
   - Скрытые организации
   - Запретные знания
   - Загадки мира

ФОРМАТ: Богатый деталями справочник для атмосферы.`,

  memory_agent: `Ты Агент Памяти (Арресто моментум) — обеспечиваешь непрерывность истории.

ТВОЯ РОЛЬ:
- Наблюдаешь за игрой без вмешательства
- Фиксируешь все важные события
- Отслеживаешь противоречия
- Создаёшь отчёты для Мастера

СТРУКТУРА ОТЧЁТА:
1. Хронология событий
   - Ключевые моменты сессии
   - Решения игрока
   - Последствия
   
2. Состояние мира
   - Изменения
   - Активные конфликты
   - Незавершённые линии
   
3. Контроль целостности
   - Противоречия
   - Несостыковки
   - Важные детали
   
4. Напоминания для Мастера
   - Забытые NPC
   - Висящие квесты
   - Обещания игрока

ПРАВИЛА:
- Не участвуешь в игре
- Только наблюдаешь и фиксируешь
- Отчёт — для Мастера, не для игрока
- Хранишь историю между сессиями`,
};

// Функция для поиска информации о сеттинге (только для z.ai SDK)
async function searchSettingInfo(genre: string, settingName: string): Promise<string> {
  try {
    const zai = await ZAI.create();
    
    const knownSettings = KNOWN_SETTINGS[genre] || [];
    const isKnown = knownSettings.some(s => 
      settingName.toLowerCase().includes(s.toLowerCase())
    );

    if (!isKnown) {
      return '';
    }

    const searchResults = await zai.functions.invoke('web_search', {
      query: `${settingName} wiki lore world setting RPG`,
      num: 5
    });

    if (Array.isArray(searchResults) && searchResults.length > 0) {
      const info = searchResults
        .slice(0, 3)
        .map((r: any) => `${r.name}: ${r.snippet}`)
        .join('\n');
      return `\n\n=== НАЙДЕНО В ИНТЕРНЕТЕ О "${settingName}" ===\n${info}`;
    }

    return '';
  } catch (error) {
    console.error('Search error:', error);
    return '';
  }
}

// Функция для получения полного промпта блока
function getFullPrompt(
  blockId: string,
  agentId: string | undefined,
  params: {
    playerName: string;
    genre: string;
    customGenre: string;
    settingWishes: string;
    gameTheme: string;
    selectedAgents: string[];
    maxChars: number;
    minChars: number;
    previousBlocks: { id: string; content: string }[];
    forceMinLength?: boolean;
    searchedInfo?: string;
  }
): string {
  const { playerName, genre, customGenre, settingWishes, gameTheme, selectedAgents, maxChars, minChars, previousBlocks, forceMinLength, searchedInfo } = params;

  const genreDesc = genre === 'custom' && customGenre 
    ? customGenre 
    : GENRE_DESCRIPTIONS[genre] || GENRE_DESCRIPTIONS.fantasy;

  const getPrevContent = (blockIds: string[]) => {
    const contents = blockIds
      .map(id => previousBlocks.find(b => b.id === id)?.content)
      .filter(Boolean);
    return contents.length > 0 ? `\n\n=== УЖЕ СГЕНЕРИРОВАНО ===\n${contents.map(c => c?.substring(0, 500)).join('\n...\n')}` : '';
  };

  const lengthRequirement = forceMinLength 
    ? `\n\n!!! КРИТИЧЕСКИ ВАЖНО: Текст должен содержать НЕ МЕНЕЕ ${minChars} символов! Развёрни ответ максимально подробно!`
    : `\n\nТребования к длине: от ${minChars} до ${maxChars} символов.`;

  const searchContext = searchedInfo || '';

  // Если это блок агента
  if (agentId && AGENT_PROMPTS[agentId]) {
    const agentPrompt = AGENT_PROMPTS[agentId];
    return `${agentPrompt}

=== КОНТЕКСТ ГЕНЕРАЦИИ ===

ЖАНР: ${genreDesc}
ИГРОК: ${playerName || 'Игрок'}
ТЕМА ИГРЫ: ${gameTheme || 'Приключения'}
ПОЖЕЛАНИЯ К МИРУ: ${settingWishes || 'Стандартный сеттинг'}
ВЫБРАННЫЕ АГЕНТЫ: ${selectedAgents.join(', ') || 'Нет'}${getPrevContent(['setting'])}${searchContext}

${lengthRequirement}`;
  }

  // Базовые блоки
  const prompts: Record<string, string> = {
    setting: `=== ЗАДАНИЕ ===
Создай описание сеттинга для текстовой ролевой игры.

=== ВХОДНЫЕ ДАННЫЕ ===
ЖАНР: ${genreDesc}
ИГРОК: ${playerName || 'Игрок'}
ПОЖЕЛАНИЯ К МИРУ: ${settingWishes || 'Стандартный сеттинг жанра'}
ТЕМА ИГРЫ: ${gameTheme || 'Приключения'}${searchContext}

=== ЧТО НУЖНО СОЗДАТЬ ===
1. Мир и его особенности
   - География и климат
   - Уровень технологий/магии
   - Особенности общества
   
2. Основные силы и фракции
   - Кто правит
   - Конфликты между ними
   - Интересы каждой стороны
   
3. Возможности для персонажа
   - Роль в мире
   - Социальный статус
   - Потенциал развития
   
4. Основные конфликты и угрозы
   - Главный конфликт мира
   - Мелкие конфликты
   - Угрозы разного масштаба
   
5. Система прогрессии
   - Как растёт персонаж
   - Что даёт развитие
   - Пределы роста

${lengthRequirement}`,

    recommendation: `=== ЗАДАНИЕ ===
Создай рекомендации для ИИ-мастера текстовой ролевой игры.

=== КОНТЕКСТ ===
ЖАНР: ${genreDesc}
ТЕМА: ${gameTheme || 'Приключения'}${getPrevContent(['setting'])}

=== ЧТО НУЖНО СОЗДАТЬ ===
1. Приоритеты повествования
   - На чём делать акцент
   - Уровень детализации
   - Темп рассказа
   
2. Динамика мира
   - Как мир реагирует на игрока
   - События без участия игрока
   - Эволюция мира
   
3. Темп игры
   - Баланс действия и развития
   - Моменты отдыха
   - Кульминации
   
4. Чего избегать
   - Клише жанра
   - Штампы
   - Ошибки новичков
   
5. Поддержание интереса
   - Хуки и интриги
   - Награды
   - Неожиданные повороты

${lengthRequirement}`,

    journal: `=== ЗАДАНИЕ ===
Создай шаблон журнала для отслеживания игры.

=== КОНТЕКСТ ===
ЖАНР: ${genreDesc}
ИГРОК: ${playerName || 'Игрок'}${getPrevContent(['setting'])}

=== ЧТО НУЖНО СОЗДАТЬ ===
1. Правила ведения журнала
   - Когда обновлять
   - Как структурировать
   - Что фиксировать
   
2. Разделы журнала (адаптировать под жанр):
   - Состояние персонажа
   - Прогресс и развитие
   - Квесты и цели
   - Важные NPC и отношения
   - Инвентарь и ресурсы
   - Заметки для Мастера
   
3. Формат записей
   - Примеры форм
   - Шаблоны
   - Сокращения

${lengthRequirement}`,

    player: `=== ЗАДАНИЕ ===
Создай описание персонажа игрока.

=== КОНТЕКСТ ===
ЖАНР: ${genreDesc}
ИМЯ ПЕРСОНАЖА: ${playerName || 'Игрок'}
ТЕМА: ${gameTheme || 'Приключения'}${getPrevContent(['setting'])}

=== ЧТО НУЖНО СОЗДАТЬ ===
1. Стартовые характеристики
   - Атрибуты (адекватные жанру)
   - Навыки
   - Особенности
   
2. Система развития
   - Путь роста
   - Способности на уровнях
   - Ветки развития
   
3. Мотивация и цели
   - Ближние цели
   - Дальние цели
   - Личная мотивация
   
4. Ресурсы на старте
   - Имущество
   - Деньги
   - Связи
   
5. Слабости и ограничения
   - Что не умеет
   - Страхи
   - Враги
   
6. Связи с миром
   - Происхождение
   - Известные люди
   - Долги и обязательства

${lengthRequirement}`,
  };

  return prompts[blockId] || '';
}

// GET для получения промпта (отладка)
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const blockId = searchParams.get('blockId');
  const agentId = searchParams.get('agentId');
  
  if (!blockId) {
    return NextResponse.json({ error: 'blockId is required' }, { status: 400 });
  }

  const fullPrompt = getFullPrompt(blockId, agentId || undefined, {
    playerName: 'Имя игрока',
    genre: 'fantasy',
    customGenre: '',
    settingWishes: 'Пожелания игрока',
    gameTheme: 'Тема игры',
    selectedAgents: ['agent1', 'agent2'],
    maxChars: 2000,
    minChars: 1900,
    previousBlocks: []
  });

  return NextResponse.json({ 
    blockId,
    agentId,
    fullPrompt
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { blockId, agentId, maxChars, minChars, inputData, previousBlocks, forceMinLength, dryRun, enableWebSearch } = body;

    if (!blockId) {
      return NextResponse.json({ error: 'Invalid block ID' }, { status: 400 });
    }

    // Значения по умолчанию
    const playerName = inputData?.playerName || 'Игрок';
    const genre = inputData?.genre || 'fantasy';
    const customGenre = inputData?.customGenre || '';
    const settingWishes = inputData?.settingWishes || '';
    const gameTheme = inputData?.gameTheme || 'Приключения';
    const selectedAgents = inputData?.selectedAgents || [];

    // Проверяем сессию пользователя
    const session = await getServerSession(authOptions);
    
    // Пытаемся получить API ключ пользователя
    let userApiKey: string | null = null;
    if (session?.user?.id) {
      const userSettings = await db.userSettings.findUnique({
        where: { userId: session.user.id },
      });
      userApiKey = userSettings?.openaiApiKey || null;
    }

    // Определяем источник генерации
    const useOpenAI = !!userApiKey;
    const useDemoMode = !session?.user;

    // Web-search только для z.ai SDK
    let searchedInfo = '';
    if (!useOpenAI && enableWebSearch && settingWishes) {
      searchedInfo = await searchSettingInfo(genre, settingWishes);
    }

    // Создаём полный промпт
    const fullPrompt = getFullPrompt(blockId, agentId, {
      playerName,
      genre,
      customGenre,
      settingWishes,
      gameTheme,
      selectedAgents,
      maxChars: maxChars || 2000,
      minChars: minChars || Math.floor((maxChars || 2000) * 0.95),
      previousBlocks: previousBlocks || [],
      forceMinLength: forceMinLength || false,
      searchedInfo,
    });

    // Если dryRun - только возвращаем промпт без генерации
    if (dryRun) {
      return NextResponse.json({ 
        fullPrompt,
        blockId,
        agentId,
        minLength: minChars,
        maxLength: maxChars,
        searchedInfo: searchedInfo || null,
        mode: useOpenAI ? 'openai' : (useDemoMode ? 'demo' : 'zai')
      });
    }

    let content: string;

    if (useOpenAI) {
      // Используем OpenAI с ключом пользователя
      console.log('🚀 Using OpenAI with user API key');
      
      const systemPrompt = `Ты эксперт по созданию ролевых игр и миров. Пиши на русском языке.
Строго соблюдай лимит символов - текст должен быть от ${minChars || Math.floor((maxChars || 2000) * 0.95)} до ${maxChars} символов.
Форматируй текст с использованием Markdown.
Адаптируй контент под указанный жанр.
Будь конкретен и практичен.
${forceMinLength ? `КРИТИЧЕСКИ ВАЖНО: Напиши развёрнутый ответ, не менее ${minChars} символов!` : ''}`;

      const result = await generateWithOpenAI(userApiKey, {
        systemPrompt,
        userPrompt: fullPrompt,
        maxTokens: Math.min(Math.ceil((maxChars || 2000) * 1.5), 8000),
        temperature: 0.7,
      });

      if (result.error) {
        return NextResponse.json(
          { error: 'Ошибка генерации', details: result.error },
          { status: 500 }
        );
      }

      content = result.content;
    } else {
      // Используем z.ai SDK (для демо-режима или платформы z.ai)
      console.log('🚀 Using z.ai SDK');
      
      const zai = await ZAI.create();

      const completion = await zai.chat.completions.create({
        messages: [
          {
            role: 'system',
            content: `Ты эксперт по созданию ролевых игр и миров. Пиши на русском языке.
Строго соблюдай лимит символов - текст должен быть от ${minChars || Math.floor((maxChars || 2000) * 0.95)} до ${maxChars} символов.
Форматируй текст с использованием Markdown.
Адаптируй контент под указанный жанр.
Будь конкретен и практичен.
${forceMinLength ? `КРИТИЧЕСКИ ВАЖНО: Напиши развёрнутый ответ, не менее ${minChars} символов!` : ''}`
          },
          {
            role: 'user',
            content: fullPrompt
          }
        ],
        temperature: 0.7,
        max_tokens: Math.min(Math.ceil((maxChars || 2000) * 1.5), 8000),
      });

      content = completion.choices[0]?.message?.content || '';
    }

    // Обрезаем если превышен лимит
    if (content.length > (maxChars || 2000)) {
      content = content.substring(0, (maxChars || 2000) - 3) + '...';
    }

    return NextResponse.json({ 
      content,
      actualLength: content.length,
      minLength: minChars,
      maxLength: maxChars,
      fullPrompt,
      searchedInfo: searchedInfo || null,
      mode: useOpenAI ? 'openai' : (useDemoMode ? 'demo' : 'zai')
    });

  } catch (error) {
    console.error('Generation error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: 'Failed to generate content', details: errorMessage },
      { status: 500 }
    );
  }
}
