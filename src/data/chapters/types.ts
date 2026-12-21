import type { EvidenceStatus } from '../registers';

export type DiagramId =
  | 'ecosystem_architecture'
  | 'tam_sam_som'
  | 'ai_multi_model_routing'
  | 'revenue_flywheel'
  | 'financial_trajectory';

export type ChapterBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'subheading'; title: string }
  | { type: 'bullets'; items: string[] }
  | { type: 'callout'; title: string; text: string }
  | {
      type: 'table';
      caption: string;
      headers: string[];
      rows: (string | number)[][];
      numericColumns?: number[];
    }
  | { type: 'diagram'; id: DiagramId; caption: string };

export interface BusinessPlanChapter {
  number: number;
  title: string;
  part: string;
  evidenceClassification: EvidenceStatus;
  summary: string;
  blocks: ChapterBlock[];
}

export function fmtUsd(val: number): string {
  const abs = Math.abs(val);
  const sign = val < 0 ? '-' : '';
  if (abs >= 1_000_000_000) return `${sign}$${(abs / 1_000_000_000).toFixed(2)}B`;
  if (abs >= 1_000_000) return `${sign}$${(abs / 1_000_000).toFixed(2)}M`;
  if (abs >= 1_000) return `${sign}$${(abs / 1_000).toFixed(1)}k`;
  return `${sign}$${Math.round(abs).toLocaleString('en-US')}`;
}

export function fmtExactUsd(val: number): string {
  const sign = val < 0 ? '-' : '';
  return `${sign}$${Math.abs(Math.round(val)).toLocaleString('en-US')}`;
}

export function fmtNum(val: number): string {
  if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(2)}M`;
  if (val >= 1_000) return `${(val / 1_000).toFixed(1)}k`;
  return Math.round(val).toLocaleString('en-US');
}
