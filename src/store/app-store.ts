import { create } from 'zustand';

// Все агенты в одном списке (максимум 4)
export type AgentType = 
  | 'archivist' 
  | 'trial_architect' 
  | 'cliche_professor' 
  | 'progressor' 
  | 'inventory_manager' 
  | 'world_builder' 
  | 'npc_manager'
  | 'encyclopedia1' 
  | 'encyclopedia2' 
  | 'encyclopedia3' 
  | 'memory_agent';

// Предустановленные жанры
export const GENRES = [
  { id: 'fantasy', name: 'Фэнтези', description: 'Магия, эльфы, драконы' },
  { id: 'scifi', name: 'Научная фантастика', description: 'Космос, технологии, будущее' },
  { id: 'xianxia', name: 'Сянься', description: 'Китайское фэнтези, культивация' },
  { id: 'cyberpunk', name: 'Киберпанк', description: 'Хай-тек, лайф-лоу, неон' },
  { id: 'postapoc', name: 'Постапокалипсис', description: 'Выживание после катастрофы' },
  { id: 'horror', name: 'Хоррор', description: 'Страх, тайны, выживание' },
  { id: 'detective', name: 'Детектив', description: 'Расследования, загадки' },
  { id: 'steampunk', name: 'Стимпанк', description: 'Пар, механизмы, Викторианство' },
  { id: 'dark_fantasy', name: 'Тёмное фэнтези', description: 'Мрачное фэнтези, готика' },
  { id: 'custom', name: 'Свой сеттинг', description: 'Опишите свой мир' },
] as const;

// Все агенты в едином списке
export const ALL_AGENTS: { id: AgentType; name: string; description: string; maxChars: number }[] = [
  // Игровые агенты
  { id: 'archivist', name: 'Архивариус', description: 'Хранитель информации о состоянии игры', maxChars: 3000 },
  { id: 'trial_architect', name: 'Архитектор Испытаний', description: 'Создание сбалансированных испытаний', maxChars: 3000 },
  { id: 'cliche_professor', name: 'Профессор Клишелогии', description: 'Анализ и замена клише', maxChars: 3000 },
  { id: 'progressor', name: 'Прогрессор', description: 'Отслеживание прогресса персонажа', maxChars: 3000 },
  { id: 'inventory_manager', name: 'Управление инвентарём', description: 'Отслеживание ресурсов и предметов', maxChars: 3000 },
  { id: 'world_builder', name: 'Строитель мира', description: 'Управление локациями и лором', maxChars: 5000 },
  { id: 'npc_manager', name: 'Управление NPC', description: 'Отслеживание персонажей и отношений', maxChars: 5000 },
  // Энциклопедии и агент памяти
  { id: 'encyclopedia1', name: 'Энциклопедия №1', description: 'Основы мира: законы, история, расы, география', maxChars: 5000 },
  { id: 'encyclopedia2', name: 'Энциклопедия №2', description: 'Системы мира: сила/магия, бои, ресурсы', maxChars: 5000 },
  { id: 'encyclopedia3', name: 'Энциклопедия №3', description: 'Детали мира: культура, религии, тайны', maxChars: 5000 },
  { id: 'memory_agent', name: 'Агент памяти (Арресто моментум)', description: 'Обеспечивает непрерывность истории', maxChars: 3000 },
];

// Базовые блоки (всегда генерируются)
export interface BaseBlock {
  id: string;
  name: string;
  content: string;
  maxChars: number;
  minChars: number;
  isGenerating: boolean;
}

// Блок агента (генерируется если агент выбран)
export interface AgentBlock extends BaseBlock {
  agentId: AgentType;
}

// Все блоки
export type GeneratedBlock = BaseBlock | AgentBlock;

// Входные данные
export interface InputData {
  playerName: string;
  genre: string;
  customGenre: string;
  settingWishes: string;
  gameTheme: string;
  selectedAgents: AgentType[]; // Максимум 4 любых агента
  enableWebSearch: boolean; // Искать информацию о известных сеттингах
}

// Функция для расчёта минимального лимита (95% от макс)
function calcMinChars(maxChars: number): number {
  return Math.floor(maxChars * 0.95);
}

// Создание базовых блоков
function createBaseBlocks(): BaseBlock[] {
  return [
    { id: 'setting', name: 'Сеттинг приключения', content: '', maxChars: 2000, minChars: calcMinChars(2000), isGenerating: false },
    { id: 'recommendation', name: 'Рекомендация мастеру', content: '', maxChars: 1000, minChars: calcMinChars(1000), isGenerating: false },
    { id: 'journal', name: 'Журнал', content: '', maxChars: 1000, minChars: calcMinChars(1000), isGenerating: false },
    { id: 'player', name: 'Описание игрока', content: '', maxChars: 5000, minChars: calcMinChars(5000), isGenerating: false },
  ];
}

// Создание блоков агентов на основе выбранных агентов
function createAgentBlocks(selectedAgents: AgentType[]): AgentBlock[] {
  return selectedAgents.map(agentId => {
    const agent = ALL_AGENTS.find(a => a.id === agentId);
    if (!agent) throw new Error(`Agent ${agentId} not found`);
    
    return {
      id: `agent_${agentId}`,
      agentId,
      name: agent.name,
      content: '',
      maxChars: agent.maxChars,
      minChars: calcMinChars(agent.maxChars),
      isGenerating: false,
    };
  });
}

