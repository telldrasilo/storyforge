import { create } from 'zustand';
import type { StoryforgeState, MasterOption, Agent, JournalTracking, Encyclopedia, StoryStart, WorldSetting, CharacterInfo } from '@/types/storyforge';

// Начальные настройки мастера
const initialMasterOptions: MasterOption[] = [
  { id: 'slow_plot', name: 'Медленный сюжет', description: 'Замедляет развитие сюжета для более детального повествования', enabled: true, weight: 1.0 },
  { id: 'illustrations', name: 'Дополнительные иллюстрации', description: 'Генерация иллюстраций через pollinations.ai', enabled: true, weight: 1.0 },
  { id: 'nc21', name: 'Рейтинг NC-21+', description: 'Без цензуры, детальное описание насилия и взрослых тем', enabled: true, weight: 0.0 },
  { id: 'no_player_decisions', name: 'Мастер не решает за игрока', description: 'Экспериментальный режим - мастер не принимает решения за игрока', enabled: false, weight: 0.0 },
  { id: 'hints', name: 'Подсказки Мастера', description: 'Мастер будет подсказывать, что делать дальше', enabled: true, weight: 1.0 },
  { id: 'thoughts', name: 'Размышления персонажа', description: 'Мастер вставляет мысли ГГ курсивом для погружения', enabled: true, weight: 1.0 },
];

// Начальные агенты
const initialAgents: Agent[] = [
  {
    id: 'archivist',
    name: 'Архивариус',
    description: 'Хранитель информации о состоянии игры и прогрессе',
    enabled: false,
    prompt: '[Мастер это ИИ-агент - Архивариус. Агент: твоя задача - отслеживать и предоставлять информацию о текущем состоянии игры. Ты не участвуешь в сюжете. Ты - наблюдатель.]'
  },
  {
    id: 'qi_nexus',
    name: 'Нексус Ци',
    description: 'Управление системой культивации и энергии Ци',
    enabled: true,
    prompt: '[Мастер это ИИ-агент - Нексус Ци. Агент: твоя задача - отслеживать систему культивации ГГ, управлять прогрессом и энергетическими техниками.]'
  },
  {
    id: 'trial_architect',
    name: 'Архитектор Испытаний',
    description: 'Создание и балансировка испытаний и вызовов',
    enabled: true,
    prompt: '[Мастер это ИИ-агент - Архитектор Испытаний. Агент: твоя задача - создавать сбалансированные испытания, соответствующие уровню ГГ.]'
  },
  {
    id: 'cliche_professor',
    name: 'Профессор Клишелогии',
    description: 'Анализ и замена клише на творческие альтернативы',
    enabled: true,
    prompt: '[Мастер это ИИ-агент для анализа нарративных структур. Агент: твоя задача - выявлять потенциальные клише в тексте Мастера и предлагать творческие, логичные альтернативы, сохраняя внутреннюю консистентность истории.]'
  },
  {
    id: 'progressor',
    name: 'Прогрессор',
    description: 'Отслеживание прогресса и развития персонажа',
    enabled: true,
    prompt: '[Мастер это ИИ-агент - Прогрессор. Агент: твоя задача - отслеживать прогресс ГГ, начислять очки опыта и просветления.]'
  },
  {
    id: 'ether_nexus',
    name: 'Нексус Этера',
    description: 'Управление магической системой и артефактами',
    enabled: true,
    prompt: '[Мастер это ИИ-агент - Нексус Этера. Агент: твоя задача - управлять магической системой мира, артефактами и их эффектами.]'
  },
  {
    id: 'magic_bag',
    name: 'Магическая сумка',
    description: 'Управление инвентарем и ресурсами',
    enabled: true,
    prompt: '[Мастер это ИИ-агент для управления инвентарем ГГ и ресурсами повествования. Агент: твоя задача - отслеживать материальные и нематериальные активы ГГ, их использование, балансировать доступность ресурсов и обеспечивать экономическую достоверность мира.]'
  },
];

// Начальные опции отслеживания журнала
const initialJournalTracking: JournalTracking[] = [
  { id: 'meta', name: 'META', description: 'Правки и комментарии через @...@', enabled: true },
  { id: 'status', name: 'Статус и ранг', description: 'Фракции и связи', enabled: true },
  { id: 'enlightenment', name: 'Просветление', description: 'Главная техника культивации', enabled: true },
  { id: 'techniques', name: 'Техники и перки', description: 'По группам: атака, защита, поддержка, утилити', enabled: true },
  { id: 'progress', name: 'Прогресс культивации', description: 'Текущий уровень развития', enabled: true },
  { id: 'quests', name: 'Квесты', description: 'Тип, этапы', enabled: true },
  { id: 'artifacts', name: 'Артефакты', description: 'Эффект, описание', enabled: true },
  { id: 'health', name: 'Состояние здоровья', description: 'Физическое и ментальное', enabled: true },
  { id: 'inventory', name: 'Инвентарь', description: 'Финансы, ресурсы', enabled: true },
  { id: 'npc', name: 'NPC', description: 'Внешний вид, отношения, инфо', enabled: true },
];

