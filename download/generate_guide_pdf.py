from reportlab.lib.pagesizes import A4
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak, Table, TableStyle, Image
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_JUSTIFY
from reportlab.lib import colors
from reportlab.lib.units import inch, cm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfbase.pdfmetrics import registerFontFamily
import os

# Register fonts
pdfmetrics.registerFont(TTFont('SimHei', '/usr/share/fonts/truetype/chinese/SimHei.ttf'))
pdfmetrics.registerFont(TTFont('Times New Roman', '/usr/share/fonts/truetype/english/Times-New-Roman.ttf'))
registerFontFamily('SimHei', normal='SimHei', bold='SimHei')
registerFontFamily('Times New Roman', normal='Times New Roman', bold='Times New Roman')

# Create document
doc = SimpleDocTemplate(
    "/home/z/my-project/download/Storyforge_Vercel_Deploy_Guide.pdf",
    pagesize=A4,
    rightMargin=2*cm,
    leftMargin=2*cm,
    topMargin=2*cm,
    bottomMargin=2*cm,
    title="Storyforge Vercel Deploy Guide",
    author="Z.ai",
    creator="Z.ai",
    subject="Инструкция по развертыванию Storyforge на Vercel"
)

styles = getSampleStyleSheet()

# Define styles
cover_title = ParagraphStyle(
    name='CoverTitle',
    fontName='SimHei',
    fontSize=32,
    leading=40,
    alignment=TA_CENTER,
    spaceAfter=20
)

cover_subtitle = ParagraphStyle(
    name='CoverSubtitle',
    fontName='SimHei',
    fontSize=16,
    leading=24,
    alignment=TA_CENTER,
    textColor=colors.HexColor('#666666')
)

h1_style = ParagraphStyle(
    name='H1Style',
    fontName='SimHei',
    fontSize=18,
    leading=26,
    alignment=TA_LEFT,
    spaceBefore=20,
    spaceAfter=12,
    textColor=colors.HexColor('#1F4E79')
)

h2_style = ParagraphStyle(
    name='H2Style',
    fontName='SimHei',
    fontSize=14,
    leading=20,
    alignment=TA_LEFT,
    spaceBefore=16,
    spaceAfter=8,
    textColor=colors.HexColor('#2E75B6')
)

h3_style = ParagraphStyle(
    name='H3Style',
    fontName='SimHei',
    fontSize=12,
    leading=16,
    alignment=TA_LEFT,
    spaceBefore=12,
    spaceAfter=6,
    textColor=colors.HexColor('#5B9BD5')
)

body_style = ParagraphStyle(
    name='BodyStyle',
    fontName='SimHei',
    fontSize=11,
    leading=18,
    alignment=TA_LEFT,
    spaceBefore=4,
    spaceAfter=8,
    wordWrap='CJK'
)

bullet_style = ParagraphStyle(
    name='BulletStyle',
    fontName='SimHei',
    fontSize=11,
    leading=18,
    alignment=TA_LEFT,
    leftIndent=20,
    spaceBefore=2,
    spaceAfter=2,
    wordWrap='CJK'
)

code_style = ParagraphStyle(
    name='CodeStyle',
    fontName='Times New Roman',
    fontSize=10,
    leading=14,
    alignment=TA_LEFT,
    backColor=colors.HexColor('#F5F5F5'),
    leftIndent=10,
    rightIndent=10,
    spaceBefore=6,
    spaceAfter=6
)

warning_style = ParagraphStyle(
    name='WarningStyle',
    fontName='SimHei',
    fontSize=11,
    leading=18,
    alignment=TA_LEFT,
    backColor=colors.HexColor('#FFF3CD'),
    leftIndent=10,
    rightIndent=10,
    spaceBefore=8,
    spaceAfter=8,
    wordWrap='CJK'
)

success_style = ParagraphStyle(
    name='SuccessStyle',
    fontName='SimHei',
    fontSize=11,
    leading=18,
    alignment=TA_LEFT,
    backColor=colors.HexColor('#D4EDDA'),
    leftIndent=10,
    rightIndent=10,
    spaceBefore=8,
    spaceAfter=8,
    wordWrap='CJK'
)

story = []

# Cover page
story.append(Spacer(1, 100))
story.append(Paragraph("Storyforge", cover_title))
story.append(Spacer(1, 20))
story.append(Paragraph("Инструкция по запуску на Vercel", cover_subtitle))
story.append(Spacer(1, 40))
story.append(Paragraph("Для вайбкодеров и новичков", ParagraphStyle(
    name='CoverNote',
    fontName='SimHei',
    fontSize=12,
    alignment=TA_CENTER,
    textColor=colors.HexColor('#888888')
)))
story.append(PageBreak())

# Checklist
story.append(Paragraph("Список задач", h1_style))

checklist_items = [
    "Скачать код проекта",
    "Создать репозиторий на GitHub",
    "Создать проект в Google Cloud (для авторизации)",
    "Подключить проект к Vercel",
    "Добавить секретные ключи на Vercel",
    "Готово!"
]

