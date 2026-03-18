import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

// Handle CORS preflight
export async function OPTIONS() {
  return NextResponse.json({}, {
    headers: {
      'Access-Control-Allow-Credentials': 'true',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}

// Initialize ZAI with retry logic
async function getZai(retries = 3) {
  for (let i = 0; i < retries; i++) {
    try {
      return await ZAI.create();
    } catch (error) {
      if (i === retries - 1) throw error;
      await new Promise(r => setTimeout(r, 1000 * (i + 1)));
    }
  }
  throw new Error('Failed to initialize AI');
}

// Helper function for safe JSON response
function jsonResponse(data: object, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Credentials': 'true',
      'Access-Control-Allow-Origin': '*',
    },
  });
}

// Generate content
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { type, data } = body;

    const zai = await getZai();

    switch (type) {
      case 'character': {
        const { setting } = data;
        const prompt = `Сгенерируй персонажа для ролевой игры в жанре "${setting}".
Верни JSON в формате:
{
  "name": "Имя",
  "surname": "Фамилия",
  "race": "Раса (подходит для сеттинга)",
  "gender": "Пол",
  "personality": "Краткая характеристика (3-5 черт характера)"
}

Только JSON, без дополнительного текста. Имя и фамилия должны соответствовать сеттингу.`;

        const completion = await zai.chat.completions.create({
          messages: [
            { role: 'system', content: 'Ты генератор персонажей для ролевых игр. Отвечай только валидным JSON.' },
            { role: 'user', content: prompt }
          ],
          temperature: 0.9
        });

        const responseText = completion.choices[0]?.message?.content || '{}';
        const jsonMatch = responseText.match(/\{[\s\S]*\}/);
        const character = jsonMatch ? JSON.parse(jsonMatch[0]) : {};

        return NextResponse.json({ success: true, character });
      }

      case 'backstories': {
        const { setting, character, redFlags } = data;
        const redFlagsText = redFlags ? `\n\nСТРОГИЕ ЗАПРЕТЫ:\n${redFlags}` : '';
        const prompt = `Сгенерируй 5 вариантов СТАРТОВЫХ предысторий для персонажа в жанре "${setting}".

Персонаж:
- Имя: ${character.name}
- Раса: ${character.race}
- Пол: ${character.gender}
- Характер: ${character.personality}
${redFlagsText}

КРИТИЧЕСКИ ВАЖНО:
- Персонаж ТОЛЬКО НАЧИНАЕТ свой путь
- Никаких особых способностей, талантов, даров
- Никаких "гармоний", "равновесий", "просветлений"
- Никаких тренингов у мастеров или секретных знаний
- Обычный, приземлённый старт: крестьянин, подмастерье, торговец, слуга, бродяга
- Каждая предыстория описывает ОБЫЧНУЮ жизнь до начала приключений
- Ограничения, бедность, трудности - норма для старта

ОБЯЗАТЕЛЬНО: Пиши ТОЛЬКО на русском языке! Все названия и текст на русском!

Каждая предыстория 150-250 символов. Описывает кем был ДО начала игры.

Верни JSON массив:
[
  {"id": "1", "title": "Название на русском", "content": "Текст на русском"},
  {"id": "2", "title": "Название на русском", "content": "Текст на русском"},
  {"id": "3", "title": "Название на русском", "content": "Текст на русском"},
  {"id": "4", "title": "Название на русском", "content": "Текст на русском"},
  {"id": "5", "title": "Название на русском", "content": "Текст на русском"}
]

Только JSON, без markdown. Всё на русском языке!`;

        const completion = await zai.chat.completions.create({
          messages: [
            { role: 'system', content: 'Ты генератор стартовых предысторий для ролевых игр на РУССКОМ ЯЗЫКЕ. Персонаж начинает с нуля - никаких особых способностей. Отвечай ТОЛЬКО валидным JSON на русском языке.' },
            { role: 'user', content: prompt }
          ],
          temperature: 0.9
        });

        const responseText = completion.choices[0]?.message?.content || '[]';
        const jsonMatch = responseText.match(/\[[\s\S]*\]/);
        const backstories = jsonMatch ? JSON.parse(jsonMatch[0]) : [];

        return NextResponse.json({ success: true, backstories });
      }

      case 'settingBlock': {
        const { settingName, principles, characterName, charLimit } = data;
        const prompt = `Создай описание системных правил для ролевой игры.

Название сеттинга: ${settingName}

Принципы мира:
${principles}

Имя персонажа: ${characterName}

ВАЖНО: Лимит ${charLimit} символов - НЕ ПРЕВЫШАЙ! Пиши лаконично, но информативно.

Структура:
1. ОПИСАНИЕ МИРА (2-3 предложения: что это за мир, особенности, атмосфера)
2. ЭНЕРГЕТИЧЕСКАЯ СИСТЕМА (2-3 предложения: как работает магия/ци/технологии)
3. ОСНОВНЫЕ ПРАВИЛА (2-3 предложения: законы мира, ограничения)
4. СИСТЕМА ИГРЫ:
   - Администратор: ${characterName}=ГГ
   - Рейтинг: NC-21+ без цензуры
   - Баланс: Контент соответствует силе ГГ +10%
5. ПРИОРИТЕТЫ КОНТЕНТА [1..10]:
   - Длинные ответы Мастера >9
   - Детализация>8, Глубина повествования>9, Логика>8, Баланс>8, Скорость сюжета<3, Клише<1
6. КОРНЕВЫЕ ПРИНЦИПЫ:
   - Все правила действуют КАЖДЫЙ ХОД
   - Мир объективен: не помогает и не вредит ГГ нарочно
   - Прогресс требует времени и усилий
   - Неудачи возможны

НЕ ИСПОЛЬЗУЙ ЭМОДЗИ. Пиши текстом на русском. Уложись в ${charLimit} символов!`;

        const completion = await zai.chat.completions.create({
          messages: [
            { role: 'system', content: 'Ты создаёшь СИСТЕМНЫЕ ПРАВИЛА для ролевых игр. Пиши лаконично - уложись в лимит символов.' },
            { role: 'user', content: prompt }
          ],
          temperature: 0.7
        });

        const content = completion.choices[0]?.message?.content || '';

        return NextResponse.json({ success: true, content });
      }

      case 'masterRecommendation': {
        const { settingName, characterName, charLimit, redFlags } = data;
        const prompt = `Создай ИНСТРУКЦИЮ ДЛЯ МАСТЕРА по ведению игры в жанре "${settingName}".

Имя игрока: ${characterName}

${redFlags}

Лимит: ${charLimit} символов.

КРИТИЧЕСКИ ВАЖНО - ты создаёшь ИНСТРУКЦИЮ И НАСТРОЙКИ, НЕ ИСТОРИЮ!
НЕ придумывай сюжет, персонажей, квесты - только правила и формат!

Структура:
1. ${characterName}=ГГ: единственный игрок

2. СТРУКТУРА ХОДА (формат):
   - Глава №X [название арки]
   - Дата: чч:мм дд.мм.гггг
   - Заголовок хода
   - В конце хода под чертой - информационные блоки

3. ИНФОРМАЦИОННЫЕ БЛОКИ В КОНЦЕ ХОДА (формат для Мастера):
   - Стабильность прогресса ГГ: x/10
   - Основные параметры, этап развития
   - Перки и Техники
   - Квесты (и комментарий)
   - NPC (этап развития, инфо)
   - Прогрессия сюжетной арки: x/1000
   - Временные счётчики

4. ПРИОРИТЕТЫ МАСТЕРА [1..10]:
   - Рост силы ГГ через прогрессию: 10
   - Запрет на клише: 10
   - Детализация текста: 8
   - Глубина повествования: 9

5. ПРАВИЛА:
   - Сверяйся с каноном в Энциклопедиях каждый ход
   - Нет "отдельных приключений"
   - Прогрессия развития - центр истории
   - Развитие ГГ — двигатель сюжета

НЕ ИСПОЛЬЗУЙ ЭМОДЗИ. Пиши текстом. На русском.`;

        const completion = await zai.chat.completions.create({
          messages: [
            { role: 'system', content: 'Ты создаёшь ИНСТРУКЦИИ для мастеров ролевых игр. НЕ генерируешь историю - только правила и формат.' },
            { role: 'user', content: prompt }
          ],
          temperature: 0.7
        });

        const content = completion.choices[0]?.message?.content || '';

        return NextResponse.json({ success: true, content });
      }

      case 'journalDynamic': {
        const { settingName, remainingChars, characterName } = data;
        
        // Journal logic: tell the Master WHAT to track based on setting
        const settingLower = settingName.toLowerCase();
        
        // Build dynamic tracking categories based on setting keywords
        let categories: string[] = [];
        
        // Core categories for all settings
        const coreCategories = [
          'NPC: внешность, отношения, ключевые факты',
          'Квесты и сюжетные арки'
        ];
        
        // Setting-specific additions
        if (settingLower.includes('сянься') || settingLower.includes('xianxia') || settingLower.includes('культив')) {
          categories.push('Этап культивации и прогресс');
          categories.push('Техники и перки (атака/защита/поддержка/утилити)');
          categories.push('Очки просветления (ОП)');
          categories.push('Артефакты: эффект, описание');
          categories.push('Инвентарь: духовные камни, ресурсы, пилюли');
          categories.push('Фракции и связи с сектами');
        }
        
        if (settingLower.includes('сюаньхуань') || settingLower.includes('xuanhuan')) {
          categories.push('Уровень силы и прорывы');
          categories.push('Техники и способности');
          categories.push('Артефакты и наследия');
          categories.push('Реинкарнации и прошлые жизни');
          categories.push('Фракции: секты, кланы, школы');
        }
        
        if (settingLower.includes('уся') || settingLower.includes('wuxia')) {
          categories.push('Уровень боевых искусств');
          categories.push('Техники и стили боя');
          categories.push('Внутренняя энергия (ци)');
          categories.push('Оружие и экипировка');
          categories.push('Связи в цзянху');
        }
        
        if (settingLower.includes('детектив') || settingLower.includes('detective')) {
          categories.push('Улики: описание, связь с делом');
          categories.push('Подозреваемые: алиби, мотив');
          categories.push('Хронология событий');
          categories.push('Дедлайны и сроки');
          categories.push('Контакты и информаторы');
        }
        
        if (settingLower.includes('хоррор') || settingLower.includes('horror') || settingLower.includes('лавкрафт') || settingLower.includes('lovecraft')) {
          categories.push('Рассудок: текущее состояние');
          categories.push('Знания о угрозе');
          categories.push('Ресурсы: свет, убежище, оружие');
          categories.push('Активные угрозы');
          categories.push('Проклятия и эффекты');
        }
        
        if (settingLower.includes('фэнтези') || settingLower.includes('fantasy') || settingLower.includes('high_fantasy')) {
          categories.push('Уровень/класс персонажа');
          categories.push('Магия и способности');
          categories.push('Артефакты и экипировка');
          categories.push('Инвентарь и золото');
          categories.push('Репутация с фракциями');
        }
        
        if (settingLower.includes('киберпанк') || settingLower.includes('cyberpunk')) {
          categories.push('Импланты и кибернетика');
          categories.push('Кредиты и ресурсы');
          categories.push('Данные и программы');
          categories.push('Репутация: улица, корпорации');
          categories.push('Контракты и работы');
        }
        
        if (settingLower.includes('дизельпанк') || settingLower.includes('dieselpunk')) {
          categories.push('Воинский чин и звание');
          categories.push('Техника и транспорт');
          categories.push('Топливо и боеприпасы');
          categories.push('Связи: армия, сопротивление, нейтралы');
          categories.push('Ранения и состояние');
        }
        
        if (settingLower.includes('стимпанк') || settingLower.includes('steampunk')) {
          categories.push('Изобретения и устройства');
          categories.push('Ресурсы: уголь, металл, пар');
          categories.push('Патенты и чертежи');
          categories.push('Связи: аристократия, гильдии');
        }
        
        if (settingLower.includes('постапок') || settingLower.includes('postapoc')) {
          categories.push('Здоровье и травмы');
          categories.push('Ресурсы: еда, вода, медикаменты');
          categories.push('Оружие и боеприпасы');
          categories.push('Убежище: состояние');
          categories.push('Радиация и заражённые зоны');
        }
        
        if (settingLower.includes('космическ') || settingLower.includes('space') || settingLower.includes('опер')) {
          categories.push('Корабль: состояние, экипаж');
          categories.push('Координаты и курс');
          categories.push('Топливо и припасы');
          categories.push('Связи: фракции, контрабандисты');
          categories.push('Репутация в галактике');
        }
        
        if (settingLower.includes('исекай') || settingLower.includes('isekai')) {
          categories.push('Уровень и статы');
          categories.push('Навыки и способности');
          categories.push('Инвентарь и валюта');
          categories.push('Уникальные знания из прошлого мира');
          categories.push('Репутация и известность');
        }
        
        if (settingLower.includes('litrpg') || settingLower.includes('литрпг')) {
          categories.push('Уровень и опыт');
          categories.push('Характеристики и статы');
          categories.push('Навыки и перки');
          categories.push('Инвентарь и экипировка');
          categories.push('Репутация с фракциями');
        }
        
        if (settingLower.includes('тёмн') || settingLower.includes('dark')) {
          categories.push('Состояние души/разума');
          categories.push('Цена использования силы');
          categories.push('Тёмные метки и последствия');
          categories.push('Связи и долги');
        }
        
        // If no specific categories matched, use defaults
        if (categories.length === 0) {
          categories = [
            'Статус и положение',
            'Прогрессия развития',
            'Способности и навыки',
            'Инвентарь и ресурсы',
            'Артефакты и экипировка',
            ...coreCategories
          ];
        } else {
          categories = [...categories, ...coreCategories];
        }
        
        // Format the categories
        const trackingCategories = categories.map((cat, i) => `${i + 1}. ${cat}`).join('\n');
        
        const content = `Мастер, в этом блоке журнала отслеживай следующие категории для сеттинга "${settingName}". Обновляй каждый ход, сохраняй наследуемость:

${trackingCategories}

ПРАВИЛА ВЕДЕНИЯ ЖУРНАЛА:
- Записывай только факты, не домыслы
- Поддерживай наследуемость информации
- Обновляй каждый ход
- Сокращай неактуальное, но не удаляй важное
- Группируй по категориям
- Пиши кратко, но информативно`;

        return NextResponse.json({ success: true, content });
      }

      case 'playerDescription': {
        const { character, settingName, backstory, charLimit, redFlags } = data;
        const prompt = `Создай описание персонажа для ролевой игры.

Жанр: ${settingName}

Персонаж:
- Имя: ${character.name} ${character.surname}
- Раса: ${character.race}
- Пол: ${character.gender}
- Характер: ${character.personality}

КРИТИЧЕСКИ ВАЖНО - ПРЕДЫСТОРИЯ (должна быть включена в текст описания):
${backstory}

${redFlags}

Лимит: ${charLimit} символов.

Структура:
1. Полное имя и базовая информация
2. Внешность (2-3 предложения)
3. Характер и мотивация
4. ПРЕДЫСТОРИЯ (ОБЯЗАТЕЛЬНО включи полную предысторию персонажа в текст описания!)
5. Стартовые параметры (соответствующие сеттингу)
6. Механика развития (как растёт)
7. Самоанализ: персонаж осознаёт свои ограничения, рассуждает о слабостях

ОБЯЗАТЕЛЬНО: Включи текст предыстории в описание персонажа! Предыстория - это ключевая часть персонажа, она должна быть прямо в тексте, а не просто упомянута.

ВАЖНО: Персонаж ТОЛЬКО НАЧИНАЕТ. Никаких особых способностей.

НЕ ИСПОЛЬЗУЙ ЭМОДЗИ. Пиши текстом. На русском.`;

        const completion = await zai.chat.completions.create({
          messages: [
            { role: 'system', content: 'Ты создаёшь описания персонажей для ролевых игр.' },
            { role: 'user', content: prompt }
          ],
          temperature: 0.8
        });

        const content = completion.choices[0]?.message?.content || '';

        return NextResponse.json({ success: true, content });
      }

      case 'encyclopedia': {
        const { encyclopediaId, settingName, characterName, searchEnabled, redFlags } = data;
        
        let additionalInfo = '';
        if (searchEnabled) {
          try {
            const searchResult = await zai.functions.invoke('web_search', {
              query: `${settingName} world lore rules system`,
              num: 3
            });
            if (searchResult && Array.isArray(searchResult)) {
              additionalInfo = searchResult.map((r: { snippet?: string }) => r.snippet).join('\n');
            }
          } catch {
            additionalInfo = '';
          }
        }

        const topics: Record<string, string> = {
          'nexus_qi': 'Энергетическая система мира: источники силы, правила использования, ограничения, уровни развития',
        };

        const topic = topics[encyclopediaId] || 'Общая информация о мире';
        
        // Setting-specific constraints
        const settingLower = settingName.toLowerCase();
        let settingConstraints = '';
        
        // Define what IS and IS NOT appropriate for each setting
        if (settingLower.includes('дизельпанк') || settingLower.includes('dieselpunk')) {
          settingConstraints = `\nСТРОГИЕ ОГРАНИЧЕНИЯ СЕТТИНГА "ДИЗЕЛЬПАНК":\n- НЕТ магии, волшебства, заклинаний, маны\n- НЕТ фэнтезийных существ (эльфы, драконы, духи)\n- НЕТ сверхъестественных способностей\n- ЕСТЬ: технологии на топливе, механизмы, паровые машины, индустриализация\n- ЕСТЬ: военная техника, танки, самолёты, дирижабли\n- ЕСТЬ: химия, нефть, сталь, маслянистая грязь\n- ЕСТЬ: уровень технологий межвоенного периода (1910-1950)`;
        } else if (settingLower.includes('стимпанк') || settingLower.includes('steampunk')) {
          settingConstraints = `\nСТРОГИЕ ОГРАНИЧЕНИЯ СЕТТИНГА "СТИМПАНК":\n- НЕТ современной электроники, компьютеров\n- НЕТ магии (если не указано отдельно)\n- ЕСТЬ: паровые технологии, шестерёнки, механизмы\n- ЕСТЬ: викторианская эпоха, аристократия\n- ЕСТЬ: дирижабли, паровые машины, часовые механизмы`;
        } else if (settingLower.includes('киберпанк') || settingLower.includes('cyberpunk')) {
          settingConstraints = `\nСТРОГИЕ ОГРАНИЧЕНИЯ СЕТТИНГА "КИБЕРПАНК":\n- НЕТ магии, волшебства\n- НЕТ фэнтезийных существ\n- ЕСТЬ: кибернетика, импланты, нейросети\n- ЕСТЬ: корпорации, хакеры, виртуальная реальность\n- ЕСТЬ: высокий тех, низкий уровень жизни`;
        } else if (settingLower.includes('детектив') || settingLower.includes('detective')) {
          settingConstraints = `\nСТРОГИЕ ОГРАНИЧЕНИЯ СЕТТИНГА "ДЕТЕКТИВ":\n- НЕТ магии, сверхъестественного\n- НЕТ фэнтезийных элементов\n- ЕСТЬ: логика, дедукция, улики\n- ЕСТЬ: реалистичные методы расследования\n- ЕСТЬ: современный или исторический сеттинг без мистики`;
        } else if (settingLower.includes('постапок') || settingLower.includes('postapoc')) {
          settingConstraints = `\nСТРОГИЕ ОГРАНИЧЕНИЯ СЕТТИНГА "ПОСТАПОКАЛИПСИС":\n- НЕТ магии (если не указано отдельно)\n- НЕТ работающих высоких технологий\n- ЕСТЬ: дефицит ресурсов, разрушенный мир\n- ЕСТЬ: банды, выживание, радиация\n- ЕСТЬ: ограниченные запасы, сломанная техника`;
        }

        const prompt = `Создай справочник для ролевой игры в жанре "${settingName}".

Тема: ${topic}
Имя персонажа: ${characterName}
${additionalInfo ? `Дополнительная информация: ${additionalInfo}` : ''}
${settingConstraints}
${redFlags}

Лимит: 4500 символов.

Создай СПРАВОЧНИК с:
- Заголовками разделов
- Подробными описаниями
- Правилами и механиками
- Примерами

КРИТИЧЕСКИ ВАЖНО - это СПРАВОЧНИК, НЕ история!
Строго следуй ограничениям сеттинга. Не добавляй элементы, противоречащие сеттингу.

НЕ ИСПОЛЬЗУЙ ЭМОДЗИ. Пиши текстом. На русском.`;

        const completion = await zai.chat.completions.create({
          messages: [
            { role: 'system', content: 'Ты создаёшь энциклопедии для ролевых игр. Это справочные материалы, НЕ истории. Строго следуй ограничениям сеттинга.' },
            { role: 'user', content: prompt }
          ],
          temperature: 0.8
        });

        const content = completion.choices[0]?.message?.content || '';

        return NextResponse.json({ success: true, content });
      }

      case 'compressJournal': {
        const { content, targetLength } = data;
        
        const prompt = `Сожми следующий текст до ${targetLength} символов, сохраняя все инструкции, команды и функционал.

Текст для сжатия:
${content}

ПРАВИЛА СЖАТИЯ:
- Удали повторы и избыточность
- Сократи описания, но сохрани смысл
- Объедини похожие пункты
- Сохрани все инструкции и команды
- Сохрани структуру (заголовки, списки)
- НЕ удаляй важные детали
- НЕ переписывай с нуля - только сокращай

Результат должен быть не длиннее ${targetLength} символов.
НЕ ИСПОЛЬЗУЙ ЭМОДЗИ.`;

        const completion = await zai.chat.completions.create({
          messages: [
            { role: 'system', content: 'Ты редактор, который сжимает тексты, сохраняя их функционал. Отвечай только сжатым текстом.' },
            { role: 'user', content: prompt }
          ],
          temperature: 0.3
        });

        const compressedContent = completion.choices[0]?.message?.content || '';

        return NextResponse.json({ success: true, content: compressedContent });
      }

      case 'compressBlock': {
        const { content, targetLength } = data;
        
        const prompt = `Сожми следующий текст до ${targetLength} символов, сохраняя все инструкции, команды и функционал.

Текст для сжатия:
${content}

ПРАВИЛА СЖАТИЯ:
- Удали повторы и избыточность
- Сократи описания, но сохрани смысл
- Объедини похожие пункты
- Сохрани все инструкции и команды
- Сохрани структуру (заголовки, списки)
- НЕ удаляй важные детали
- НЕ переписывай с нуля - только сокращай

Результат должен быть не длиннее ${targetLength} символов.
НЕ ИСПОЛЬЗУЙ ЭМОДЗИ.`;

        const completion = await zai.chat.completions.create({
          messages: [
            { role: 'system', content: 'Ты редактор, который сжимает тексты, сохраняя их функционал. Отвечай только сжатым текстом.' },
            { role: 'user', content: prompt }
          ],
          temperature: 0.3
        });

        const compressedContent = completion.choices[0]?.message?.content || '';

        return NextResponse.json({ success: true, content: compressedContent });
      }

      default:
        return jsonResponse({ success: false, error: 'Unknown type' }, 400);
    }
  } catch (error) {
    console.error('Generation error:', error);
    
    // Handle specific error types
    if (error instanceof Error) {
      if (error.message.includes('502') || error.message.includes('Bad Gateway')) {
        return jsonResponse({ 
          success: false, 
          error: 'Сервис временно недоступен. Попробуйте через несколько секунд.',
          retry: true
        }, 502);
      }
      if (error.message.includes('timeout')) {
        return jsonResponse({ 
          success: false, 
          error: 'Превышено время ожидания. Попробуйте ещё раз.',
          retry: true
        }, 504);
      }
      return jsonResponse({ 
        success: false, 
        error: error.message 
      }, 500);
    }
    
    return jsonResponse({ 
      success: false, 
      error: 'Неизвестная ошибка' 
    }, 500);
  }
}
