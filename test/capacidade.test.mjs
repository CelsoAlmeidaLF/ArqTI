// Compara a capacidade do Angular (src/) com a do app 3D (index.html), que é o oficial.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

const ler = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
function carregar(arquivo, dependencias = {}) {
  const modulo = { exports: {} };
  const js = ts.transpileModule(ler(arquivo), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  new Function('exports', 'module', 'require', js)(modulo.exports, modulo, r => dependencias[r]);
  return modulo.exports;
}
// trecho das constantes e fórmulas de capacidade, tirado do próprio index.html
const html = ler('index.html'), trecho = html.slice(html.indexOf('const CAP_PERFIS'), html.indexOf('const ICONS = {'));
const app = new Function(`const txt = v => v, novoId = () => '';${trecho};return { CAP_PERFIS, CAP_TAXAS, CAP_OPCOES, capUso, capLimite };`)();

const dominio = carregar('src/app/domain/CalculadorCapacidade.ts');
const { CasoUsoDiagnosticarArquitetura } = carregar('src/app/application/CasoUsoDiagnosticarArquitetura.ts', {
  '../domain/CalculadorCapacidade.js': dominio, '../domain/SimuladorPropagacaoFalhas.js': {}
});
const calculador = new dominio.CalculadorCapacidade();
const NOMES = { cpu: 'Processador', ram: 'Memoria', disco: 'Disco', banda: 'Banda' };

test('consumo igual ao do app 3D em todos os perfis, taxas e quantidades', () => {
  for (const perfil of Object.keys(app.CAP_PERFIS)) for (const taxa of app.CAP_TAXAS) for (const usuarios of [1, 10, 100, 250, 1000, 5000, 100000]) {
    const a = app.capUso({ perfil, taxa, usuarios }), b = calculador.CalcularConsumo({ Perfil: perfil, TaxaSimultaneidade: taxa }, usuarios);
    assert.equal(b.UsuariosCadastrados, a.cadastrados);
    for (const [k, n] of Object.entries(NOMES)) assert.ok(Math.abs(b[n] - a[k]) < 1e-9, `${perfil} ${taxa}% ${usuarios} ${n}: ${b[n]} != ${a[k]}`);
  }
});

test('limite de usuários igual ao do app 3D', () => {
  for (const perfil of Object.keys(app.CAP_PERFIS)) for (const taxa of app.CAP_TAXAS) for (const [k, n] of Object.entries(NOMES)) for (const v of app.CAP_OPCOES[k]) {
    assert.equal(calculador.CalcularLimiteUsuarios({ Perfil: perfil, TaxaSimultaneidade: taxa, [n]: v }, n, 85), app.capLimite({ perfil, taxa, [k]: v }, k, 85));
  }
});

test('alerta crítico de memória inclusive quando o limite seguro é 0', () => {
  const caso = new CasoUsoDiagnosticarArquitetura(calculador, {});
  const alertas = Memoria => caso.Executar({ Capacidade: { Usuarios: 100, TaxaSimultaneidade: 30, Perfil: 'moderado', Memoria } }).Alertas;
  for (const gb of [1, 2]) assert.equal(alertas(gb)[0]?.Severidade, 'critico', `${gb} GB`);
  for (const gb of [4, 8]) assert.equal(alertas(gb).length, 0, `${gb} GB: 2,9 GB de consumo cabem`);
  assert.equal(alertas(undefined).length, 0, 'sem memória informada não há o que comparar');
});
