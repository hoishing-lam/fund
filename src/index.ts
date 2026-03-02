import { prompt } from 'enquirer';
import { Table } from 'console-table-printer';
import {
  getFunds,
  getSavedFundCodes,
  getSavedFunds,
  addFunds,
  removeFunds
} from './service';
import { logError, logSuccess } from './logger';
import type { Fund } from './types';

type Service = 'get' | 'add' | 'remove';

function printFunds(funds: Fund[]) {
  const table = new Table({
    columns: [
      {
        name: 'code',
        title: '代码',
        alignment: 'center',
        color: 'white'
      },
      {
        name: 'name',
        title: '名称',
        alignment: 'center',
        color: 'white'
      },
      {
        name: 'unitNetValue',
        title: '单位净值',
        alignment: 'center',
        color: 'white'
      },
      {
        name: 'estimatedNetValue',
        title: '估算净值',
        alignment: 'center',
        color: 'white'
      },
      {
        name: 'estimatedChangeRatio',
        title: '估算涨幅',
        alignment: 'center'
      },
      {
        name: 'updatedAt',
        title: '更新时间',
        alignment: 'center',
        color: 'white'
      }
    ]
  });

  for (const fund of funds) {
    let color = 'white';
    if (fund.estimatedChangeRatio > 0) {
      color = 'red';
    } else if (fund.estimatedChangeRatio < 0) {
      color = 'green';
    }
    table.addRow(fund, { color });
  }

  table.printTable();
}

async function handleGetFunds() {
  try {
    const codes = getSavedFundCodes();
    const funds = await getFunds(codes);
    printFunds(funds);
  } catch (e) {
    logError(`查询基金数据失败，错误信息：${(e as Error).message}`);
  }
}

async function handleAddFunds() {
  try {
    const choices = await prompt<{ fundCodes: string }>([
      {
        name: 'fundCodes',
        type: 'input',
        message: '请输入基金代码 (用逗号分隔): '
      }
    ]);
    const fundCodes = choices.fundCodes.split(',').map(code => code.trim());
    const addedFunds = await addFunds(fundCodes);
    logSuccess(`成功添加基金代码: ${addedFunds.map(f => f.code).join(', ')}`);
  } catch (e) {
    logError(`添加基金代码失败，错误信息：${(e as Error).message}`);
  }
}

async function handleRemoveFunds() {
  try {
    const savedFunds = getSavedFunds();
    if (!savedFunds.length) {
      logError('没有可删除的基金代码');
      return;
    }
    const choices = await prompt<{ fundCodes: string[] }>([
      {
        name: 'fundCodes',
        type: 'multiselect',
        message: '请选择基金代码: ',
        choices: savedFunds.map(fund => ({
          name: fund.code,
          message: `${fund.name} (${fund.code})`
        }))
      }
    ]);
    const fundCodes = choices.fundCodes;
    removeFunds(fundCodes);
    logSuccess(`成功删除基金代码: ${fundCodes.join(', ')}`);
  } catch (e) {
    logError(`删除基金代码失败，错误信息：${(e as Error).message}`);
  }
}

export async function main() {
  const serviceHandlers: Record<Service, () => void> = {
    get: handleGetFunds,
    add: handleAddFunds,
    remove: handleRemoveFunds
  };

  const choices = await prompt<{ service: Service }>([
    {
      name: 'service',
      type: 'select',
      message: '请问需要哪种服务？',
      choices: [
        { name: 'get', message: '查询收藏的基金' },
        { name: 'add', message: '添加收藏基金' },
        { name: 'remove', message: '删除收藏基金' }
      ]
    }
  ]);
  const serviceName = choices.service;
  const service = serviceHandlers[serviceName];
  service?.();
}
