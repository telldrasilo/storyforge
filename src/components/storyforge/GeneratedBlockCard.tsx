'use client';

import { GeneratedBlock } from '@/store/app-store';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Copy, Check, RefreshCw, Loader2, Info, FileText, AlertTriangle } from 'lucide-react';
import { useState } from 'react';

interface GeneratedBlockCardProps {
  block: GeneratedBlock;
  isGenerating: boolean;
  onRegenerate?: (id: string) => void;
  onShowPrompt?: (id: string) => void;
}

export function GeneratedBlockCard({ block, isGenerating, onRegenerate, onShowPrompt }: GeneratedBlockCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (block.content) {
      await navigator.clipboard.writeText(block.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const charCount = block.content.length;
  const isOverLimit = charCount > block.maxChars;
  const isUnderLimit = charCount > 0 && charCount < block.minChars;
  const isWithinLimits = charCount >= block.minChars && charCount <= block.maxChars;
  const isAgentBlock = 'agentId' in block;

  // Цветовая схема для разных блоков
  const colorScheme: Record<string, { title: string; border: string; bg: string }> = {
    setting: { title: 'text-blue-400', border: 'border-blue-500/30', bg: 'bg-blue-900/10' },
    recommendation: { title: 'text-cyan-400', border: 'border-cyan-500/30', bg: 'bg-cyan-900/10' },
    journal: { title: 'text-emerald-400', border: 'border-emerald-500/30', bg: 'bg-emerald-900/10' },
    player: { title: 'text-amber-400', border: 'border-amber-500/30', bg: 'bg-amber-900/10' },
    agent_archivist: { title: 'text-indigo-400', border: 'border-indigo-500/30', bg: 'bg-indigo-900/10' },
    agent_trial_architect: { title: 'text-orange-400', border: 'border-orange-500/30', bg: 'bg-orange-900/10' },
    agent_cliche_professor: { title: 'text-pink-400', border: 'border-pink-500/30', bg: 'bg-pink-900/10' },
    agent_progressor: { title: 'text-teal-400', border: 'border-teal-500/30', bg: 'bg-teal-900/10' },
    agent_inventory_manager: { title: 'text-lime-400', border: 'border-lime-500/30', bg: 'bg-lime-900/10' },
    agent_world_builder: { title: 'text-sky-400', border: 'border-sky-500/30', bg: 'bg-sky-900/10' },
    agent_npc_manager: { title: 'text-fuchsia-400', border: 'border-fuchsia-500/30', bg: 'bg-fuchsia-900/10' },
    agent_encyclopedia1: { title: 'text-rose-400', border: 'border-rose-500/30', bg: 'bg-rose-900/10' },
    agent_encyclopedia2: { title: 'text-purple-400', border: 'border-purple-500/30', bg: 'bg-purple-900/10' },
    agent_encyclopedia3: { title: 'text-violet-400', border: 'border-violet-500/30', bg: 'bg-violet-900/10' },
    agent_memory_agent: { title: 'text-red-400', border: 'border-red-500/30', bg: 'bg-red-900/10' },
  };

  const colorKey = isAgentBlock ? `agent_${(block as any).agentId}` : block.id;
  const colors = colorScheme[colorKey] || colorScheme.setting;

  const getLimitBadge = () => {
    if (!block.content) return null;
    
    if (isOverLimit) {
      return (
        <Badge variant="outline" className="text-xs text-red-400 border-red-500/50">
          <AlertTriangle className="w-3 h-3 mr-1" />
          {charCount}/{block.maxChars}
        </Badge>
      );
    }
    
    if (isUnderLimit) {
      return (
        <Badge variant="outline" className="text-xs text-amber-400 border-amber-500/50">
          <AlertTriangle className="w-3 h-3 mr-1" />
          {charCount}/{block.maxChars}
        </Badge>
      );
    }
    
    if (isWithinLimits) {
      return (
        <Badge variant="outline" className="text-xs text-emerald-400 border-emerald-500/50">
          <Check className="w-3 h-3 mr-1" />
          {charCount}/{block.maxChars}
        </Badge>
      );
    }
    
    return (
      <Badge variant="outline" className="text-xs text-slate-400">
        {charCount}/{block.maxChars}
      </Badge>
    );
  };

  return (
    <Card className={`bg-gradient-to-br from-slate-900 to-slate-800 border-slate-700 ${block.content ? colors.bg : ''}`}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className={`${colors.title} text-lg flex items-center gap-2`}>
            {isAgentBlock && <FileText className="w-4 h-4 opacity-70" />}
            {block.name}
            {getLimitBadge()}
          </CardTitle>
          <div className="flex gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onShowPrompt?.(block.id)}
              disabled={isGenerating}
              className="h-8 w-8 p-0"
              title="Показать полный промпт"
            >
              <Info className="w-4 h-4 text-slate-400" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleCopy}
              disabled={!block.content || isGenerating}
              className="h-8 w-8 p-0"
              title="Копировать"
            >
              {copied ? (
                <Check className="w-4 h-4 text-emerald-400" />
              ) : (
                <Copy className="w-4 h-4 text-slate-400" />
              )}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onRegenerate?.(block.id)}
              disabled={isGenerating}
              className="h-8 w-8 p-0"
              title="Перегенерировать"
            >
              {isGenerating ? (
                <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
              ) : (
                <RefreshCw className="w-4 h-4 text-slate-400" />
              )}
            </Button>
          </div>
        </div>
        <CardDescription className="text-slate-500 text-xs">
          {block.minChars.toLocaleString()} - {block.maxChars.toLocaleString()} символов
          {isAgentBlock && ' • Агент'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isGenerating ? (
          <div className="flex items-center justify-center py-8">
            <div className="flex flex-col items-center gap-2">
              <Loader2 className="w-6 h-6 animate-spin text-amber-400" />
              <p className="text-sm text-slate-400">Генерация...</p>
            </div>
          </div>
        ) : block.content ? (
          <div className="relative">
            <pre className="p-3 bg-slate-950/50 rounded-lg border border-slate-700 text-xs text-slate-300 overflow-auto max-h-[300px] whitespace-pre-wrap break-words font-mono">
              {block.content}
            </pre>
            {isUnderLimit && (
              <div className="absolute bottom-2 right-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onRegenerate?.(block.id)}
                  className="text-xs bg-amber-900/50 border-amber-500/50 text-amber-300 hover:bg-amber-800/50"
                >
                  <RefreshCw className="w-3 h-3 mr-1" />
                  Дописать
                </Button>
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center justify-center py-8 border border-dashed border-slate-700 rounded-lg">
            <p className="text-sm text-slate-500">
              {isAgentBlock 
                ? 'Нажмите кнопку генерации для этого агента'
                : 'Нажмите «Сгенерировать все блоки» для создания'}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
