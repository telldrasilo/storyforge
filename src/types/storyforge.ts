// Типы данных для системы Storyforge

export interface MasterOption {
  id: string;
  name: string;
  description?: string;
  enabled: boolean;
  weight?: number;
}

export interface Agent {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  prompt: string;
}

export interface JournalTracking {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
}

export interface Encyclopedia {
  id: number;
  name: string;
  description: string;
  content: string;
  enabled: boolean;
}

export interface StoryStart {
  id: number;
  name: string;
  description?: string;
  enabled: boolean;
}

export interface CharacterInfo {
  name: string;
  race: string;
  class: string;
  description: string;
}

export interface WorldSetting {
  universe: string;
  mainGoal: string;
  energy: string;
  cultivation: string;
  resources: string;
  cultivators: string;
  customDescription: string;
}

export interface StoryforgeState {
  // Имя персонажа
  characterName: string;
  
  // Настройки мастера
  masterOptions: MasterOption[];
  
  // Агенты
  agents: Agent[];
  
  // Отслеживание в журнале
  journalTracking: JournalTracking[];
  
  // Энциклопедии
  encyclopedias: Encyclopedia[];
  
  // Старты
  storyStarts: StoryStart[];
  selectedStart: number | null;
  
  // Настройки мира
  worldSetting: WorldSetting;
  
  // Информация о персонаже
  characterInfo: CharacterInfo;
  
  // Сгенерированный промпт
  generatedPrompt: string;
  
  // Actions
  setCharacterName: (name: string) => void;
  toggleMasterOption: (id: string) => void;
  setMasterOptionWeight: (id: string, weight: number) => void;
  toggleAgent: (id: string) => void;
  toggleJournalTracking: (id: string) => void;
  toggleEncyclopedia: (id: number) => void;
  selectStoryStart: (id: number | null) => void;
  updateWorldSetting: (setting: Partial<WorldSetting>) => void;
  updateCharacterInfo: (info: Partial<CharacterInfo>) => void;
  updateAgentPrompt: (id: string, prompt: string) => void;
  updateEncyclopediaContent: (id: number, content: string) => void;
  generatePrompt: () => void;
  resetToDefaults: () => void;
}
