// Recalcula os hashes dos scripts inline na CSP do index.html.
//   node tools/csp.mjs              grava os hashes (rodar depois de qualquer edição de <script>)
//   node tools/csp.mjs --verificar  só confere; sai com erro se estiver desatualizado (usado no deploy)
// Um caminho extra confere outro index.html: node tools/csp.mjs --verificar site/index.html
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const args = process.argv.slice(2), verificar = args.includes('--verificar');
const arquivo = args.find(a => !a.startsWith('--')) ?? new URL('../index.html', import.meta.url);
const html = readFileSync(arquivo, 'utf8');
const hashes = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
  // o navegador calcula o hash com as quebras de linha já normalizadas
  .map(m => `'sha256-${createHash('sha256').update(m[1].replace(/\r\n?/g, '\n')).digest('base64')}'`);
const onde = /(<meta http-equiv="Content-Security-Policy" content="[^"]*?script-src )([^;"]*)/;
const meta = html.match(onde);
if (verificar && !html.includes('Content-Security-Policy')) { console.log('Sem CSP neste arquivo: nada a conferir.'); process.exit(0); }
if (!hashes.length || !meta) { console.error('CSP ou script inline não encontrado no index.html.'); process.exit(1); }
const novo = hashes.join(' ');
if (meta[2] === novo) console.log(`CSP em dia: ${hashes.length} scripts.`);
else if (verificar) { console.error('CSP desatualizada: o app abriria em branco. Rode: node tools/csp.mjs'); process.exit(1); }
else { writeFileSync(arquivo, html.replace(onde, (_, a) => a + novo)); console.log(`CSP atualizada: ${hashes.length} scripts.`); }
