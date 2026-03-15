'use client';

import { useSession, signIn, signOut } from 'next-auth/react';
import { useAppStore, ALL_AGENTS, GENRES, AgentType, GeneratedBlock } from '@/store/app-store';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { GeneratedBlockCard } from '@/components/storyforge/GeneratedBlockCard';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { 
  Sparkles, 
  AlertCircle, 
  Copy, 
  Check, 
  RefreshCw, 
  Download, 
  BookOpen, 
  LogIn, 
  LogOut, 
  Settings,
  User,
  Key,
  Loader2
} from 'lucide-react';
import { useState, useEffect, useSyncExternalStore } from 'react';
import Link from 'next/link';

// Хук для проверки клиентского рендеринга
function useIsClient() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
}

export default function Home() {
  const { data: session, status } = useSession();
  const {
    inputData,
    blocks,
    isGeneratingAll,
    generatingBlockId,
    setInputData,
    toggleAgent,
    generateAllBlocks,
    generateBlock,
    regenerateBlock,
    resetAll,
  } = useAppStore();

  const [copied, setCopied] = useState(false);
  const [promptDialogBlock, setPromptDialogBlock] = useState<string | null>(null);
  const [fullPrompt, setFullPrompt] = useState<string>('');
  const [isLoadingPrompt, setIsLoadingPrompt] = useState(false);
  const [hasApiKey, setHasApiKey] = useState<boolean | null>(null);
  const isClient = useIsClient();

  // Check if user has API key
  useEffect(() => {
    async function checkApiKey() {
      if (session?.user?.id) {
        try {
          const response = await fetch('/api/settings');
          if (response.ok) {
            const data = await response.json();
            setHasApiKey(data.hasApiKey);
          }
        } catch (error) {
          console.error('Error checking API key:', error);
        }
      }
    }
    checkApiKey();
  }, [session]);

  const selectedAgentsCount = inputData.selectedAgents.length;
  const maxAgents = 4;
  const isCustomGenre = inputData.genre === 'custom';

  const handleCopyAll = async () => {
    const allContent = blocks
      .filter(b => b.content)
      .map(b => `=== ${b.name} ===\n${b.content}`)
      .join('\n\n');
    
    if (allContent) {
      await navigator.clipboard.writeText(allContent);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownloadAll = () => {
    const allContent = blocks
      .filter(b => b.content)
      .map(b => `=== ${b.name} ===\n${b.content}`)
      .join('\n\n');
    
    if (allContent) {
      const blob = new Blob([allContent], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `storyforge-${inputData.playerName || 'game'}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  const handleShowPrompt = async (blockId: string) => {
    setPromptDialogBlock(blockId);
    setIsLoadingPrompt(true);
    setFullPrompt('');
    
    try {
      const block = blocks.find(b => b.id === blockId);
      const agentId = block && 'agentId' in block ? (block as any).agentId : undefined;
      
      // Получаем предыдущие блоки
      const currentIndex = blocks.findIndex(b => b.id === blockId);
      const previousBlocks = blocks
        .filter((b) => {
          const bi = blocks.findIndex(bl => bl.id === b.id);
          return bi < currentIndex;
        })
        .map(b => ({ id: b.id, content: b.content }));

      // Формируем запрос для получения промпта
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          blockId,
          agentId,
          maxChars: block?.maxChars || 2000,
          minChars: block?.minChars || 1900,
          inputData: {
            ...inputData,
            selectedAgents: inputData.selectedAgents
          },
          previousBlocks,
          dryRun: true // Только получить промпт без генерации
        })
      });
      
      const data = await response.json();
      if (data.fullPrompt) {
        setFullPrompt(data.fullPrompt);
      } else if (data.error) {
        setFullPrompt(`Ошибка: ${data.error}\n\n${data.details || ''}`);
      }
    } catch (error) {
      setFullPrompt(`Ошибка при получении промпта: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
    
    setIsLoadingPrompt(false);
  };

  const handleLogin = () => {
    signIn('google');
  };

  const handleLogout = () => {
    signOut();
  };

  const currentPromptBlock = blocks.find(b => b.id === promptDialogBlock);

  if (!isClient) {
    return null; // Предотвращаем hydration mismatch
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-slate-950/90 backdrop-blur-sm border-b border-slate-800">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">Storyforge</h1>
                <p className="text-xs text-slate-400">Генератор правил ролевых игр</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {/* Export Buttons */}
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopyAll}
                disabled={!blocks.some(b => b.content)}
                className="border-slate-600 text-slate-300 hover:bg-slate-700 hidden sm:flex"
              >
                {copied ? <Check className="w-4 h-4 mr-2 text-emerald-400" /> : <Copy className="w-4 h-4 mr-2" />}
                Копировать
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleDownloadAll}
                disabled={!blocks.some(b => b.content)}
                className="border-slate-600 text-slate-300 hover:bg-slate-700 hidden sm:flex"
              >
                <Download className="w-4 h-4 mr-2" />
                Скачать
              </Button>
              
              {/* Auth Buttons */}
              {status === 'loading' ? (
                <Button variant="ghost" size="sm" disabled className="text-slate-400">
                  <Loader2 className="w-4 h-4 animate-spin" />
                </Button>
              ) : session ? (
                <div className="flex items-center gap-2">
                  {/* API Key Status */}
                  {hasApiKey === false && (
                    <Link href="/settings">
                      <Button 
                        variant="outline" 
                        size="sm"
                        className="border-amber-600/50 text-amber-400 hover:bg-amber-900/20"
                      >
                        <Key className="w-4 h-4 mr-2" />
                        Добавить ключ
                      </Button>
                    </Link>
                  )}
                  
                  {/* Settings */}
                  <Link href="/settings">
                    <Button variant="ghost" size="sm" className="text-slate-400 hover:text-slate-200">
                      <Settings className="w-4 h-4" />
                    </Button>
                  </Link>
                  
                  {/* User Avatar */}
                  <div className="flex items-center gap-2">
                    {session.user?.image ? (
                      <img 
                        src={session.user.image} 
                        alt={session.user.name || ''} 
                        className="w-8 h-8 rounded-full border border-slate-700"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center">
                        <User className="w-4 h-4 text-slate-400" />
                      </div>
                    )}
                    <span className="hidden md:block text-sm text-slate-300 max-w-[120px] truncate">
                      {session.user?.name}
                    </span>
                  </div>
                  
                  {/* Logout */}
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={handleLogout}
                    className="text-slate-400 hover:text-slate-200"
                  >
                    <LogOut className="w-4 h-4" />
                  </Button>
                </div>
              ) : (
                <Button 
                  onClick={handleLogin}
                  className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white"
                >
                  <LogIn className="w-4 h-4 mr-2" />
                  Войти через Google
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* API Key Warning */}
      {session && hasApiKey === false && (
        <div className="bg-amber-900/30 border-b border-amber-700/50 px-4 py-2">
          <div className="container mx-auto flex items-center justify-center gap-2 text-sm text-amber-300">
            <Key className="w-4 h-4" />
            <span>Добавьте OpenAI API ключ в настройках для генерации без ограничений</span>
            <Link href="/settings" className="underline hover:no-underline">
              Настройки
            </Link>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Input Section */}
        <Card className="bg-gradient-to-br from-slate-900 to-slate-800 border-slate-700 mb-6">
          <CardHeader>
            <CardTitle className="text-amber-400">Настройки игры</CardTitle>
            <CardDescription className="text-slate-400">
              Выберите жанр, укажите параметры и выберите агентов (максимум 4)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Жанр */}
            <div className="space-y-3">
              <Label className="text-slate-300">Жанр / Сеттинг</Label>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
                {GENRES.map((genre) => (
                  <div
                    key={genre.id}
                    onClick={() => setInputData({ genre: genre.id })}
                    className={`p-3 rounded-lg cursor-pointer transition-all text-center ${
                      inputData.genre === genre.id
                        ? 'bg-amber-900/40 border-2 border-amber-500/50'
                        : 'bg-slate-800/50 border border-slate-700 hover:border-slate-600'
                    }`}
                  >
                    <p className="text-sm font-medium text-slate-200">{genre.name}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{genre.description}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Свой сеттинг */}
            {isCustomGenre && (
              <div className="space-y-2">
                <Label className="text-slate-300">Опишите ваш сеттинг</Label>
                <Textarea
                  value={inputData.customGenre}
                  onChange={(e) => setInputData({ customGenre: e.target.value })}
                  placeholder="Опишите ваш уникальный мир..."
                  rows={3}
                  className="bg-slate-800 border-slate-600 text-white resize-none"
                />
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-slate-300">Имя игрока / Персонажа</Label>
                <Input
                  value={inputData.playerName}
                  onChange={(e) => setInputData({ playerName: e.target.value })}
                  placeholder="Как зовут персонажа?"
                  className="bg-slate-800 border-slate-600 text-white"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-slate-300">Про что игра?</Label>
                <Input
                  value={inputData.gameTheme}
                  onChange={(e) => setInputData({ gameTheme: e.target.value })}
                  placeholder="Приключения, боёвка, детектив..."
                  className="bg-slate-800 border-slate-600 text-white"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-slate-300">Пожелания к миру (опционально)</Label>
              <Textarea
                value={inputData.settingWishes}
                onChange={(e) => setInputData({ settingWishes: e.target.value })}
                placeholder="Особенности мира, которые хотите видеть..."
                rows={2}
                className="bg-slate-800 border-slate-600 text-white resize-none"
              />
            </div>

            {/* All Agents Selection */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Label className="text-slate-300">ИИ-Агенты</Label>
                <Badge variant="outline" className={`text-xs ${selectedAgentsCount >= maxAgents ? 'text-amber-400 border-amber-500/50' : 'text-slate-400'}`}>
                  {selectedAgentsCount}/{maxAgents}
                </Badge>
              </div>
              {selectedAgentsCount >= maxAgents && (
                <div className="flex items-center gap-2 text-xs text-amber-400 bg-amber-900/20 p-2 rounded border border-amber-500/20">
                  <AlertCircle className="w-4 h-4" />
                  <span>Достигнут лимит агентов ({maxAgents})</span>
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                {ALL_AGENTS.map((agent) => {
                  const isSelected = inputData.selectedAgents.includes(agent.id);
                  const isDisabled = !isSelected && selectedAgentsCount >= maxAgents;
                  
                  return (
                    <div
                      key={agent.id}
                      className={`p-3 rounded-lg cursor-pointer transition-all ${
                        isSelected
                          ? 'bg-violet-900/40 border-2 border-violet-500/50'
                          : isDisabled
                          ? 'bg-slate-800/30 opacity-50 cursor-not-allowed'
                          : 'bg-slate-800/50 border border-slate-700 hover:border-slate-600'
                      }`}
                      onClick={() => !isDisabled && toggleAgent(agent.id as AgentType)}
                    >
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={isSelected}
                          disabled={isDisabled}
                          className="data-[state=checked]:bg-violet-600"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-slate-200 truncate">{agent.name}</p>
                          <p className="text-xs text-slate-500 truncate">{agent.description}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-2">
              <Button
                onClick={generateAllBlocks}
                disabled={isGeneratingAll}
                className="bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white"
              >
                {isGeneratingAll ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    Генерация...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Сгенерировать все блоки
                  </>
                )}
              </Button>
              <Button
                variant="ghost"
                onClick={resetAll}
                className="text-slate-400 hover:text-slate-200"
              >
                Сбросить
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Generated Blocks */}
        <div className="space-y-4">
          {/* Базовые блоки */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {blocks.filter(b => !('agentId' in b)).map((block) => (
              <GeneratedBlockCard
                key={block.id}
                block={block}
                isGenerating={generatingBlockId === block.id}
                onRegenerate={(id) => regenerateBlock(id)}
                onShowPrompt={handleShowPrompt}
              />
            ))}
          </div>
          
          {/* Блоки агентов */}
          {blocks.filter(b => 'agentId' in b).length > 0 && (
            <>
              <h2 className="text-lg font-semibold text-slate-300 mt-6 mb-2">Блоки агентов</h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {blocks.filter(b => 'agentId' in b).map((block) => (
                  <GeneratedBlockCard
                    key={block.id}
                    block={block}
                    isGenerating={generatingBlockId === block.id}
                    onRegenerate={(id) => regenerateBlock(id)}
                    onShowPrompt={handleShowPrompt}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </main>

      {/* Prompt Dialog */}
      <Dialog open={!!promptDialogBlock} onOpenChange={() => setPromptDialogBlock(null)}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto bg-slate-900 border-slate-700">
          <DialogHeader>
            <DialogTitle className="text-amber-400">
              Полный промпт: {currentPromptBlock?.name}
            </DialogTitle>
            <DialogDescription className="text-slate-400">
              Точно этот текст отправляется на генерацию
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {isLoadingPrompt ? (
              <div className="flex items-center justify-center py-8">
                <RefreshCw className="w-6 h-6 animate-spin text-amber-400" />
              </div>
            ) : (
              <pre className="p-4 bg-slate-950 rounded-lg border border-slate-700 text-xs text-slate-300 overflow-auto whitespace-pre-wrap break-words font-mono max-h-[60vh]">
                {fullPrompt || 'Загрузка промпта...'}
              </pre>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Footer */}
      <footer className="border-t border-slate-800 mt-8">
        <div className="container mx-auto px-4 py-4 text-center text-xs text-slate-500">
          Storyforge — универсальный генератор правил для ролевых игр с ИИ-мастером
        </div>
      </footer>
    </div>
  );
}
