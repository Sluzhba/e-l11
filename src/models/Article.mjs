/**
 * Article Model - Mongoose Schema для статей
 * 
 * Функціонал:
 * - Управління контентом (статті, блоги, новини)
 * - Категоризація та теги
 * - Статуси публікації та модерації
 * - SEO оптимізація
 * - Коментарі та рейтинги
 * - Аналітика переглядів
 */

import mongoose from 'mongoose';

const { Schema } = mongoose;

/**
 * Схема для SEO метаданих
 */
const SEOSchema = new Schema({
  metaTitle: {
    type: String,
    maxlength: [60, 'Мета-заголовок не може перевищувати 60 символів'],
    trim: true
  },
  metaDescription: {
    type: String,
    maxlength: [160, 'Мета-опис не може перевищувати 160 символів'],
    trim: true
  },
  keywords: [{
    type: String,
    maxlength: [50, 'Ключове слово не може перевищувати 50 символів']
  }],
  canonicalUrl: {
    type: String,
    validate: {
      validator: function(v) {
        return !v || /^https?:\/\/.+/.test(v);
      },
      message: 'Канонічний URL повинен бути валідним'
    }
  },
  ogImage: {
    type: String,
    validate: {
      validator: function(v) {
        return !v || /^https?:\/\/.+\.(jpg|jpeg|png|gif|webp)$/i.test(v);
      },
      message: 'OG зображення повинно бути валідним URL'
    }
  },
  noIndex: {
    type: Boolean,
    default: false,
    description: 'Заборонити індексацію пошуковими системами'
  }
}, { _id: false });

/**
 * Схема для аналітики статті
 */
const AnalyticsSchema = new Schema({
  views: {
    total: { type: Number, default: 0 },
    unique: { type: Number, default: 0 },
    today: { type: Number, default: 0 },
    thisWeek: { type: Number, default: 0 },
    thisMonth: { type: Number, default: 0 }
  },
  shares: {
    facebook: { type: Number, default: 0 },
    twitter: { type: Number, default: 0 },
    linkedin: { type: Number, default: 0 },
    telegram: { type: Number, default: 0 },
    total: { type: Number, default: 0 }
  },
  engagement: {
    likes: { type: Number, default: 0 },
    dislikes: { type: Number, default: 0 },
    comments: { type: Number, default: 0 },
    bookmarks: { type: Number, default: 0 },
    avgTimeOnPage: { type: Number, default: 0 } // в секундах
  },
  lastViewedAt: Date,
  popularityScore: {
    type: Number,
    default: 0,
    description: 'Розрахований показник популярності'
  }
}, { _id: false });

/**
 * Схема для медіа файлів
 */
const MediaSchema = new Schema({
  type: {
    type: String,
    enum: ['image', 'video', 'audio', 'document'],
    required: true
  },
  url: {
    type: String,
    required: true,
    validate: {
      validator: function(v) {
        return /^https?:\/\/.+/.test(v);
      },
      message: 'URL медіа файлу повинен бути валідним'
    }
  },
  alt: {
    type: String,
    maxlength: [200, 'Alt текст не може перевищувати 200 символів']
  },
  caption: {
    type: String,
    maxlength: [500, 'Підпис не може перевищувати 500 символів']
  },
  size: Number, // розмір файлу в байтах
  width: Number,
  height: Number,
  format: String // jpg, png, mp4, etc.
}, { _id: false });

/**
 * Схема для коментарів
 */
const CommentSchema = new Schema({
  author: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  content: {
    type: String,
    required: [true, 'Контент коментаря є обов\'язковим'],
    maxlength: [1000, 'Коментар не може перевищувати 1000 символів'],
    trim: true
  },
  isApproved: {
    type: Boolean,
    default: false
  },
  parentComment: {
    type: Schema.Types.ObjectId,
    ref: 'Comment'
  },
  likes: {
    type: Number,
    default: 0
  },
  isEdited: {
    type: Boolean,
    default: false
  },
  editedAt: Date
}, {
  timestamps: true
});

/**
 * Основна схема статті
 */
