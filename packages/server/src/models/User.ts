import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  githubId: string;
  username: string;
  email: string;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    githubId: { type: String, required: true, unique: true },
    username: { type: String, required: true },
    email: { type: String, default: '' }
  },
  { timestamps: true }
);

UserSchema.index({ githubId: 1 });
export default mongoose.model<IUser>('User', UserSchema);
