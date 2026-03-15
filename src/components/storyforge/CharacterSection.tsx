'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useStoryforgeStore } from '@/store/storyforge-store';

export function CharacterSection() {
  const { characterInfo, updateCharacterInfo, characterName, setCharacterName } = useStoryforgeStore();

  return (
    <Card className="bg-gradient-to-br from-slate-900 to-slate-800 border-slate-700">
      <CardHeader>
        <CardTitle className="text-amber-400 flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
          Персонаж
        </CardTitle>
        <CardDescription className="text-slate-400">
          Настройте параметры вашего героя
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-slate-300">Имя персонажа</Label>
            <Input
              id="name"
              value={characterName}
              onChange={(e) => setCharacterName(e.target.value)}
              placeholder="Введите имя героя"
              className="bg-slate-800 border-slate-600 text-white placeholder:text-slate-500"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="race" className="text-slate-300">Раса</Label>
            <Input
              id="race"
              value={characterInfo.race}
              onChange={(e) => updateCharacterInfo({ race: e.target.value })}
              placeholder="Человек, Демон, Дух..."
              className="bg-slate-800 border-slate-600 text-white placeholder:text-slate-500"
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="class" className="text-slate-300">Класс / Статус</Label>
          <Input
            id="class"
            value={characterInfo.class}
            onChange={(e) => updateCharacterInfo({ class: e.target.value })}
            placeholder="Смертный, Культиватор, Мечник..."
            className="bg-slate-800 border-slate-600 text-white placeholder:text-slate-500"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="description" className="text-slate-300">Описание персонажа</Label>
          <Textarea
            id="description"
            value={characterInfo.description}
            onChange={(e) => updateCharacterInfo({ description: e.target.value })}
            placeholder="Опишите внешность, характер, предысторию вашего героя..."
            rows={4}
            className="bg-slate-800 border-slate-600 text-white placeholder:text-slate-500 resize-none"
          />
        </div>
      </CardContent>
    </Card>
  );
}
