import { STATUS_LABEL, ProjectStatus } from '../lib/types';
export function Badge({ status }: { status: string }) {
  return <span className={`badge s-${status}`}>{STATUS_LABEL[status as ProjectStatus] ?? status}</span>;
}
