# Invoice Generator

Make a clean invoice with Canadian tax presets and print it to PDF. No signup.

**Live demo: [essa-shakeel.github.io/invoice-generator/](https://essa-shakeel.github.io/invoice-generator/)**

[![Invoice Generator screenshot](assets/preview.png)](https://essa-shakeel.github.io/invoice-generator/)

[![tests](https://github.com/Essa-Shakeel/invoice-generator/actions/workflows/test.yml/badge.svg)](https://github.com/Essa-Shakeel/invoice-generator/actions/workflows/test.yml) ![license: MIT](https://img.shields.io/badge/license-MIT-blue) ![dependencies: 0](https://img.shields.io/badge/dependencies-0-brightgreen)

Tool #66 of **[Finance 100](https://github.com/Essa-Shakeel/finance-100)**: 100 free, open-source money tools by [Essa Shakeel](https://www.essashakeel.com). Category: Business & Freelance.

## Features

- Line items with quantity and rate, rounded to the cent
- Discount as a percentage or a fixed amount, capped at the subtotal
- Canadian sales tax presets for every province and territory, or a custom rate
- Due date from the issue date and net 15, 30 or 60 terms
- Print layout that hides the form and prints only the invoice; drafts save in your browser

## How it works

Each line is `qty x rate`. Tax is `(subtotal - discount) x tax rate`, and the total is the discounted amount plus tax. The next invoice number adds one to the trailing digits of the current number.

The full method, assumptions and limits are on the page under **How it works**.

## Run it locally

No build step and no dependencies. It is plain HTML, CSS and JavaScript modules.

```bash
git clone https://github.com/Essa-Shakeel/invoice-generator.git
cd invoice-generator
npx serve .            # or: python -m http.server 8000
```

Then open the URL it prints. Browsers block JavaScript modules on `file://`, so you need a local server rather than double-clicking `index.html`.

## Tests

```bash
node --test "test/*.test.mjs"
```

All the math lives in `js/calc.js` as pure functions with unit tests in `test/`. `js/app.js` connects them to the page, and GitHub Actions runs the tests on every push.

```
index.html        page and inputs
js/calc.js        the finance math (pure, tested)
js/app.js         UI wiring
js/fin.js         shared finance helpers (PMT, NPV, IRR, ...)
js/ui.js          formatting, forms, CSV, local storage
js/chart.js       tiny canvas charts, no libraries
test/             node:test unit tests
```

## Privacy

Everything runs in your browser. No accounts, no tracking, no server: nothing you type leaves your device.

## Disclaimer

This is an educational tool, not financial, tax, legal or investment advice. Check the results against official sources or a qualified professional before you make decisions.

## Contributing

Issues and pull requests are welcome. Keep the zero-dependency approach and add a test for any change to `js/calc.js`.

## License

[MIT](LICENSE) © 2026 [Essa Shakeel](https://www.essashakeel.com)
