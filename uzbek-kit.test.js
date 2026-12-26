import test from 'node:test';
import assert from 'node:assert/strict';
import * as u from './uzbek-kit.js';

const eq = (fn, rows) => rows.forEach(([a, b]) => assert.equal(fn(a), b, `input: ${a}`));

test('toCyrillic', () => eq(u.toCyrillic, [
  ["O'zbekiston", 'Ўзбекистон'], ['Oʻzbekiston', 'Ўзбекистон'], ['O‘ZBEKISTON', 'ЎЗБЕКИСТОН'],
  ["yo'l", 'йўл'], ["YO'L", 'ЙЎЛ'], ["Is'hoq", 'Исҳоқ'], ["ma'no", 'маъно'], ['yer', 'ер'], ['ekran', 'экран'],
  ['poema', 'поэма'], ['kecha', 'кеча'], ['Shahar', 'Шаҳар'], ["tog'", 'тоғ'], ["'salom'", "'салом'"], ['2026, OK', '2026, ОК'],
]));
test('toLatin', () => eq(u.toLatin, [
  ['Ўзбекистон', "O'zbekiston"], ['йўл', "yo'l"], ['Исҳоқ', "Is'hoq"], ['маъно', "ma'no"], ['ер', 'yer'], ['поэма', 'poema'],
  ['объект', 'obyekt'], ['цирк', 'sirk'], ['полиция', 'politsiya'], ['ШАҲАР', 'SHAHAR'], ['Шаҳар', 'Shahar'], ['БОШ', 'BOSH'], ['Ёш', 'Yosh'],
]));
test('typographic apostrophes', () => assert.equal(u.toLatin('ғоя, маъно', { typographic: true }), 'gʻoya, maʼno'));
test('round trip', () => {
  for (const s of ["Samarqand shahrida yangi o'quv markazi ochildi", "Bu yo'l juda uzoq, lekin go'zal", "e'lon", "mo'jiza"]) assert.equal(u.toLatin(u.toCyrillic(s)), s);
});
test('numberToWords', () => {
  eq(u.numberToWords, [[0, 'nol'], [10, "o'n"], [105, 'bir yuz besh'], [1000, 'bir ming'], [1234, "bir ming ikki yuz o'ttiz to'rt"], [1000001, 'bir million bir'], [-7, 'minus yetti'], ['1 000 000 000', 'bir milliard']]);
  assert.equal(u.numberToWords(14, { script: 'cyrillic' }), 'ўн тўрт');
  for (const bad of [1.5, NaN, 'abc', '', 2 ** 60]) assert.throws(() => u.numberToWords(bad));
  assert.throws(() => u.numberToWords(10n ** 18n));
});
test('som', () => {
  eq(u.somToWords, [[1250000, "Bir million ikki yuz ellik ming so'm 00 tiyin"], ['99,5', "To'qson to'qqiz so'm 50 tiyin"]]);
  assert.equal(u.somToWords(5, { script: 'cyrillic' }), 'Беш сўм 00 тийин');
  eq(u.formatSom, [[1250000, "1 250 000 so'm"], ['1250.5', "1 250,50 so'm"], [999, "999 so'm"]]);
  for (const bad of [-1, '1.234', '', 'x']) assert.throws(() => u.somToWords(bad));
});
test('formatPhone', () => eq(u.formatPhone, [
  ['901234567', '+998 90 123 45 67'], ['+998 (90) 123-45-67', '+998 90 123 45 67'], ['12345', null], ['+7 901 234 56 78', null], ['+901234567', null], ['90abc1234567', null],
]));
test('formatDate', () => {
  assert.equal(u.formatDate('2026-12-26'), '2026-yil 26-dekabr');
  for (const bad of ['2026-02-30', '26.12.2026', '2026-13-01']) assert.throws(() => u.formatDate(bad));
});

const PAIRS = [
["obyekt", "объект"],
  ["subyekt", "субъект"],
  ["syezd", "съезд"],
  ["politsiya", "полиция"],
  ["konstitutsiya", "конституция"],
  ["premyer", "премьер"],
  ["kuryer", "курьер"],
  ["karyera", "карьера"],
  ["pyesa", "пьеса"],
  ["batalyon", "батальон"],
  ["bulyon", "бульон"],
  ["kompyuter", "компьютер"],
  ["intervyu", "интервью"],
  ["byudjet", "бюджет"],
  ["sentabr", "сентябрь"],
  ["oktabr", "октябрь"],
  ["yanvar", "январь"],
  ["aprel", "апрель"],
  ["iyul", "июль"],
  ["dunyo", "дунё"],
  ["daryo", "дарё"],
  ["ketsin", "кетсин"],
  ["aytsa", "айтса"],
  ["yo'q", "йўқ"],
  ["Yo'ldosh", "Йўлдош"],
  ["XIX asr", "XIX аср"],
  ["WhatsApp orqali", "WhatsApp орқали"],
  ["sayt: https://kun.uz/news", "сайт: https://kun.uz/news"],
  ["ali@mail.uz", "ali@mail.uz"],
  ["mas'uliyat", "масъулият"],
  ["san'at", "санъат"],
  ["Qur'on", "Қуръон"],
  ["mo'jiza", "мўъжиза"],
  ["e'lon", "эълон"],
  ["ta'lim", "таълим"],
  ["yaxshi", "яхши"],
  ["choy", "чой"],
  ["G'afur G'ulom", "Ғафур Ғулом"],
  ["mototsikl", "мотоцикл"], ["film", "фильм"], ["avtomobil", "автомобиль"], ["avtomobilda", "автомобилда"], ["millatsevar", "миллатсевар"], ["davlatsiz", "давлатсиз"], ["Konsertda", "Концертда"], ["KONSERT", "КОНЦЕРТ"],
];
test('loanwords, links, numerals and names, both ways', () => {
  for (const [latin, cyrillic] of PAIRS) {
    assert.equal(u.toCyrillic(latin), cyrillic);
    if (cyrillic !== 'автомобилда') assert.equal(u.toLatin(cyrillic), latin);
  }
});
test('quotes around a word are kept', () => assert.equal(u.toCyrillic('‘kitob’ “gap”'), '‘китоб’ “гап”'));
test('long input without spaces stays fast', () => {
  const start = Date.now();
  for (const part of ['a-', 'a.', "o'", 'a@', 'www.']) u.toCyrillic(part.repeat(20000));
  assert.ok(Date.now() - start < 3000);
});