const ArticleSchema = new Schema({
  // Основна інформація
  title: {
    type: String,
    required: [true, 'Заголовок є обов\'язковим'],
    trim: true,
    minlength: [5, 'Заголовок повинен містити мінімум 5 символів'],
    maxlength: [200, 'Заголовок не може перевищувати 200 символів'],
    index: true
  },

  slug: {
    type: String,
    unique: true,
    lowercase: true,
    trim: true,
    validate: {
      validator: function(v) {
        return /^[a-z0-9-]+$/.test(v);
      },
      message: 'Слаг може містити тільки малі літери, цифри та дефіси'
    },
    index: true
  },

  content: {
    type: String,
    required: [true, 'Контент є обов\'язковим'],
    minlength: [10, 'Контент повинен містити мінімум 10 символів']
  },

  excerpt: {
    type: String,
    maxlength: [300, 'Анонс не може перевищувати 300 символів'],
    trim: true,
    description: 'Короткий опис статті для превью'
  },

  // Категоризація
  category: {
    type: String,
    required: [true, 'Категорія є обов\'язковою'],
    enum: {
      values: [
        'technology', 'science', 'business', 'health', 'education',
        'entertainment', 'sports', 'politics', 'travel', 'lifestyle',
        'food', 'fashion', 'automotive', 'real-estate', 'finance'
      ],
      message: 'Невалідна категорія статті'
    },
    index: true
  },

  subcategory: {
    type: String,
    maxlength: [50, 'Підкатегорія не може перевищувати 50 символів'],
    index: true
  },

  tags: {
    type: [{
      type: String,
      trim: true,
      lowercase: true,
      minlength: [2, 'Тег повинен містити мінімум 2 символи'],
      maxlength: [30, 'Тег не може перевищувати 30 символів']
    }],
    validate: {
      validator: function(tags) {
        return tags.length <= 10;
      },
      message: 'Не можна додати більше 10 тегів'
    }
  },

  // Статуси та публікація
  status: {
    type: String,
    enum: {
      values: ['draft', 'review', 'approved', 'published', 'archived', 'rejected'],
      message: 'Невалідний статус статті'
    },
    default: 'draft',
    index: true
  },

  visibility: {
    type: String,
    enum: {
      values: ['public', 'private', 'password', 'members'],
      message: 'Невалідна видимість статті'
    },
    default: 'public',
    index: true
  },

  password: {
    type: String,
    minlength: [4, 'Пароль для статті повинен містити мінімум 4 символи'],
    select: false
  },

  featured: {
    type: Boolean,
    default: false,
    index: true,
    description: 'Чи є стаття рекомендованою'
  },

  priority: {
    type: Number,
    min: 1,
    max: 10,
    default: 5,
    description: 'Пріоритет відображення (1-10)'
  },

  // Дати
  publishedAt: {
    type: Date,
    index: true
  },

  scheduledAt: {
    type: Date,
    validate: {
      validator: function(v) {
        return !v || v > new Date();
      },
      message: 'Запланована дата повинна бути в майбутньому'
    }
  },

  expiresAt: {
    type: Date,
    description: 'Дата закінчення актуальності статті'
  },

  lastModifiedAt: {
    type: Date,
    default: Date.now
  },

  // Автори та редактори
  author: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Автор є обов\'язковим'],
    index: true
  },

  coAuthors: [{
    type: Schema.Types.ObjectId,
    ref: 'User'
  }],

  editor: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },

  moderator: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },

  // Метадані контенту
  metadata: {
    wordCount: {
      type: Number,
      default: 0,
      description: 'Кількість слів у статті'
    },
    readTime: {
      type: Number,
      default: 0,
      description: 'Розрахований час читання в хвилинах'
    },
    language: {
      type: String,
      enum: ['uk', 'en', 'ru'],
      default: 'uk'
    },
    difficulty: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced'],
      default: 'intermediate'
    },
    format: {
      type: String,
      enum: ['article', 'tutorial', 'news', 'review', 'interview', 'opinion'],
      default: 'article'
    }
  },

  // Медіа та прикріплення
  featuredImage: {
    type: MediaSchema,
    description: 'Головне зображення статті'
  },

  gallery: [MediaSchema],

  attachments: [{
    type: MediaSchema,
    description: 'Додаткові файли (PDF, документи тощо)'
  }],

  // Зв'язки
  relatedArticles: [{
    type: Schema.Types.ObjectId,
    ref: 'Article'
  }],

  series: {
    name: String,
    part: Number,
    total: Number
  },

  // Коментарі та рейтинги
  comments: [CommentSchema],

  commentsEnabled: {
    type: Boolean,
    default: true
  },

  rating: {
    average: {
      type: Number,
      min: 0,
      max: 5,
      default: 0
    },
    count: {
      type: Number,
      default: 0
    },
    distribution: {
      5: { type: Number, default: 0 },
      4: { type: Number, default: 0 },
      3: { type: Number, default: 0 },
      2: { type: Number, default: 0 },
      1: { type: Number, default: 0 }
    }
  },

  // SEO та аналітика
  seo: {
    type: SEOSchema,
    default: () => ({})
  },

  analytics: {
    type: AnalyticsSchema,
    default: () => ({})
  },

  // Додаткові налаштування
  template: {
    type: String,
    enum: ['default', 'minimal', 'magazine', 'news', 'tutorial'],
    default: 'default'
  },

  customCSS: {
    type: String,
    maxlength: [5000, 'Кастомний CSS не може перевищувати 5000 символів']
  },

  customJS: {
    type: String,
    maxlength: [5000, 'Кастомний JS не може перевищувати 5000 символів']
  },

  notes: {
    type: String,
    maxlength: [1000, 'Нотатки не можуть перевищувати 1000 символів'],
    select: false,
    description: 'Внутрішні нотатки для редакторів'
  }
}, {
  timestamps: true,
  toJSON: { 
    virtuals: true,
    transform: function(doc, ret) {
      delete ret.password;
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

// Комбіновані індекси для оптимізації запитів
ArticleSchema.index({ status: 1, publishedAt: -1 });
ArticleSchema.index({ category: 1, status: 1, publishedAt: -1 });
ArticleSchema.index({ author: 1, status: 1 });
ArticleSchema.index({ featured: 1, publishedAt: -1 });
ArticleSchema.index({ tags: 1, status: 1 });
ArticleSchema.index({ 'analytics.popularityScore': -1 });

// Текстовий індекс для пошуку
ArticleSchema.index({
  title: 'text',
  content: 'text',
  excerpt: 'text',
  tags: 'text'
}, {
  weights: {
    title: 10,
    excerpt: 5,
    tags: 3,
    content: 1
  }
});

// Геопросторовий індекс для локального контенту
ArticleSchema.index({ 'metadata.location': '2dsphere' });

// ========================================
// VIRTUAL FIELDS
// ========================================

ArticleSchema.virtual('url').get(function() {
  return `/articles/${this.slug || this._id}`;
});

ArticleSchema.virtual('isPublished').get(function() {
  return this.status === 'published' && this.publishedAt <= new Date();
});

ArticleSchema.virtual('isScheduled').get(function() {
  return this.scheduledAt && this.scheduledAt > new Date();
});

ArticleSchema.virtual('commentsCount').get(function() {
  return this.comments?.length || 0;
});

ArticleSchema.virtual('engagementRate').get(function() {
  if (!this.analytics?.views?.total) return 0;
  const engagement = this.analytics.engagement.likes + 
                    this.analytics.engagement.comments + 
                    this.analytics.engagement.shares.total;
  return (engagement / this.analytics.views.total * 100).toFixed(2);
});

// ========================================
// MIDDLEWARE
// ========================================

// Генерація slug перед збереженням
ArticleSchema.pre('save', function(next) {
  if (this.isModified('title') && !this.slug) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim('-');
  }
  next();
});

// Розрахунок метаданих контенту
ArticleSchema.pre('save', function(next) {
  if (this.isModified('content')) {
    // Підрахунок слів
    const words = this.content.replace(/<[^>]*>/g, '').split(/\s+/).filter(word => word.length > 0);
    this.metadata.wordCount = words.length;
    
    // Розрахунок часу читання (200 слів на хвилину)
    this.metadata.readTime = Math.ceil(words.length / 200);
    
    // Автоматичне створення анонсу
    if (!this.excerpt) {
      this.excerpt = this.content
        .replace(/<[^>]*>/g, '')
        .substring(0, 250)
        .trim() + '...';
    }
  }
  
  this.lastModifiedAt = new Date();
  next();
});

// Встановлення дати публікації
ArticleSchema.pre('save', function(next) {
  if (this.isModified('status') && this.status === 'published' && !this.publishedAt) {
    this.publishedAt = new Date();
  }
  next();
});

// Логування змін
ArticleSchema.post('save', function(doc) {
  console.log(`Article saved: ${doc.title} (${doc._id})`);
});

// ========================================
// INSTANCE METHODS
// ========================================

/**
 * Публікація статті
 */
ArticleSchema.methods.publish = function() {
  this.status = 'published';
  this.publishedAt = new Date();
  return this.save();
};

/**
 * Архівування статті
 */
ArticleSchema.methods.archive = function() {
  this.status = 'archived';
  return this.save();
};

/**
 * Додавання перегляду
 */
ArticleSchema.methods.incrementViews = function(isUnique = false) {
  this.analytics.views.total += 1;
  if (isUnique) {
    this.analytics.views.unique += 1;
  }
  this.analytics.lastViewedAt = new Date();
  return this.save();
};

/**
 * Додавання лайку
 */
ArticleSchema.methods.like = function() {
  this.analytics.engagement.likes += 1;
  this.updatePopularityScore();
  return this.save();
};

/**
 * Оновлення рейтингу популярності
 */
ArticleSchema.methods.updatePopularityScore = function() {
  const views = this.analytics.views.total || 0;
  const likes = this.analytics.engagement.likes || 0;
  const comments = this.analytics.engagement.comments || 0;
  const shares = this.analytics.engagement.shares.total || 0;
  
  // Алгоритм розрахунку популярності
  const daysOld = (new Date() - this.publishedAt) / (1000 * 60 * 60 * 24);
  const decayFactor = Math.max(0.1, 1 - (daysOld / 365)); // Зменшення з часом
  
  this.analytics.popularityScore = Math.round(
    (views * 1 + likes * 5 + comments * 10 + shares * 15) * decayFactor
  );
};

/**
 * Додавання коментаря
 */
ArticleSchema.methods.addComment = function(commentData) {
  this.comments.push(commentData);
  this.analytics.engagement.comments = this.comments.length;
  this.updatePopularityScore();
  return this.save();
};

/**
 * Перевірка доступу користувача
 */
ArticleSchema.methods.canAccess = function(user) {
  if (this.visibility === 'public') return true;
  if (this.visibility === 'private') return user && user._id.equals(this.author);
  if (this.visibility === 'members') return user && user.status === 'active';
  return false;
};

// ========================================
// STATIC METHODS
// ========================================

/**
 * Пошук опублікованих статей
 */
ArticleSchema.statics.findPublished = function(options = {}) {
  const query = {
    status: 'published',
    publishedAt: { $lte: new Date() },
    visibility: 'public'
  };
  
  return this.find(query)
    .populate('author', 'name email profile')
    .sort({ publishedAt: -1 })
    .limit(options.limit || 20)
    .skip(options.skip || 0);
};

/**
 * Пошук за категорією
 */
ArticleSchema.statics.findByCategory = function(category, options = {}) {
  return this.findPublished(options)
    .where('category').equals(category);
};

/**
 * Пошук популярних статей
 */
ArticleSchema.statics.findPopular = function(period = 'month', limit = 10) {
  const dateField = period === 'today' ? 'analytics.views.today' :
                   period === 'week' ? 'analytics.views.thisWeek' :
                   'analytics.popularityScore';
  
  return this.find({ 
    status: 'published',
    visibility: 'public'
  })
  .sort({ [dateField]: -1 })
  .limit(limit)
  .populate('author', 'name profile.avatar');
};

/**
 * Пошук статей автора
 */
ArticleSchema.statics.findByAuthor = function(authorId, includePrivate = false) {
  const query = { author: authorId };
  
  if (!includePrivate) {
    query.status = 'published';
    query.visibility = 'public';
  }
  
  return this.find(query)
    .sort({ publishedAt: -1 });
};

/**
 * Пошук схожих статей
 */
ArticleSchema.statics.findRelated = function(articleId, limit = 5) {
  return this.findById(articleId)
    .then(article => {
      if (!article) return [];
      
      return this.find({
        _id: { $ne: articleId },
        status: 'published',
        visibility: 'public',
        $or: [
          { category: article.category },
          { tags: { $in: article.tags } }
        ]
      })
      .sort({ 'analytics.popularityScore': -1 })
      .limit(limit)
      .populate('author', 'name profile.avatar');
    });
};

/**
 * Повнотекстовий пошук
 */
ArticleSchema.statics.search = function(query, options = {}) {
  const {
    category = null,
    tags = [],
    author = null,
    limit = 20,
    skip = 0
  } = options;

  const searchQuery = {
    $text: { $search: query },
    status: 'published',
    visibility: 'public'
  };

  if (category) searchQuery.category = category;
  if (tags.length) searchQuery.tags = { $in: tags };
  if (author) searchQuery.author = author;

  return this.find(searchQuery, { score: { $meta: 'textScore' } })
    .sort({ score: { $meta: 'textScore' } })
    .populate('author', 'name profile')
    .limit(limit)
    .skip(skip);
};

/**
 * Статистика статей
 */
ArticleSchema.statics.getStats = async function() {
  const stats = await this.aggregate([
    {
      $group: {
        _id: null,
        totalArticles: { $sum: 1 },
        publishedArticles: { 
          $sum: { $cond: [{ $eq: ['$status', 'published'] }, 1, 0] } 
        },
        draftArticles: { 
          $sum: { $cond: [{ $eq: ['$status', 'draft'] }, 1, 0] } 
        },
        totalViews: { $sum: '$analytics.views.total' },
        totalLikes: { $sum: '$analytics.engagement.likes' },
        totalComments: { $sum: '$analytics.engagement.comments' }
      }
    }
  ]);
  
  return stats[0] || {
    totalArticles: 0,
    publishedArticles: 0,
    draftArticles: 0,
    totalViews: 0,
    totalLikes: 0,
    totalComments: 0
  };
};

// ========================================
// EXPORT
// ========================================

const Article = mongoose.model('Article', ArticleSchema);

export default Article;
export { ArticleSchema, SEOSchema, AnalyticsSchema, MediaSchema, CommentSchema };