'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useStoryforgeStore } from '@/store/storyforge-store';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Textarea } from '@/components/ui/textarea';
import { useState } from 'react';
import { ChevronDown, ChevronUp, BookOpen } from 'lucide-react';

export function EncyclopediasSection() {
  const { encyclopedias, toggleEncyclopedia, updateEncyclopediaContent } = useStoryforgeStore();
  const [openItems, setOpenItems] = useState<number[]>([]);

  const toggleItem = (id: number) => {
    setOpenItems(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  return (
    <Card className="bg-gradient-to-br from-slate-900 to-slate-800 border-slate-700">
      <CardHeader>
        <CardTitle className="text-rose-400 flex items-center gap-2">
          <BookOpen className="w-5 h-5" />
          Энциклопедии мира
        </CardTitle>
        <CardDescription className="text-slate-400">
          Справочная информация о мире для Мастера
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {encyclopedias.map((enc) => (
          <Collapsible
            key={enc.id}
            open={openItems.includes(enc.id)}
            onOpenChange={() => toggleItem(enc.id)}
          >
            <div className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
              enc.enabled 
                ? 'bg-rose-900/30 border border-rose-500/30' 
                : 'bg-slate-800/50'
            }`}>
              <Switch
                checked={enc.enabled}
                onCheckedChange={() => toggleEncyclopedia(enc.id)}
                className="data-[state=checked]:bg-rose-600"
              />
              <CollapsibleTrigger className="flex-1 flex items-center justify-between cursor-pointer">
                <div className="flex items-center gap-2">
                  <Label className="text-slate-200 font-medium cursor-pointer">
                    {enc.name}
                  </Label>
                  {enc.enabled && (
                    <Badge variant="outline" className="text-xs text-rose-400 border-rose-500/50">
                      Активна
                    </Badge>
                  )}
                </div>
                {openItems.includes(enc.id) ? (
                  <ChevronUp className="w-4 h-4 text-slate-400" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                )}
              </CollapsibleTrigger>
            </div>
            <CollapsibleContent className="px-3">
              <div className="mt-2 p-3 bg-slate-800/30 rounded-lg border border-slate-700">
                <p className="text-xs text-slate-400 mb-2">{enc.description}</p>
                <Textarea
                  value={enc.content}
                  onChange={(e) => updateEncyclopediaContent(enc.id, e.target.value)}
                  rows={6}
                  className="bg-slate-900 border-slate-600 text-white text-sm resize-none"
                  placeholder="Содержимое энциклопедии..."
                />
              </div>
            </CollapsibleContent>
          </Collapsible>
        ))}
      </CardContent>
    </Card>
  );
}
