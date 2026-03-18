'use client'

import { useState, useRef, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { useToast } from '@/hooks/use-toast'
import { 
  Copy, Download, Loader2, Sparkles, Users, BookOpen, 
  Settings, FileText, Info, Wand2, RefreshCw, InfoIcon, X, AlertTriangle, Minimize2
} from 'lucide-react'
import {
  DEFAULT_SETTINGS,
  DEFAULT_MICRO_AGENTS,
  DEFAULT_AGENTS,
  XIANXIA_BACKSTORIES,
  JOURNAL_STATIC_PART,
  type Setting,
  type Character,
  type Backstory,
  type Agent,
  type MicroAgent,
  type GameBlock
} from '@/lib/rpg-data'

// Helper to count characters
const countChars = (text: string) => text.length

export default function RPGGenerator() {
  const { toast } = useToast()
  
  // AbortController for canceling requests
  const abortControllerRef = useRef<AbortController | null>(null)
  
  // State
  const [selectedSettings, setSelectedSettings] = useState<Setting[]>([])
  const [customSetting, setCustomSetting] = useState('')
  const [customSettingName, setCustomSettingName] = useState('')
  const [worldPreferences, setWorldPreferences] = useState('') // New: world preferences
  const [character, setCharacter] = useState<Character | null>(null)
  const [backstories, setBackstories] = useState<Backstory[]>([])
  const [selectedBackstory, setSelectedBackstory] = useState<Backstory | null>(null)
  const [agents, setAgents] = useState<Agent[]>(DEFAULT_AGENTS)
  const [microAgents, setMicroAgents] = useState<MicroAgent[]>(DEFAULT_MICRO_AGENTS)
  const [blocks, setBlocks] = useState<GameBlock[]>([])
  const [isGenerating, setIsGenerating] = useState(false)
  const [webSearchEnabled, setWebSearchEnabled] = useState(false)
  const [generatingStep, setGeneratingStep] = useState('')
  const [showCustomSetting, setShowCustomSetting] = useState(false)

  // Toggle setting selection (up to 3)
  const toggleSetting = (setting: Setting) => {
    setSelectedSettings(prev => {
      const isSelected = prev.some(s => s.id === setting.id)
      if (isSelected) {
        return prev.filter(s => s.id !== setting.id)
      }
      if (prev.length >= 3) {
        toast({
          title: 'Лимит сеттингов',
          description: 'Можно выбрать не более 3 сеттингов',
          variant: 'destructive'
        })
        return prev
      }
      return [...prev, setting]
    })
  }

  // Cancel current generation
  const cancelGeneration = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
      abortControllerRef.current = null
      setIsGenerating(false)
      setGeneratingStep('')
      setBlocks(prev => prev.map(b => ({ ...b, isGenerating: false })))
      toast({
        title: 'Генерация отменена',
        description: 'Текущая генерация прервана',
      })
    }
  }, [toast])

  // Safe fetch with timeout, retry logic and error handling
  const safeFetch = async (url: string, options: RequestInit, timeout = 90000, maxRetries = 2) => {
    let lastError: Error | null = null
    
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      const controller = new AbortController()
      abortControllerRef.current = controller
      
      const timeoutId = setTimeout(() => controller.abort(), timeout)
      
      try {
        const response = await fetch(url, {
          ...options,
          signal: controller.signal
        })
        clearTimeout(timeoutId)
        
        // Try to get response text first
        const text = await response.text()
        
        // Check if response is HTML (error page)
        if (text.trim().toLowerCase().startsWith('<!doctype') || text.trim().toLowerCase().startsWith('<html')) {
          // Check for 502/503 specifically - retry
          if (response.status === 502 || response.status === 503) {
            lastError = new Error(`Сервис временно недоступен (${response.status}). Попробуйте через несколько секунд.`)
            if (attempt < maxRetries) {
              await new Promise(r => setTimeout(r, 2000 * (attempt + 1)))
              continue
            }
            throw lastError
          }
          throw new Error('Server returned HTML instead of JSON. Possible server error.')
        }
        
        // Parse JSON
        let data
        try {
          data = JSON.parse(text)
        } catch {
          throw new Error('Invalid JSON response from server')
        }
        
        // Check for error in response with retry flag
        if (!response.ok || (data && data.success === false)) {
          const errorMsg = data?.error || `HTTP error! status: ${response.status}`
          
          // Retry on 502/503 with retry flag
          if (data?.retry && attempt < maxRetries) {
            lastError = new Error(errorMsg)
            await new Promise(r => setTimeout(r, 2000 * (attempt + 1)))
            continue
          }
          
          throw new Error(errorMsg)
        }
        
        return data
      } catch (error) {
        clearTimeout(timeoutId)
        if (error instanceof Error && error.name === 'AbortError') {
          // Return special object for cancelled requests - don't throw
          return { cancelled: true }
        }
        lastError = error instanceof Error ? error : new Error('Unknown error')
        
        // Retry on network errors
        if (attempt < maxRetries && lastError.message.includes('fetch')) {
          await new Promise(r => setTimeout(r, 2000 * (attempt + 1)))
          continue
        }
      }
    }
    
    throw lastError || new Error('Request failed after retries')
  }

  // Generate character
  const generateCharacter = async () => {
    if (selectedSettings.length === 0 && !customSetting) return
    setIsGenerating(true)
    setGeneratingStep('Генерация персонажа...')

    try {
      const settingName = customSettingName || selectedSettings.map(s => s.name).join(' + ') || ''
      const result = await safeFetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'character',
          data: { setting: settingName }
        })
      })
      
      if (result.success) {
        setCharacter(result.character)
        setBackstories([])
        setSelectedBackstory(null)
        toast({
          title: 'Персонаж создан',
          description: `${result.character.name} ${result.character.surname}`,
        })
      }
    } catch (error) {
      console.error('Error generating character:', error)
      toast({
        title: 'Ошибка',
        description: error instanceof Error ? error.message : 'Не удалось сгенерировать персонажа',
        variant: 'destructive'
      })
    } finally {
      setIsGenerating(false)
      setGeneratingStep('')
      abortControllerRef.current = null
    }
  }

  // Generate backstories
  const generateBackstories = async () => {
    if (!character) return
    setIsGenerating(true)
    setGeneratingStep('Генерация предысторий...')

    try {
      const settingName = customSettingName || selectedSettings.map(s => s.name).join(' + ') || ''
      const redFlagsPrompt = buildRedFlagsPrompt()
      const result = await safeFetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'backstories',
          data: { setting: settingName, character, redFlags: redFlagsPrompt }
        })
      })
      
      if (result.success && result.backstories.length > 0) {
        setBackstories(result.backstories)
      } else {
        if (selectedSettings.some(s => s.id === 'xianxia')) {
          setBackstories(XIANXIA_BACKSTORIES)
        } else {
          toast({
            title: 'Предыстории не сгенерированы',
            description: 'Попробуйте ещё раз',
            variant: 'destructive'
          })
        }
      }
    } catch (error) {
      console.error('Error generating backstories:', error)
      if (selectedSettings.some(s => s.id === 'xianxia')) {
        setBackstories(XIANXIA_BACKSTORIES)
      } else {
        toast({
          title: 'Ошибка',
          description: error instanceof Error ? error.message : 'Не удалось сгенерировать предыстории',
          variant: 'destructive'
        })
      }
    } finally {
      setIsGenerating(false)
      setGeneratingStep('')
      abortControllerRef.current = null
    }
  }

  // Initialize empty blocks
  const initializeBlocks = () => {
    const enabledAgents = agents.filter(a => a.enabled)
    const characterName = character ? `${character.name} ${character.surname}` : 'ГГ'
    
    const initialBlocks: GameBlock[] = [
      {
        id: 'setting',
        title: 'Блок "Опишите сеттинг приключения"',
        content: '',
        charLimit: 2000,
        isGenerating: false
      },
      {
        id: 'master_rec',
        title: 'Рекомендация мастеру по сюжету',
        content: '',
        charLimit: 1000,
        isGenerating: false
      },
      {
        id: 'journal',
        title: 'Журнал v2',
        content: '',
        charLimit: 1000,
        isGenerating: false
      },
      {
        id: 'player_desc',
        title: 'Описание игрока',
        content: '',
        charLimit: 5000,
        isGenerating: false
      }
    ]

    // Add agent blocks
    for (const agent of enabledAgents) {
      initialBlocks.push({
        id: agent.id,
        title: agent.name,
        content: '',
        charLimit: 5000,
        isGenerating: false
      })
    }

    setBlocks(initialBlocks)
  }

  // Update a single block
  const updateBlock = (id: string, updates: Partial<GameBlock>) => {
    setBlocks(prev => prev.map(b => b.id === id ? { ...b, ...updates } : b))
  }

  // Build red flags prompt
  const buildRedFlagsPrompt = () => {
    const allRedFlags = selectedSettings.flatMap(s => s.redFlags)
    if (allRedFlags.length === 0) return ''
    return `\n\nЗАПРЕЩЁННЫЕ КЛИШЕ (НЕ ИСПОЛЬЗОВАТЬ):\n${allRedFlags.map(f => `- ${f}`).join('\n')}`
  }

  // Generate all blocks progressively
  const generateAllBlocks = async () => {
    if (!character) return
    
    // Initialize blocks first
    initializeBlocks()
    setIsGenerating(true)

    const settingName = customSettingName || selectedSettings.map(s => s.name).join(' + ') || ''
    const principles = customSetting || selectedSettings.map(s => s.principles).join('\n\n') || ''
    const characterName = `${character.name} ${character.surname}`
    const redFlagsPrompt = buildRedFlagsPrompt()
    const worldPrefsPrompt = worldPreferences ? `\n\nПОЖЕЛАНИЯ ПО МИРУ:\n${worldPreferences}` : ''

    try {
      // Block A: Setting
      setGeneratingStep('Генерация блока сеттинга...')
      updateBlock('setting', { isGenerating: true })
      
      let result = await safeFetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'settingBlock',
          data: { 
            settingName, 
            principles: principles + redFlagsPrompt + worldPrefsPrompt, 
            characterName, 
            charLimit: 2000 
          }
        })
      })
      updateBlock('setting', { content: result.success ? result.content : principles, isGenerating: false })

      // Check if cancelled
      if (result.cancelled || !abortControllerRef.current) return

      // Block B: Master Recommendation
      setGeneratingStep('Генерация рекомендации Мастеру...')
      updateBlock('master_rec', { isGenerating: true })
      
      result = await safeFetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'masterRecommendation',
          data: { settingName, characterName, charLimit: 1000, redFlags: redFlagsPrompt }
        })
      })
      updateBlock('master_rec', { 
        content: result.success ? result.content : `${characterName}=ГГ: единственный игрок.\n\nСТРУКТУРА ХОДА:\nГлава №X [название арки]\nДата: чч:мм дд.мм.гггг`,
        isGenerating: false 
      })

      if (result.cancelled || !abortControllerRef.current) return

      // Block C: Journal
      setGeneratingStep('Генерация журнала...')
      updateBlock('journal', { isGenerating: true })
      
      // Build micro-agents content
      const enabledMicroAgents = microAgents.filter(m => m.enabled)
      const microAgentsText = enabledMicroAgents.map(m => m.content).join('\n')
      
      result = await safeFetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'journalDynamic',
          data: { settingName, remainingChars: 500, characterName }
        })
      })
      
      const journalContent = `${JOURNAL_STATIC_PART}

1. Заметки Мастеру на следующие ходы:
${microAgentsText}

2. Что отслеживать в журнале:
${result.success ? result.content : '- Статус, ранг, фракции\n- Прогрессия развития\n- Техники и способности\n- Артефакты\n- Инвентарь, ресурсы\n- NPC, отношения\n- Квесты и сюжетные арки'}`
      updateBlock('journal', { content: journalContent, isGenerating: false })

      if (result.cancelled || !abortControllerRef.current) return

      // Block D: Player Description
      setGeneratingStep('Генерация описания игрока...')
      updateBlock('player_desc', { isGenerating: true })
      
      const backstoryContent = selectedBackstory?.content || 'Без предыстории - игрок начинает с чистого листа'
      result = await safeFetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'playerDescription',
          data: { character, settingName, backstory: backstoryContent, charLimit: 5000, redFlags: redFlagsPrompt }
        })
      })
      updateBlock('player_desc', { 
        content: result.success ? result.content : `${characterName}\nРаса: ${character.race}\nПол: ${character.gender}\nХарактер: ${character.personality}\n\nПредыстория: ${backstoryContent}`,
        isGenerating: false 
      })

      if (!abortControllerRef.current) return

      // Agent blocks
      const enabledAgents = agents.filter(a => a.enabled)
      for (const agent of enabledAgents) {
        if (!abortControllerRef.current) return
        
        setGeneratingStep(`Генерация агента ${agent.name}...`)
        updateBlock(agent.id, { isGenerating: true })
        
        // Store race and class separately - NOT in content
        let agentContent = agent.prompt.replace(/{CHARACTER_NAME}/g, characterName)
        
        if (agent.isEncyclopedia) {
          result = await safeFetch('/api/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              type: 'encyclopedia',
              data: { 
                encyclopediaId: agent.id, 
                settingName, 
                characterName,
                searchEnabled: webSearchEnabled,
                redFlags: redFlagsPrompt
              }
            })
          })
          if (result.success) {
            agentContent = `${agent.prompt.replace(/{CHARACTER_NAME}/g, characterName)}

${result.content}`
          }
        }

        updateBlock(agent.id, { 
          content: agentContent, 
          isGenerating: false,
          race: agent.race,
          class: agent.class
        })
      }

      toast({
        title: 'Генерация завершена!',
        description: `Создано ${blocks.length} блоков`,
        duration: 3000
      })
    } catch (error) {
      console.error('Error generating blocks:', error)
      if (error instanceof Error && error.message === 'Request was cancelled') {
        return // Don't show error for user-initiated cancellation
      }
      toast({
        title: 'Ошибка генерации',
        description: error instanceof Error ? error.message : 'Не удалось сгенерировать некоторые блоки',
        variant: 'destructive'
      })
    } finally {
      setIsGenerating(false)
      setGeneratingStep('')
      abortControllerRef.current = null
    }
  }

  // Export to TXT
  const exportToTxt = () => {
    const settingName = customSettingName || selectedSettings.map(s => s.name).join('-') || 'rpg'
    const charName = character ? `${character.name}-${character.surname}` : 'character'
    
    let content = 'RPG GAME RULES EXPORT\n'
    content += '=' .repeat(50) + '\n'
    content += `Сеттинг: ${settingName}\n`
    content += `Персонаж: ${charName}\n`
    if (worldPreferences) {
      content += `Пожелания по миру: ${worldPreferences}\n`
    }
    content += `Дата: ${new Date().toLocaleString('ru-RU')}\n`
    content += '=' .repeat(50) + '\n\n'

    for (const block of blocks) {
      if (block.content) {
        content += `\n${'#'.repeat(50)}\n`
        content += `# ${block.title}\n`
        content += `# Символов: ${countChars(block.content)}/${block.charLimit}\n`
        content += `${'#'.repeat(50)}\n\n`
        content += block.content + '\n\n'
      }
    }

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `rpg-${settingName.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}.txt`
    a.click()
    URL.revokeObjectURL(url)
    
    toast({
      title: 'Экспорт завершён',
      description: 'Файл сохранён',
      duration: 2000
    })
  }

  // Update block content
  const updateBlockContent = (id: string, content: string) => {
    updateBlock(id, { content })
  }

  // Toggle agent
  const toggleAgent = (id: string) => {
    const agent = agents.find(a => a.id === id)
    
    // Prevent toggling alwaysOn agents
    if (agent?.alwaysOn) {
      toast({
        title: 'Нельзя отключить',
        description: `${agent.name} всегда включён`,
        variant: 'destructive'
      })
      return
    }
    
    const currentEnabled = agents.filter(a => a.enabled).length
    
    if (agent && !agent.enabled && currentEnabled >= 4) {
      toast({
        title: 'Лимит агентов',
        description: 'Можно выбрать не более 4 агентов',
        variant: 'destructive'
      })
      return
    }
    
    // Update agent state
    setAgents(prev => prev.map(a => 
      a.id === id ? { ...a, enabled: !a.enabled } : a
    ))
    
    // If enabling agent, immediately add block with prompt (if character exists)
    if (agent && !agent.enabled && character) {
      const characterName = `${character.name} ${character.surname}`
      
      // Race and class are stored separately in the block, NOT in content
      const agentPrompt = agent.prompt.replace(/{CHARACTER_NAME}/g, characterName)
      
      // Check if block already exists
      setBlocks(prev => {
        const existingBlock = prev.find(b => b.id === id)
        if (existingBlock) {
          // Update existing block
          return prev.map(b => b.id === id ? { 
            ...b, 
            content: agentPrompt,
            race: agent.race,
            class: agent.class
          } : b)
        } else {
          // Add new block
          return [...prev, {
            id: agent.id,
            title: agent.name,
            content: agentPrompt,
            charLimit: 5000,
            isGenerating: false,
            race: agent.race,
            class: agent.class
          }]
        }
      })
    }
  }

  // Toggle micro-agent
  const toggleMicroAgent = (id: string) => {
    setMicroAgents(prev => prev.map(m =>
      m.id === id ? { ...m, enabled: !m.enabled } : m
    ))
  }

  // Copy block
  const handleCopyBlock = async (content: string) => {
    try {
      await navigator.clipboard.writeText(content)
      toast({
        title: 'Скопировано',
        description: 'Текст блока скопирован в буфер обмена',
        duration: 2000
      })
    } catch {
      toast({
        title: 'Ошибка',
        description: 'Не удалось скопировать текст',
        variant: 'destructive'
      })
    }
  }

  // Compress journal third part (AI-generated tracking content)
  const compressJournalThirdPart = async () => {
    if (!character || isGenerating) return
    
    const journalBlock = blocks.find(b => b.id === 'journal')
    if (!journalBlock?.content) return
    
    // Parse the journal content into its three parts
    const journalContent = journalBlock.content
    
    // First part is static (JOURNAL_STATIC_PART)
    const firstPartLength = JOURNAL_STATIC_PART.length
    
    // Find the second part (micro-agents) and third part (AI-generated)
    const parts = journalContent.split('2. Что отслеживать в журнале:')
    if (parts.length < 2) {
      toast({ title: 'Ошибка', description: 'Неверная структура журнала', variant: 'destructive' })
      return
    }
    
    const firstAndSecondPart = parts[0]
    const thirdPart = parts[1]?.trim() || ''
    
    // Calculate remaining characters for third part
    // Total limit is 1000 chars
    const remainingForThirdPart = 1000 - firstAndSecondPart.length
    
    if (remainingForThirdPart <= 0) {
      toast({ title: 'Ошибка', description: 'Первая и вторая часть уже превышают лимит', variant: 'destructive' })
      return
    }
    
    if (thirdPart.length <= remainingForThirdPart) {
      toast({ title: 'Информация', description: 'Третья часть уже в пределах лимита', duration: 2000 })
      return
    }
    
    updateBlock('journal', { isGenerating: true })
    setIsGenerating(true)
    setGeneratingStep('Сжатие журнала...')
    
    try {
      const result = await safeFetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'compressJournal',
          data: { content: thirdPart, targetLength: remainingForThirdPart }
        })
      })
      
      if (result.success) {
        const newJournalContent = `${firstAndSecondPart}2. Что отслеживать в журнале:\n${result.content}`
        updateBlock('journal', { content: newJournalContent, isGenerating: false })
        toast({ title: 'Журнал сжат', duration: 2000 })
      }
    } catch (error) {
      toast({
        title: 'Ошибка',
        description: error instanceof Error ? error.message : 'Не удалось сжать',
        variant: 'destructive'
      })
    } finally {
      setIsGenerating(false)
      setGeneratingStep('')
      abortControllerRef.current = null
    }
  }

  // Compress any block
  const compressBlock = async (blockId: string) => {
    if (!character || isGenerating) return
    
    const block = blocks.find(b => b.id === blockId)
    if (!block?.content) return
    
    if (block.content.length <= block.charLimit) {
      toast({ title: 'Информация', description: 'Блок уже в пределах лимита', duration: 2000 })
      return
    }
    
    updateBlock(blockId, { isGenerating: true })
    setIsGenerating(true)
    setGeneratingStep('Сжатие блока...')
    
    try {
      const result = await safeFetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'compressBlock',
          data: { content: block.content, targetLength: block.charLimit }
        })
      })
      
      if (result.success) {
        updateBlock(blockId, { content: result.content, isGenerating: false })
        toast({ title: 'Блок сжат', duration: 2000 })
      }
    } catch (error) {
      toast({
        title: 'Ошибка',
        description: error instanceof Error ? error.message : 'Не удалось сжать',
        variant: 'destructive'
      })
    } finally {
      setIsGenerating(false)
      setGeneratingStep('')
      abortControllerRef.current = null
    }
  }

  // Regenerate single block
  const regenerateBlock = async (blockId: string) => {
    if (!character || isGenerating) return
    
    const settingName = customSettingName || selectedSettings.map(s => s.name).join(' + ') || ''
    const characterName = `${character.name} ${character.surname}`
    const redFlagsPrompt = buildRedFlagsPrompt()
    const principles = customSetting || selectedSettings.map(s => s.principles).join('\n\n') || ''
    const worldPrefsPrompt = worldPreferences ? `\n\nПОЖЕЛАНИЯ ПО МИРУ:\n${worldPreferences}` : ''
    
    updateBlock(blockId, { isGenerating: true })
    setIsGenerating(true)
    setGeneratingStep(`Регенерация блока...`)

    try {
      let result
      
      switch (blockId) {
        case 'setting':
          result = await safeFetch('/api/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              type: 'settingBlock',
              data: { settingName, principles: principles + redFlagsPrompt + worldPrefsPrompt, characterName, charLimit: 2000 }
            })
          })
          updateBlock('setting', { content: result.success ? result.content : principles, isGenerating: false })
          break
          
        case 'master_rec':
          result = await safeFetch('/api/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              type: 'masterRecommendation',
              data: { settingName, characterName, charLimit: 1000, redFlags: redFlagsPrompt }
            })
          })
          updateBlock('master_rec', { content: result.success ? result.content : '', isGenerating: false })
          break
          
        case 'journal':
          const enabledMicroAgents = microAgents.filter(m => m.enabled)
          const microAgentsText = enabledMicroAgents.map(m => m.content).join('\n')
          result = await safeFetch('/api/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              type: 'journalDynamic',
              data: { settingName, remainingChars: 500, characterName }
            })
          })
          const journalContent = `${JOURNAL_STATIC_PART}\n\n1. Заметки Мастеру на следующие ходы:\n${microAgentsText}\n\n2. Что отслеживать в журнале:\n${result.success ? result.content : ''}`
          updateBlock('journal', { content: journalContent, isGenerating: false })
          break
          
        case 'player_desc':
          const backstoryContent = selectedBackstory?.content || 'Без предыстории'
          result = await safeFetch('/api/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              type: 'playerDescription',
              data: { character, settingName, backstory: backstoryContent, charLimit: 5000, redFlags: redFlagsPrompt }
            })
          })
          updateBlock('player_desc', { content: result.success ? result.content : '', isGenerating: false })
          break
          
        default:
          // Agent block - check if it's an encyclopedia
          const agent = agents.find(a => a.id === blockId)
          if (agent) {
            // Race and class are stored separately in the block
            let agentContent = agent.prompt.replace(/{CHARACTER_NAME}/g, characterName)
            if (agent.isEncyclopedia) {
              result = await safeFetch('/api/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  type: 'encyclopedia',
                  data: { encyclopediaId: agent.id, settingName, characterName, searchEnabled: webSearchEnabled, redFlags: redFlagsPrompt }
                })
              })
              if (result.success) {
                agentContent = `${agent.prompt.replace(/{CHARACTER_NAME}/g, characterName)}\n\n${result.content}`
              }
            }
            updateBlock(blockId, { 
              content: agentContent, 
              isGenerating: false,
              race: agent.race,
              class: agent.class
            })
          }
      }
      
      toast({ title: 'Блок перегенерирован', duration: 2000 })
    } catch (error) {
      toast({
        title: 'Ошибка',
        description: error instanceof Error ? error.message : 'Не удалось перегенерировать',
        variant: 'destructive'
      })
    } finally {
      setIsGenerating(false)
      setGeneratingStep('')
      abortControllerRef.current = null
    }
  }

  const canGenerate = character && (selectedSettings.length > 0 || customSetting)

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="max-w-6xl mx-auto p-4 space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3 py-4">
          <Wand2 className="w-8 h-8 text-violet-400" />
          <div>
            <h1 className="text-2xl font-bold">RPG Rules Generator</h1>
            <p className="text-sm text-zinc-400">Генератор правил для ролевых игр с ИИ-мастером</p>
          </div>
        </div>

        {/* Settings Section */}
        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="w-5 h-5" />
              Сеттинг
            </CardTitle>
            <CardDescription>Выберите до 3 жанров для комбинирования</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {DEFAULT_SETTINGS.map(setting => {
                const isSelected = selectedSettings.some(s => s.id === setting.id)
                return (
                  <button
                    key={setting.id}
                    type="button"
                    className={`px-3 py-1 text-xs font-medium rounded-md border transition-all ${
                      isSelected 
                        ? 'bg-violet-600 border-violet-600 text-white' 
                        : 'bg-transparent border-zinc-600 text-zinc-300 hover:bg-zinc-700 hover:border-zinc-500'
                    }`}
                    onClick={() => toggleSetting(setting)}
                  >
                    {setting.name}
                  </button>
                )
              })}
              <button
                type="button"
                className={`px-3 py-1 text-xs font-medium rounded-md border transition-all ${
                  showCustomSetting 
                    ? 'bg-violet-600 border-violet-600 text-white' 
                    : 'bg-transparent border-zinc-600 text-zinc-300 hover:bg-zinc-700 hover:border-zinc-500'
                }`}
                onClick={() => setShowCustomSetting(!showCustomSetting)}
              >
                Свой сеттинг
              </button>
            </div>

            {selectedSettings.length > 0 && (
              <div className="flex flex-wrap gap-1">
                <span className="text-sm text-zinc-400">Выбрано:</span>
                {selectedSettings.map(s => (
                  <Badge key={s.id} variant="secondary" className="text-xs">
                    {s.name}
                    <X 
                      className="w-3 h-3 ml-1 cursor-pointer" 
                      onClick={() => toggleSetting(s)}
                    />
                  </Badge>
                ))}
              </div>
            )}

            {showCustomSetting && (
              <div className="space-y-2 p-3 bg-zinc-800/50 rounded-lg">
                <Input
                  placeholder="Название сеттинга"
                  value={customSettingName}
                  onChange={e => setCustomSettingName(e.target.value)}
                  className="bg-zinc-800 border-zinc-700"
                />
                <Textarea
                  placeholder="Опишите принципы мира (до 500 символов)"
                  value={customSetting}
                  onChange={e => setCustomSetting(e.target.value)}
                  maxLength={500}
                  className="bg-zinc-800 border-zinc-700 min-h-[80px]"
                />
                <div className="text-xs text-zinc-500">
                  {countChars(customSetting)}/500
                </div>
              </div>
            )}

            {/* World Preferences */}
            <div className="space-y-2 p-3 bg-zinc-800/30 rounded-lg border border-zinc-700">
              <Label className="text-sm text-zinc-300 flex items-center gap-2">
                <InfoIcon className="w-4 h-4" />
                Пожелания по миру (опционально)
              </Label>
              <Textarea
                placeholder="На что делать акцент в истории, какие темы развивать, особенности мира..."
                value={worldPreferences}
                onChange={e => setWorldPreferences(e.target.value)}
                className="bg-zinc-800 border-zinc-700 min-h-[80px] text-sm"
              />
              <p className="text-xs text-zinc-500">
                Укажите ключевые моменты, которые важно отразить в генерации
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Character Section */}
        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              Персонаж
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              onClick={generateCharacter}
              disabled={isGenerating || (selectedSettings.length === 0 && !customSetting)}
              className="bg-violet-600 hover:bg-violet-700"
            >
              {isGenerating && generatingStep.includes('персонаж') ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4 mr-2" />
              )}
              Сгенерировать персонажа
            </Button>

            {character && (
              <div className="space-y-3 p-3 bg-zinc-800/50 rounded-lg">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div>
                    <Label className="text-xs text-zinc-400">Имя</Label>
                    <Input
                      value={character.name}
                      onChange={e => setCharacter({ ...character, name: e.target.value })}
                      className="bg-zinc-800 border-zinc-700 h-9"
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-zinc-400">Фамилия</Label>
                    <Input
                      value={character.surname}
                      onChange={e => setCharacter({ ...character, surname: e.target.value })}
                      className="bg-zinc-800 border-zinc-700 h-9"
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-zinc-400">Раса</Label>
                    <Input
                      value={character.race}
                      onChange={e => setCharacter({ ...character, race: e.target.value })}
                      className="bg-zinc-800 border-zinc-700 h-9"
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-zinc-400">Пол</Label>
                    <Input
                      value={character.gender}
                      onChange={e => setCharacter({ ...character, gender: e.target.value })}
                      className="bg-zinc-800 border-zinc-700 h-9"
                    />
                  </div>
                </div>
                <div>
                  <Label className="text-xs text-zinc-400">Характер</Label>
                  <Textarea
                    value={character.personality}
                    onChange={e => setCharacter({ ...character, personality: e.target.value })}
                    className="bg-zinc-800 border-zinc-700 min-h-[60px]"
                  />
                </div>

                <Button
                  onClick={generateBackstories}
                  disabled={isGenerating}
                  variant="outline"
                  className="w-full border-zinc-600 hover:bg-zinc-700"
                >
                  {isGenerating && generatingStep.includes('предысторий') ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <RefreshCw className="w-4 h-4 mr-2" />
                  )}
                  Сгенерировать предыстории
                </Button>
              </div>
            )}

            {backstories.length > 0 && (
              <div className="space-y-2">
                <Label className="text-sm text-zinc-400">Выберите предысторию</Label>
                <RadioGroup
                  value={selectedBackstory?.id || ''}
                  onValueChange={id => {
                    const story = backstories.find(b => b.id === id)
                    setSelectedBackstory(story || null)
                  }}
                >
                  <ScrollArea className="h-96 rounded-lg border border-zinc-700 bg-zinc-800/50">
                    <div className="p-2 space-y-1">
                      {backstories.map(story => (
                        <div
                          key={story.id}
                          className={`p-2 rounded cursor-pointer transition-colors ${
                            selectedBackstory?.id === story.id 
                              ? 'bg-violet-600/20 border border-violet-500' 
                              : 'hover:bg-zinc-700/50'
                          }`}
                          onClick={() => setSelectedBackstory(story)}
                        >
                          <div className="flex items-start gap-2">
                            <RadioGroupItem value={story.id} id={story.id} className="mt-0.5" />
                            <div>
                              <Label htmlFor={story.id} className="font-medium text-sm cursor-pointer">
                                {story.title}
                              </Label>
                              <p className="text-xs text-zinc-400 mt-0.5 line-clamp-2">
                                {story.content}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </RadioGroup>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Agents Section */}
        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="w-5 h-5" />
              Агенты
            </CardTitle>
            <CardDescription>Выберите до 4 агентов для игры</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-2">
              <Checkbox
                id="webSearch"
                checked={webSearchEnabled}
                onCheckedChange={(checked) => setWebSearchEnabled(checked as boolean)}
              />
              <Label htmlFor="webSearch" className="text-sm cursor-pointer">
                Поиск в интернете для энциклопедий
              </Label>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
              {[...agents].sort((a, b) => {
                // Sort order: arresto first, then encyclopedias, then others
                if (a.id === 'arresto') return -1
                if (b.id === 'arresto') return 1
                if (a.id.startsWith('encyclopedia') && !b.id.startsWith('encyclopedia')) return -1
                if (!a.id.startsWith('encyclopedia') && b.id.startsWith('encyclopedia')) return 1
                if (a.id.startsWith('encyclopedia') && b.id.startsWith('encyclopedia')) {
                  return a.id.localeCompare(b.id)
                }
                return 0
              }).map(agent => (
                <div
                  key={agent.id}
                  className={`flex flex-col gap-1 p-2 rounded-lg cursor-pointer transition-all ${
                    agent.enabled 
                      ? 'bg-violet-600/20 border border-violet-500/50' 
                      : 'bg-zinc-800/50 hover:bg-zinc-700/50 border border-transparent'
                  } ${agent.alwaysOn ? 'ring-1 ring-violet-500/30' : ''}`}
                  onClick={() => toggleAgent(agent.id)}
                >
                  <div className="flex items-center gap-2">
                    <Checkbox
                      checked={agent.enabled}
                      onCheckedChange={() => toggleAgent(agent.id)}
                      disabled={agent.alwaysOn}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm truncate">{agent.name}</div>
                      <div className="text-xs text-zinc-400 truncate">{agent.description}</div>
                    </div>
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 w-7 p-0 shrink-0"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <InfoIcon className="w-4 h-4" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="bg-zinc-900 border-zinc-700 max-w-md">
                        <DialogHeader>
                          <DialogTitle>{agent.name}</DialogTitle>
                          <DialogDescription>{agent.description}</DialogDescription>
                        </DialogHeader>
                        <div className="space-y-3">
                          {/* Race and Class from Excel */}
                          {agent.race && (
                            <div className="flex items-center gap-2 text-sm">
                              <span className="text-zinc-500">Раса:</span>
                              <span className="text-violet-400">{agent.race}</span>
                            </div>
                          )}
                          {agent.class && (
                            <div className="flex items-center gap-2 text-sm">
                              <span className="text-zinc-500">Класс:</span>
                              <span className="text-emerald-400">{agent.class}</span>
                            </div>
                          )}
                          <div className="text-sm text-zinc-300 whitespace-pre-line border-t border-zinc-700 pt-3">
                            {agent.detailedDescription}
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                  {/* Show race/class inline when enabled */}
                  {agent.enabled && (agent.race || agent.class) && (
                    <div className="flex flex-wrap gap-1 text-xs pl-6">
                      {agent.race && (
                        <Badge variant="outline" className="text-violet-400 border-violet-500/50 text-[10px] px-1 py-0">
                          {agent.race}
                        </Badge>
                      )}
                      {agent.class && (
                        <Badge variant="outline" className="text-emerald-400 border-emerald-500/50 text-[10px] px-1 py-0">
                          {agent.class}
                        </Badge>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Micro-Agents Section */}
        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" />
              Микроагенты
            </CardTitle>
            <CardDescription>Указания Мастеру на следующие ходы</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {microAgents.map(micro => (
                <div
                  key={micro.id}
                  className={`flex items-start gap-2 p-2 rounded cursor-pointer transition-colors ${
                    micro.enabled ? 'bg-violet-600/20' : 'hover:bg-zinc-800'
                  }`}
                  onClick={() => toggleMicroAgent(micro.id)}
                >
                  <Checkbox
                    checked={micro.enabled}
                    onCheckedChange={() => toggleMicroAgent(micro.id)}
                    className="mt-0.5"
                  />
                  <Label className="text-xs cursor-pointer leading-tight">{micro.label}</Label>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Generate Button */}
        <div className="flex gap-3 sticky top-0 bg-zinc-950/90 backdrop-blur py-4 z-10">
          <Button
            onClick={isGenerating ? cancelGeneration : generateAllBlocks}
            disabled={!isGenerating && !canGenerate}
            className={`flex-1 h-12 text-lg ${
              isGenerating 
                ? 'bg-red-600 hover:bg-red-700' 
                : 'bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700'
            }`}
          >
            {isGenerating ? (
              <>
                <X className="w-5 h-5 mr-2" />
                Отменить
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5 mr-2" />
                Сгенерировать всё
              </>
            )}
          </Button>
          <Button
            onClick={exportToTxt}
            disabled={blocks.length === 0 || blocks.every(b => !b.content)}
            variant="outline"
            className="border-zinc-600 hover:bg-zinc-700 h-12"
          >
            <Download className="w-5 h-5 mr-2" />
            Экспорт TXT
          </Button>
        </div>

        {/* Generated Blocks */}
        {blocks.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Сгенерированные блоки
            </h2>
            
            {blocks.map(block => {
              const charCount = countChars(block.content)
              const limitPercent = (charCount / block.charLimit) * 100
              const isOverLimit = charCount > block.charLimit
              const isNearLimit = limitPercent > 90 && !isOverLimit
              
              return (
                <Card key={block.id} className={`bg-zinc-900 border-zinc-800 ${isOverLimit ? 'border-red-500' : isNearLimit ? 'border-yellow-500' : ''}`}>
                  <CardHeader className="py-3 px-4">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base flex items-center gap-2">
                        {block.isGenerating && <Loader2 className="w-4 h-4 animate-spin text-violet-400" />}
                        {block.title}
                        {isOverLimit && (
                          <Badge variant="destructive" className="ml-2 text-xs">
                            Превышен лимит!
                          </Badge>
                        )}
                      </CardTitle>
                      <div className="flex items-center gap-3">
                        <span className={`text-sm ${
                          isOverLimit 
                            ? 'text-red-400 font-bold' 
                            : isNearLimit 
                              ? 'text-yellow-400' 
                              : 'text-zinc-400'
                        }`}>
                          {charCount}/{block.charLimit}
                        </span>
                        {/* Compress button - only show when over limit */}
                        {isOverLimit && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => block.id === 'journal' ? compressJournalThirdPart() : compressBlock(block.id)}
                            disabled={isGenerating || block.isGenerating}
                            className="h-8 w-8 p-0 text-yellow-400 hover:text-yellow-300"
                            title="Сжать до лимита"
                          >
                            <Minimize2 className="w-4 h-4" />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => regenerateBlock(block.id)}
                          disabled={isGenerating || block.isGenerating}
                          className="h-8 w-8 p-0"
                          title="Перегенерировать"
                        >
                          <RefreshCw className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleCopyBlock(block.content)}
                          disabled={!block.content || block.isGenerating}
                          className="h-8 w-8 p-0"
                          title="Копировать"
                        >
                          <Copy className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    {/* Race and Class as separate copyable fields */}
                    {(block.race || block.class) && !block.isGenerating && block.content && (
                      <div className="flex gap-3 mb-3">
                        {block.race && (
                          <div 
                            className="flex items-center gap-2 px-3 py-1.5 bg-violet-500/20 border border-violet-500/30 rounded-md cursor-pointer hover:bg-violet-500/30 transition-colors group"
                            onClick={() => handleCopyBlock(block.race || '')}
                            title="Нажмите, чтобы скопировать"
                          >
                            <span className="text-violet-300 text-xs font-medium">РАСА:</span>
                            <span className="text-violet-100 text-sm">{block.race}</span>
                            <Copy className="w-3 h-3 text-violet-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                          </div>
                        )}
                        {block.class && (
                          <div 
                            className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/20 border border-emerald-500/30 rounded-md cursor-pointer hover:bg-emerald-500/30 transition-colors group"
                            onClick={() => handleCopyBlock(block.class || '')}
                            title="Нажмите, чтобы скопировать"
                          >
                            <span className="text-emerald-300 text-xs font-medium">КЛАСС:</span>
                            <span className="text-emerald-100 text-sm">{block.class}</span>
                            <Copy className="w-3 h-3 text-emerald-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                          </div>
                        )}
                      </div>
                    )}
                    {block.isGenerating ? (
                      <div className="min-h-[150px] flex items-center justify-center bg-zinc-800/50 rounded-lg border border-dashed border-zinc-700">
                        <div className="text-zinc-500 flex items-center gap-2">
                          <Loader2 className="w-5 h-5 animate-spin" />
                          Генерация...
                        </div>
                      </div>
                    ) : block.content ? (
                      <div className="space-y-2">
                        <Textarea
                          value={block.content}
                          onChange={e => updateBlockContent(block.id, e.target.value)}
                          className={`min-h-[200px] bg-zinc-800 border-zinc-700 font-mono text-sm ${isOverLimit ? 'border-red-500' : isNearLimit ? 'border-yellow-500' : ''}`}
                        />
                        {/* Progress bar */}
                        <div className="h-1 bg-zinc-700 rounded-full overflow-hidden">
                          <div 
                            className={`h-full transition-all ${
                              isOverLimit 
                                ? 'bg-red-500' 
                                : isNearLimit 
                                  ? 'bg-yellow-500' 
                                  : 'bg-violet-500'
                            }`}
                            style={{ width: `${Math.min(limitPercent, 100)}%` }}
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="min-h-[150px] flex items-center justify-center bg-zinc-800/50 rounded-lg border border-dashed border-zinc-700">
                        <div className="text-zinc-500 flex items-center gap-2">
                          <Info className="w-5 h-5" />
                          Ожидает генерации
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}

        {/* Empty state */}
        {blocks.length === 0 && (
          <Card className="bg-zinc-900/50 border-zinc-800 border-dashed">
            <CardContent className="py-12 flex flex-col items-center justify-center text-center">
              <Info className="w-12 h-12 text-zinc-600 mb-4" />
              <p className="text-lg text-zinc-400 mb-2">Настройте параметры и нажмите &quot;Сгенерировать всё&quot;</p>
              <p className="text-sm text-zinc-500">Блоки появятся здесь по мере генерации</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
