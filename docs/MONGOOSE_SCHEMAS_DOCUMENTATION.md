# 📚 Документація Mongoose Схем

## 🎯 Огляд

Цей документ описує всі Mongoose схеми та моделі, використовувані в проекті. Кожна модель має детальні поля, валідацію, індекси та методи.

---

## 🧑‍💼 User Model - Модель Користувача

### 📋 Основні поля

| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| `email` | String | ✅ | Email адреса (унікальний, lowercase) |
| `password` | String | ✅ | Хешований пароль (мін. 6 символів) |
| `name` | String | ✅ | Повне ім'я (2-100 символів) |
| `age` | Number | ❌ | Вік (13-120 років) |
| `phone` | String | ❌ | Номер телефону (з валідацією) |
| `role` | String | ❌ | Роль: `user`, `admin`, `moderator`, `editor` |
| `permissions` | [String] | ❌ | Масив дозволів |
| `status` | String | ❌ | Статус: `active`, `inactive`, `banned`, `pending` |
| `emailVerified` | Boolean | ❌ | Чи підтверджений email |

### 👤 Профіль користувача (profile)

| Поле | Тип | Опис |
|------|-----|-----|
| `firstName` | String | Ім'я (до 50 символів) |
| `lastName` | String | Прізвище (до 50 символів) |
| `avatar` | String | URL аватара (валідується) |
| `bio` | String | Біографія (до 500 символів) |
| `dateOfBirth` | Date | Дата народження |
| `location.city` | String | Місто |
| `location.country` | String | Країна |
| `location.coordinates` | Object | GPS координати {lat, lng} |

### ⚙️ Налаштування (preferences)

| Поле | Тип | За замовчуванням | Опис |
|------|-----|------------------|-----|
| `theme` | String | `'light'` | Тема: `light`, `dark`, `auto` |
| `language` | String | `'uk'` | Мова: `uk`, `en`, `ru` |
| `notifications.email` | Boolean | `true` | Email сповіщення |
| `notifications.push` | Boolean | `false` | Push сповіщення |
| `notifications.sms` | Boolean | `false` | SMS сповіщення |
| `timezone` | String | `'Europe/Kiev'` | Часовий пояс |

### 📊 Активність (activity)

| Поле | Тип | Опис |
|------|-----|-----|
| `lastLoginAt` | Date | Останній вхід |
| `loginCount` | Number | Кількість входів |
| `lastActiveAt` | Date | Остання активність |
| `sessionCount` | Number | Кількість сесій |

### 🔐 Валідація

- **Email**: Перевірка формату та унікальності
- **Пароль**: Мінімум 6 символів, автоматичне хешування
- **Телефон**: Валідація міжнародного формату
- **Вік**: Діапазон 13-120 років
- **Avatar**: Валідація URL зображення

### 📈 Індекси

- `email` (унікальний)
- `{ email: 1, status: 1 }` (комбінований)
- `{ role: 1, status: 1 }` (комбінований)
- Текстовий індекс для пошуку: `name`, `email`, `profile.firstName`, `profile.lastName`

### 🛠️ Методи екземпляру

- `comparePassword(candidatePassword)` - Перевірка паролю
- `updateActivity()` - Оновлення активності
- `hasPermission(permission)` - Перевірка дозволів
- `activate()` - Активація акаунту
- `deactivate(reason)` - Деактивація акаунту

### 🎯 Статичні методи

- `findByEmail(email)` - Пошук за email
- `findActive()` - Активні користувачі
- `findByRole(role)` - Пошук за роллю
- `getStats()` - Статистика користувачів
- `search(query, options)` - Текстовий пошук

---

## 📰 Article Model - Модель Статті

### 📋 Основні поля

| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| `title` | String | ✅ | Заголовок (5-200 символів) |
| `slug` | String | ❌ | URL-friendly назва (автогенерується) |
| `content` | String | ✅ | Контент статті (мін. 10 символів) |
| `excerpt` | String | ❌ | Короткий опис (до 300 символів) |
| `category` | String | ✅ | Категорія з переліку |
| `subcategory` | String | ❌ | Підкатегорія |
| `tags` | [String] | ❌ | Теги (до 10 шт., 2-30 символів кожен) |
| `author` | ObjectId | ✅ | Посилання на користувача |
| `coAuthors` | [ObjectId] | ❌ | Співавтори |

### 📊 Статуси та публікація

| Поле | Тип | За замовчуванням | Опис |
|------|-----|------------------|-----|
| `status` | String | `'draft'` | `draft`, `review`, `approved`, `published`, `archived`, `rejected` |
| `visibility` | String | `'public'` | `public`, `private`, `password`, `members` |
| `featured` | Boolean | `false` | Рекомендована стаття |
| `priority` | Number | `5` | Пріоритет відображення (1-10) |
| `publishedAt` | Date | ❌ | Дата публікації |
| `scheduledAt` | Date | ❌ | Запланована публікація |
| `expiresAt` | Date | ❌ | Дата закінчення актуальності |

### 📝 Метадані контенту

