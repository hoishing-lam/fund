import { readData, saveData } from './database';
import type { Fund } from './types';

async function getFund(code: string) {
  const response = await fetch(`https://fundgz.1234567.com.cn/js/${code}.js`);
  const data = await response.text();
  const regMatchArray = data.match(/\{.*\}/);
  if (!regMatchArray) {
    throw new Error(`无法提取基金数据，基金代码: ${code}，响应内容：${data}`);
  }
  const [fundStr] = regMatchArray;
  const fund = JSON.parse(fundStr);
  return {
    code: fund.fundcode,
    name: fund.name,
    unitNetValue: Number(fund.dwjz),
    estimatedNetValue: Number(fund.gsz),
    estimatedChangeRatio: Number(fund.gszzl),
    updatedAt: fund.gztime
  } as Fund;
}

/**
 * @description 验证基金代码是否合法(国内公募基金)
 */
function validateFundCode(code: string) {
  /**
   * 规则：
   * - 通常为6位数字
   * - 可附带 .OF 后缀（表示开放式基金），或 .SZ/.SH（表示上市基金）
   * - 纯代码部分必须为 6 位数字
   */
  const trimmed = code.trim().toUpperCase();

  // 允许后缀：.OF、.SH、.SZ，或者无后缀
  const regex = /^(\d{6})(?:\.(OF|SH|SZ))?$/;
  const match = trimmed.match(regex);

  if (!match) return false;

  // 基金代码目前没有严格的首位限制，所以只需通过正则即可
  // 如果有需要，可以添加特殊规则（例如货币基金以 5 开头等）
  return true;
}

export function getSavedFunds() {
  const data = readData();
  return data.funds ?? [];
}

export function getSavedFundCodes(): string[] {
  return getSavedFunds().map(fund => fund.code);
}

export async function getFunds(codes: string[]) {
  if (!codes.length) {
    return [];
  }
  const responses = await Promise.allSettled(codes.map(getFund));
  const funds = responses
    .filter(response => response.status === 'fulfilled')
    .map(response => response.value);
  return funds;
}

export async function addFunds(codes: string[]) {
  const data = readData();
  const savedFunds = Array.isArray(data.funds) ? data.funds : [];
  const validCodes = codes.filter(validateFundCode);
  const fetchedFunds = await getFunds(validCodes);
  data.funds = Array.from(
    new Set([
      ...savedFunds,
      ...fetchedFunds.map(fund => ({ code: fund.code, name: fund.name }))
    ])
  );
  saveData(data);
  return fetchedFunds;
}

export function removeFunds(codes: string[]) {
  const data = readData();
  const savedFunds = Array.isArray(data.funds) ? data.funds : [];
  const fundMap = new Map<string, { code: string; name: string }>();
  for (const fund of savedFunds) {
    fundMap.set(fund.code, fund);
  }
  for (const code of codes) {
    fundMap.delete(code);
  }
  data.funds = Array.from(fundMap.values());
  saveData(data);
}
