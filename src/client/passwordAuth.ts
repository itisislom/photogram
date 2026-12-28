import { createPasswordKdf, derivePasswordProof, isPasswordKdf } from '../passwordProof';

type FetchLike = (
  input: string,
  init?: Record<string, unknown>,
) => Promise<{ ok: boolean; status?: number; json: () => Promise<unknown> }>;

const pageFetch: FetchLike = (input, init) => fetch(input, init as RequestInit);

async function postJson(fetchImpl: FetchLike, url: string, body: Record<string, unknown>): Promise<Record<string, unknown>> {
  const res = await fetchImpl(url, {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) {
    throw Object.assign(new Error(String(data.error || '')), {
      code: String(data.code || 'FAILED'),
      status: res.status,
      userMessage: String(data.error || ''),
    });
  }
  return data;
}

async function lookupKdf(fetchImpl: FetchLike, login: string): Promise<string> {
  const data = await postJson(fetchImpl, '/api/auth/password-kdf', login ? { login } : {});
  if (data.legacy === true) return '';
  const kdf = String(data.kdf || '');
  if (!isPasswordKdf(kdf)) throw new Error('Unsupported password settings');
  return kdf;
}

export async function newPasswordCredential(password: string): Promise<{ password: string; password_kdf: string }> {
  const kdf = createPasswordKdf();
  return { password: await derivePasswordProof(password, kdf), password_kdf: kdf };
}

export async function loginCredential(
  login: string,
  password: string,
  fetchImpl: FetchLike = pageFetch,
): Promise<{ password: string; legacy: boolean }> {
  const kdf = await lookupKdf(fetchImpl, login);
  return kdf
    ? { password: await derivePasswordProof(password, kdf), legacy: false }
    : { password, legacy: true };
}

export async function upgradePassword(password: string, fetchImpl: FetchLike = pageFetch): Promise<string> {
  const next = await newPasswordCredential(password);
  await postJson(fetchImpl, '/api/auth/upgrade-password', {
    password,
    new_password: next.password,
    password_kdf: next.password_kdf,
  });
  return next.password;
}

export async function ownPasswordCredential(password: string, fetchImpl: FetchLike = pageFetch): Promise<string> {
  const kdf = await lookupKdf(fetchImpl, '');
  if (kdf) return derivePasswordProof(password, kdf);
  try {
    return await upgradePassword(password, fetchImpl);
  } catch (err) {
    const status = Number((err as { status?: number } | null)?.status || 0);
    if (status >= 500) return password;
    if (status === 409) {
      const fresh = await lookupKdf(fetchImpl, '');
      if (fresh) return derivePasswordProof(password, fresh);
    }
    throw err;
  }
}
