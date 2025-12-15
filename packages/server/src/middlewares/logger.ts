import morgan from 'morgan';
import { Express } from 'express';
import fs from 'fs-extra';
import path from 'path';

export const setupLogger = (app: Express) => {
  const logDir = path.join(process.cwd(), 'logs');
  fs.ensureDirSync(logDir);

  const accessLogStream = fs.createWriteStream(path.join(logDir, 'access.log'), {
    flags: 'a'
  });

  app.use(
    morgan('combined', {
      stream: process.env.NODE_ENV === 'production' ? accessLogStream : process.stdout
    })
  );
};
