/**
 * User Model - Mongoose Schema для користувачів
 * 
 * Функціонал:
 * - Автентифікація та авторизація
 * - Профілі користувачів з налаштуваннями
 * - Ролі та дозволи
 * - Активація та деактивація акаунтів
 * - Метрики активності
 */

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

const { Schema } = mongoose;

/**
 * Схема для налаштувань користувача
 */
const PreferencesSchema = new Schema({
  theme: {
    type: String,
    enum: ['light', 'dark', 'auto'],
    default: 'light',
    description: 'Тема інтерфейсу користувача'
  },
  language: {
    type: String,
    enum: ['uk', 'en', 'ru'],
    default: 'uk',
    description: 'Мова інтерфейсу'
  },
  notifications: {
    email: { type: Boolean, default: true },
    push: { type: Boolean, default: false },
    sms: { type: Boolean, default: false }
  },
  timezone: {
    type: String,
    default: 'Europe/Kiev',
    description: 'Часовий пояс користувача'
  }
}, { _id: false });

/**
 * Схема для профілю користувача
 */
const ProfileSchema = new Schema({
  firstName: {
    type: String,
    trim: true,
    maxlength: [50, 'Ім\'я не може перевищувати 50 символів']
  },
  lastName: {
    type: String,
    trim: true,
    maxlength: [50, 'Прізвище не може перевищувати 50 символів']
  },
  avatar: {
    type: String,
    validate: {
      validator: function(v) {
        return !v || /^https?:\/\/.+\.(jpg|jpeg|png|gif|webp)$/i.test(v);
      },
      message: 'Аватар повинен бути валідним URL зображення'
    }
  },
  bio: {
    type: String,
    maxlength: [500, 'Біографія не може перевищувати 500 символів'],
    trim: true
  },
  dateOfBirth: {
    type: Date,
    validate: {
      validator: function(v) {
        return !v || v < new Date();
      },
      message: 'Дата народження не може бути в майбутньому'
    }
  },
  location: {
    city: String,
    country: String,
    coordinates: {
      lat: Number,
      lng: Number
    }
  }
}, { _id: false });

/**
 * Схема для метрик активності користувача
 */
const ActivitySchema = new Schema({
  lastLoginAt: {
    type: Date,
    description: 'Останній час входу в систему'
  },
  loginCount: {
    type: Number,
    default: 0,
    description: 'Кількість входів в систему'
  },
  lastActiveAt: {
    type: Date,
    description: 'Останній час активності'
  },
  sessionCount: {
    type: Number,
    default: 0,
    description: 'Загальна кількість сесій'
  }
}, { _id: false });

/**
 * Основна схема користувача
 */
