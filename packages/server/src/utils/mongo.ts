import mongoose from 'mongoose';
import dotenv from 'dotenv';
import chalk from 'chalk';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/arkcheck';

export const connectMongo = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log(chalk.green('MongoDB 连接成功'));
  } catch (err) {
    console.error(chalk.red('MongoDB 连接失败：'), (err as Error).message);
    process.exit(1);
  }
};