| Поле | Тип | Опис |
|------|-----|-----|
| `metadata.wordCount` | Number | Кількість слів (автообчислення) |
| `metadata.readTime` | Number | Час читання в хвилинах |
| `metadata.language` | String | Мова: `uk`, `en`, `ru` |
| `metadata.difficulty` | String | Складність: `beginner`, `intermediate`, `advanced` |
| `metadata.format` | String | Формат: `article`, `tutorial`, `news`, `review`, `interview`, `opinion` |

### 🎨 Медіа файли

| Поле | Тип | Опис |
|------|-----|-----|
| `featuredImage` | Object | Головне зображення |
| `gallery` | [Object] | Галерея зображень |
| `attachments` | [Object] | Прикріплені файли |

**Структура медіа об'єкту:**
- `type`: `image`, `video`, `audio`, `document`
- `url`: Посилання на файл
- `alt`: Альтернативний текст
- `caption`: Підпис
- `size`, `width`, `height`, `format`

### 🔍 SEO оптимізація

| Поле | Тип | Опис |
|------|-----|-----|
| `seo.metaTitle` | String | Мета-заголовок (до 60 символів) |
| `seo.metaDescription` | String | Мета-опис (до 160 символів) |
| `seo.keywords` | [String] | Ключові слова |
| `seo.canonicalUrl` | String | Канонічне посилання |
| `seo.ogImage` | String | Open Graph зображення |
| `seo.noIndex` | Boolean | Заборонити індексацію |

### 📊 Аналітика

| Поле | Тип | Опис |
|------|-----|-----|
| `analytics.views.total` | Number | Загальні перегляди |
| `analytics.views.unique` | Number | Унікальні перегляди |
| `analytics.shares.total` | Number | Загальні репости |
| `analytics.engagement.likes` | Number | Лайки |
| `analytics.engagement.comments` | Number | Коментарі |
| `analytics.popularityScore` | Number | Рейтинг популярності |

### 💬 Коментарі

| Поле | Тип | Опис |
|------|-----|-----|
| `comments[].author` | ObjectId | Автор коментаря |
| `comments[].content` | String | Текст коментаря |
| `comments[].isApproved` | Boolean | Чи схвалений |
| `comments[].parentComment` | ObjectId | Батьківський коментар |
| `comments[].likes` | Number | Лайки коментаря |

### ⭐ Рейтинги

| Поле | Тип | Опис |
|------|-----|-----|
| `rating.average` | Number | Середній рейтинг (0-5) |
| `rating.count` | Number | Кількість оцінок |
| `rating.distribution` | Object | Розподіл оцінок {5: 10, 4: 5...} |

### 📈 Індекси

- `{ status: 1, publishedAt: -1 }`
- `{ category: 1, status: 1, publishedAt: -1 }`
- `{ featured: 1, publishedAt: -1 }`
- `{ tags: 1, status: 1 }`
- Текстовий індекс: `title`, `content`, `excerpt`, `tags`

### 🛠️ Методи екземпляру

- `publish()` - Публікація статті
- `archive()` - Архівування
- `incrementViews(isUnique)` - Додавання перегляду
- `like()` - Додавання лайку
- `addComment(commentData)` - Додавання коментаря
- `canAccess(user)` - Перевірка доступу

### 🎯 Статичні методи

- `findPublished(options)` - Опубліковані статті
- `findByCategory(category)` - За категорією
- `findPopular(period, limit)` - Популярні статті
- `findByAuthor(authorId)` - За автором
- `search(query, options)` - Текстовий пошук
- `getStats()` - Статистика статей

---

## 🔒 Session Model - Модель Сесії

### 📋 Основні поля

| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| `sessionId` | String | ✅ | Унікальний ID сесії |
| `userId` | ObjectId | ✅ | Посилання на користувача |
| `status` | String | ❌ | `active`, `expired`, `terminated`, `suspended` |
| `createdAt` | Date | ❌ | Час створення |
| `lastActiveAt` | Date | ❌ | Остання активність |
| `expiresAt` | Date | ✅ | Час закінчення |
| `maxAge` | Number | ❌ | Тривалість в мс (24 години) |

### 📱 Інформація про пристрій

| Поле | Тип | Опис |
|------|-----|-----|
| `device.type` | String | `desktop`, `mobile`, `tablet`, `tv`, `other` |
| `device.os.name` | String | Назва ОС |
| `device.os.version` | String | Версія ОС |
| `device.browser.name` | String | Назва браузера |
| `device.browser.version` | String | Версія браузера |
| `device.userAgent` | String | User Agent строка |
| `device.fingerprint` | String | Відбиток пристрою |
| `device.isTrusted` | Boolean | Довірений пристрій |

### 🌍 Геолокація

| Поле | Тип | Опис |
|------|-----|-----|
| `location.ip` | String | IP адреса (IPv4/IPv6) |
| `location.country` | String | Країна |
| `location.region` | String | Регіон |
| `location.city` | String | Місто |
| `location.timezone` | String | Часовий пояс |
| `location.coordinates` | Object | GPS {lat, lng} |
| `location.isp` | String | Інтернет провайдер |
| `location.proxy` | Boolean | Використання проксі |
| `location.vpn` | Boolean | Використання VPN |

