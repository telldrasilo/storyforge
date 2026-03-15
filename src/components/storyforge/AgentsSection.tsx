'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useStoryforgeStore } from '@/store/storyforge-store';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

export function AgentsSection() {
  const { agents, toggleAgent } = useStoryforgeStore();
  const enabledCount = agents.filter(a => a.enabled).length;
  const maxAgents = 4;

  return (
    <Card className="bg-gradient-to-br from-slate-900 to-slate-800 border-slate-700">
      <CardHeader>
        <CardTitle className="text-violet-400 flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
          ИИ-Агенты
          <Badge variant="outline" className={`ml-2 ${enabledCount >= maxAgents ? 'text-amber-400 border-amber-500/50' : 'text-slate-400 border-slate-500/50'}`}>
            {enabledCount}/{maxAgents}
          </Badge>
        </CardTitle>
        <CardDescription className="text-slate-400">
          Выберите до {maxAgents} агентов для помощи в игре
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {enabledCount >= maxAgents && (
          <div className="flex items-center gap-2 p-2 rounded bg-amber-900/30 border border-amber-500/30 text-amber-300 text-sm">
            <AlertCircle className="w-4 h-4" />
            <span>Достигнут лимит агентов ({maxAgents})</span>
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {agents.map((agent) => (
            <div 
              key={agent.id} 
              className={`flex items-center justify-between p-3 rounded-lg transition-colors ${
                agent.enabled 
                  ? 'bg-violet-900/30 border border-violet-500/30' 
                  : 'bg-slate-800/50 hover:bg-slate-800'
              }`}
            >
              <div className="flex-1 mr-3">
                <div className="flex items-center gap-2">
                  <Label htmlFor={agent.id} className="text-slate-200 font-medium cursor-pointer">
                    {agent.name}
                  </Label>
                  {agent.enabled && (
                    <CheckCircle2 className="w-4 h-4 text-violet-400" />
                  )}
                </div>
                <p className="text-xs text-slate-500 mt-1 line-clamp-2">{agent.description}</p>
              </div>
              <Switch
                id={agent.id}
                checked={agent.enabled}
                onCheckedChange={() => toggleAgent(agent.id)}
                disabled={!agent.enabled && enabledCount >= maxAgents}
                className="data-[state=checked]:bg-violet-600"
              />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
