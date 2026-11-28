// Helper to manage optional mock/demo mode when backend is offline
const MOCK_STORAGE_KEY = 'spk_use_mock_adapter';

export function isMockEnabled(): boolean {
  if (import.meta.env.VITE_USE_MOCK === 'true') return true;
  const stored = localStorage.getItem(MOCK_STORAGE_KEY);
  return stored === 'true';
}

export function setMockEnabled(enabled: boolean): void {
  localStorage.setItem(MOCK_STORAGE_KEY, enabled ? 'true' : 'false');
  window.dispatchEvent(new Event('mock-mode-changed'));
}