const UserSchema = new Schema({
  // Основна інформація
  email: {
    type: String,
    required: [true, 'Email є обов\'язковим'],
    unique: true,
    lowercase: true,
    trim: true,
    validate: {
      validator: function(v) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
      },
      message: 'Невалідний формат email'
    },
    index: true
  },
  
  password: {
    type: String,
    required: [true, 'Пароль є обов\'язковим'],
    minlength: [6, 'Пароль повинен містити мінімум 6 символів'],
    select: false // Не включати пароль в запити за замовчуванням
  },

  // Особиста інформація
  name: {
    type: String,
    required: [true, 'Ім\'я є обов\'язковим'],
    trim: true,
    minlength: [2, 'Ім\'я повинно містити мінімум 2 символи'],
    maxlength: [100, 'Ім\'я не може перевищувати 100 символів']
  },

  age: {
    type: Number,
    min: [13, 'Вік повинен бути не менше 13 років'],
    max: [120, 'Вік не може перевищувати 120 років'],
    validate: {
      validator: Number.isInteger,
      message: 'Вік повинен бути цілим числом'
    }
  },

  phone: {
    type: String,
    validate: {
      validator: function(v) {
        return !v || /^\+?[1-9]\d{1,14}$/.test(v.replace(/[\s-()]/g, ''));
      },
      message: 'Невалідний формат номера телефону'
    },
    index: true
  },

  // Авторизація та ролі
  role: {
    type: String,
    enum: {
      values: ['user', 'admin', 'moderator', 'editor'],
      message: 'Невалідна роль користувача'
    },
    default: 'user',
    index: true
  },

  permissions: [{
    type: String,
    enum: ['read', 'write', 'delete', 'manage_users', 'manage_articles', 'manage_system']
  }],

  // Статус акаунту
  status: {
    type: String,
    enum: {
      values: ['active', 'inactive', 'banned', 'pending'],
      message: 'Невалідний статус користувача'
    },
    default: 'active',
    index: true
  },

  emailVerified: {
    type: Boolean,
    default: false,
    index: true
  },

  emailVerificationToken: {
    type: String,
    select: false
  },

  passwordResetToken: {
    type: String,
    select: false
  },

  passwordResetExpires: {
    type: Date,
    select: false
  },

  // Вкладені схеми
  profile: {
    type: ProfileSchema,
    default: () => ({})
  },

  preferences: {
    type: PreferencesSchema,
    default: () => ({})
  },

  activity: {
    type: ActivitySchema,
    default: () => ({})
  },

  // Метадані
  tags: [{
    type: String,
    maxlength: [20, 'Тег не може перевищувати 20 символів']
  }],

  notes: {
    type: String,
    maxlength: [1000, 'Нотатки не можуть перевищувати 1000 символів'],
    select: false
  }
}, {
  timestamps: true, // Автоматично додає createdAt і updatedAt
  toJSON: { 
    virtuals: true,
    transform: function(doc, ret) {
      delete ret.password;
      delete ret.emailVerificationToken;
      delete ret.passwordResetToken;
      delete ret.passwordResetExpires;
      delete ret.__v;
      return ret;
    }
  },
  toObject: { virtuals: true }
});

// ========================================
// ІНДЕКСИ
// ========================================

// Комбіновані індекси для оптимізації запитів
UserSchema.index({ email: 1, status: 1 });
UserSchema.index({ role: 1, status: 1 });
UserSchema.index({ createdAt: -1 });
UserSchema.index({ 'activity.lastActiveAt': -1 });

// Текстовий індекс для пошуку
UserSchema.index({
  name: 'text',
  email: 'text',
  'profile.firstName': 'text',
  'profile.lastName': 'text'
});

// ========================================
// VIRTUAL FIELDS (Віртуальні поля)
// ========================================

UserSchema.virtual('fullName').get(function() {
  if (this.profile?.firstName && this.profile?.lastName) {
    return `${this.profile.firstName} ${this.profile.lastName}`;
  }
  return this.name;
});

UserSchema.virtual('isAdmin').get(function() {
  return this.role === 'admin';
});

UserSchema.virtual('isActive').get(function() {
  return this.status === 'active';
});

UserSchema.virtual('profileCompletion').get(function() {
  let completion = 30; // Базові поля: email, name, password
  
  if (this.age) completion += 10;
  if (this.phone) completion += 10;
  if (this.profile?.firstName) completion += 10;
  if (this.profile?.lastName) completion += 10;
  if (this.profile?.avatar) completion += 10;
  if (this.profile?.bio) completion += 10;
  if (this.profile?.dateOfBirth) completion += 5;
  if (this.profile?.location?.city) completion += 5;
  
  return Math.min(completion, 100);
});

// ========================================
// MIDDLEWARE (Pre/Post hooks)
// ========================================

