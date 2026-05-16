/**
 * Mock Redis Service
 * Falls back to a Map if ioredis is not available or connection fails.
 */
class RedisService {
    private cache: Map<string, string> = new Map();

    async get(key: string): Promise<string | null> {
        return this.cache.get(key) || null;
    }

    async set(key: string, value: string, expireSeconds?: number): Promise<void> {
        this.cache.set(key, value);
        if (expireSeconds) {
            setTimeout(() => this.cache.delete(key), expireSeconds * 1000);
        }
    }

    async del(key: string): Promise<void> {
        this.cache.delete(key);
    }

    // JSON helpers
    async getJson(key: string): Promise<any> {
        const val = await this.get(key);
        return val ? JSON.parse(val) : null;
    }

    async setJson(key: string, value: any, expireSeconds?: number): Promise<void> {
        await this.set(key, JSON.stringify(value), expireSeconds);
    }
}

export const redisService = new RedisService();