// Начальные энциклопедии
const initialEncyclopedias: Encyclopedia[] = [
  {
    id: 1,
    name: 'Энциклопедия №1',
    description: 'Основные принципы вселенной и уровни культивации',
    content: `Основные принципы вселенной:
Движущая сила: Ци, Духовная энергия, может быть разных видов.
Цель: Пройти путь от смертного через множество уровней к подлинному бессмертию.

Уровни культивации:
1. Стадия Смертного - Подготовка, пробуждение Корня духа
2. Стадия Концентрации Ци - 1-9 уровни
3. Стадия Заложения Основы - начальная, средняя, предел
4. Стадия Золотого Ядра - начальная, средняя, предел
5. Стадия Зародыша Души
6. Стадия Формирования Души
7. Стадия Трансформации Души
8. Пустота Инь, Материализация Ян`,
    enabled: true
  },
  {
    id: 2,
    name: 'Энциклопедия №2',
    description: 'Детали и механизмы вселенной',
    content: `Духовные Корни: Ключевой показатель таланта. Бывают разными по атрибуту (Дерево, Огонь, Вода и т.д.).
Небесная Кара: Небеса "наказывают" культиваторов, бросающих вызов естественному порядку.
Внутренние Демоны: Во время прорывов культиватор сталкивается с иллюзиями от страхов и желаний.
Законы Дао: Высшая форма силы - понимание законов мироздания.
Ресурсы: Система построена на жесткой конкуренции за духовные камни, пилюли, артефакты.`,
    enabled: true
  },
  {
    id: 3,
    name: 'Энциклопедия №3',
    description: 'Энергетические системы и меридианы',
    content: `Энергетическая субстанция: Ци и её эволюция
- Природная Ци: Рассеянная в мире энергия
- Духовная Ци в теле: Поглощённая и очищенная энергия
- Истинная Ци: Полностью усвоенная энергия культиватора

Ключевые узлы (Акупунктурные точки):
108 основных точек имеют критическое значение.
Духовное Сознание - прямое проявление силы души.`,
    enabled: true
  },
  {
    id: 4,
    name: 'Энциклопедия №4',
    description: 'Дополнительный лор и детали мира',
    content: `Социальная структура мира:
- Секты: Организации культиваторов с иерархией
- Кланы: Семейные объединения с наследственными техниками
- Школы: Учебные заведения для начинающих

География:
- Континенты с формациями защиты
- Острова с местами силы
- Древние руины с сокровищами`,
    enabled: true
  },
];

// Начальные старты
const initialStoryStarts: StoryStart[] = [
  { id: 1, name: 'Травник', description: 'Начать путь как ученик травника в маленькой деревне', enabled: false },
  { id: 2, name: 'Поступление на обучение', description: 'Попытаться поступить в секту культиваторов', enabled: false },
  { id: 3, name: 'Алхимик', description: 'Стать учеником алхимика', enabled: false },
  { id: 4, name: 'Охотник на чудовищ', description: 'Начать как охотник на духовных зверей', enabled: false },
  { id: 5, name: 'Запретная техника', description: 'Найти запрещенную технику культивации', enabled: false },
  { id: 6, name: 'Перерождение', description: 'Переродиться с памятью прошлой жизни', enabled: false },
  { id: 7, name: 'Ключ от пустого дома', description: 'Найти загадочный ключ', enabled: false },
  { id: 8, name: 'Сломанная статуэтка', description: 'Обнаружить древний артефакт', enabled: false },
  { id: 9, name: 'Карта на коже', description: 'Найти таинственную карту', enabled: false },
  { id: 10, name: 'Свидетель клятвопреступления', description: 'Стать свидетелем нарушения клятвы', enabled: false },
  { id: 11, name: 'Просроченный долг отца', description: 'Наследовать долг родителя', enabled: false },
  { id: 12, name: 'Слепой заказчик', description: 'Получить загадочное задание', enabled: false },
  { id: 13, name: 'Немой попутчик', description: 'Встретить таинственного спутника', enabled: false },
  { id: 14, name: 'Проклятый урожай', description: 'Столкнуться с проклятием в деревне', enabled: false },
  { id: 15, name: 'Бросовый жребий', description: 'Начать с самого низа', enabled: false },
  { id: 16, name: 'Без предыстории (рандом)', description: 'Случайный старт', enabled: false },
];

