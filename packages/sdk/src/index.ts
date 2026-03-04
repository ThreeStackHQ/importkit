declare global {
  interface Window {
    ImportKit: typeof ImportKitSDK;
  }
}

const BASE_URL =
  typeof window !== 'undefined'
    ? ((document.currentScript as HTMLScriptElement)?.getAttribute(
        'data-base-url',
      ) ?? 'https://importkit.threestack.io')
    : '';

interface OpenOptions {
  sessionId: string;
  onComplete?: (data: { rowsValid: number; rowsError: number }) => void;
}

interface CreateOptions {
  apiKey: string;
  schema: Array<{
    field: string;
    type: string;
    required?: boolean;
    unique?: boolean;
  }>;
  webhookUrl?: string;
  onComplete?: (data: { rowsValid: number; rowsError: number }) => void;
}

function createModal(
  sessionId: string,
  onComplete?: (data: { rowsValid: number; rowsError: number }) => void,
): void {
  const existing = document.getElementById('importkit-modal-overlay');
  if (existing) existing.remove();

  const overlay = document.createElement('div');
  overlay.id = 'importkit-modal-overlay';
  overlay.style.cssText =
    'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.7);z-index:999999;display:flex;align-items:center;justify-content:center;';

  const iframe = document.createElement('iframe');
  iframe.src = `${BASE_URL}/embed/${sessionId}`;
  iframe.style.cssText =
    'width:600px;max-width:95vw;height:500px;border:none;border-radius:12px;background:white;';
  iframe.allow = 'clipboard-write';

  const close = document.createElement('button');
  close.textContent = '\u00d7';
  close.style.cssText =
    'position:absolute;top:10px;right:20px;font-size:2rem;color:white;background:none;border:none;cursor:pointer;z-index:1000000;';
  close.onclick = () => overlay.remove();

  overlay.appendChild(iframe);
  overlay.appendChild(close);
  overlay.onclick = (e) => {
    if (e.target === overlay) overlay.remove();
  };
  document.body.appendChild(overlay);

  const handler = (e: MessageEvent) => {
    if (e.data?.type === 'importkit:complete') {
      onComplete?.(e.data);
      window.dispatchEvent(
        new CustomEvent('importkit:complete', { detail: e.data }),
      );
      window.removeEventListener('message', handler);
      overlay.remove();
    }
  };
  window.addEventListener('message', handler);
}

const ImportKitSDK = {
  open({ sessionId, onComplete }: OpenOptions): void {
    createModal(sessionId, onComplete);
  },

  async create({
    apiKey,
    schema,
    webhookUrl,
    onComplete,
  }: CreateOptions): Promise<void> {
    const res = await fetch(`${BASE_URL}/api/v1/sessions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-API-Key': apiKey },
      body: JSON.stringify({ schema, webhookUrl }),
    });
    if (!res.ok) throw new Error('Failed to create import session');
    const { id } = await res.json();
    createModal(id, onComplete);
  },
};

if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    const script = document.querySelector(
      'script[data-api-key]',
    ) as HTMLScriptElement | null;
    if (script) {
      const apiKey = script.getAttribute('data-api-key');
      const schemaAttr = script.getAttribute('data-schema');
      if (apiKey && schemaAttr) {
        try {
          const schema = JSON.parse(schemaAttr);
          document.querySelectorAll('[data-importkit]').forEach((el) => {
            el.addEventListener('click', () =>
              ImportKitSDK.create({ apiKey, schema }),
            );
          });
        } catch {
          // ignore invalid schema
        }
      }
    }
  });
}

export default ImportKitSDK;
export const { open, create } = ImportKitSDK;

if (typeof window !== 'undefined') {
  window.ImportKit = ImportKitSDK;
}
