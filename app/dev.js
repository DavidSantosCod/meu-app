/* Roda o motor e o servidor sem o Electron, para testes no navegador. Uso: node dev.js [pasta-de-dados] [porta] */
const path = require('node:path');
const { Engine } = require('./engine.js');
const { start, addresses } = require('./server.js');
const engine = new Engine({ dataDir: process.argv[2] || path.join(__dirname, '..', 'dados-teste'), appDir: __dirname });
start(engine, { webDir: path.join(__dirname, 'web'), port: Number(process.argv[3]) || engine.db.settings.port }).then(({ port }) => {
  engine.host.addresses = () => addresses(port);
  console.log('DS-Projetor (teste) em http://127.0.0.1:' + port + '/operador  senha ' + engine.db.settings.pin);
});
process.on('SIGINT', () => { engine.flushAll(); process.exit(0); });
process.on('SIGTERM', () => { engine.flushAll(); process.exit(0); });
