import { Router } from 'express';
import { uploadTask, getTask, getUserTasks } from '../controllers/task';
import { authMiddleware } from '../middlewares/auth';

const router: Router = Router();

router.post('/upload', authMiddleware as any, uploadTask as any);

router.get('/:taskId', authMiddleware as any, getTask as any);

router.get('/list', authMiddleware as any, getUserTasks as any);

export default router;