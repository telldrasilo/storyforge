'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useStoryforgeStore } from '@/store/storyforge-store';

export function WorldSection() {
  const { worldSetting, updateWorldSetting } = useStoryforgeStore();

  return (
    <Card className="bg-gradient-to-br from-slate-900 to-slate-800 border-slate-700">
      <CardHeader>
        <CardTitle className="text-blue-400 flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Мир игры
        </CardTitle>
        <CardDescription className="text-slate-400">
          Настройте параметры игрового мира (≈800 символов)
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label className="text-slate-300">Вселенная</Label>
          <Textarea
            value={worldSetting.universe}
            onChange={(e) => updateWorldSetting({ universe: e.target.value })}
            rows={2}
            className="bg-slate-800 border-slate-600 text-white text-sm resize-none"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label className="text-slate-300">Главная цель</Label>
            <Textarea
              value={worldSetting.mainGoal}
              onChange={(e) => updateWorldSetting({ mainGoal: e.target.value })}
              rows={2}
              className="bg-slate-800 border-slate-600 text-white text-sm resize-none"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-slate-300">Энергия</Label>
            <Textarea
              value={worldSetting.energy}
              onChange={(e) => updateWorldSetting({ energy: e.target.value })}
              rows={2}
              className="bg-slate-800 border-slate-600 text-white text-sm resize-none"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label className="text-slate-300">Культивация</Label>
            <Textarea
              value={worldSetting.cultivation}
              onChange={(e) => updateWorldSetting({ cultivation: e.target.value })}
              rows={2}
              className="bg-slate-800 border-slate-600 text-white text-sm resize-none"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-slate-300">Ресурсы</Label>
            <Textarea
              value={worldSetting.resources}
              onChange={(e) => updateWorldSetting({ resources: e.target.value })}
              rows={2}
              className="bg-slate-800 border-slate-600 text-white text-sm resize-none"
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label className="text-slate-300">Культиваторы</Label>
          <Textarea
            value={worldSetting.cultivators}
            onChange={(e) => updateWorldSetting({ cultivators: e.target.value })}
            rows={2}
            className="bg-slate-800 border-slate-600 text-white text-sm resize-none"
          />
        </div>
        <div className="space-y-2">
          <Label className="text-slate-300">Дополнительное описание</Label>
          <Textarea
            value={worldSetting.customDescription}
            onChange={(e) => updateWorldSetting({ customDescription: e.target.value })}
            rows={3}
            placeholder="Добавьте уникальные детали вашего мира..."
            className="bg-slate-800 border-slate-600 text-white text-sm resize-none"
          />
        </div>
      </CardContent>
    </Card>
  );
}
