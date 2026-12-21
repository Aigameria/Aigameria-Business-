import type { BusinessPlanChapter } from './chapters/types';
import { buildPart1Chapters } from './chapters/part1_strategy_market';
import { buildPart2Chapters } from './chapters/part2_products_tech';
import { buildPart3Chapters } from './chapters/part3_market_gtm_ops';
import { buildPart4Chapters } from './chapters/part4_finance_risk_appendix';

export function getAllBusinessPlanChapters(): BusinessPlanChapter[] {
  return [
    ...buildPart1Chapters(),
    ...buildPart2Chapters(),
    ...buildPart3Chapters(),
    ...buildPart4Chapters(),
  ];
}
