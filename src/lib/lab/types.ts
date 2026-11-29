// Daily UI Lab — core domain types (docs/TASKS.md §8)
export type ComponentStatus =
  | 'generating' | 'validating' | 'pending_review' | 'approved' | 'published' | 'rejected' | 'failed';

export const STATUS_LABEL: Record<ComponentStatus, string> = {
  generating: 'Đang tạo', validating: 'Đang kiểm tra', pending_review: 'Chờ duyệt',
  approved: 'Đã duyệt', published: 'Đã xuất bản', rejected: 'Đã từ chối', failed: 'Thất bại',
};

export interface UiComponent {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: string;
  tags: string[];
  framework: 'React';
  animationType: string;
  /** key of the live preview implementation in previews.tsx, or a generator template key */
  previewKey: string;
  previewConfig?: { accent?: string; label?: string; value?: string };
  jsxCode: string;
  cssCode: string;
  htmlCode?: string;
  dependencies: string[];
  usageExample: string;
  generatedBy: string; // 'starter-library' | AI model name | 'local-generator'
  generationId?: string;
  status: ComponentStatus;
  favoritesCount: number;
  createdAt: string;
  publishedAt?: string;
  source: 'starter' | 'generated' | 'api';
}

export interface GenerationJob {
  id: string;
  generationType: 'manual' | 'daily' | 'automation';
  prompt: string;
  ideaTitle?: string;
  status: 'queued' | 'running' | 'validating' | 'succeeded' | 'failed';
  model: string;
  componentId?: string;
  errorMessage?: string;
  validationSummary?: string;
  startedAt: string;
  completedAt?: string;
}

export interface GenerationIdea {
  id: string;
  title: string;
  concept: string;
  category: string;
  uniquenessNotes: string;
  status: 'considered' | 'used' | 'rejected';
  createdAt: string;
}

export interface AutomationLog {
  id: string;
  workflowId?: string;
  executionId?: string;
  generationId?: string;
  status: 'success' | 'failed' | 'info';
  message: string;
  startedAt: string;
  completedAt?: string;
}

export interface LabSettings {
  dailyEnabled: boolean;
  schedule: string; // cron-like label, e.g. "07:00"
  autoPublish: boolean;
  model: string;
  n8nBaseUrl: string; // n8n qua Tailscale Funnel, vd https://desktop-pnqioet.tail3bc25f.ts.net
  googleDocId: string; // '' = chưa chọn Google Doc đích
  githubRepo: string; // owner/repo đích khi duyệt
  githubBranch: string; // nhánh đích khi duyệt (main)
  autoPushOnApprove: boolean; // duyệt → tự đẩy GitHub + deploy
  aiProviders: Record<ProviderId, ProviderConfig>; // khóa API các nhà cung cấp AI
  activeProvider: 'local' | ProviderId; // nguồn tạo component mặc định ở AI Generator
}

export type ProviderId = 'openai' | 'groq' | 'ollama' | 'sakana';

export interface ProviderConfig {
  enabled: boolean;
  apiKey: string;   // chỉ lưu ở trình duyệt của chủ repo (localStorage); UI không bao giờ hiển thị lại giá trị
  keyUpdatedAt?: string; // lần lưu key gần nhất (chỉ metadata, giống MindFlow)
  baseUrl: string;
  model: string;
}

export interface OutboxItem {
  id: string;
  kind: 'google-doc' | 'github-push';
  componentId: string;
  componentName: string;
  status: 'queued' | 'sent' | 'failed';
  detail: string;
  createdAt: string;
  updatedAt: string;
}

export const CATEGORIES = [
  'Buttons', 'Cards', 'Dashboard', 'Loaders', 'Backgrounds',
  'Pricing', 'Notifications', 'Data Viz', 'Search', 'Navigation', 'Forms',
] as const;

export const slugify = (s: string): string =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
