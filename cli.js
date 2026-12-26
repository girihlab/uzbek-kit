#!/usr/bin/env node
import * as u from './uzbek-kit.js';
const commands = { cyr: u.toCyrillic, lat: u.toLatin, num: u.numberToWords, som: u.somToWords, phone: u.formatPhone, date: u.formatDate };
const [name, ...rest] = process.argv.slice(2);
if (!Object.hasOwn(commands, name ?? '') || !rest.length) {
  console.error('Usage: uzbek-kit <cyr|lat|num|som|phone|date> <value>');
  process.exit(1);
}
try {
  const result = commands[name](rest.join(' '));
  if (result === null) throw new Error('Invalid phone number');
  console.log(result);
} catch (e) { console.error(e.message); process.exit(1); }
