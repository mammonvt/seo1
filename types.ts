export type Page = 'Bảng điều khiển' | 'Nghiên cứu từ khóa' | 'Tạo dàn ý' | 'Trình soạn thảo' | 'Trung tâm xét duyệt' | 'Hiệu suất' | 'Lịch sử' | 'Thư viện';

export interface Keyword {
  kw: string;
  volume: number;
  kd: number;
  intent: 'Informational' | 'Navigational' | 'Commercial' | 'Transactional';
  cluster: string;
}

export interface Brief {
  targetKeyword: string;
  titleIdeas: string[];
  outline: { level: number; text: string }[];
  entities: string[];
  wordCount: number;
  cta: string;
  schemaType: string;
}

export interface SeoIssue {
  id: string;
  message: string;
  severity: 'high' | 'medium' | 'low';
  suggestion: string;
}

export type HistoryItemType = 'Từ khóa' | 'Dàn ý' | 'Bản nháp';

export interface HistoryItem {
  id: string;
  type: HistoryItemType;
  query: string;
  timestamp: number;
}

export type LibraryItemStatus = 'Bản nháp' | 'Đang xét duyệt' | 'Đã phê duyệt';

export interface LibraryItem {
  id: string;
  title: string;
  targetKeyword: string;
  content: string;
  savedAt: number;
  status: LibraryItemStatus;
}