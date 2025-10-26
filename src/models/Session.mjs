/**
 * Session Model - Mongoose Schema для управління сесіями
 * 
 * Функціонал:
 * - Збереження активних сесій користувачів
 * - Моніторинг безпеки та аналітика
 * - Управління пристроями та локаціями
 * - Автоматичне очищення застарілих сесій
 */

import mongoose from 'mongoose';

const { Schema } = mongoose;

/**
 * Схема для інформації про пристрій
 */
const DeviceSchema = new Schema({
  type: {
    type: String,
    enum: ['desktop', 'mobile', 'tablet', 'tv', 'other'],
    default: 'other'
  },
  os: {
    name: String,
    version: String
  },
  browser: {
    name: String,
    version: String
  },
  userAgent: {
    type: String,
    maxlength: [500, 'User Agent не може перевищувати 500 символів']
  },
  fingerprint: {
    type: String,
    description: 'Унікальний відбиток пристрою'
  },
  isTrusted: {
    type: Boolean,
    default: false,
    description: 'Чи є пристрій довіреним'
  }
}, { _id: false });

/**
 * Схема для геолокації
 */
const LocationSchema = new Schema({
  ip: {
    type: String,
    validate: {
      validator: function(v) {
        // Перевірка IPv4 та IPv6
        const ipv4Regex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
        const ipv6Regex = /^(?:[0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$/;
        return ipv4Regex.test(v) || ipv6Regex.test(v);
      },
      message: 'Невалідний IP адрес'
    }
  },
  country: String,
  region: String,
  city: String,
  timezone: String,
  coordinates: {
    lat: {
      type: Number,
      min: -90,
      max: 90
    },
    lng: {
      type: Number,
      min: -180,
      max: 180
    }
  },
  isp: String,
  proxy: {
    type: Boolean,
    default: false
  },
  vpn: {
    type: Boolean,
    default: false
  }
}, { _id: false });

/**
 * Схема для безпеки
 */
const SecuritySchema = new Schema({
  riskScore: {
    type: Number,
    min: 0,
    max: 100,
    default: 0,
    description: 'Оцінка ризику сесії (0-100)'
  },
  suspiciousActivity: [{
    type: {
      type: String,
      enum: ['multiple_logins', 'unusual_location', 'suspicious_device', 'failed_attempts']
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    details: String
  }],
  requiresTwoFactor: {
    type: Boolean,
    default: false
  },
  isBlocked: {
    type: Boolean,
    default: false
  },
  blockReason: String,
  loginAttempts: {
    failed: { type: Number, default: 0 },
    lastFailedAt: Date,
    lockUntil: Date
  }
}, { _id: false });

/**
 * Основна схема сесії
 */
const SessionSchema = new Schema({
  // Базова інформація
  sessionId: {
    type: String,
    required: [true, 'ID сесії є обов\'язковим'],
    unique: true,
    index: true
  },

  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'ID користувача є обов\'язковим'],
    index: true
  },

  // Статус сесії
  status: {
    type: String,
    enum: {
      values: ['active', 'expired', 'terminated', 'suspended'],
      message: 'Невалідний статус сесії'
    },
    default: 'active',
    index: true
  },

  // Часові мітки
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  },

  lastActiveAt: {
    type: Date,
    default: Date.now,
    index: true
  },

  expiresAt: {
    type: Date,
    required: true
  },

  terminatedAt: Date,

  // Тривалість та налаштування
  maxAge: {
    type: Number,
    default: 24 * 60 * 60 * 1000, // 24 години в мілісекундах
    description: 'Максимальна тривалість сесії в мілісекундах'
  },

  rememberMe: {
    type: Boolean,
    default: false,
    description: 'Чи потрібно запам\'ятати користувача'
  },

  isGuest: {
    type: Boolean,
    default: false,
    description: 'Чи є це гостьова сесія'
  },

  // Дані сесії
  data: {
    type: Schema.Types.Mixed,
    description: 'Дані сесії (корзина, налаштування тощо)'
  },

  // Пристрій та локація
  device: {
    type: DeviceSchema,
    default: () => ({})
  },

  location: {
    type: LocationSchema,
    default: () => ({})
  },

  // Безпека
  security: {
    type: SecuritySchema,
    default: () => ({})
  },

  // Аналітика активності
  activity: {
    pageViews: {
      type: Number,
      default: 0
    },
    actions: {
      type: Number,
      default: 0
    },
    timeSpent: {
      type: Number,
      default: 0,
      description: 'Час проведений на сайті в секундах'
    },
    routes: [{
      path: String,
      timestamp: Date,
      duration: Number
    }],
    interactions: [{
      type: String,
      element: String,
      timestamp: Date
    }]
  },

  // Метадані
  source: {
    type: String,
    enum: ['web', 'mobile_app', 'api', 'admin'],
    default: 'web'
  },

  version: {
    type: String,
    description: 'Версія клієнтського додатку'
  },

  notes: {
    type: String,
    maxlength: [500, 'Нотатки не можуть перевищувати 500 символів'],
    select: false
  }
}, {
  timestamps: true,
  toJSON: { 
    virtuals: true,
    transform: function(doc, ret) {
      delete ret.notes;
      delete ret.__v;
      return ret;
    }
  },
  toObject: { virtuals: true }
});

