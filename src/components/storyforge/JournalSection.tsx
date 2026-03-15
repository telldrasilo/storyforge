'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useStoryforgeStore } from '@/store/storyforge-store';

export function JournalSection() {
  const { journalTracking, toggleJournalTracking } = useStoryforgeStore();

  return (
    <Card className="bg-gradient-to-br from-slate-900 to-slate-800 border-slate-700">
      <CardHeader>
        <CardTitle className="text-emerald-400 flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          Журнал игры
        </CardTitle>
        <CardDescription className="text-slate-400">
          Выберите, что отслеживать в журнале
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {journalTracking.map((track) => (
            <div 
              key={track.id} 
              className={`flex items-center gap-3 p-2 rounded-lg transition-colors cursor-pointer ${
                track.enabled 
                  ? 'bg-emerald-900/30 border border-emerald-500/30' 
                  : 'bg-slate-800/50 hover:bg-slate-800'
              }`}
              onClick={() => toggleJournalTracking(track.id)}
            >
              <Switch
                id={track.id}
                checked={track.enabled}
                onCheckedChange={() => toggleJournalTracking(track.id)}
                className="data-[state=checked]:bg-emerald-600"
              />
              <div className="flex-1 min-w-0">
                <Label htmlFor={track.id} className="text-slate-200 text-sm font-medium cursor-pointer">
                  {track.name}
                </Label>
                {track.description && (
                  <p className="text-xs text-slate-500 truncate">{track.description}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
