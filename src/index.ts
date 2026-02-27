import { prompt } from 'enquirer';
import { getFunds, addFund, removeFund } from './service';

type Service = 'get' | 'add' | 'remove';

export async function main() {
  const serviceHandlers: Record<Service, () => void> = {
    get: getFunds,
    add: addFund,
    remove: removeFund
  };

  const choices = await prompt<{ service: Service }>([
    {
      name: 'service',
      type: 'select',
      message: '请问需要哪种服务？',
      choices: [
        { name: 'get', message: '列表查询' },
        { name: 'add', message: '添加基金/股票' },
        { name: 'remove', message: '删除基金/股票' }
      ]
    }
  ]);
  const serviceName = choices.service;
  const service = serviceHandlers[serviceName];
  service?.();
}
