import { pushComponentToGithub, saveComponentToGoogleDoc, type SendResult } from './integrations';
import { addAutomationLog, addOutbox, uid, updateOutbox, type LabState } from './store';
import type { UiComponent } from './types';

// Owner's flow (2026-11-28): components live on the client. When AI finishes
// generating → send to Google Doc via n8n. When the owner approves → push to
// GitHub main via n8n → GitHub Actions runs the deploy. Every attempt is
// logged and queued in the outbox so failures can be retried from Automation.

export async function flowSaveToDoc(state: LabState, c: UiComponent): Promise<SendResult> {
  const itemId = uid('out');
  addOutbox({ id: itemId, kind: 'google-doc', componentId: c.id, componentName: c.name, status: 'queued', detail: 'Đang gửi qua n8n…', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
  const r = await saveComponentToGoogleDoc(state.settings, c);
  updateOutbox(itemId, { status: r.ok ? 'sent' : 'failed', detail: r.detail });
  addAutomationLog({ id: uid('log'), status: r.ok ? 'success' : 'failed', message: `Lưu Google Doc “${c.name}”: ${r.detail}`, startedAt: new Date().toISOString() });
  return r;
}

export async function flowPushToGithub(state: LabState, c: UiComponent): Promise<SendResult> {
  const itemId = uid('out');
  addOutbox({ id: itemId, kind: 'github-push', componentId: c.id, componentName: c.name, status: 'queued', detail: 'Đang đẩy qua n8n…', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
  const r = await pushComponentToGithub(state.settings, c);
  updateOutbox(itemId, { status: r.ok ? 'sent' : 'failed', detail: r.detail });
  addAutomationLog({ id: uid('log'), status: r.ok ? 'success' : 'failed', message: `Đẩy GitHub ${state.settings.githubRepo}@${state.settings.githubBranch} “${c.name}”: ${r.detail}${r.ok ? ' Push lên main sẽ kích hoạt GitHub Actions chạy npm run deploy.' : ''}`, startedAt: new Date().toISOString() });
  return r;
}

export async function retryOutbox(state: LabState, outboxId: string): Promise<SendResult | null> {
  const item = state.outbox.find((o) => o.id === outboxId);
  if (!item) return null;
  const c = state.generated.find((g) => g.id === item.componentId);
  if (!c) { updateOutbox(outboxId, { status: 'failed', detail: 'Component không còn trong bộ nhớ client.' }); return { ok: false, detail: 'Component không còn tồn tại.' }; }
  const r = item.kind === 'google-doc' ? await saveComponentToGoogleDoc(state.settings, c) : await pushComponentToGithub(state.settings, c);
  updateOutbox(outboxId, { status: r.ok ? 'sent' : 'failed', detail: r.detail });
  addAutomationLog({ id: uid('log'), status: r.ok ? 'success' : 'failed', message: `Gửi lại (${item.kind}) “${c.name}”: ${r.detail}`, startedAt: new Date().toISOString() });
  return r;
}
