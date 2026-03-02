export interface Fund {
  /**
   * @description 基金代码
   */
  code: string;

  /**
   * @description 基金名称
   */
  name: string;

  /**
   * @description 单位净值
   */
  unitNetValue: number;

  /**
   * @description 估算净值
   */
  estimatedNetValue: number;

  /**
   * @description 估算涨幅
   */
  estimatedChangeRatio: number;

  /**
   * @description 更新时间
   */
  updatedAt: string;
}

/**
 * @description 文件数据结构
 */
export interface FileData {
  funds?: Array<{ code: string; name: string }>;
}
