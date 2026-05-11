import Redis from 'ioredis';

// Check if Redis is enabled
const REDIS_ENABLED = process.env.REDIS_ENABLED !== 'false';

// Redis configuration
let redis: Redis | null = null;
let redisConnected = false;

if (REDIS_ENABLED) {
  redis = new Redis({
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379'),
    password: process.env.REDIS_PASSWORD || undefined,
    db: 0,
    retryStrategy: (times) => {
      // Stop retrying after 5 attempts
      if (times > 5) {
        console.warn('⚠️  Redis connection failed after 5 attempts. Running without cache.');
        return null;
      }
      const delay = Math.min(times * 50, 2000);
      return delay;
    },
    maxRetriesPerRequest: 3,
    lazyConnect: true, // Don't connect immediately
    enableOfflineQueue: false // Don't queue commands when offline
  });

  // Event handlers
  redis.on('error', (err: any) => {
    redisConnected = false;
    if (err.code === 'ECONNREFUSED') {
      console.warn('⚠️  Redis not available. Running without cache.');
    } else {
      console.error('Redis error:', err.message);
    }
  });

  redis.on('connect', () => {
    redisConnected = true;
    console.log('✅ Redis connected successfully');
  });

  redis.on('ready', () => {
    redisConnected = true;
    console.log('✅ Redis is ready to accept commands');
  });

  redis.on('close', () => {
    redisConnected = false;
    console.warn('⚠️  Redis connection closed');
  });

  // Try to connect
  redis.connect().catch(() => {
    console.warn('⚠️  Redis not available. Running without cache.');
    redisConnected = false;
  });
} else {
  console.log('ℹ️  Redis is disabled. Running without cache.');
}

// Cache key generators
export const CACHE_KEYS = {
  // Cart
  USER_CART: (userId: string) => `cart:user:${userId}`,
  SESSION_CART: (sessionId: string) => `cart:session:${sessionId}`,
  
  // Product
  PRODUCT_DETAIL: (id: string) => `product:${id}`,
  PRODUCT_LIST: (filters: string) => `products:list:${filters}`,
  CATEGORY_TREE: 'categories:tree',
  CATEGORY_PRODUCTS: (id: string, page: number) => `category:${id}:products:${page}`,
  BRAND_LIST: 'brands:list',
  FEATURED_PRODUCTS: 'products:featured',
  PRODUCT_SEARCH: (query: string, page: number) => `search:${query}:${page}`,
  
  // Promotion
  ACTIVE_PROMOTIONS: 'promotions:active',
  VOUCHER_VALID: (code: string) => `voucher:${code}:valid`,
  CART_PROMOTIONS: (cartHash: string) => `promotions:cart:${cartHash}`,
  
  // Session
  USER_SESSION: (sessionId: string) => `session:${sessionId}`,
  RATE_LIMIT: (ip: string, endpoint: string) => `ratelimit:${ip}:${endpoint}`,
  TOKEN_BLACKLIST: (token: string) => `token:blacklist:${token}`,
  
  // Analytics
  DASHBOARD: (dateRange: string) => `analytics:dashboard:${dateRange}`,
  SALES_REPORT: (dateRange: string, filters: string) => `analytics:sales:${dateRange}:${filters}`,
  REAL_TIME: 'analytics:realtime'
};

// Helper functions
export const redisHelper = {
  // Check if Redis is available
  isAvailable: (): boolean => {
    return REDIS_ENABLED && redis !== null && redisConnected;
  },

  // Get data from cache
  get: async (key: string): Promise<any> => {
    if (!redisHelper.isAvailable()) return null;
    try {
      const data = await redis!.get(key);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      return null;
    }
  },
  
  // Set data to cache with TTL
  set: async (key: string, value: any, ttl?: number): Promise<boolean> => {
    if (!redisHelper.isAvailable()) return false;
    try {
      const serialized = JSON.stringify(value);
      if (ttl) {
        await redis!.setex(key, ttl, serialized);
      } else {
        await redis!.set(key, serialized);
      }
      return true;
    } catch (error) {
      return false;
    }
  },
  
  // Delete key from cache
  del: async (key: string): Promise<boolean> => {
    if (!redisHelper.isAvailable()) return false;
    try {
      await redis!.del(key);
      return true;
    } catch (error) {
      return false;
    }
  },
  
  // Delete multiple keys by pattern
  delPattern: async (pattern: string): Promise<number> => {
    if (!redisHelper.isAvailable()) return 0;
    try {
      const keys = await redis!.keys(pattern);
      if (keys.length > 0) {
        await redis!.del(...keys);
        return keys.length;
      }
      return 0;
    } catch (error) {
      return 0;
    }
  },
  
  // Check if key exists
  exists: async (key: string): Promise<boolean> => {
    if (!redisHelper.isAvailable()) return false;
    try {
      const result = await redis!.exists(key);
      return result === 1;
    } catch (error) {
      return false;
    }
  },
  
  // Get TTL of a key
  ttl: async (key: string): Promise<number> => {
    if (!redisHelper.isAvailable()) return -1;
    try {
      return await redis!.ttl(key);
    } catch (error) {
      return -1;
    }
  },
  
  // Increment counter
  incr: async (key: string): Promise<number> => {
    if (!redisHelper.isAvailable()) return 0;
    try {
      return await redis!.incr(key);
    } catch (error) {
      return 0;
    }
  },
  
  // Set with expiry (NX = only if not exists)
  setnx: async (key: string, value: any, ttl: number): Promise<boolean> => {
    if (!redisHelper.isAvailable()) return false;
    try {
      const result = await redis!.set(key, JSON.stringify(value), 'EX', ttl, 'NX');
      return result === 'OK';
    } catch (error) {
      return false;
    }
  }
};

export default redis;
