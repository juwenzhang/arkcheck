import { Response } from 'express';
import Task from '../models/Task';
import { cacheTask, getCachedTask } from '../utils/redis';
import { type AuthRequest } from '../middlewares/auth';

export const uploadTask = async (req: AuthRequest, res: Response) => {
  try {
    const { taskId, result } = req.body;
    const userId = req.user!.id;

    if (!taskId || !result) {
      return res.status(400).json({
        code: 400,
        message: '参数缺失：taskId 和 result 为必填项'
      });
    }

    const existingTask = await Task.findOne({ taskId });
    if (existingTask) {
      return res.status(200).json({
        code: 200,
        message: '任务已存在',
        data: { reportUrl: existingTask.reportUrl }
      });
    }

    const reportUrl = `${process.env.WEB_URL || 'http://localhost:5173'}/report/${taskId}`;

    const newTask = await Task.create({
      taskId,
      userId,
      result,
      reportUrl
    });

    await cacheTask(taskId, newTask.toObject());

    res.status(200).json({
      code: 200,
      message: '任务上传成功',
      data: { reportUrl }
    });
  } catch (err) {
    console.error('任务上传失败：', (err as Error).message);
    res.status(500).json({
      code: 500,
      message: `任务上传失败：${(err as Error).message}`
    });
  }
};

export const getTask = async (req: AuthRequest, res: Response) => {
  try {
    const { taskId } = req.params;
    const userId = req.user!.id;

    let task = await getCachedTask(taskId);
    if (task) {
      if (task.userId.toString() !== userId) {
        return res.status(403).json({
          code: 403,
          message: '无权限访问该任务'
        });
      }
      return res.status(200).json({
        code: 200,
        data: task
      });
    }

    task = await Task.findOne({ taskId, userId });
    if (!task) {
      return res.status(404).json({
        code: 404,
        message: '任务不存在'
      });
    }

    await cacheTask(taskId, task.toObject());

    res.status(200).json({
      code: 200,
      data: task
    });
  } catch (err) {
    console.error('查询任务失败：', (err as Error).message);
    res.status(500).json({
      code: 500,
      message: `查询任务失败：${(err as Error).message}`
    });
  }
};

export const getUserTasks = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const tasks = await Task.find({ userId }).sort({ createdAt: -1 }).limit(20);

    res.status(200).json({
      code: 200,
      data: tasks
    });
  } catch (err) {
    console.error('获取任务列表失败：', (err as Error).message);
    res.status(500).json({
      code: 500,
      message: `获取任务列表失败：${(err as Error).message}`
    });
  }
};
