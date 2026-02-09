
export interface Sequence {
  id: string;
  days: number[];
  month: number;
  timestamp: number;
  hits?: number; // Hits compared to previous prediction
}

export interface Prediction {
  days: number[];
  month: number;
}

export enum ButtonType {
  DAY = 'day',
  MONTH = 'month'
}