// Хешування паролю перед збереженням
UserSchema.pre('save', async function(next) {
  // Хешуємо пароль тільки якщо він змінювався
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Оновлення активності при збереженні
UserSchema.pre('save', function(next) {
  if (this.isNew) {
    this.activity.sessionCount = 1;
  }
  next();
});

// Логування змін користувача
UserSchema.post('save', function(doc) {
  console.log(`User saved: ${doc.email} (${doc._id})`);
});

UserSchema.post('findOneAndUpdate', function(doc) {
  if (doc) {
    console.log(`User updated: ${doc.email} (${doc._id})`);
  }
});

// ========================================
// INSTANCE METHODS (Методи екземпляру)
// ========================================

/**
 * Перевірка паролю
 */
UserSchema.methods.comparePassword = async function(candidatePassword) {
  if (!this.password) {
    throw new Error('Пароль не завантажено для порівняння');
  }
  return bcrypt.compare(candidatePassword, this.password);
};

/**
 * Оновлення активності користувача
 */
UserSchema.methods.updateActivity = function() {
  this.activity.lastActiveAt = new Date();
  this.activity.loginCount += 1;
  return this.save();
};

/**
 * Перевірка дозволів
 */
UserSchema.methods.hasPermission = function(permission) {
  if (this.role === 'admin') return true;
  return this.permissions.includes(permission);
};

/**
 * Генерація токену для скидання паролю
 */
UserSchema.methods.createPasswordResetToken = function() {
  const resetToken = crypto.randomBytes(32).toString('hex');
  
  this.passwordResetToken = crypto
    .createHash('sha256')
    .update(resetToken)
    .digest('hex');
    
  this.passwordResetExpires = Date.now() + 10 * 60 * 1000; // 10 хвилин
  
  return resetToken;
};

/**
 * Активація акаунту
 */
UserSchema.methods.activate = function() {
  this.status = 'active';
  this.emailVerified = true;
  this.emailVerificationToken = undefined;
  return this.save();
};

/**
 * Деактивація акаунту
 */
UserSchema.methods.deactivate = function(reason = 'User requested') {
  this.status = 'inactive';
  this.notes = `Deactivated: ${reason} at ${new Date().toISOString()}`;
  return this.save();
};

// ========================================
// STATIC METHODS (Статичні методи)
// ========================================

/**
 * Пошук користувача за email
 */
UserSchema.statics.findByEmail = function(email) {
  return this.findOne({ email: email.toLowerCase() });
};

/**
 * Пошук активних користувачів
 */
UserSchema.statics.findActive = function() {
  return this.find({ status: 'active' });
};

/**
 * Пошук адміністраторів
 */
UserSchema.statics.findAdmins = function() {
  return this.find({ role: 'admin', status: 'active' });
};

/**
 * Пошук за ролью
 */
UserSchema.statics.findByRole = function(role) {
  return this.find({ role, status: 'active' });
};

/**
 * Статистика користувачів
 */
UserSchema.statics.getStats = async function() {
  const stats = await this.aggregate([
    {
      $group: {
        _id: null,
        totalUsers: { $sum: 1 },
        activeUsers: { $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] } },
        adminUsers: { $sum: { $cond: [{ $eq: ['$role', 'admin'] }, 1, 0] } },
        verifiedUsers: { $sum: { $cond: ['$emailVerified', 1, 0] } }
      }
    }
  ]);
  
  return stats[0] || {
    totalUsers: 0,
    activeUsers: 0,
    adminUsers: 0,
    verifiedUsers: 0
  };
};

/**
 * Пошук користувачів з повним текстовим пошуком
 */
UserSchema.statics.search = function(query, options = {}) {
  const {
    limit = 20,
    skip = 0,
    role = null,
    status = 'active'
  } = options;

  const searchQuery = {
    $text: { $search: query },
    status
  };

  if (role) {
    searchQuery.role = role;
  }

  return this.find(searchQuery, { score: { $meta: 'textScore' } })
    .sort({ score: { $meta: 'textScore' } })
    .limit(limit)
    .skip(skip);
};

// ========================================
// EXPORT
// ========================================

const User = mongoose.model('User', UserSchema);

export default User;
export { UserSchema, PreferencesSchema, ProfileSchema, ActivitySchema };