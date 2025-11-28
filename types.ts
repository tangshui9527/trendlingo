export interface VocabCard {
  word: string;
  sentence: string;
  definition: string;
}

export enum Tab {
  INPUT = 'INPUT',
  SUMMARY = 'SUMMARY',
  STUDY = 'STUDY'
}

export enum SummaryLang {
  CN = 'Chinese',
  EN = 'English'
}

export interface LoadingState {
  isGenerating: boolean;
  message: string;
}