// ========================================
// ІНДЕКСИ
// ========================================

// Комбіновані індекси для оптимізації
SessionSchema.index({ userId: 1, status: 1 });
SessionSchema.index({ userId: 1, lastActiveAt: -1 });
SessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // TTL індекс
SessionSchema.index({ 'location.ip': 1 });
SessionSchema.index({ 'device.fingerprint': 1 });
SessionSchema.index({ createdAt: 1, status: 1 });

// ========================================
// VIRTUAL FIELDS
// ========================================

SessionSchema.virtual('isActive').get(function() {
  return this.status === 'active' && this.expiresAt > new Date();
});

SessionSchema.virtual('isExpired').get(function() {
  return this.expiresAt <= new Date();
});

SessionSchema.virtual('timeLeft').get(function() {
  if (this.isExpired) return 0;
  return Math.max(0, this.expiresAt.getTime() - Date.now());
});

SessionSchema.virtual('duration').get(function() {
  const end = this.terminatedAt || this.lastActiveAt || new Date();
  return end.getTime() - this.createdAt.getTime();
});

SessionSchema.virtual('deviceInfo').get(function() {
  const device = this.device;
  if (!device) return 'Unknown';
  
  const parts = [];
  if (device.browser?.name) parts.push(device.browser.name);
  if (device.os?.name) parts.push(`on ${device.os.name}`);
  if (device.type) parts.push(`(${device.type})`);
  
  return parts.join(' ') || 'Unknown';
});

SessionSchema.virtual('locationInfo').get(function() {
  const loc = this.location;
  if (!loc) return 'Unknown';
  
  const parts = [];
  if (loc.city) parts.push(loc.city);
  if (loc.region) parts.push(loc.region);
  if (loc.country) parts.push(loc.country);
  
  return parts.join(', ') || loc.ip || 'Unknown';
});

// ========================================
// MIDDLEWARE
// ========================================

// Встановлення expiresAt при створенні
SessionSchema.pre('save', function(next) {
  if (this.isNew && !this.expiresAt) {
    this.expiresAt = new Date(Date.now() + this.maxAge);
  }
  next();
});

// Оновлення lastActiveAt
SessionSchema.pre('save', function(next) {
  if (this.isModified('activity') || this.isModified('data')) {
    this.lastActiveAt = new Date();
  }
  next();
});

// Розрахунок ризик-скору
SessionSchema.pre('save', function(next) {
  if (this.isModified('location') || this.isModified('device') || this.isNew) {
    this.calculateRiskScore();
  }
  next();
});

// Логування створення та завершення сесій
SessionSchema.post('save', function(doc) {
  if (doc.isNew) {
    console.log(`New session created: ${doc.sessionId} for user ${doc.userId}`);
  }
});

SessionSchema.post('findOneAndUpdate', function(doc) {
  if (doc && doc.status === 'terminated') {
    console.log(`Session terminated: ${doc.sessionId}`);
  }
});

// ========================================
// INSTANCE METHODS
// ========================================

/**
 * Оновлення активності сесії
 */
SessionSchema.methods.updateActivity = function(pageView = false) {
  this.lastActiveAt = new Date();
  this.activity.actions += 1;
  
  if (pageView) {
    this.activity.pageViews += 1;
  }
  
  // Подовжуємо сесію якщо це не гостьова
  if (!this.isGuest && this.rememberMe) {
    this.expiresAt = new Date(Date.now() + this.maxAge);
  }
  
  return this.save();
};

/**
 * Розрахунок ризик-скору
 */
SessionSchema.methods.calculateRiskScore = function() {
  let score = 0;
  
  // Локація
  if (this.location?.proxy) score += 20;
  if (this.location?.vpn) score += 15;
  
  // Пристрій
  if (!this.device?.isTrusted) score += 10;
  
  // Підозрілі активності
  if (this.security?.suspiciousActivity?.length > 0) {
    score += this.security.suspiciousActivity.length * 10;
  }
  
  // Невдалі спроби
  if (this.security?.loginAttempts?.failed > 0) {
    score += this.security.loginAttempts.failed * 5;
  }
  
  this.security.riskScore = Math.min(100, score);
  
  // Блокування при високому ризику
  if (this.security.riskScore >= 80 && !this.security.isBlocked) {
    this.security.isBlocked = true;
    this.security.blockReason = 'High risk score';
    this.status = 'suspended';
  }
};

/**
 * Додавання підозрілої активності
 */
SessionSchema.methods.addSuspiciousActivity = function(type, details) {
  this.security.suspiciousActivity.push({
    type,
    details,
    timestamp: new Date()
  });
  
  this.calculateRiskScore();
  return this.save();
};

/**
 * Завершення сесії
 */
