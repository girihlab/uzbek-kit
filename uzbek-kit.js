// uzbek-kit: Uzbek text, number and money helpers. No dependencies.

const LAT = { a: 'а', b: 'б', d: 'д', f: 'ф', g: 'г', h: 'ҳ', i: 'и', j: 'ж', k: 'к', l: 'л', m: 'м', n: 'н', o: 'о', p: 'п', q: 'қ', r: 'р', s: 'с', t: 'т', u: 'у', v: 'в', x: 'х', y: 'й', z: 'з' };
const LAT_PAIRS = { "o'": 'ў', "g'": 'ғ', sh: 'ш', ch: 'ч', yo: 'ё', yu: 'ю', ya: 'я', ye: 'е' };
const CYR = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', ё: 'yo', ж: 'j', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'x', ч: 'ch', ш: 'sh', щ: 'sh', ы: 'i', ь: '', э: 'e', ю: 'yu', я: 'ya', ў: "o'", қ: 'q', ғ: "g'", ҳ: 'h' };

const isLetter = (c) => c !== undefined && /\p{L}/u.test(c);
const isUpper = (c) => c !== undefined && c !== c.toLowerCase();
const isLower = (c) => c !== undefined && c !== c.toUpperCase();

/** Uzbek Latin to Cyrillic. Accepts any common apostrophe character. */
export function toCyrillic(text) {
  const s = String(text).replace(/(?<=\p{L})[ʻʼ‘’`´]/gu, "'");
  let out = '';
  for (let i = 0; i < s.length; ) {
    const c = s[i];
    const low = c.toLowerCase();
    const put = (r, n) => { out += isUpper(c) ? r.toUpperCase() : r; i += n; };

    // s'h separates two sounds: Is'hoq -> Исҳоқ
    if (low === 's' && s[i + 1] === "'" && s[i + 2]?.toLowerCase() === 'h') { put('с', 2); continue; }
    const pair = s.slice(i, i + 2).toLowerCase();
    // yo' is y + o', not yo + ': yo'l -> йўл
    if (LAT_PAIRS[pair] && !(pair === 'yo' && s[i + 2] === "'")) { put(LAT_PAIRS[pair], 2); continue; }
    if (low === 'e') {
      const prev = out[out.length - 1];
      put(!isLetter(prev) || /[аоуиэеёюяў]/i.test(prev) ? 'э' : 'е', 1);
      continue;
    }
    if (c === "'" && isLetter(s[i - 1]) && isLetter(s[i + 1])) {
      out += isUpper(s[i - 1]) && isUpper(s[i + 1]) ? 'Ъ' : 'ъ';
      i++;
      continue;
    }
    if (LAT[low]) put(LAT[low], 1);
    else { out += c; i++; }
  }
  return out;
}

/** Uzbek Cyrillic to Latin. `typographic: true` gives oʻ gʻ and ʼ instead of '. */
export function toLatin(text, { typographic = false } = {}) {
  const s = String(text);
  const turned = typographic ? 'ʻ' : "'";
  const tutuq = typographic ? 'ʼ' : "'";
  let out = '';
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    const low = c.toLowerCase();
    const prev = s[i - 1];
    const next = s[i + 1];
    let r;
    if (low === 'е') r = !isLetter(prev) || /[аоуиэеёюяўъь]/i.test(prev) ? 'ye' : 'e';
    else if (low === 'ц') r = prev && /[аоуиэеёюяў]/i.test(prev) ? 'ts' : 's';
    else if (low === 'ъ') r = next && /[еёюя]/i.test(next) ? '' : tutuq;
    else if (low === 'с' && next?.toLowerCase() === 'ҳ') r = 's' + tutuq;
    else if (low in CYR) r = CYR[low].replace("'", turned);
    else { out += c; continue; }

    if (isUpper(c)) {
      const allCaps = isUpper(next) || (isUpper(prev) && !isLower(next));
      r = allCaps ? r.toUpperCase() : r.charAt(0).toUpperCase() + r.slice(1);
    }
    out += r;
  }
  return out;
}

const ONES = ['', 'bir', 'ikki', 'uch', "to'rt", 'besh', 'olti', 'yetti', 'sakkiz', "to'qqiz"];
const TENS = ['', "o'n", 'yigirma', "o'ttiz", 'qirq', 'ellik', 'oltmish', 'yetmish', 'sakson', "to'qson"];
const SCALES = ['', 'ming', 'million', 'milliard', 'trillion', 'kvadrillion'];

function toInteger(value) {
  if (typeof value === 'number' && !Number.isSafeInteger(value)) {
    throw new RangeError('Expected a safe integer; pass large values as a string or BigInt');
  }
  const s = String(value).replace(/[\s_]/g, '');
  if (!/^-?\d+$/.test(s)) throw new TypeError(`Not an integer: ${value}`);
  return BigInt(s);
}

/** 1234 -> "bir ming ikki yuz o'ttiz to'rt" */
export function numberToWords(value, { script = 'latin' } = {}) {
  let n = toInteger(value);
  const negative = n < 0n;
  if (negative) n = -n;
  if (n >= 10n ** 18n) throw new RangeError('Numbers must be below 10^18');
  const parts = [];
  for (let scale = 0; n > 0n; scale++, n /= 1000n) {
    const g = Number(n % 1000n);
    if (!g) continue;
    const h = Math.floor(g / 100);
    parts.unshift([h && `${ONES[h]} yuz`, TENS[Math.floor(g / 10) % 10], ONES[g % 10], SCALES[scale]].filter(Boolean).join(' '));
  }
  const words = (negative ? 'minus ' : '') + (parts.join(' ') || 'nol');
  return script === 'cyrillic' ? toCyrillic(words) : words;
}

function parseAmount(value) {
  const s = String(value).replace(/[\s_]/g, '').replace(',', '.');
  const m = /^(\d+)(?:\.(\d{1,2}))?$/.exec(s);
  if (!m) throw new TypeError(`Not a valid amount (max 2 decimals, not negative): ${value}`);
  if (typeof value === 'number' && value > Number.MAX_SAFE_INTEGER) throw new RangeError('Pass large amounts as a string');
  return { som: m[1], tiyin: (m[2] ?? '').padEnd(2, '0') };
}

/** Amount in words, for contracts and invoices. */
export function somToWords(value, { script = 'latin' } = {}) {
  const { som, tiyin } = parseAmount(value);
  const w = `${numberToWords(som)} so'm ${tiyin} tiyin`;
  const result = w[0].toUpperCase() + w.slice(1);
  return script === 'cyrillic' ? toCyrillic(result) : result;
}

/** 1250000 -> "1 250 000 so'm" */
export function formatSom(value) {
  const { som, tiyin } = parseAmount(value);
  const grouped = BigInt(som).toString().replace(/\B(?=(\d{3})+$)/g, ' ');
  return `${grouped}${tiyin === '00' ? '' : ',' + tiyin} so'm`;
}

/** Returns "+998 90 123 45 67", or null when the shape is wrong. */
export function formatPhone(value) {
  const s = String(value).trim();
  if (!/^\+?[\d\s()-]+$/.test(s)) return null;
  const m = /^(?:998)?(\d{2})(\d{3})(\d{2})(\d{2})$/.exec(s.replace(/\D/g, ''));
  if (!m || (s.startsWith('+') && !s.replace(/\D/g, '').startsWith('998'))) return null;
  return `+998 ${m.slice(1).join(' ')}`;
}

const MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];

/** "2026-12-26" -> "2026-yil 26-dekabr" */
export function formatDate(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  const d = m && new Date(`${iso}T00:00:00Z`);
  if (!m || Number.isNaN(+d) || d.toISOString().slice(0, 10) !== iso) throw new TypeError(`Expected a real YYYY-MM-DD date: ${iso}`);
  return `${m[1]}-yil ${+m[3]}-${MONTHS[m[2] - 1]}`;
}
