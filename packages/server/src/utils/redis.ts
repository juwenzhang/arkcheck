import Redis from 'ioredis';
import dotenv from 'dotenv';
import chalk from 'chalk';

dotenv.config();

const REDIS_URI = process.env.REDIS_URI || 'redis://localhost:6379';

export const redis = new Redis(REDIS_URI);

redis.on('connect', () => {
  console.log(chalk.green('Redis 连接成功'));
});

redis.on('error', (err) => {
  console.error(chalk.red('Redis 连接失败：'), err.message);
});

export const cacheTask = async (taskId: string, data: any) => {
  await redis.set(`task:${taskId}`, JSON.stringify(data), 'EX', 60 * 60 * 24 * 7);
};

export const getCachedTask = async (taskId: string) => {
  const data = await redis.get(`task:${taskId}`);
  return data ? JSON.parse(data) : null;
};
