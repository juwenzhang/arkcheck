#!/usr/bin/env node
import chalk from "chalk";
import { program } from "commander";
import fs from "node:fs";
import path from "node:path";
import { analyze } from "./analyzer";
import { uploadResult } from "./uploader";

let __dirname = path.dirname(new URL(import.meta.url).pathname);
if (process.platform === 'win32' && __dirname.startsWith('/')) {
  __dirname = __dirname.slice(1);
}
// 解析读取package.json吧
const pkg = JSON.parse(
  fs.readFileSync(
    path.resolve(
      __dirname,
      "../package.json"
    ),
    "utf-8"
  )
);

program
  .name('arkcheck')
  .version(pkg.version)
  .description('ArkCheck CLI')

program
  .command('analyze')
  .option('-e, --entry <path>', '项目入口路径', './src')
  .option('-s, --sync', '同步结果至云端')
  .option('-t, --token <token>', '云端鉴权 token')
  .option('-l, --local', '仅生成本地报告')
  .action(async (options) => {
    try {
      console.log(chalk.blue(`开始分析项目：${options.entry}`));
      const result = await analyze(options.entry);
      const taskId = `ark_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      
      await fs.promises.mkdir(path.join(process.cwd(), 'arkcheck-reports'), { recursive: true });
      const localReportPath = path.join(process.cwd(), 'arkcheck-reports', `arkcheck-report-${taskId}.html`);
      await fs.promises.writeFile(localReportPath, generateLocalReport(result), 'utf-8');
      console.log(chalk.green(`本地报告已生成：${localReportPath}`));

      if (options.sync) {
        if (!options.token) {
          throw new Error('云端同步需要 token，请通过 --token 指定');
        }
        const reportUrl = await uploadResult({
          taskId,
          result,
          token: options.token,
          serverUrl: process.env.ARKCHECK_SERVER_URL || 'http://localhost:3000'
        });
        console.log(chalk.green(`分析完成！`));
        console.log(chalk.blue(`在线报告：${reportUrl}`));
        console.log(chalk.gray(`任务 ID（备用）：${taskId}`));
      }
    } catch (e) {
      console.error(chalk.red(`分析失败：${(e as Error).message}`));
      process.exit(1);
    }
  })

  function generateLocalReport(result: any): string {
  return `
    <!DOCTYPE html>
    <html>
    <head><title>ArkCheck 本地报告</title><meta charset="utf-8"></head>
    <body>
      <h1>代码规范检测结果</h1>
      <p>问题总数：${result.errorCount}</p>
      <pre>${JSON.stringify(result.errors, null, 2)}</pre>
      <h1>依赖分析结果</h1>
      <pre>${JSON.stringify(result.dependencies, null, 2)}</pre>
    </body>
    </html>
  `;
}

program.parse(process.argv);
