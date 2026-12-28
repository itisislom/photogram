const ROUND_ITERATIONS = 100_000;
const DEFAULT_ROUNDS = 6;
const MAX_ROUNDS = 12;
const PROOF_PREFIX = 'pgk1.';
const PROOF_RE = /^pgk1\.[A-Za-z0-9_-]{43}$/;
const KDF_RE = /^([0-9]{1,2})\.([A-Za-z0-9_-]{22})$/;

export const MIN_PASSWORD_LEN = 10;

const COMMON_PASSWORDS = new Set([
  '0123456789', '1234567890', '9876543210', '1q2w3e4r5t', '1qaz2wsx3edc', 'zaq12wsx', 'q1w2e3r4t5',
  'qazwsxedc', '1234qwer', 'qwer1234', 'abcd1234', 'abc12345', 'a1b2c3d4', 'a1b2c3d4e5', 'trustno1',
]);

const COMMON_WORDS = new Set([
  'password', 'passwort', 'parol', 'parolim', 'qwerty', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm', 'admin',
  'administrator', 'letmein', 'welcome', 'iloveyou', 'sunshine', 'princess', 'football', 'baseball',
  'dragon', 'monkey', 'master', 'shadow', 'superman', 'batman', 'photogram', 'instagram', 'telegram',
  'whatsapp', 'google', 'secret', 'login', 'user', 'test', 'changeme', 'uzbekistan', 'tashkent',
  'kazakhstan', 'russia', 'moskva', 'пароль', 'йцукен', 'йцукенгшщзхъ', 'привет', 'любовь', 'солнышко',
  'россия', 'москва', 'узбекистан', 'ташкент', 'казахстан',
]);

const KEY_ROWS = ['1234567890', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm', 'йцукенгшщзхъ', 'фывапролджэ', 'ячсмитьбю'];

function isNeighbour(a: string, b: string): boolean {
  if (a === b || Math.abs(a.charCodeAt(0) - b.charCodeAt(0)) === 1) return true;
  return KEY_ROWS.some((row) => row.includes(a) && row.includes(b) && Math.abs(row.indexOf(a) - row.indexOf(b)) === 1);
}

export function isWeakPassword(password: string, username: string): boolean {
  const lower = String(password || '').trim().toLowerCase();
  const compact = lower.replace(/[^\p{L}\p{N}]/gu, '');
  if (!lower || new Set(lower).size < 5) return true;
  if (/^[0-9]+$/.test(compact) && lower.length < 16) return true;
  if (COMMON_PASSWORDS.has(compact)) return true;

  const user = String(username || '').trim().toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  if (user.length >= 3) {
    const reversed = Array.from(user).reverse().join('');
    if ([user, reversed].some((u) => compact.includes(u) && compact.length - u.length < 6)) return true;
  }

  const word = lower
    .replace(/^[^\p{L}@$]+|[^\p{L}]+$/gu, '')
    .replace(/[@4]/g, 'a')
    .replace(/[$5]/g, 's')
    .replace(/[!1]/g, 'i')
    .replace(/0/g, 'o')
    .replace(/3/g, 'e')
    .replace(/[^\p{L}]/gu, '');
  if (COMMON_WORDS.has(word)) return true;

  const chars = Array.from(lower);
  let neighbours = 0;
  for (let i = 1; i < chars.length; i++) if (isNeighbour(chars[i - 1], chars[i])) neighbours += 1;
  return chars.length < 16 && neighbours >= (chars.length - 1) * 0.7;
}

export function passwordProblem(password: string, username: string): '' | 'short' | 'weak' {
  if (String(password || '').length < MIN_PASSWORD_LEN) return 'short';
  return isWeakPassword(password, username) ? 'weak' : '';
}

function toBase64Url(bytes: Uint8Array): string {
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(value: string): Uint8Array {
  const bin = atob(value.replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

export function isPasswordProof(value: string): boolean {
  return PROOF_RE.test(value);
}

function parseKdf(kdf: string): { rounds: number; salt: Uint8Array } | null {
  const m = KDF_RE.exec(String(kdf || ''));
  const rounds = m ? Number(m[1]) : 0;
  if (!m || rounds < DEFAULT_ROUNDS || rounds > MAX_ROUNDS) return null;
  return { rounds, salt: fromBase64Url(m[2]) };
}

export function isPasswordKdf(kdf: string): boolean {
  return parseKdf(kdf) !== null;
}

export function formatPasswordKdf(salt: Uint8Array): string {
  return `${DEFAULT_ROUNDS}.${toBase64Url(salt.slice(0, 16))}`;
}

export function createPasswordKdf(): string {
  return formatPasswordKdf(crypto.getRandomValues(new Uint8Array(16)));
}

export async function derivePasswordProof(password: string, kdf: string): Promise<string> {
  const params = parseKdf(kdf);
  if (!params) throw new Error('Unsupported password settings');
  const enc = new TextEncoder();
  let material: Uint8Array = enc.encode(password);
  for (let round = 1; round <= params.rounds; round++) {
    const salt = new Uint8Array(17);
    salt.set(params.salt);
    salt[16] = round;
    const key = await crypto.subtle.importKey('raw', material as BufferSource, 'PBKDF2', false, ['deriveBits']);
    material = new Uint8Array(
      await crypto.subtle.deriveBits(
        { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ROUND_ITERATIONS },
        key,
        256,
      ),
    );
  }
  const master = await crypto.subtle.importKey('raw', material as BufferSource, 'HKDF', false, ['deriveBits']);
  const proof = await crypto.subtle.deriveBits(
    { name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(0), info: enc.encode('pg-auth-v1') },
    master,
    256,
  );
  return PROOF_PREFIX + toBase64Url(new Uint8Array(proof));
}
