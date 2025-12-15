import fs from 'fs-extra';
import path from 'path';
// import webpackChain from 'webpack-chain';
import { DependencyGraph, DependencyNode, DependencyLink } from '../types';
import chalk from 'chalk';

const isThirdParty = (modulePath: string): boolean => {
  return modulePath.includes('node_modules') || !path.isAbsolute(modulePath);
};

const builtinModules = new Set(require('module').builtinModules);
const isBuiltinModule = (moduleName: string): boolean => {
  return builtinModules.has(moduleName);
};

const getFileSize = (filePath: string): number => {
  try {
    const stats = fs.statSync(filePath);
    return stats.size;
  } catch {
    return 0;
  }
};

const parseFileDependencies = (filePath: string): string[] => {
  try {
    const code = fs.readFileSync(filePath, 'utf-8');
    const importRegex = /import\s+.*?from\s+['"](.+?)['"]/g;
    const requireRegex = /require\(['"](.+?)['"]\)/g;
    const deps: string[] = [];

    let match;
    while ((match = importRegex.exec(code)) !== null) {
      deps.push(match[1]);
    }
    while ((match = requireRegex.exec(code)) !== null) {
      deps.push(match[1]);
    }

    return deps;
  } catch (err) {
    console.warn(chalk.yellow(`解析 ${filePath} 依赖失败：${(err as Error).message}`));
    return [];
  }
};

const walkDir = async (dir: string, fileList: string[] = []): Promise<string[]> => {
  const files = await fs.readdir(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stats = await fs.stat(fullPath);
    if (stats.isDirectory()) {
      if (file === 'node_modules' || file.startsWith('.')) continue;
      await walkDir(fullPath, fileList);
    } else {
      const ext = path.extname(fullPath);
      if (['.js', '.jsx', '.ts', '.tsx'].includes(ext)) {
        fileList.push(fullPath);
      }
    }
  }
  return fileList;
};

export async function getDependencies(entryPath: string): Promise<DependencyGraph> {
  const nodes: DependencyNode[] = [];
  const links: DependencyLink[] = [];
  const nodeMap = new Map<string, DependencyNode>();

  console.log(chalk.gray(`遍历目录：${entryPath}`));
  const allFiles = await walkDir(entryPath);
  if (allFiles.length === 0) {
    console.warn(chalk.yellow(`目录 ${entryPath} 下未找到代码文件`));
    return { nodes: [], links: [] };
  }

  for (const file of allFiles) {
    const relativePath = path.relative(process.cwd(), file);
    const nodeId = `business:${relativePath}`;
    if (!nodeMap.has(nodeId)) {
      const node: DependencyNode = {
        id: nodeId,
        size: getFileSize(file),
        type: 'business',
        path: file
      };
      nodeMap.set(nodeId, node);
      nodes.push(node);
    }
    const deps = parseFileDependencies(file);
    for (const dep of deps) {
      let depNodeId: string;
      let depNode: DependencyNode;
      if (isBuiltinModule(dep)) {
        depNodeId = `builtin:${dep}`;
        if (!nodeMap.has(depNodeId)) {
          depNode = {
            id: depNodeId,
            size: 0,
            type: 'builtin'
          };
          nodeMap.set(depNodeId, depNode);
          nodes.push(depNode);
        }
      } else if (isThirdParty(dep)) {
        depNodeId = `third-party:${dep}`;
        if (!nodeMap.has(depNodeId)) {
          depNode = {
            id: depNodeId,
            size: 0,
            type: 'third-party'
          };
          nodeMap.set(depNodeId, depNode);
          nodes.push(depNode);
        }
      } else {
        let depAbsPath: string;
        if (path.isAbsolute(dep)) {
          depAbsPath = dep;
        } else {
          depAbsPath = path.resolve(path.dirname(file), dep);
        }
        if (!path.extname(depAbsPath)) {
          const extList = ['.ts', '.tsx', '.js', '.jsx', ''];
          for (const ext of extList) {
            const testPath = `${depAbsPath}${ext}`;
            if (fs.existsSync(testPath)) {
              depAbsPath = testPath;
              break;
            }
            const indexPath = path.join(depAbsPath, `index${ext}`);
            if (fs.existsSync(indexPath)) {
              depAbsPath = indexPath;
              break;
            }
          }
        }
        if (fs.existsSync(depAbsPath)) {
          const depRelativePath = path.relative(process.cwd(), depAbsPath);
          depNodeId = `business:${depRelativePath}`;
          if (!nodeMap.has(depNodeId)) {
            depNode = {
              id: depNodeId,
              size: getFileSize(depAbsPath),
              type: 'business',
              path: depAbsPath
            };
            nodeMap.set(depNodeId, depNode);
            nodes.push(depNode);
          }
        } else {
          depNodeId = `unknown:${dep}`;
          if (!nodeMap.has(depNodeId)) {
            depNode = {
              id: depNodeId,
              size: 0,
              type: 'third-party'
            };
            nodeMap.set(depNodeId, depNode);
            nodes.push(depNode);
          }
        }
      }
      links.push({
        source: nodeId,
        target: depNodeId
      });
    }
  }

  console.log(chalk.gray(`解析完成：${nodes.length} 个模块，${links.length} 条依赖关系`));
  return { nodes, links };
}
