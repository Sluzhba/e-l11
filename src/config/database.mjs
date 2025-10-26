/**
 * Database Configuration - Налаштування підключення до MongoDB
 * 
 * Цей файл керує підключенням до MongoDB Atlas з покращеними налаштуваннями:
 * - Автоматичне перепідключення
 * - Моніторинг з'єднання
 * - Graceful shutdown
 * - Налаштування пулу з'єднань
 * - Логування та аналітика
 */

import mongoose from 'mongoose';
import chalk from 'chalk';

// ========================================
// КОНСТАНТИ КОНФІГУРАЦІЇ
// ========================================

/**
 * Налаштування MongoDB за замовчуванням
 */
const DEFAULT_CONFIG = {
  // З'єднання
  maxPoolSize: 10,          // Максимальна кількість з'єднань у пулі
  serverSelectionTimeoutMS: 5000,  // Таймаут вибору сервера
  socketTimeoutMS: 45000,   // Таймаут сокету
  
  // Retry логіка
  retryWrites: true,
  retryReads: true,
  
  // Heartbeat
  heartbeatFrequencyMS: 10000,
  
  // Додаткові налаштування
  family: 4 // Використовувати IPv4
};

/**
 * Стани підключення
 */
const CONNECTION_STATES = {
  0: 'Disconnected',
  1: 'Connected',
  2: 'Connecting',
  3: 'Disconnecting',
  99: 'Uninitialized'
};

// ========================================
// КОНФІГУРАЦІЯ СЕРЕДОВИЩА
// ========================================

/**
 * Отримання конфігурації з змінних середовища
 */
const getEnvironmentConfig = () => {
  const config = {
    uri: process.env.MONGODB_URI || 'mongodb+srv://sluzhba87_db_user:QAFOKrvkECgW9C6G@test.o8se3fy.mongodb.net/?retryWrites=true&w=majority&appName=Test',
    dbName: process.env.MONGODB_DB_NAME || 'e-l11-app',
    
    // Режими підключення
    isProduction: process.env.NODE_ENV === 'production',
    isDevelopment: process.env.NODE_ENV === 'development',
    isTest: process.env.NODE_ENV === 'test',
    
    // Додаткові параметри
    enableLogging: process.env.MONGODB_LOGGING !== 'false',
    enableDebug: process.env.MONGODB_DEBUG === 'true',
    autoIndex: process.env.MONGODB_AUTO_INDEX !== 'false'
  };
  
  // Налаштування для різних середовищ
  if (config.isProduction) {
    config.maxPoolSize = 20;
    config.loggerLevel = 'warn';
  } else if (config.isTest) {
    config.maxPoolSize = 5;
    config.loggerLevel = 'error';
    config.enableLogging = false;
  }
  
  return config;
};

// ========================================
// КЛАС УПРАВЛІННЯ БАЗОЮ ДАНИХ
// ========================================

class DatabaseManager {
  constructor() {
    this.isConnected = false;
    this.isConnecting = false;
    this.connectionAttempts = 0;
    this.lastError = null;
    this.stats = {
      connectTime: null,
      totalConnections: 0,
      errors: 0,
      reconnections: 0
    };
    
    this.config = getEnvironmentConfig();
    this.setupLogging();
    this.setupEventListeners();
  }

  /**
   * Налаштування логування Mongoose
   */
  setupLogging() {
    if (this.config.enableLogging) {
      mongoose.set('debug', this.config.enableDebug);
      
      if (this.config.enableDebug) {
        mongoose.set('debug', (collectionName, method, query, doc) => {
          console.log(chalk.cyan('[MongoDB Debug]'), {
            collection: collectionName,
            method,
            query: JSON.stringify(query),
            doc: doc ? JSON.stringify(doc) : undefined
          });
        });
      }
    }
  }