// Получение всех блоков (базовые + агенты)
function getAllBlocks(selectedAgents: AgentType[]): GeneratedBlock[] {
  return [...createBaseBlocks(), ...createAgentBlocks(selectedAgents)];
}

// Состояние приложения
export interface AppState {
  inputData: InputData;
  blocks: GeneratedBlock[];
  generatingBlockId: string | null;
  isGeneratingAll: boolean;
  
  setInputData: (data: Partial<InputData>) => void;
  toggleAgent: (agent: AgentType) => void;
  updateBlockContent: (id: string, content: string) => void;
  setBlockGenerating: (id: string, isGenerating: boolean) => void;
  generateAllBlocks: () => Promise<void>;
  generateBlock: (id: string) => Promise<void>;
  regenerateBlock: (id: string) => Promise<void>;
  resetAll: () => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  inputData: {
    playerName: '',
    genre: 'fantasy',
    customGenre: '',
    settingWishes: '',
    gameTheme: '',
    selectedAgents: [],
    enableWebSearch: true, // По умолчанию включён
  },
  blocks: getAllBlocks([]),
  generatingBlockId: null,
  isGeneratingAll: false,

  setInputData: (data) => set((state) => ({
    inputData: { ...state.inputData, ...data }
  })),

  toggleAgent: (agent) => set((state) => {
    const current = state.inputData.selectedAgents;
    const isSelected = current.includes(agent);
    
    if (isSelected) {
      // Удаляем агента
      const newSelected = current.filter(a => a !== agent);
      const newBlocks = getAllBlocks(newSelected);
      
      // Сохраняем контент существующих блоков
      newBlocks.forEach(block => {
        const oldBlock = state.blocks.find(b => b.id === block.id);
        if (oldBlock && oldBlock.content) {
          block.content = oldBlock.content;
        }
      });
      
      return {
        inputData: { ...state.inputData, selectedAgents: newSelected },
        blocks: newBlocks
      };
    } else if (current.length < 4) {
      // Добавляем агента
      const newSelected = [...current, agent];
      const newBlocks = getAllBlocks(newSelected);
      
      // Сохраняем контент существующих блоков
      newBlocks.forEach(block => {
        const oldBlock = state.blocks.find(b => b.id === block.id);
        if (oldBlock && oldBlock.content) {
          block.content = oldBlock.content;
        }
      });
      
      return {
        inputData: { ...state.inputData, selectedAgents: newSelected },
        blocks: newBlocks
      };
    }
    
    return state;
  }),

  updateBlockContent: (id, content) => set((state) => ({
    blocks: state.blocks.map(b => b.id === id ? { ...b, content } : b)
  })),

  setBlockGenerating: (id, isGenerating) => set((state) => ({
    blocks: state.blocks.map(b => b.id === id ? { ...b, isGenerating } : b),
    generatingBlockId: isGenerating ? id : null
  })),

  generateAllBlocks: async () => {
    set({ isGeneratingAll: true });
    const state = get();
    for (const block of state.blocks) {
      await get().generateBlock(block.id);
    }
    set({ isGeneratingAll: false });
  },

  generateBlock: async (id) => {
    const state = get();
    const block = state.blocks.find(b => b.id === id);
    if (!block) return;

    set(s => ({
      blocks: s.blocks.map(b => b.id === id ? { ...b, isGenerating: true } : b),
      generatingBlockId: id
    }));

    try {
      const currentIndex = state.blocks.findIndex(b => b.id === id);
      
      const previousBlocks = state.blocks
        .filter((b) => {
          const blockIndex = state.blocks.findIndex(bl => bl.id === b.id);
          return blockIndex < currentIndex;
        })
        .map(b => ({ id: b.id, content: b.content }));

      // Определяем agentId для блоков агентов
      const agentId = 'agentId' in block ? block.agentId : undefined;

      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          blockId: id,
          agentId,
          maxChars: block.maxChars,
          minChars: block.minChars,
          inputData: state.inputData,
          previousBlocks
        })
      });

      const data = await response.json();
      
      if (data.content) {
        let content = data.content;
        
        // Если контент слишком короткий, пробуем ещё раз
        if (content.length < block.minChars) {
          console.warn(`Generated content (${content.length}) is below minimum (${block.minChars})`);
          
          const retryResponse = await fetch('/api/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              blockId: id,
              agentId,
              maxChars: block.maxChars,
              minChars: block.minChars,
              inputData: state.inputData,
              previousBlocks,
              forceMinLength: true
            })
          });
          const retryData = await retryResponse.json();
          if (retryData.content && retryData.content.length >= block.minChars) {
            content = retryData.content;
          }
        }

        set(s => ({
          blocks: s.blocks.map(b => b.id === id ? { 
            ...b, 
            content: content,
            isGenerating: false 
          } : b),
          generatingBlockId: null
        }));
      }
    } catch (error) {
      console.error('Generation error:', error);
      set(s => ({
        blocks: s.blocks.map(b => b.id === id ? { ...b, isGenerating: false } : b),
        generatingBlockId: null
      }));
    }
  },

  regenerateBlock: async (id) => {
    await get().generateBlock(id);
  },

  resetAll: () => set((state) => ({
    blocks: getAllBlocks(state.inputData.selectedAgents),
    generatingBlockId: null,
    isGeneratingAll: false
  })),
}));
