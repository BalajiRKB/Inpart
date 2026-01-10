export interface Metrics {
  depth: number;
  clarity: number;
  confidence: number;
}

export interface Message {
  _id?: string;
  role: 'system' | 'user' | 'assistant';
  content: string;
  metrics?: Metrics;
  timestamp: string;
}

export interface Session {
  _id: string;
  role: string;
  history: Message[];
  startTime: string;
}