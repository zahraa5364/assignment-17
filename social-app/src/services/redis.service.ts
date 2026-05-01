import { createClient, RedisClientType } from "redis";
import { AppError } from "../common/utils/app_error";

// ─── Prefixes ──────────────────────────────────────────────────────────────
// كل key في Redis بيتبدأ بـ prefix عشان نتجنب conflicts
export const REDIS_PREFIXES = {
  TOKEN: "token:",      // token:{jwt_token}
  OTP: "otp:",          // otp:{email}
  SESSION: "session:",  // session:{userId}
};

class RedisService {
  private client: RedisClientType;

  constructor() {
    this.client = createClient({
      url: process.env.REDIS_URL || "redis://localhost:6379",
    });

    this.client.on("error", (err) => console.error("Redis Error:", err));
    this.client.on("connect", () => console.log("Redis connected"));
  }

  async connect() {
    await this.client.connect();
  }

  // ─── Set with optional TTL ─────────────────────────────────────────────
  async set(key: string, value: any, ttlSeconds?: number): Promise<void> {
    try {
      const data =
        typeof value === "string" ? value : JSON.stringify(value);

      if (ttlSeconds) {
        await this.client.set(key, data, { EX: ttlSeconds });
      } else {
        await this.client.set(key, data);
      }
    } catch (error) {
      console.error("Redis set error:", error);
      throw new AppError("Failed to store data in Redis", 500);
    }
  }

  // ─── Get ──────────────────────────────────────────────────────────────
  async get(key: string): Promise<any> {
    try {
      const data = await this.client.get(key);
      if (!data) return null;

      try {
        return JSON.parse(data);
      } catch {
        return data;
      }
    } catch (error) {
      console.error("Redis get error:", error);
      throw new AppError("Failed to get data from Redis", 500);
    }
  }

  // ─── Delete ───────────────────────────────────────────────────────────
  async del(key: string): Promise<void> {
    try {
      await this.client.del(key);
    } catch (error) {
      console.error("Redis del error:", error);
      throw new AppError("Failed to delete data from Redis", 500);
    }
  }

  // ─── Check Exists ─────────────────────────────────────────────────────
  async exists(key: string): Promise<boolean> {
    try {
      const count = await this.client.exists(key);
      return count > 0;
    } catch (error) {
      console.error("Redis exists error:", error);
      throw new AppError("Failed to check key in Redis", 500);
    }
  }

  // ─── Get TTL ──────────────────────────────────────────────────────────
  async ttl(key: string): Promise<number> {
    try {
      return await this.client.ttl(key);
    } catch (error) {
      console.error("Redis ttl error:", error);
      throw new AppError("Failed to get TTL from Redis", 500);
    }
  }

  // ─── Set Expire ───────────────────────────────────────────────────────
 async expire(key: string, seconds: number): Promise<boolean> {
  try {
    const result = await this.client.expire(key, seconds);
    return result === 1; // 👈 التحويل الصح
  } catch (error) {
    console.error("Redis expire error:", error);
    throw new AppError("Failed to set expire in Redis", 500);
  }
}
}
export const redisService = new RedisService();
