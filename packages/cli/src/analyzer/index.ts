import fs from 'fs-extra';
import path from 'path';
import { getDependencies } from './dependencyAnalyzer';

const RULES = [
  {
    id: 'no-eval',
    check: (code: string, line: string): boolean => {
      if (line.includes('eval') && !line.includes('"eval"') && !line.includes("'eval'") && !line.includes('//')) {
        return true;
      }
      return false;
    },
    message: '禁止使用 eval 函数'
  }
];

export async function analyze(entryPath: string) {
  const files = await fs.readdir(entryPath);
  const tsFiles = files.filter(f => f.endsWith('.ts') || f.endsWith('.tsx') || f.endsWith('.js') || f.endsWith('.jsx'));
  
  const errors: any[] = [];
  for (const file of tsFiles) {
    const filePath = path.join(entryPath, file);
    const code = await fs.readFile(filePath, 'utf-8');
    const lines = code.split('\n');
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      for (const rule of RULES) {
        if (rule.check(code, line)) {
          errors.push({
            file,
            ruleId: rule.id,
            message: rule.message,
            line: i + 1
          });
        }
      }
    }
  }

  const dependencies = await getDependencies(entryPath);
  return {
    errorCount: errors.length,
    errors,
    dependencies,
    entryPath,
    analyzeTime: new Date().toISOString()
  };
}
