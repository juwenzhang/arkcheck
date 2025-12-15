import { Request, Response } from 'express';
import passport from 'passport';
import jwt from 'jsonwebtoken';
import User from '../models/User';
import dotenv from 'dotenv';

dotenv.config();

export const githubAuth = passport.authenticate('github', { scope: ['user:email', 'repo:read'] });

export const githubAuthCallback = async (req: Request, res: Response) => {
  try {
    const { user } = req;
    if (!user) {
      return res.status(400).json({ message: 'GitHub user not found' });
    }
    let dbUser = await User.findOne({ githubId: (user as any).id });
    if (!dbUser) {
      dbUser = await User.create({
        githubId: (user as any).id,
        username: (user as any).username,
        email: (user as any).emails?.[0]?.value || ''
      });
    }
    const token = jwt.sign(
      { id: dbUser._id, githubId: dbUser.githubId, username: dbUser.username },
      process.env.JWT_SECRET!,
      { expiresIn: '7d' }
    );

    const webUrl = process.env.WEB_URL || 'http://localhost:5173';
    res.redirect(`${webUrl}/dashboard?token=${token}`);
  } catch (err) {
    res.status(500).json({ message: '授权失败' });
  }
};