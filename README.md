# uzbek-kit

Oʻzbekcha matn, raqam va pul summalari bilan ishlash uchun kichik JavaScript kutubxona. Tashqi bogʻliqliklari yoʻq.

*A small, dependency-free JavaScript library for Uzbek text: Latin/Cyrillic conversion, numbers and soʻm amounts in words, phone and date formatting.*

## Usage

Requires Node.js 20 or newer. Copy `uzbek-kit.js` into your project, or clone this repository.

```js
import { toCyrillic, toLatin, numberToWords, somToWords, formatSom, formatPhone, formatDate } from './uzbek-kit.js';

toCyrillic("O'zbekiston");      // Ўзбекистон
toLatin('Самарқанд шаҳри');     // Samarqand shahri
toLatin('ғоя', { typographic: true }); // gʻoya
numberToWords(1234);            // bir ming ikki yuz o'ttiz to'rt
somToWords(1250000);            // Bir million ikki yuz ellik ming so'm 00 tiyin
somToWords(5, { script: 'cyrillic' }); // Беш сўм 00 тийин
formatSom('1250.5');            // 1 250,50 so'm
formatPhone('901234567');       // +998 90 123 45 67
formatDate('2026-12-26');       // 2026-yil 26-dekabr
```

Command line:

```sh
node cli.js som 1250000
node cli.js cyr "Salom, dunyo"
```

Browser demo: run `npx serve .` and open the address it prints.

## Known limits

- Conversion follows rules plus a short list of common loanwords (`konsert` → `концерт`, `sentabr` → `сентябрь`). Rarer ones can still lose a soft sign or `ц`. Please report them.
- Links, email addresses, Roman numerals and names with W or a lone C, such as WhatsApp, are left as they are. Other foreign names and HTML tags are converted.
- `formatPhone` checks the shape of a number, not whether it exists.
- Pass amounts above 2^53 as strings.

## Contributing

Report wrong conversions in Issues with the input, the result, and the expected text. For code changes, add a test and run `npm test`.

## License

MIT
