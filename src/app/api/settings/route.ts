import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { db } from '@/lib/db';
import { validateOpenAIKey } from '@/lib/openai';

// GET - получить настройки пользователя
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Не авторизован' }, { status: 401 });
    }

    const userSettings = await db.userSettings.findUnique({
      where: { userId: session.user.id },
    });

    // Возвращаем маскированный ключ
    const maskedKey = userSettings?.openaiApiKey 
      ? `${userSettings.openaiApiKey.substring(0, 7)}...${userSettings.openaiApiKey.substring(userSettings.openaiApiKey.length - 4)}`
      : null;

    return NextResponse.json({
      hasApiKey: !!userSettings?.openaiApiKey,
      maskedKey,
    });
  } catch (error) {
    console.error('Error fetching settings:', error);
    return NextResponse.json({ error: 'Ошибка сервера' }, { status: 500 });
  }
}

// POST - сохранить API ключ
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Не авторизован' }, { status: 401 });
    }

    const body = await request.json();
    const { openaiApiKey } = body;

    if (!openaiApiKey) {
      return NextResponse.json({ error: 'API ключ не указан' }, { status: 400 });
    }

    // Валидация ключа
    const validation = await validateOpenAIKey(openaiApiKey);
    if (!validation.valid) {
      return NextResponse.json({ error: validation.error || 'Неверный API ключ' }, { status: 400 });
    }

    // Сохраняем или обновляем ключ
    await db.userSettings.upsert({
      where: { userId: session.user.id },
      update: { openaiApiKey },
      create: {
        userId: session.user.id,
        openaiApiKey,
      },
    });

    return NextResponse.json({ success: true, message: 'API ключ сохранён' });
  } catch (error) {
    console.error('Error saving settings:', error);
    return NextResponse.json({ error: 'Ошибка сервера' }, { status: 500 });
  }
}

// DELETE - удалить API ключ
export async function DELETE() {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Не авторизован' }, { status: 401 });
    }

    await db.userSettings.update({
      where: { userId: session.user.id },
      data: { openaiApiKey: null },
    });

    return NextResponse.json({ success: true, message: 'API ключ удалён' });
  } catch (error) {
    console.error('Error deleting settings:', error);
    return NextResponse.json({ error: 'Ошибка сервера' }, { status: 500 });
  }
}
