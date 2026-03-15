# Инструкция по деплою Storyforge на Vercel

## Почему не работает на z.ai?

`z-ai-web-dev-sdk` работает **только в среде разработки** z.ai (localhost:3000). На опубликованных серверах (c1h8y20ufsg0-d.space.z.ai) SDK не может инициализироваться из-за отсутствия переменных окружения.

## Решение: Vercel через GitHub

Vercel — это платформа от создателей Next.js, идеально подходит для деплоя.

---

## Шаг 1: Создание репозитория на GitHub

### 1.1. Инициализация Git

```bash
cd /home/z/my-project

# Инициализация репозитория
git init

# Добавление всех файлов
git add .

# Первый коммит
git commit -m "Initial commit: Storyforge RPG generator"
```

### 1.2. Создание .gitignore

Создайте файл `.gitignore`:

```gitignore
# Dependencies
node_modules/
.pnp
.pnp.js

# Testing
coverage/

# Next.js
.next/
out/

# Production
build/
dist/

# Misc
.DS_Store
*.pem

# Debug
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Local env files
.env*.local
.env

# Vercel
.vercel

# TypeScript
*.tsbuildinfo
next-env.d.ts

# IDE
.idea/
.vscode/
*.swp
*.swo
```

### 1.3. Создание репозитория на GitHub

1. Перейдите на https://github.com/new
2. Название: `storyforge`
3. Описание: `Генератор правил ролевых игр с ИИ`
4. **НЕ** инициализируйте README, .gitignore, license (у нас уже есть)
5. Нажмите **Create repository**

### 1.4. Загрузка на GitHub

```bash
# Добавление remote
git remote add origin https://github.com/ВАШ_ЮЗЕРНЕЙМ/storyforge.git

# Загрузка
git branch -M main
git push -u origin main
```

---

## Шаг 2: Подключение к Vercel

### 2.1. Регистрация на Vercel

1. Перейдите на https://vercel.com
2. Нажмите **Sign Up**
3. Выберите **Continue with GitHub**
4. Авторизуйте Vercel для доступа к вашим репозиториям

### 2.2. Импорт проекта

1. После входа нажмите **Add New... → Project**
2. В разделе **Import Git Repository** найдите `storyforge`
3. Нажмите **Import**

### 2.3. Настройка проекта

```
Framework Preset: Next.js (автоопределение)
Root Directory: ./
Build Command: npm run build
Output Directory: .next
Install Command: npm install
```

### 2.4. Деплой

1. Нажмите **Deploy**
2. Подождите 2-3 минуты
3. После завершения получите URL вида: `https://storyforge-xxx.vercel.app`

---

## Шаг 3: Проверка работы

1. Откройте полученный URL
2. Выберите жанр
3. Нажмите "Сгенерировать все блоки"
4. Генерация должна работать!

---

## Дополнительные настройки

### Автоматический деплой

Vercel автоматически деплоит изменения при push в main:

```bash
git add .
git commit -m "Update: новые изменения"
git push
```

### Кастомный домен

1. В панели Vercel выберите проект
2. Перейдите в **Settings → Domains**
3. Добавьте свой домен

### Переменные окружения

Если нужны секретные ключи:

1. **Settings → Environment Variables**
2. Добавьте переменную (например, `OPENAI_API_KEY`)
3. Используйте в коде: `process.env.OPENAI_API_KEY`

---

## Альтернативы Vercel

### Railway (railway.app)

```
Цена: $5/мес (есть бесплатный тариф)
1. Подключите GitHub репозиторий
2. Railway автоматически определит Next.js
3. Деплой одной кнопкой
```

### Netlify

```
Цена: Бесплатно
1. Подключите GitHub репозиторий
2. Build command: npm run build
3. Publish directory: .next
```

---

## Структура проекта для Vercel

```
storyforge/
├── src/
│   ├── app/
│   │   ├── page.tsx          # Главная страница
│   │   ├── layout.tsx        # Layout
│   │   └── api/
│   │       └── generate/
│   │           └── route.ts  # API endpoint
│   ├── components/
│   │   └── ui/               # shadcn/ui
│   └── store/
│       └── app-store.ts      # Zustand store
├── public/
├── package.json
├── next.config.ts
├── tailwind.config.ts
└── tsconfig.json
```

---

## Частые проблемы

### Проблема: Build fails

**Решение**: Проверьте логи билда в Vercel. Частые причины:
- Отсутствующая зависимость: добавьте в `package.json`
- Ошибка TypeScript: исправьте типы

### Проблема: API возвращает 500

**Решение**: Проверьте логи Functions в Vercel:
1. Выберите деплой
2. Перейдите в **Functions**
3. Найдите `/api/generate`
4. Посмотрите логи

### Проблема: Медленная генерация

**Решение**: Vercel имеет лимит 10 секунд для Serverless Functions. Если генерация дольше:
- Перейдите на Pro план
- Используйте Streaming API

---

## Итого

1. **GitHub** — хранение кода и версионность
2. **Vercel** — хостинг и автоматический деплой
3. **z-ai-web-dev-sdk** — работает на Vercel!

**Итоговый URL**: `https://storyforge-xxx.vercel.app` — генерация будет работать!
