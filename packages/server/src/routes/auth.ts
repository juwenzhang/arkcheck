import { Router } from 'express';
import { githubAuth, githubAuthCallback } from '../controllers/auth';

const router: Router = Router();
router.get('/github', githubAuth);

router.get('/github/callback', githubAuthCallback);

export default router;