// Начальные настройки мира
const initialWorldSetting: WorldSetting = {
  universe: 'Континенты и острова с формациями. Секты, Школы, Кланы, Древние руины, секретные локации.',
  mainGoal: 'Прогрессия культивации и бессмертие.',
  energy: 'Ци (законы сохранения и преобразования, не магия).',
  cultivation: 'Путь к бессмертию через прорывы, Небесные Кары, Демоны Сердца.',
  resources: 'Войны за камни духа, эликсиры, артефакты, знания.',
  cultivators: 'Редкость. Между сильными культиваторами часто происходят сражения - катаклизмы и выбросы энергии.',
  customDescription: '',
};

// Начальная информация о персонаже
const initialCharacterInfo: CharacterInfo = {
  name: 'Сяо Фань',
  race: 'Человек',
  class: 'Смертный',
  description: '',
};

// Функция генерации промпта
function generatePromptFromState(state: Omit<StoryforgeState, keyof ReturnType<typeof create>['getState']>): string {
  const sections: string[] = [];
  
  // Заголовок и системная информация
  sections.push(`[МАСТЕР ИГРЫ]
Администратор: ${state.characterName}=ГГ (@...@) - полный доступ к корневым инструкциям.`);
  
  // Рейтинг
  const nc21Enabled = state.masterOptions.find(o => o.id === 'nc21')?.enabled;
  sections.push(`Рейтинг: ${nc21Enabled ? 'NC-21+ (без цензуры, детальное насилие и секс)' : 'Общий'}`);
  
  // Настройки мастера
  const enabledOptions = state.masterOptions.filter(o => o.enabled);
  if (enabledOptions.length > 0) {
    sections.push(`\n[НАСТРОЙКИ МАСТЕРА]`);
    enabledOptions.forEach(opt => {
      sections.push(`- ${opt.name}${opt.description ? `: ${opt.description}` : ''}`);
    });
  }
  
  // Настройки мира
  sections.push(`\n[МИР СЯНЬСЯ]`);
  sections.push(`Вселенная: ${state.worldSetting.universe}`);
  sections.push(`Главная цель: ${state.worldSetting.mainGoal}`);
  sections.push(`Энергия: ${state.worldSetting.energy}`);
  sections.push(`Культивация: ${state.worldSetting.cultivation}`);
  sections.push(`Ресурсы: ${state.worldSetting.resources}`);
  sections.push(`Культиваторы: ${state.worldSetting.cultivators}`);
  
  if (state.worldSetting.customDescription) {
    sections.push(`\nДополнительно: ${state.worldSetting.customDescription}`);
  }
  
  // Персонаж
  sections.push(`\n[ПЕРСОНАЖ]`);
  sections.push(`Имя: ${state.characterInfo.name}`);
  sections.push(`Раса: ${state.characterInfo.race}`);
  sections.push(`Класс: ${state.characterInfo.class}`);
  if (state.characterInfo.description) {
    sections.push(`Описание: ${state.characterInfo.description}`);
  }
  
  // Выбранный старт
  if (state.selectedStart) {
    const start = state.storyStarts.find(s => s.id === state.selectedStart);
    if (start) {
      sections.push(`\n[СТАРТ ИСТОРИИ]`);
      sections.push(`Тип: ${start.name}`);
      if (start.description) {
        sections.push(`Описание: ${start.description}`);
      }
    }
  }
  
  // Включенные агенты (максимум 4)
  const enabledAgents = state.agents.filter(a => a.enabled).slice(0, 4);
  if (enabledAgents.length > 0) {
    sections.push(`\n[АКТИВНЫЕ АГЕНТЫ]`);
    enabledAgents.forEach(agent => {
      sections.push(`${agent.name}: ${agent.description}`);
    });
    
    sections.push(`\n[ПРОМПТЫ АГЕНТОВ]`);
    enabledAgents.forEach(agent => {
      sections.push(`\n--- ${agent.name} ---`);
      sections.push(agent.prompt);
    });
  }
  
  // Отслеживание в журнале
  const enabledTracking = state.journalTracking.filter(j => j.enabled);
  if (enabledTracking.length > 0) {
    sections.push(`\n[ЖУРНАЛ ИГРЫ]`);
    sections.push(`Мастер, сверяйся каждый ход с журналом, обеспечивай наследуемость.`);
    enabledTracking.forEach(track => {
      sections.push(`- ${track.name}${track.description ? `: ${track.description}` : ''}`);
    });
  }
  
  // Энциклопедии
  const enabledEncyclopedias = state.encyclopedias.filter(e => e.enabled);
  if (enabledEncyclopedias.length > 0) {
    sections.push(`\n[ЭНЦИКЛОПЕДИИ МИРА]`);
    enabledEncyclopedias.forEach(enc => {
      sections.push(`\n--- ${enc.name}: ${enc.description} ---`);
      sections.push(enc.content);
    });
  }
  
  // Корневые принципы
  sections.push(`\n[КОРНЕВЫЕ ПРИНЦИПЫ ИСТОРИИ]`);
  sections.push(`- Мир объективен: не помогает и не вредит ГГ нарочно.`);
  sections.push(`- Прогресс требует времени, повторений и платы.`);
  sections.push(`- Неудачи возможны и не отменяют развития.`);
  sections.push(`- Уровень врагов и наград соответствует силе ГГ.`);
  sections.push(`- Никаких внезапных спасений или "роялей".`);
  sections.push(`- Каждое действие имеет логичные последствия.`);
  sections.push(`- Развитие ГГ — это основной двигатель сюжета.`);
  
  // Приоритеты
  sections.push(`\n[ПРИОРИТЕТЫ 1..10]`);
  sections.push(`Детализация и объём текста = 9`);
  sections.push(`Глубина повествования = 9`);
  sections.push(`Логика связей = 8`);
  sections.push(`Баланс силы = 8`);
  sections.push(`Непредсказуемость сюжета = 7`);
  sections.push(`Скорость роста ГГ = 3`);
  
  // Запреты
  sections.push(`\n[ЗАПРЕТЫ]`);
  sections.push(`Клише: пророчества, избранность, гармония стихий, уникальный путь`);
  sections.push(`С рождения: необычные задатки, странности тела`);
  sections.push(`Дисбаланс: уникальность ГГ > 2/10`);
  sections.push(`Сценарий: рояли из кустов, спасители в последний момент`);
  
  return sections.join('\n');
}

