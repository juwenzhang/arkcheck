import axios, { AxiosError } from 'axios';
import chalk from 'chalk';
import { UploadParams, UploadResponse } from '../types';

export async function uploadResult(params: UploadParams): Promise<string> {
  const { taskId, result, token, serverUrl } = params;
  try {
    console.log(chalk.gray(`正在同步结果到 ${serverUrl}...`));
    const response = await axios.post<UploadResponse>(
      `${serverUrl}/api/tasks/upload`,
      {
        taskId,
        result
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        timeout: 10000
      }
    );

    if (response.data.code !== 200) {
      throw new Error(response.data.message || '上传失败：后端返回非成功状态');
    }
    const reportUrl = response.data.data.reportUrl;
    return reportUrl;
  } catch (err) {
    const axiosErr = err as AxiosError;
    if (axiosErr.response) {
      const status = axiosErr.response.status;
      const data = axiosErr.response.data as any;
      throw new Error(`上传失败 [${status}]：${data.message || '未知错误'}`);
    } else if (axiosErr.request) {
      throw new Error(`上传失败：无法连接到后端服务 ${serverUrl}`);
    } else {
      throw new Error(`上传失败：${axiosErr.message}`);
    }
  }
}