  /**
   * Налаштування слухачів подій
   */
  setupEventListeners() {
    // Успішне підключення
    mongoose.connection.on('connected', () => {
      this.isConnected = true;
      this.isConnecting = false;
      this.stats.connectTime = new Date();
      this.stats.totalConnections++;
      
      console.log(chalk.green('✅ Successfully connected to MongoDB Atlas'));
      console.log(chalk.gray(`   Database: ${this.config.dbName}`));
      console.log(chalk.gray(`   Connection state: ${CONNECTION_STATES[mongoose.connection.readyState]}`));
    });

    // Помилка підключення
    mongoose.connection.on('error', (error) => {
      this.isConnected = false;
      this.isConnecting = false;
      this.lastError = error;
      this.stats.errors++;
      
      console.error(chalk.red('❌ MongoDB connection error:'), error.message);
      
      // Логування детальної інформації про помилку
      if (this.config.enableDebug) {
        console.error(chalk.red('[MongoDB Error Details]'), {
          name: error.name,
          code: error.code,
          codeName: error.codeName,
          connection: mongoose.connection.readyState
        });
      }
    });

    // Відключення
    mongoose.connection.on('disconnected', () => {
      this.isConnected = false;
      console.log(chalk.yellow('⚠️  Disconnected from MongoDB'));
    });

    // Перепідключення
    mongoose.connection.on('reconnected', () => {
      this.isConnected = true;
      this.stats.reconnections++;
      console.log(chalk.green('🔄 Reconnected to MongoDB Atlas'));
    });

    // Закриття з'єднання
    mongoose.connection.on('close', () => {
      this.isConnected = false;
      console.log(chalk.blue('🔒 MongoDB connection closed'));
    });

    // Збої реплікації
    mongoose.connection.on('fullsetup', () => {
      console.log(chalk.green('📊 MongoDB replica set fully connected'));
    });

    // Зміна стану з'єднання
    mongoose.connection.on('all', () => {
      console.log(chalk.blue('🔄 All MongoDB connections established'));
    });
  }

  /**
   * Підключення до бази даних
   */
  async connect() {
    if (this.isConnected) {
      console.log(chalk.yellow('⚠️  Already connected to MongoDB'));
      return;
    }

    if (this.isConnecting) {
      console.log(chalk.yellow('⚠️  Connection already in progress'));
      return;
    }

    try {
      this.isConnecting = true;
      this.connectionAttempts++;

      console.log(chalk.blue('🔌 Connecting to MongoDB Atlas...'));
      console.log(chalk.gray(`   Attempt: ${this.connectionAttempts}`));
      console.log(chalk.gray(`   Environment: ${process.env.NODE_ENV || 'development'}`));

      // Об'єднання конфігурації
      const connectionOptions = {
        ...DEFAULT_CONFIG,
        dbName: this.config.dbName,
        autoIndex: this.config.autoIndex
      };

      // Підключення
      await mongoose.connect(this.config.uri, connectionOptions);

      // Створення індексів (якщо увімкнено)
      if (this.config.autoIndex && !this.config.isProduction) {
        console.log(chalk.blue('📋 Creating database indexes...'));
        await this.createIndexes();
      }

    } catch (error) {
      this.isConnecting = false;
      this.lastError = error;
      this.stats.errors++;
      
      console.error(chalk.red('❌ Failed to connect to MongoDB Atlas:'));
      console.error(chalk.red(`   Error: ${error.message}`));
      
      // Повторна спроба підключення (якщо не тестовий режим)
      if (!this.config.isTest && this.connectionAttempts < 3) {
        console.log(chalk.yellow(`🔄 Retrying connection in 5 seconds... (${this.connectionAttempts}/3)`));
        setTimeout(() => this.connect(), 5000);
      } else {
        throw error;
      }
    }
  }

  /**
   * Відключення від бази даних
   */
  async disconnect() {
    if (!this.isConnected && !this.isConnecting) {
      console.log(chalk.yellow('⚠️  Not connected to MongoDB'));
      return;
    }

    try {
      console.log(chalk.blue('🔌 Disconnecting from MongoDB...'));
      await mongoose.connection.close();
      console.log(chalk.green('✅ Successfully disconnected from MongoDB'));
    } catch (error) {
      console.error(chalk.red('❌ Error disconnecting from MongoDB:'), error.message);
      throw error;
    }
  }

