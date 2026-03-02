import path from 'node:path';
import fs from 'node:fs';
import type { FileData } from './types';

const dataFilePath = path.resolve(__dirname, 'data.json');

export function readData(): FileData {
  if (!fs.existsSync(dataFilePath)) {
    return { funds: [] };
  }
  try {
    const content = fs.readFileSync(dataFilePath, 'utf-8');
    const data: FileData = JSON.parse(content);
    return data;
  } catch (e) {
    throw new Error(`无法读取数据文件，错误信息：${(e as Error).message}`);
  }
}

export function saveData(data: FileData) {
  try {
    fs.writeFileSync(dataFilePath, JSON.stringify(data, null, 2), 'utf-8');
  } catch (e) {
    throw new Error(`无法保存数据文件，错误信息：${(e as Error).message}`);
  }
}