SessionSchema.methods.terminate = function(reason = 'user_logout') {
  this.status = 'terminated';
  this.terminatedAt = new Date();
  this.notes = `Terminated: ${reason}`;
  return this.save();
};

/**
 * Подовження сесії
 */
SessionSchema.methods.extend = function(additionalTime = null) {
  const extension = additionalTime || this.maxAge;
  this.expiresAt = new Date(Date.now() + extension);
  this.lastActiveAt = new Date();
  return this.save();
};

/**
 * Додавання маршруту
 */
SessionSchema.methods.addRoute = function(path, duration = 0) {
  this.activity.routes.push({
    path,
    timestamp: new Date(),
    duration
  });
  
  // Зберігаємо тільки останні 50 маршрутів
  if (this.activity.routes.length > 50) {
    this.activity.routes = this.activity.routes.slice(-50);
  }
  
  return this.updateActivity(true);
};

// ========================================
// STATIC METHODS
// ========================================

/**
 * Пошук активних сесій користувача
 */
SessionSchema.statics.findActiveSessions = function(userId) {
  return this.find({
    userId,
    status: 'active',
    expiresAt: { $gt: new Date() }
  }).sort({ lastActiveAt: -1 });
};

/**
 * Очищення застарілих сесій
 */
SessionSchema.statics.cleanup = async function() {
  const expiredSessions = await this.updateMany(
    {
      status: 'active',
      expiresAt: { $lte: new Date() }
    },
    {
      status: 'expired',
      terminatedAt: new Date()
    }
  );
  
  console.log(`Cleaned up ${expiredSessions.modifiedCount} expired sessions`);
  return expiredSessions;
};

/**
 * Завершення всіх сесій користувача
 */
SessionSchema.statics.terminateUserSessions = function(userId, reason = 'admin_action') {
  return this.updateMany(
    {
      userId,
      status: 'active'
    },
    {
      status: 'terminated',
      terminatedAt: new Date(),
      notes: `Mass termination: ${reason}`
    }
  );
};

/**
 * Пошук підозрілих сесій
 */
SessionSchema.statics.findSuspiciousSessions = function(threshold = 50) {
  return this.find({
    status: 'active',
    'security.riskScore': { $gte: threshold }
  }).populate('userId', 'name email');
};

/**
 * Статистика сесій
 */
SessionSchema.statics.getStats = async function(period = 'day') {
  const now = new Date();
  let startDate;
  
  switch (period) {
    case 'hour':
      startDate = new Date(now.getTime() - 60 * 60 * 1000);
      break;
    case 'day':
      startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
      break;
    case 'week':
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      break;
    case 'month':
      startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      break;
    default:
      startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  }
  
  const stats = await this.aggregate([
    {
      $match: {
        createdAt: { $gte: startDate }
      }
    },
    {
      $group: {
        _id: null,
        totalSessions: { $sum: 1 },
        activeSessions: {
          $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] }
        },
        uniqueUsers: { $addToSet: '$userId' },
        avgDuration: { $avg: '$activity.timeSpent' },
        totalPageViews: { $sum: '$activity.pageViews' },
        suspiciousSessions: {
          $sum: { $cond: [{ $gte: ['$security.riskScore', 50] }, 1, 0] }
        }
      }
    },
    {
      $project: {
        totalSessions: 1,
        activeSessions: 1,
        uniqueUsers: { $size: '$uniqueUsers' },
        avgDuration: { $round: ['$avgDuration', 2] },
        totalPageViews: 1,
        suspiciousSessions: 1
      }
    }
  ]);
  
  return stats[0] || {
    totalSessions: 0,
    activeSessions: 0,
    uniqueUsers: 0,
    avgDuration: 0,
    totalPageViews: 0,
    suspiciousSessions: 0
  };
};

/**
 * Аналітика за пристроями
 */
SessionSchema.statics.getDeviceStats = async function() {
  return this.aggregate([
    {
      $group: {
        _id: '$device.type',
        count: { $sum: 1 },
        uniqueUsers: { $addToSet: '$userId' }
      }
    },
    {
      $project: {
        deviceType: '$_id',
        count: 1,
        uniqueUsers: { $size: '$uniqueUsers' }
      }
    },
    {
      $sort: { count: -1 }
    }
  ]);
};

/**
 * Географічна статистика
 */
SessionSchema.statics.getLocationStats = async function() {
  return this.aggregate([
    {
      $group: {
        _id: {
          country: '$location.country',
          city: '$location.city'
        },
        count: { $sum: 1 },
        uniqueUsers: { $addToSet: '$userId' }
      }
    },
    {
      $project: {
        location: '$_id',
        count: 1,
        uniqueUsers: { $size: '$uniqueUsers' }
      }
    },
    {
      $sort: { count: -1 }
    },
    {
      $limit: 20
    }
  ]);
};

// ========================================
// EXPORT
// ========================================

const Session = mongoose.model('Session', SessionSchema);

export default Session;
export { SessionSchema, DeviceSchema, LocationSchema, SecuritySchema };