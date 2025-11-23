export interface Note {
  id: string;
  title: string;
  content: string;
  updatedAt: number;
}

export enum AIActionType {
  POLISH = 'polish',
  SUMMARIZE = 'summarize',
  CONTINUE = 'continue'
}