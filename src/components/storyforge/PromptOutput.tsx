'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useStoryforgeStore } from '@/store/storyforge-store';
import { Copy, Download, RefreshCw, Check } from 'lucide-react';
import { useState } from 'react';

export function PromptOutput() {
  const { generatePrompt, generatedPrompt, resetToDefaults } = useStoryforgeStore();
  const [copied, setCopied] = useState(false);

  const handleGenerate = () => {
    generatePrompt();
  };

  const handleCopy = async () => {
    if (generatedPrompt) {
      await navigator.clipboard.writeText(generatedPrompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownload = () => {
    if (generatedPrompt) {
      const blob = new Blob([generatedPrompt], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'storyforge-prompt.txt';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  return (
    <Card className="bg-gradient-to-br from-slate-900 to-slate-800 border-slate-700 sticky top-4">
      <CardHeader>
        <CardTitle className="text-yellow-400 flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          Сгенерированный промпт
        </CardTitle>
        <CardDescription className="text-slate-400">
          Нажмите «Сгенерировать» для создания промпта
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2 flex-wrap">
          <Button 
            onClick={handleGenerate}
            className="bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Сгенерировать
          </Button>
          <Button 
            variant="outline" 
            onClick={handleCopy}
            disabled={!generatedPrompt}
            className="border-slate-600 text-slate-300 hover:bg-slate-700"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 mr-2 text-emerald-400" />
                Скопировано!
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 mr-2" />
                Копировать
              </>
            )}
          </Button>
          <Button 
            variant="outline" 
            onClick={handleDownload}
            disabled={!generatedPrompt}
            className="border-slate-600 text-slate-300 hover:bg-slate-700"
          >
            <Download className="w-4 h-4 mr-2" />
            Скачать
          </Button>
          <Button 
            variant="ghost" 
            onClick={resetToDefaults}
            className="text-slate-400 hover:text-slate-200 hover:bg-slate-700"
          >
            Сбросить
          </Button>
        </div>
        
        {generatedPrompt ? (
          <div className="relative">
            <pre className="p-4 bg-slate-950 rounded-lg border border-slate-700 text-xs text-slate-300 overflow-auto max-h-[600px] whitespace-pre-wrap break-words font-mono">
              {generatedPrompt}
            </pre>
            <div className="absolute bottom-2 right-2 text-xs text-slate-500 bg-slate-900/80 px-2 py-1 rounded">
              {generatedPrompt.length} символов
            </div>
          </div>
        ) : (
          <div className="p-8 bg-slate-950/50 rounded-lg border border-slate-700 border-dashed text-center">
            <div className="text-slate-500 text-sm">
              Настройте параметры и нажмите «Сгенерировать»
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
