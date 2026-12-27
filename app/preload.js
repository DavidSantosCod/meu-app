/* Só o necessário para arrastar arquivos para a janela: descobre o caminho do arquivo solto. */
const { contextBridge, webUtils } = require('electron');
contextBridge.exposeInMainWorld('dsNative', { pathOf: (file) => { try { return webUtils.getPathForFile(file); } catch { return ''; } } });
