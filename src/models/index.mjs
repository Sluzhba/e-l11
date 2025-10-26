/**
 * Models Index - Централізований експорт всіх Mongoose моделей
 * 
 * Цей файл об'єднує всі моделі проекту для зручного імпорту.
 * Використовуйте цей файл для імпорту моделей у інших частинах додатку.
 * 
 * @example
 * import { User, Article, Session } from '../models/index.mjs';
 * 
 * @example
 * import Models from '../models/index.mjs';
 * const user = new Models.User({ ... });
 */

// Імпорт всіх моделей
import User, { 
  UserSchema, 
  PreferencesSchema, 
  ProfileSchema, 
  ActivitySchema 
} from './User.mjs';

import Article, { 
  ArticleSchema, 
  SEOSchema, 
  AnalyticsSchema, 
  MediaSchema, 
  CommentSchema 
} from './Article.mjs';

import Session, { 
  SessionSchema, 
  DeviceSchema, 
  LocationSchema, 
  SecuritySchema 
} from './Session.mjs';

// ========================================
// ТИПИ МОДЕЛЕЙ
// ========================================

/**
 * Об'єкт з усіма моделями для зручного доступу
 */
const Models = {
  User,
  Article,
  Session
};

/**
 * Об'єкт з усіма схемами для повторного використання
 */
const Schemas = {
  User: UserSchema,
  Article: ArticleSchema,
  Session: SessionSchema,
  
  // Вкладені схеми User
  Preferences: PreferencesSchema,
  Profile: ProfileSchema,
  Activity: ActivitySchema,
  
  // Вкладені схеми Article
  SEO: SEOSchema,
  Analytics: AnalyticsSchema,
  Media: MediaSchema,
  Comment: CommentSchema,
  
  // Вкладені схеми Session
  Device: DeviceSchema,
  Location: LocationSchema,
  Security: SecuritySchema
};

// ========================================
// УТИЛІТАРНІ ФУНКЦІЇ
// ========================================

/**
 * Отримати всі назви моделей
 */
const getModelNames = () => Object.keys(Models);

/**
 * Отримати всі назви схем
 */
const getSchemaNames = () => Object.keys(Schemas);

/**
 * Перевірити чи існує модель
 */
const hasModel = (modelName) => modelName in Models;

/**
 * Перевірити чи існує схема
 */
const hasSchema = (schemaName) => schemaName in Schemas;

/**
 * Отримати модель за назвою
 */
const getModel = (modelName) => {
  if (!hasModel(modelName)) {
    throw new Error(`Model "${modelName}" does not exist`);
  }
  return Models[modelName];
};

/**
 * Отримати схему за назвою
 */
const getSchema = (schemaName) => {
  if (!hasSchema(schemaName)) {
    throw new Error(`Schema "${schemaName}" does not exist`);
  }
  return Schemas[schemaName];
};

// ========================================
// СТАТИСТИКА ТА АНАЛІТИКА
// ========================================

/**
 * Отримати загальну статистику по всіх моделях
 */
const getAllStats = async () => {
  try {
    const [userStats, articleStats, sessionStats] = await Promise.all([
      User.getStats(),
      Article.getStats(),
      Session.getStats()
    ]);

    return {
      users: userStats,
      articles: articleStats,
      sessions: sessionStats,
      timestamp: new Date()
    };
  } catch (error) {
    console.error('Error getting all stats:', error);
    throw error;
  }
};

/**
 * Очищення застарілих даних у всіх моделях
 */
const cleanupAllModels = async () => {
  try {
    console.log('Starting cleanup of all models...');
    
    // Очищення застарілих сесій
    const sessionCleanup = await Session.cleanup();
    
    // Можна додати очищення інших моделей
    // const articleCleanup = await Article.cleanup();
    
    console.log('Cleanup completed successfully');
    
    return {
      sessions: sessionCleanup,
      timestamp: new Date()
    };
  } catch (error) {
    console.error('Error during cleanup:', error);
    throw error;
  }
};

/**
 * Створення індексів для всіх моделей
 */
const createAllIndexes = async () => {
  try {
    console.log('Creating indexes for all models...');
    
    await Promise.all([
      User.createIndexes(),
      Article.createIndexes(),
      Session.createIndexes()
    ]);
    
    console.log('All indexes created successfully');
  } catch (error) {
    console.error('Error creating indexes:', error);
    throw error;
  }
};

// ========================================
// ВАЛІДАЦІЯ ДАНИХ
// ========================================

/**
 * Валідація об'єкта користувача
 */
const validateUserData = (userData) => {
  const user = new User(userData);
  return user.validateSync();
};

/**
 * Валідація об'єкта статті
 */
const validateArticleData = (articleData) => {
  const article = new Article(articleData);
  return article.validateSync();
};

/**
 * Валідація об'єкта сесії
 */
const validateSessionData = (sessionData) => {
  const session = new Session(sessionData);
  return session.validateSync();
};

// ========================================
// КОНСТАНТИ ТА ЕНУМИ
// ========================================

/**
 * Константи для користувачів
 */
const USER_CONSTANTS = {
  ROLES: ['user', 'admin', 'moderator', 'editor'],
  STATUSES: ['active', 'inactive', 'banned', 'pending'],
  PERMISSIONS: ['read', 'write', 'delete', 'manage_users', 'manage_articles', 'manage_system'],
  THEMES: ['light', 'dark', 'auto'],
  LANGUAGES: ['uk', 'en', 'ru']
};

/**
 * Константи для статей
 */
const ARTICLE_CONSTANTS = {
  STATUSES: ['draft', 'review', 'approved', 'published', 'archived', 'rejected'],
  CATEGORIES: [
    'technology', 'science', 'business', 'health', 'education',
    'entertainment', 'sports', 'politics', 'travel', 'lifestyle',
    'food', 'fashion', 'automotive', 'real-estate', 'finance'
  ],
  VISIBILITY: ['public', 'private', 'password', 'members'],
  FORMATS: ['article', 'tutorial', 'news', 'review', 'interview', 'opinion'],
  DIFFICULTY: ['beginner', 'intermediate', 'advanced'],
  TEMPLATES: ['default', 'minimal', 'magazine', 'news', 'tutorial']
};

/**
 * Константи для сесій
 */
const SESSION_CONSTANTS = {
  STATUSES: ['active', 'expired', 'terminated', 'suspended'],
  DEVICE_TYPES: ['desktop', 'mobile', 'tablet', 'tv', 'other'],
  SOURCES: ['web', 'mobile_app', 'api', 'admin'],
  SUSPICIOUS_ACTIVITIES: ['multiple_logins', 'unusual_location', 'suspicious_device', 'failed_attempts']
};

// ========================================
// ЕКСПОРТ
// ========================================

// Експорт моделей окремо для зручності
export { User, Article, Session };

// Експорт схем
export { 
  UserSchema, PreferencesSchema, ProfileSchema, ActivitySchema,
  ArticleSchema, SEOSchema, AnalyticsSchema, MediaSchema, CommentSchema,
  SessionSchema, DeviceSchema, LocationSchema, SecuritySchema
};

// Експорт утилітарних функцій
export {
  Models,
  Schemas,
  getModelNames,
  getSchemaNames,
  hasModel,
  hasSchema,
  getModel,
  getSchema,
  getAllStats,
  cleanupAllModels,
  createAllIndexes,
  validateUserData,
  validateArticleData,
  validateSessionData
};

// Експорт констант
export {
  USER_CONSTANTS,
  ARTICLE_CONSTANTS,
  SESSION_CONSTANTS
};

// Експорт за замовчуванням (об'єкт з усіма моделями)
export default Models;