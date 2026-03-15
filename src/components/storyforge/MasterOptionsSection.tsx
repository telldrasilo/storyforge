'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useStoryforgeStore } from '@/store/storyforge-store';

export function MasterOptionsSection() {
  const { masterOptions, toggleMasterOption } = useStoryforgeStore();

  return (
    <Card className="bg-gradient-to-br from-slate-900 to-slate-800 border-slate-700">
      <CardHeader>
        <CardTitle className="text-cyan-400 flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          Настройки Мастера
        </CardTitle>
        <CardDescription className="text-slate-400">
          Включите нужные опции для настройки поведения ИИ-мастера
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {masterOptions.map((option) => (
          <div 
            key={option.id} 
            className="flex items-center justify-between p-3 rounded-lg bg-slate-800/50 hover:bg-slate-800 transition-colors"
          >
            <div className="flex-1 mr-4">
              <div className="flex items-center gap-2">
                <Label htmlFor={option.id} className="text-slate-200 font-medium cursor-pointer">
                  {option.name}
                </Label>
                {option.enabled && (
                  <Badge variant="outline" className="text-xs text-emerald-400 border-emerald-500/50">
                    Активно
                  </Badge>
                )}
              </div>
              {option.description && (
                <p className="text-xs text-slate-500 mt-1">{option.description}</p>
              )}
            </div>
            <Switch
              id={option.id}
              checked={option.enabled}
              onCheckedChange={() => toggleMasterOption(option.id)}
              className="data-[state=checked]:bg-cyan-600"
            />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
