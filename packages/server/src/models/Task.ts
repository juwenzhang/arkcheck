import mongoose, { Schema, Document } from 'mongoose';

export interface AnalyzeResult {
  errorCount: number;
  errors: Array<{ file: string; ruleId: string; message: string; line?: number }>;
  dependencies: { nodes: any[]; links: any[] };
  entryPath: string;
  analyzeTime: string;
}

export interface AuthRequest extends Request {
  user?: {
    id: string;
    githubId: string;
    username: string;
  };
}

export interface ITask extends Document {
  taskId: string;
  userId: string; // 关联用户 ID
  result: AnalyzeResult;
  reportUrl: string;
  createdAt: Date;
}

const TaskSchema = new Schema<ITask>(
  {
    taskId: { type: String, required: true, unique: true },
    userId: { type: String, ref: 'User', required: true },
    result: { type: Schema.Types.Mixed, required: true },
    reportUrl: { type: String, required: true }
  },
  { timestamps: true }
);

TaskSchema.index({ userId: 1, createdAt: -1 });
TaskSchema.index({ taskId: 1 });
export default mongoose.model<ITask>('Task', TaskSchema);
