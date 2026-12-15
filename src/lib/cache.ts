type CacheEntry<T> = { value: T; expiresAt: number };

class MemoryCache {
  private store = new Map<string, CacheEntry<unknown>>();

  get<T>(key: string): T | null {
    const entry = this.store.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return null;
    }
    return entry.value as T;
  }

  set<T>(key: string, value: T, ttlSeconds: number): void {
    this.store.set(key, { value, expiresAt: Date.now() + ttlSeconds * 1000 });
  }

  delete(key: string): void {
    this.store.delete(key);
  }

  deletePattern(prefix: string): void {
    for (const key of this.store.keys()) {
      if (key.startsWith(prefix)) this.store.delete(key);
    }
  }

  clear(): void {
    this.store.clear();
  }
}

const globalForCache = globalThis as unknown as { __memCache?: MemoryCache };
const memCache = globalForCache.__memCache ?? new MemoryCache();
if (process.env.NODE_ENV !== "production") globalForCache.__memCache = memCache;

/**
 * Cache service abstraction.
 * Currently backed by in-memory Map. Swap the internals for Redis
 * (ioredis / @upstash/redis) later without changing call sites —
 * every consumer just calls cacheService.get/set/invalidate.
 */
export const cacheService = {
  async get<T>(key: string): Promise<T | null> {
    // TODO(redis): return redis.get(key) and JSON.parse
    return memCache.get<T>(key);
  },

  async set<T>(key: string, value: T, ttlSeconds = 60): Promise<void> {
    // TODO(redis): await redis.set(key, JSON.stringify(value), "EX", ttlSeconds)
    memCache.set(key, value, ttlSeconds);
  },

  async invalidate(key: string): Promise<void> {
    // TODO(redis): await redis.del(key)
    memCache.delete(key);
  },

  async invalidatePattern(prefix: string): Promise<void> {
    // TODO(redis): scan keys matching `${prefix}*` and del them
    memCache.deletePattern(prefix);
  },
};

export const CACHE_KEYS = {
  homepageProperties: "properties:homepage",
  featuredListings:   "properties:featured",
  popularSearches:    "search:popular",
  propertyById:       (id: string) => `property:${id}`,
  adminStats:         "admin:stats",
};

export async function withCache<T>(
  key: string,
  ttlSeconds: number,
  fetcher: () => Promise<T>
): Promise<T> {
  const cached = await cacheService.get<T>(key);
  if (cached !== null) return cached;

  const fresh = await fetcher();
  await cacheService.set(key, fresh, ttlSeconds);
  return fresh;
}