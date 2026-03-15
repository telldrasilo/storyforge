'use client';

import { useSession, signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { 
  Key, 
  Save, 
  Trash2, 
  LogOut, 
  ArrowLeft, 
  Check, 
  AlertCircle, 
  Loader2,
  Shield,
  Eye,
  EyeOff
} from 'lucide-react';
import Link from 'next/link';

interface UserSettings {
  hasApiKey: boolean;
  maskedKey: string | null;
}

export default function SettingsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Перенаправление если не авторизован
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/');
    }
  }, [status, router]);

  // Загрузка настроек
  useEffect(() => {
    async function loadSettings() {
      if (status === 'authenticated') {
        try {
          const response = await fetch('/api/settings');
          if (response.ok) {
            const data = await response.json();
            setSettings(data);
          }
        } catch (error) {
          console.error('Error loading settings:', error);
        } finally {
          setIsLoading(false);
        }
      }
    }
    loadSettings();
  }, [status]);

  const handleSaveKey = async () => {
    if (!apiKey.trim()) {
      setMessage({ type: 'error', text: 'Введите API ключ' });
      return;
    }

    if (!apiKey.startsWith('sk-')) {
      setMessage({ type: 'error', text: 'API ключ должен начинаться с "sk-"' });
      return;
    }

    setIsSaving(true);
    setMessage(null);

    try {
      const response = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ openaiApiKey: apiKey }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage({ type: 'success', text: 'API ключ успешно сохранён!' });
        setApiKey('');
        setShowKey(false);
        // Обновляем настройки
        setSettings({
          hasApiKey: true,
          maskedKey: `${apiKey.substring(0, 7)}...${apiKey.substring(apiKey.length - 4)}`,
        });
      } else {
        setMessage({ type: 'error', text: data.error || 'Ошибка при сохранении' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Ошибка соединения' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteKey = async () => {
    if (!confirm('Вы уверены, что хотите удалить API ключ?')) {
      return;
    }

    setIsDeleting(true);
    setMessage(null);

    try {
      const response = await fetch('/api/settings', {
        method: 'DELETE',
      });

      const data = await response.json();

      if (response.ok) {
        setMessage({ type: 'success', text: 'API ключ удалён' });
        setSettings({ hasApiKey: false, maskedKey: null });
      } else {
        setMessage({ type: 'error', text: data.error || 'Ошибка при удалении' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Ошибка соединения' });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleLogout = async () => {
    await signOut({ callbackUrl: '/' });
  };

  if (status === 'loading' || isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-amber-400" />
      </div>
    );
  }

  if (!session) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-slate-950/90 backdrop-blur-sm border-b border-slate-800">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/">
                <Button variant="ghost" size="sm" className="text-slate-400 hover:text-slate-200">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Назад
                </Button>
              </Link>
              <h1 className="text-xl font-bold text-white">Настройки</h1>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 max-w-2xl">
        {/* User Info Card */}
        <Card className="bg-gradient-to-br from-slate-900 to-slate-800 border-slate-700 mb-6">
          <CardHeader>
            <CardTitle className="text-amber-400 flex items-center gap-2">
              <Shield className="w-5 h-5" />
              Аккаунт
            </CardTitle>
            <CardDescription className="text-slate-400">
              Информация о вашем аккаунте
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              {session.user?.image && (
                <img 
                  src={session.user.image} 
                  alt={session.user.name || ''} 
                  className="w-12 h-12 rounded-full"
                />
              )}
              <div>
                <p className="text-white font-medium">{session.user?.name}</p>
                <p className="text-slate-400 text-sm">{session.user?.email}</p>
              </div>
            </div>
            <Button 
              variant="outline" 
              onClick={handleLogout}
              className="border-slate-600 text-slate-300 hover:bg-slate-700"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Выйти из аккаунта
            </Button>
          </CardContent>
        </Card>

        {/* API Key Card */}
        <Card className="bg-gradient-to-br from-slate-900 to-slate-800 border-slate-700">
          <CardHeader>
            <CardTitle className="text-amber-400 flex items-center gap-2">
              <Key className="w-5 h-5" />
              OpenAI API Ключ
            </CardTitle>
            <CardDescription className="text-slate-400">
              Используйте свой API ключ для генерации без ограничений
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Current Key Status */}
            {settings?.hasApiKey && (
              <div className="p-3 bg-slate-800/50 rounded-lg border border-slate-700">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span className="text-slate-300 text-sm">Текущий ключ:</span>
                    <Badge variant="outline" className="text-slate-400 border-slate-600">
                      {settings.maskedKey}
                    </Badge>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleDeleteKey}
                    disabled={isDeleting}
                    className="text-red-400 hover:text-red-300 hover:bg-red-900/20"
                  >
                    {isDeleting ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              </div>
            )}

            {/* Info Alert */}
            <Alert className="bg-blue-900/20 border-blue-800/50">
              <AlertCircle className="w-4 h-4 text-blue-400" />
              <AlertDescription className="text-blue-300 text-sm">
                Ваш API ключ хранится в зашифрованном виде и используется только для генерации контента.
                Получить ключ можно на <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener noreferrer" className="underline">platform.openai.com</a>
              </AlertDescription>
            </Alert>

            {/* Input Field */}
            <div className="space-y-2">
              <Label className="text-slate-300">
                {settings?.hasApiKey ? 'Новый API ключ' : 'Введите API ключ'}
              </Label>
              <div className="relative">
                <Input
                  type={showKey ? 'text' : 'password'}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="sk-..."
                  className="bg-slate-800 border-slate-600 text-white pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowKey(!showKey)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-300"
                >
                  {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Message */}
            {message && (
              <Alert className={message.type === 'success' ? 'bg-emerald-900/20 border-emerald-800/50' : 'bg-red-900/20 border-red-800/50'}>
                {message.type === 'success' ? (
                  <Check className="w-4 h-4 text-emerald-400" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-red-400" />
                )}
                <AlertDescription className={message.type === 'success' ? 'text-emerald-300' : 'text-red-300'}>
                  {message.text}
                </AlertDescription>
              </Alert>
            )}

            {/* Save Button */}
            <Button
              onClick={handleSaveKey}
              disabled={isSaving || !apiKey.trim()}
              className="bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Сохранение...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Сохранить ключ
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