for i, item in enumerate(checklist_items):
    story.append(Paragraph(f"{'✓' if i < 5 else '🎉'} {i+1}. {item}", bullet_style))

story.append(Spacer(1, 20))

# Step 1
story.append(Paragraph("Шаг 1: Скачиваем проект", h1_style))
story.append(Paragraph("Скачайте файл storyforge-for-vercel.zip из этого чата. Распакуйте архив в папку на компьютере.", body_style))
story.append(Paragraph("Проверьте, что внутри есть папки:", body_style))
story.append(Paragraph("• src/ — исходный код", bullet_style))
story.append(Paragraph("• prisma/ — база данных", bullet_style))
story.append(Paragraph("• package.json — настройки проекта", bullet_style))

# Step 2
story.append(Paragraph("Шаг 2: Создаём репозиторий на GitHub", h1_style))

story.append(Paragraph("2.1 Регистрация на GitHub", h2_style))
story.append(Paragraph("1. Перейдите на https://github.com", bullet_style))
story.append(Paragraph("2. Нажмите Sign up (зарегистрироваться)", bullet_style))
story.append(Paragraph("3. Введите email, пароль, придумайте имя пользователя", bullet_style))
story.append(Paragraph("4. Подтвердите email по ссылке в письме", bullet_style))

story.append(Paragraph("2.2 Создаём новый репозиторий", h2_style))
story.append(Paragraph("1. Нажмите зелёную кнопку New или плюсик (+) → New repository", bullet_style))
story.append(Paragraph("2. Repository name: storyforge", bullet_style))
story.append(Paragraph("3. Выберите Public (бесплатно)", bullet_style))
story.append(Paragraph("4. Нажмите Create repository", bullet_style))

story.append(Paragraph("2.3 Загружаем код", h2_style))
story.append(Paragraph("Простой способ — через веб-интерфейс GitHub:", body_style))
story.append(Paragraph("1. На странице репозитория найдите ссылку uploading an existing file", bullet_style))
story.append(Paragraph("2. Перетащите все файлы из распакованной папки", bullet_style))
story.append(Paragraph("3. Напишите сообщение: Initial commit", bullet_style))
story.append(Paragraph("4. Нажмите Commit changes", bullet_style))

# Step 3
story.append(PageBreak())
story.append(Paragraph("Шаг 3: Создаём проект в Google Cloud", h1_style))
story.append(Paragraph("Это нужно для авторизации пользователей через Google.", body_style))

story.append(Paragraph("3.1 Переходим в Google Cloud Console", h2_style))
story.append(Paragraph("1. Откройте https://console.cloud.google.com", bullet_style))
story.append(Paragraph("2. Войдите под своим Google-аккаунтом", bullet_style))

story.append(Paragraph("3.2 Создаём новый проект", h2_style))
story.append(Paragraph("1. Вверху слева нажмите на название проекта", bullet_style))
story.append(Paragraph("2. Нажмите NEW PROJECT", bullet_style))
story.append(Paragraph("3. Project name: storyforge", bullet_style))
story.append(Paragraph("4. Нажмите CREATE", bullet_style))

story.append(Paragraph("3.3 Настраиваем OAuth", h2_style))
story.append(Paragraph("1. В меню выберите: APIs & Services → Credentials", bullet_style))
story.append(Paragraph("2. Нажмите + CREATE CREDENTIALS → OAuth client ID", bullet_style))

story.append(Paragraph("Если появляется предупреждение о Consent Screen:", body_style))
story.append(Paragraph("• Нажмите CONFIGURE CONSENT SCREEN", bullet_style))
story.append(Paragraph("• Выберите External", bullet_style))
story.append(Paragraph("• App name: Storyforge", bullet_style))
story.append(Paragraph("• User support email: ваш email", bullet_style))
story.append(Paragraph("• Developer contact email: ваш email", bullet_style))
story.append(Paragraph("• Нажимайте Save and Continue до конца", bullet_style))

story.append(Paragraph("После настройки Consent Screen:", body_style))
story.append(Paragraph("1. Снова + CREATE CREDENTIALS → OAuth client ID", bullet_style))
story.append(Paragraph("2. Application type: Web application", bullet_style))
story.append(Paragraph("3. Name: Storyforge Web", bullet_style))
story.append(Paragraph("4. Нажмите CREATE", bullet_style))

story.append(Paragraph("ВАЖНО! Скопируйте и сохраните:", warning_style))
story.append(Paragraph("• Your Client ID — это GOOGLE_CLIENT_ID", bullet_style))
story.append(Paragraph("• Your Client Secret — это GOOGLE_CLIENT_SECRET", bullet_style))

# Step 4
story.append(PageBreak())
story.append(Paragraph("Шаг 4: Подключаем к Vercel", h1_style))

story.append(Paragraph("4.1 Регистрация на Vercel", h2_style))
story.append(Paragraph("1. Откройте https://vercel.com", bullet_style))
story.append(Paragraph("2. Нажмите Sign Up", bullet_style))
story.append(Paragraph("3. Выберите Continue with GitHub", bullet_style))
story.append(Paragraph("4. Авторизуйтесь через GitHub", bullet_style))

