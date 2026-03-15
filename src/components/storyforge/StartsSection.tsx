'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useStoryforgeStore } from '@/store/storyforge-store';
import { CheckCircle2, Circle } from 'lucide-react';

export function StartsSection() {
  const { storyStarts, selectedStart, selectStoryStart } = useStoryforgeStore();

  return (
    <Card className="bg-gradient-to-br from-slate-900 to-slate-800 border-slate-700">
      <CardHeader>
        <CardTitle className="text-orange-400 flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          Старт истории
        </CardTitle>
        <CardDescription className="text-slate-400">
          Выберите предустановленный старт или начните случайно
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
          {storyStarts.map((start) => (
            <div
              key={start.id}
              onClick={() => selectStoryStart(selectedStart === start.id ? null : start.id)}
              className={`p-3 rounded-lg cursor-pointer transition-all ${
                selectedStart === start.id
                  ? 'bg-orange-900/40 border-2 border-orange-500/50 shadow-lg shadow-orange-500/10'
                  : 'bg-slate-800/50 border border-slate-700 hover:bg-slate-800 hover:border-slate-600'
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                {selectedStart === start.id ? (
                  <CheckCircle2 className="w-4 h-4 text-orange-400 shrink-0" />
                ) : (
                  <Circle className="w-4 h-4 text-slate-500 shrink-0" />
                )}
                <span className="text-sm font-medium text-slate-200 truncate">{start.name}</span>
              </div>
              {start.description && (
                <p className="text-xs text-slate-500 line-clamp-2 ml-6">{start.description}</p>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
