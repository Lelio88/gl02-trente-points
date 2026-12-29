/** load.js — Charge les scripts du site dans Node (ils s'attachent à globalThis.SRASA). */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const ROOT = path.join(__dirname, '..');
['abnf', 'adt', 'run', 'check'].forEach((f) => require(path.join(ROOT, 'js/engines', f + '.js')));
const dir = path.join(ROOT, 'js/data');
fs.readdirSync(dir).filter((f) => f.endsWith('.js')).sort().forEach((f) => require(path.join(dir, f)));
module.exports = { SR: globalThis.SRASA, ROOT };
