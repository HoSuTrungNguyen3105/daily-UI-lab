import type { Role } from './rbac';
export interface User { id: string; email: string; name: string; role: Role }
export type ProjectStatus =
  | 'DRAFT' | 'ANALYZING' | 'SOLUTION' | 'ESTIMATING' | 'PRICING'
  | 'PROPOSAL' | 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED';
export const STATUS_LABEL: Record<ProjectStatus, string> = {
  DRAFT: 'Nháp', ANALYZING: 'Phân tích', SOLUTION: 'Thiết kế giải pháp', ESTIMATING: 'Ước lượng',
  PRICING: 'Tính giá', PROPOSAL: 'Soạn proposal', PENDING_APPROVAL: 'Chờ duyệt', APPROVED: 'Đã duyệt', REJECTED: 'Từ chối',
};
export interface Customer { id: string; name: string; industry?: string; contactEmail?: string }
export interface Lead { id: string; title: string; source?: string; status: string; customer: Customer; createdAt: string }
export interface Project { id: string; name: string; status: ProjectStatus; customer: Customer; updatedAt: string }
export interface RunEvent {
  runId: string; projectId: string; stage: string;
  status: 'QUEUED' | 'RUNNING' | 'SUCCEEDED' | 'FAILED';
  progress: number; message?: string; at: string;
}
export interface Money { amount: number; currency: string }