### 🔐 Безпека

| Поле | Тип | Опис |
|------|-----|-----|
| `security.riskScore` | Number | Оцінка ризику (0-100) |
| `security.suspiciousActivity` | Array | Підозрілі активності |
| `security.requiresTwoFactor` | Boolean | Потрібна 2FA |
| `security.isBlocked` | Boolean | Заблокована сесія |
| `security.blockReason` | String | Причина блокування |
| `security.loginAttempts` | Object | Спроби входу |

### 📊 Аналітика активності

| Поле | Тип | Опис |
|------|-----|-----|
| `activity.pageViews` | Number | Переглянуті сторінки |
| `activity.actions` | Number | Виконані дії |
| `activity.timeSpent` | Number | Час на сайті (секунди) |
| `activity.routes` | Array | Відвідані маршрути |
| `activity.interactions` | Array | Взаємодії з елементами |

### 📈 Індекси

- `sessionId` (унікальний)
- `{ userId: 1, status: 1 }`
- `{ expiresAt: 1 }` (TTL - автоматичне видалення)
- `{ 'location.ip': 1 }`
- `{ 'device.fingerprint': 1 }`

### 🛠️ Методи екземпляру

- `updateActivity(pageView)` - Оновлення активності
- `calculateRiskScore()` - Розрахунок ризику
- `addSuspiciousActivity(type, details)` - Додавання підозрілої активності
- `terminate(reason)` - Завершення сесії
- `extend(additionalTime)` - Подовження сесії
- `addRoute(path, duration)` - Додавання маршруту

### 🎯 Статичні методи

- `findActiveSessions(userId)` - Активні сесії користувача
- `cleanup()` - Очищення застарілих сесій
- `terminateUserSessions(userId, reason)` - Завершення всіх сесій користувача
- `findSuspiciousSessions(threshold)` - Підозрілі сесії
- `getStats(period)` - Статистика сесій
- `getDeviceStats()` - Статистика пристроїв
- `getLocationStats()` - Географічна статистика

---

## 🚀 Використання

### Імпорт моделей

```javascript
// Імпорт окремих моделей
import { User, Article, Session } from './models/index.mjs';

// Імпорт всіх моделей
import Models from './models/index.mjs';

// Імпорт схем для повторного використання
import { UserSchema, ArticleSchema } from './models/index.mjs';
```

### Приклади використання

#### Створення користувача

```javascript
const newUser = new User({
  email: 'user@example.com',
  password: 'securePassword',
  name: 'Іван Петренко',
  age: 25,
  role: 'user'
});

await newUser.save();
```

#### Створення статті

```javascript
const article = new Article({
  title: 'Як налаштувати Mongoose',
  content: 'Детальний посібник...',
  category: 'technology',
  tags: ['mongoose', 'mongodb', 'nodejs'],
  author: userId,
  status: 'published'
});

await article.save();
```

#### Управління сесіями

```javascript
const session = new Session({
  sessionId: 'unique-session-id',
  userId: userId,
  device: {
    type: 'desktop',
    browser: { name: 'Chrome', version: '91.0' }
  },
  location: {
    ip: '192.168.1.1',
    country: 'Ukraine',
    city: 'Kyiv'
  }
});

await session.save();
```

---

## ⚡ Оптимізація та Продуктивність

### Індексація
- Всі моделі мають оптимізовані індекси для часто використовуваних запитів
- Комбіновані індекси для складних фільтрів
- Текстові індекси для повнотекстового пошуку
- TTL індекси для автоматичного очищення

### Валідація
- Комплексна валідація на рівні схеми
- Кастомні валідатори для специфічних правил
- Автоматична валідація перед збереженням

### Middleware
- Pre/post hooks для автоматичного оброблення даних
- Автоматичне хешування паролів
- Розрахунок метаданих контенту
- Логування змін

### Віртуальні поля
- Розраховані поля без збереження в БД
- Покращена читабельність коду
- Зменшення дублювання логіки

---

## 🔧 Конфігурація БД

Система використовує покращену конфігурацію підключення до MongoDB через `DatabaseManager`:

- Автоматичне перепідключення
- Моніторинг з'єднання
- Graceful shutdown
- Пул з'єднань
- Детальне логування

Для налаштування використовуйте змінні середовища:

```bash
MONGODB_URI=your_mongodb_connection_string
MONGODB_DB_NAME=your_database_name
NODE_ENV=production|development|test
MONGODB_LOGGING=true|false
MONGODB_DEBUG=true|false
```

---

## 📝 Примітки

1. **Безпека**: Паролі автоматично хешуються, чутливі дані не включаються в JSON відповіді
2. **Валідація**: Всі поля мають відповідну валідацію з зрозумілими повідомленнями про помилки
3. **Індекси**: Створюються автоматично при підключенні до БД (у development режимі)
4. **Очищення**: Застарілі сесії автоматично видаляються через TTL індекси
5. **Логування**: Всі зміни логуються для моніторингу та налагодження

---

*Створено для проекту Express.js з Passport.js та MongoDB Atlas*