  /**
   * Перепідключення до бази даних
   */
  async reconnect() {
    console.log(chalk.blue('🔄 Reconnecting to MongoDB...'));
    await this.disconnect();
    await this.connect();
  }

  /**
   * Створення індексів для всіх моделей
   */
  async createIndexes() {
    try {
      // Імпортуємо функцію створення індексів з моделей
      const { createAllIndexes } = await import('../models/index.mjs');
      await createAllIndexes();
      console.log(chalk.green('✅ Database indexes created successfully'));
    } catch (error) {
      console.error(chalk.red('❌ Error creating indexes:'), error.message);
      // Не викидаємо помилку, щоб не зупинити запуск
    }
  }

  /**
   * Перевірка стану з'єднання
   */
  getConnectionStatus() {
    return {
      isConnected: this.isConnected,
      isConnecting: this.isConnecting,
      state: CONNECTION_STATES[mongoose.connection.readyState],
      stateCode: mongoose.connection.readyState,
      host: mongoose.connection.host,
      port: mongoose.connection.port,
      name: mongoose.connection.name,
      readyState: mongoose.connection.readyState,
      connectionAttempts: this.connectionAttempts,
      lastError: this.lastError,
      stats: this.stats
    };
  }

  /**
   * Отримання статистики бази даних
   */
  async getDatabaseStats() {
    if (!this.isConnected) {
      throw new Error('Not connected to database');
    }

    try {
      const admin = mongoose.connection.db.admin();
      const stats = await admin.serverStatus();
      
      return {
        server: {
          version: stats.version,
          uptime: stats.uptime,
          host: stats.host
        },
        connections: stats.connections,
        memory: stats.mem,
        network: stats.network,
        opcounters: stats.opcounters,
        timestamp: new Date()
      };
    } catch (error) {
      console.error(chalk.red('❌ Error getting database stats:'), error.message);
      throw error;
    }
  }

  /**
   * Graceful shutdown
   */
  async gracefulShutdown(signal = 'SIGTERM') {
    console.log(chalk.yellow(`📱 Received ${signal}. Shutting down gracefully...`));
    
    try {
      // Закриваємо підключення до бази даних
      await this.disconnect();
      
      console.log(chalk.green('✅ Graceful shutdown completed'));
      process.exit(0);
    } catch (error) {
      console.error(chalk.red('❌ Error during graceful shutdown:'), error.message);
      process.exit(1);
    }
  }
}

// ========================================
// СТВОРЕННЯ ЕКЗЕМПЛЯРУ МЕНЕДЖЕРА
// ========================================

const dbManager = new DatabaseManager();

// ========================================
// ОБРОБНИКИ СИГНАЛІВ ЗАВЕРШЕННЯ
// ========================================

// Graceful shutdown для різних сигналів
process.on('SIGINT', () => dbManager.gracefulShutdown('SIGINT'));
process.on('SIGTERM', () => dbManager.gracefulShutdown('SIGTERM'));
process.on('SIGUSR2', () => dbManager.gracefulShutdown('SIGUSR2')); // Nodemon

// Обробка неперехоплених помилок
process.on('uncaughtException', (error) => {
  console.error(chalk.red('💀 Uncaught Exception:'), error);
  dbManager.gracefulShutdown('UNCAUGHT_EXCEPTION');
});

process.on('unhandledRejection', (reason, promise) => {
  console.error(chalk.red('💀 Unhandled Rejection at:'), promise, 'reason:', reason);
  dbManager.gracefulShutdown('UNHANDLED_REJECTION');
});

// ========================================
// ЕКСПОРТ
// ========================================

export default dbManager;
export { DatabaseManager, CONNECTION_STATES, DEFAULT_CONFIG };