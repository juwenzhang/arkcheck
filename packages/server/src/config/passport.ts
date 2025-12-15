import passport from 'passport';
import { Strategy as GitHubStrategy } from 'passport-github2';
import dotenv from 'dotenv';

dotenv.config();
passport.use(
  new GitHubStrategy(
    {
      clientID: process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET!,
      callbackURL: `${process.env.SERVER_URL || 'http://localhost:3000'}/auth/github/callback`
    },
    // @ts-ignore
    async (accessToken: string, refreshToken: string, profile: any, done: (err: Error | null, user?: any) => void) => {
      try {
        return done(null, {
          id: profile.id,
          username: profile.username,
          emails: profile.emails
        });
      } catch (err) {
        return done(err as Error);
      }
    }
  )
);

passport.serializeUser((user, done) => {
  done(null, user);
});

passport.deserializeUser((user, done) => {
  done(null, user as any);
});

export default passport;
