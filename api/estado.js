// Função de servidor do Vercel: indica se o LEXDESK está no ar e que versão está publicada.
// Endereço: /api/estado
const fs = require('fs');
const path = require('path');

module.exports = function handler(req, res) {
  let versao = null;
  try {
    versao = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'version.json'), 'utf8'));
  } catch (e) { /* sem ficheiro de versão */ }
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({ ok: true, servico: 'LEXDESK', versao: versao, hora: new Date().toISOString() });
};
