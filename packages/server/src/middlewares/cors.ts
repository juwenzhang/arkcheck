import cors from 'cors';
import { Express } from 'express';

export const setupCors = (app: Express) => {
  app.use(
    cors({
      origin: process.env.WEB_URL || 'http://localhost:5173', // 仅允许前端域名
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE'],
      allowedHeaders: ['Content-Type', 'Authorization']
    })
  );
};
