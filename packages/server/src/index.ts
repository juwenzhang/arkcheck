import express from 'express';
import dotenv from 'dotenv';
import passport from 'passport';
import session from 'express-session';
import { connectMongo } from './utils/mongo';
import { setupCors } from './middlewares/cors';
import { setupLogger } from './middlewares/logger';
import authRoutes from './routes/auth';
import taskRoutes from './routes/task';
import './config/passport';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

setupCors(app);
setupLogger(app);

app.use(
  session({
    secret: process.env.JWT_SECRET || 'arkcheck_secret',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 60 * 60 * 1000 }
  })
);
app.use(passport.initialize());
app.use(passport.session());

app.use('/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
// @ts-ignore
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

const startServer = async () => {
  await connectMongo();

  app.listen(PORT, () => {
    console.log(`🚀 Server 运行在 http://localhost:${PORT}`);
    console.log(`🔗 GitHub 授权入口：http://localhost:${PORT}/auth/github`);
  });
};

startServer();