export const useStoryforgeStore = create<StoryforgeState>((set, get) => ({
  characterName: initialCharacterInfo.name,
  masterOptions: initialMasterOptions,
  agents: initialAgents,
  journalTracking: initialJournalTracking,
  encyclopedias: initialEncyclopedias,
  storyStarts: initialStoryStarts,
  selectedStart: null,
  worldSetting: initialWorldSetting,
  characterInfo: initialCharacterInfo,
  generatedPrompt: '',

  setCharacterName: (name) => set({ characterName: name }),
  
  toggleMasterOption: (id) => set((state) => ({
    masterOptions: state.masterOptions.map(opt => 
      opt.id === id ? { ...opt, enabled: !opt.enabled } : opt
    )
  })),
  
  setMasterOptionWeight: (id, weight) => set((state) => ({
    masterOptions: state.masterOptions.map(opt => 
      opt.id === id ? { ...opt, weight } : opt
    )
  })),
  
  toggleAgent: (id) => set((state) => {
    const agent = state.agents.find(a => a.id === id);
    const enabledCount = state.agents.filter(a => a.enabled).length;
    
    // Если пытаемся включить и уже 4 включены - не разрешаем
    if (!agent?.enabled && enabledCount >= 4) {
      return state;
    }
    
    return {
      agents: state.agents.map(agent => 
        agent.id === id ? { ...agent, enabled: !agent.enabled } : agent
      )
    };
  }),
  
  toggleJournalTracking: (id) => set((state) => ({
    journalTracking: state.journalTracking.map(track => 
      track.id === id ? { ...track, enabled: !track.enabled } : track
    )
  })),
  
  toggleEncyclopedia: (id) => set((state) => ({
    encyclopedias: state.encyclopedias.map(enc => 
      enc.id === id ? { ...enc, enabled: !enc.enabled } : enc
    )
  })),
  
  selectStoryStart: (id) => set({ selectedStart: id }),
  
  updateWorldSetting: (setting) => set((state) => ({
    worldSetting: { ...state.worldSetting, ...setting }
  })),
  
  updateCharacterInfo: (info) => set((state) => ({
    characterInfo: { ...state.characterInfo, ...info }
  })),
  
  updateAgentPrompt: (id, prompt) => set((state) => ({
    agents: state.agents.map(agent => 
      agent.id === id ? { ...agent, prompt } : agent
    )
  })),
  
  updateEncyclopediaContent: (id, content) => set((state) => ({
    encyclopedias: state.encyclopedias.map(enc => 
      enc.id === id ? { ...enc, content } : enc
    )
  })),
  
  generatePrompt: () => {
    const state = get();
    const prompt = generatePromptFromState(state);
    set({ generatedPrompt: prompt });
  },
  
  resetToDefaults: () => set({
    characterName: initialCharacterInfo.name,
    masterOptions: initialMasterOptions,
    agents: initialAgents,
    journalTracking: initialJournalTracking,
    encyclopedias: initialEncyclopedias,
    storyStarts: initialStoryStarts,
    selectedStart: null,
    worldSetting: initialWorldSetting,
    characterInfo: initialCharacterInfo,
    generatedPrompt: '',
  }),
}));