story.append(Paragraph("4.2 Импортируем проект", h2_style))
story.append(Paragraph("1. Нажмите Add New... → Project", bullet_style))
story.append(Paragraph("2. Найдите storyforge в списке репозиториев", bullet_style))
story.append(Paragraph("3. Нажмите Import", bullet_style))

story.append(Paragraph("НЕ нажимайте Deploy! Сначала добавим переменные окружения.", warning_style))

# Step 5
story.append(Paragraph("Шаг 5: Добавляем переменные окружения", h1_style))
story.append(Paragraph("На странице настройки проекта найдите Environment Variables.", body_style))

story.append(Paragraph("Нужно добавить 4 переменные:", h2_style))

story.append(Paragraph("1. NEXTAUTH_SECRET", h3_style))
story.append(Paragraph("Случайная строка для шифрования. Получите на https://www.grc.com/passwords.htm", body_style))

story.append(Paragraph("2. NEXTAUTH_URL", h3_style))
story.append(Paragraph("Адрес вашего сайта. Пример: https://storyforge-xyz123.vercel.app", body_style))

story.append(Paragraph("3. GOOGLE_CLIENT_ID", h3_style))
story.append(Paragraph("Из Google Cloud Console (см. Шаг 3)", body_style))

story.append(Paragraph("4. GOOGLE_CLIENT_SECRET", h3_style))
story.append(Paragraph("Из Google Cloud Console (см. Шаг 3)", body_style))

story.append(Paragraph("После добавления всех переменных нажмите Deploy.", success_style))

# Step 6
story.append(PageBreak())
story.append(Paragraph("Шаг 6: Финальная настройка Google OAuth", h1_style))
story.append(Paragraph("После успешного деплоя нужно добавить адрес сайта в Google Console.", body_style))

story.append(Paragraph("1. Скопируйте адрес сайта из Vercel (например: https://storyforge-xyz123.vercel.app)", bullet_style))
story.append(Paragraph("2. Вернитесь в Google Cloud Console → APIs & Services → Credentials", bullet_style))
story.append(Paragraph("3. Нажмите на созданный OAuth client ID", bullet_style))
story.append(Paragraph("4. Добавьте в Authorized JavaScript origins:", bullet_style))
story.append(Paragraph("   https://storyforge-ВАШ-ИДЕНТИФИКАТОР.vercel.app", code_style))
story.append(Paragraph("5. Добавьте в Authorized redirect URIs:", bullet_style))
story.append(Paragraph("   https://storyforge-ВАШ-ИДЕНТИФИКАТОР.vercel.app/api/auth/callback/google", code_style))
story.append(Paragraph("6. Нажмите Save", bullet_style))

# Step 7
story.append(Paragraph("Шаг 7: Тестируем!", h1_style))
story.append(Paragraph("Откройте ваш сайт и проверьте:", body_style))
story.append(Paragraph("• Страница загружается", bullet_style))
story.append(Paragraph("• Кнопка Войти через Google работает", bullet_style))
story.append(Paragraph("• После входа виден ваш аватар", bullet_style))
story.append(Paragraph("• Страница /settings открывается", bullet_style))

story.append(Spacer(1, 20))
story.append(Paragraph("Для полноценной работы:", h2_style))
story.append(Paragraph("1. Зайдите на https://platform.openai.com/api-keys", bullet_style))
story.append(Paragraph("2. Создайте API ключ (нужен платный аккаунт, минимум $5)", bullet_style))
story.append(Paragraph("3. Вставьте ключ на странице /settings", bullet_style))

# Troubleshooting
story.append(PageBreak())
story.append(Paragraph("Частые проблемы", h1_style))

story.append(Paragraph("Ошибка: Invalid redirect_uri", h2_style))
story.append(Paragraph("Решение: Проверьте, что URI точно такой: https://ВАШ-ДОМЕН/api/auth/callback/google (без слеша в конце)", body_style))

story.append(Paragraph("Ошибка: NEXTAUTH_SECRET is required", h2_style))
story.append(Paragraph("Решение: Добавьте переменную NEXTAUTH_SECRET в Vercel → Settings → Environment Variables, затем Redeploy", body_style))

story.append(Paragraph("Кнопка входа не работает", h2_style))
story.append(Paragraph("Решение: Проверьте GOOGLE_CLIENT_ID и GOOGLE_CLIENT_SECRET в настройках Vercel. Откройте консоль браузера (F12) для просмотра ошибок.", body_style))

story.append(Paragraph("OpenAI API Error", h2_style))
story.append(Paragraph("Решение: Проверьте ключ на platform.openai.com/api-keys. Пополните баланс минимум на $5.", body_style))

# Final
story.append(Spacer(1, 40))
story.append(Paragraph("Поздравляем!", success_style))
story.append(Paragraph("Ваш проект работает на Vercel. Каждый пользователь может зайти через Google и добавить свой OpenAI API ключ.", body_style))

# Build PDF
doc.build(story)
print("PDF generated successfully!")
