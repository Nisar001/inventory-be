import { Injectable, Inject } from "@nestjs/common";
import { CACHE_MANAGER } from "@nestjs/cache-manager";
import { Cache } from "cache-manager";
import Redis from "ioredis";

@Injectable()
export class CacheService {
  constructor(@Inject(CACHE_MANAGER) private cacheManager: Cache) {}

  /**
   * Get value from cache
   */
  async get<T>(key: string): Promise<T | undefined> {
    try {
      return await this.cacheManager.get<T>(key);
    } catch (error) {
      console.error(`Cache get error for key ${key}:`, error);
      return undefined;
    }
  }

  /**
   * Set value in cache
   */
  async set<T>(key: string, value: T, ttl?: number): Promise<void> {
    try {
      if (ttl !== undefined) {
        await this.cacheManager.set(key, value, ttl * 1000);
      } else {
        await this.cacheManager.set(key, value);
      }
    } catch (error) {
      console.error(`Cache set error for key ${key}:`, error);
    }
  }

  /**
   * Delete value from cache
   */
  async delete(key: string): Promise<void> {
    try {
      await this.cacheManager.del(key);
    } catch (error) {
      console.error(`Cache delete error for key ${key}:`, error);
    }
  }

  /**
   * Delete multiple keys from cache
   */
  async deleteMany(keys: string[]): Promise<void> {
    try {
      await Promise.all(keys.map((key) => this.cacheManager.del(key)));
    } catch (error) {
      console.error(`Cache delete many error:`, error);
    }
  }

  /**
   * Clear all cache
   */
  async clear(): Promise<void> {
    try {
      await this.cacheManager.reset();
    } catch (error) {
      console.error(`Cache clear error:`, error);
    }
  }

  /**
   * Get or set - returns cached value or computes and caches
   */
  async getOrSet<T>(key: string, factory: () => Promise<T>, ttl?: number): Promise<T> {
    let value = await this.get<T>(key);
    if (value !== undefined) {
      return value;
    }

    value = await factory();
    await this.set(key, value, ttl);
    return value;
  }

  /**
   * Increment counter
   */
  async increment(key: string, increment = 1): Promise<number> {
    try {
      const redis = this.cacheManager.store as unknown as Redis;
      return await redis.incrby(key, increment);
    } catch (error) {
      console.error(`Cache increment error for key ${key}:`, error);
      return 0;
    }
  }

  /**
   * Decrement counter
   */
  async decrement(key: string, decrement = 1): Promise<number> {
    try {
      const redis = this.cacheManager.store as unknown as Redis;
      return await redis.decrby(key, decrement);
    } catch (error) {
      console.error(`Cache decrement error for key ${key}:`, error);
      return 0;
    }
  }

  /**
   * Set expiry/TTL for key
   */
  async expire(key: string, ttl: number): Promise<boolean> {
    try {
      const redis = this.cacheManager.store as unknown as Redis;
      return (await redis.expire(key, ttl)) === 1;
    } catch (error) {
      console.error(`Cache expire error for key ${key}:`, error);
      return false;
    }
  }

  /**
   * Get TTL of key
   */
  async getTTL(key: string): Promise<number> {
    try {
      const redis = this.cacheManager.store as unknown as Redis;
      return await redis.ttl(key);
    } catch (error) {
      console.error(`Cache getTTL error for key ${key}:`, error);
      return -1;
    }
  }

  /**
   * Check if key exists
   */
  async exists(key: string): Promise<boolean> {
    try {
      const redis = this.cacheManager.store as unknown as Redis;
      return (await redis.exists(key)) === 1;
    } catch (error) {
      console.error(`Cache exists error for key ${key}:`, error);
      return false;
    }
  }

  /**
   * Pattern-based cache keys retrieval
   */
  async getKeys(pattern: string): Promise<string[]> {
    try {
      const redis = this.cacheManager.store as unknown as Redis;
      return await redis.keys(pattern);
    } catch (error) {
      console.error(`Cache getKeys error:`, error);
      return [];
    }
  }

  /**
   * Pattern-based cache invalidation
   */
  async invalidatePattern(pattern: string): Promise<number> {
    try {
      const keys = await this.getKeys(pattern);
      if (keys.length === 0) return 0;
      await this.deleteMany(keys);
      return keys.length;
    } catch (error) {
      console.error(`Cache invalidatePattern error:`, error);
      return 0;
    }
  }

  /**
   * Cache statistics
   */
  async getStats(): Promise<Record<string, any>> {
    try {
      const redis = this.cacheManager.store as unknown as Redis;
      const info = await redis.info("stats");
      return {
        connected_clients: info.match(/connected_clients:(\d+)/)?.[1],
        total_connections_received: info.match(/total_connections_received:(\d+)/)?.[1],
        total_commands_processed: info.match(/total_commands_processed:(\d+)/)?.[1],
      };
    } catch (error) {
      console.error(`Cache getStats error:`, error);
      return {};
    }
  }
}
