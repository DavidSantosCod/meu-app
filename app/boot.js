/* Partida do DS-Projetor: usa a atualização mais nova já baixada e conferida; se ela falhar ao abrir, volta sozinho para a versão instalada. */
'use strict';
const { app } = require('electron');
const fs = require('node:fs');
const path = require('node:path');

app.setName('DS-Projetor');
const buildOf = (dir) => { try { return Number(JSON.parse(fs.readFileSync(path.join(dir, 'build.json'), 'utf8')).build) || 0; } catch { return 0; } };
const bundled = __dirname, updates = path.join(app.getPath('userData'), 'atualizacoes');
let chosen = bundled, build = buildOf(bundled), flag = '';
try {
  for (const name of fs.readdirSync(updates)) {
    const dir = path.join(updates, name), code = path.join(dir, 'app'), number = Number(name);
    if (!(number > build) || !fs.existsSync(path.join(dir, 'pronto')) || fs.existsSync(path.join(dir, 'falhou')) || !fs.existsSync(path.join(code, 'main.js'))) continue;
    chosen = code; build = number;
  }
} catch { /* nenhuma atualização baixada */ }
if (chosen !== bundled) {
  flag = path.join(path.dirname(chosen), 'iniciando');
  if (fs.existsSync(flag)) {
    // Da última vez esta atualização não chegou a abrir a janela: deixa de usá-la.
    try { fs.writeFileSync(path.join(path.dirname(chosen), 'falhou'), 'não abriu'); fs.unlinkSync(flag); } catch { /* segue com a instalada */ }
    chosen = bundled; flag = '';
  } else { try { fs.writeFileSync(flag, String(Date.now())); } catch { flag = ''; } }
}
global.dsBoot = { bundled, updates, flag, usingUpdate: chosen !== bundled };
try { require(path.join(chosen, 'main.js')); } catch (error) {
  if (chosen === bundled) throw error;
  try { fs.writeFileSync(path.join(path.dirname(chosen), 'falhou'), String(error && error.stack || error)); } catch { /* sem como anotar */ }
  global.dsBoot = { bundled, updates, flag: '', usingUpdate: false };
  require(path.join(bundled, 'main.js'));
}
