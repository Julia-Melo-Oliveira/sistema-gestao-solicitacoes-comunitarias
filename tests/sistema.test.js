import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { JSDOM } from 'jsdom';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const html = readFileSync(resolve(__dirname, '../index.html'), 'utf8');

let dom;
let window;
let document;

function iniciarSistema(dadosIniciais = {}) {
  dom = new JSDOM(html, { url: 'http://localhost', runScripts: 'outside-only' });
  window = dom.window;
  document = window.document;

  if (dadosIniciais.moradores) {
    window.localStorage.setItem('moradores', JSON.stringify(dadosIniciais.moradores));
  }
  if (dadosIniciais.solicitacoes) {
    window.localStorage.setItem('solicitacoes', JSON.stringify(dadosIniciais.solicitacoes));
  }

  let id = 0;
  Object.defineProperty(window.crypto, 'randomUUID', {
    configurable: true,
    value: () => `id-teste-${++id}`
  });
  window.alert = vi.fn();
  window.URL.createObjectURL = vi.fn(() => 'blob:teste');
  window.URL.revokeObjectURL = vi.fn();
  window.HTMLAnchorElement.prototype.click = vi.fn();

  vi.stubGlobal('document', document);
  vi.stubGlobal('localStorage', window.localStorage);
  vi.stubGlobal('crypto', window.crypto);
  vi.stubGlobal('alert', window.alert);
  vi.stubGlobal('URL', window.URL);
  vi.stubGlobal('Blob', window.Blob);
  return { window, document };
}

function preencherMorador({ nome = 'Ana Souza', contato = '11999990000', referencia = 'Rua A' } = {}) {
  document.getElementById('nomeMorador').value = nome;
  document.getElementById('contatoMorador').value = contato;
  document.getElementById('referenciaMorador').value = referencia;
  document.getElementById('formMorador').dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
}

function cadastrarSolicitacao({ moradorId = 'id-teste-1', tipo = 'Iluminação pública', descricao = 'Poste apagado', data = '2026-11-17' } = {}) {
  document.getElementById('moradorSolicitacao').value = moradorId;
  document.getElementById('tipoSolicitacao').value = tipo;
  document.getElementById('descricaoSolicitacao').value = descricao;
  document.getElementById('dataSolicitacao').value = data;
  document.getElementById('formSolicitacao').dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
}

beforeEach(async () => {
  iniciarSistema();
  vi.resetModules();
  await import('../script.js');
});
afterEach(() => {
  dom?.window.close();
  vi.unstubAllGlobals();
});

describe('Sistema de Gestão Comunitária - testes de integração', () => {
  it('cadastra um morador e persiste os dados no localStorage', () => {
    preencherMorador();
    const moradores = JSON.parse(window.localStorage.getItem('moradores'));
    expect(moradores).toHaveLength(1);
    expect(moradores[0]).toMatchObject({ nome: 'Ana Souza', contato: '11999990000', referencia: 'Rua A' });
    expect(document.getElementById('mensagemMorador').textContent).toContain('sucesso');
  });

  it('não cadastra morador com nome vazio', () => {
    preencherMorador({ nome: '   ' });
    expect(JSON.parse(window.localStorage.getItem('moradores') || '[]')).toHaveLength(0);
  });

  it('carrega moradores no seletor ao abrir a tela de nova solicitação', () => {
    preencherMorador({ nome: 'Ana Souza' });
    document.querySelector('[data-page="cadastro"]').click();
    const opcoes = [...document.getElementById('moradorSolicitacao').options].map(o => o.textContent);
    expect(opcoes).toContain('Ana Souza');
  });

  it('cadastra solicitação vinculada a um morador e inicia com status Aberta', () => {
    preencherMorador();
    document.querySelector('[data-page="cadastro"]').click();
    cadastrarSolicitacao();
    const solicitacoes = JSON.parse(window.localStorage.getItem('solicitacoes'));
    expect(solicitacoes).toHaveLength(1);
    expect(solicitacoes[0]).toMatchObject({ morador: 'Ana Souza', tipo: 'Iluminação pública', descricao: 'Poste apagado', status: 'Aberta' });
    expect(document.getElementById('mensagemSolicitacao').textContent).toContain('sucesso');
  });

  it('impede solicitação sem morador válido', () => {
    document.querySelector('[data-page="cadastro"]').click();
    cadastrarSolicitacao({ moradorId: '' });
    expect(window.alert).toHaveBeenCalledWith('Selecione um morador cadastrado.');
    expect(JSON.parse(window.localStorage.getItem('solicitacoes') || '[]')).toHaveLength(0);
  });

  it('atualiza o status e a observação de uma solicitação', async () => {
    const moradores = [{ id: 'm1', nome: 'Ana Souza', contato: '', referencia: '', dataCadastro: '2026-11-17' }];
    const solicitacoes = [{ id: 's1', moradorId: 'm1', morador: 'Ana Souza', tipo: 'Limpeza urbana', descricao: 'Rua suja', data: '2026-11-17', status: 'Aberta', observacao: '' }];
    dom.window.close();
    iniciarSistema({ moradores, solicitacoes });
    vi.resetModules();
    await import('../script.js');
    document.querySelector('[data-page="consultas"]').click();
    const card = document.querySelector('.request');
    card.querySelector('select').value = 'Concluída';
    card.querySelector('textarea').value = 'Serviço realizado';
    card.querySelector('button').click();
    const salvo = JSON.parse(window.localStorage.getItem('solicitacoes'))[0];
    expect(salvo.status).toBe('Concluída');
    expect(salvo.observacao).toBe('Serviço realizado');
  });

  it('filtra solicitações pelo texto pesquisado', async () => {
    const moradores = [{ id: 'm1', nome: 'Ana Souza' }];
    const solicitacoes = [
      { id: 's1', moradorId: 'm1', morador: 'Ana Souza', tipo: 'Iluminação pública', descricao: 'Poste apagado', data: '2026-11-17', status: 'Aberta' },
      { id: 's2', moradorId: 'm1', morador: 'Ana Souza', tipo: 'Limpeza urbana', descricao: 'Rua suja', data: '2026-11-17', status: 'Concluída' }
    ];
    dom.window.close();
    iniciarSistema({ moradores, solicitacoes });
    vi.resetModules();
    await import('../script.js');
    document.querySelector('[data-page="consultas"]').click();
    document.getElementById('pesquisa').value = 'poste';
    document.getElementById('pesquisa').dispatchEvent(new window.Event('input'));
    expect(document.querySelectorAll('.request')).toHaveLength(1);
    expect(document.querySelector('.request').textContent).toContain('Poste apagado');
  });

  it('atualiza os indicadores do painel conforme o status', async () => {
    const solicitacoes = [
      { id: '1', status: 'Aberta' }, { id: '2', status: 'Em andamento' },
      { id: '3', status: 'Concluída' }, { id: '4', status: 'Cancelada' }
    ];
    dom.window.close();
    iniciarSistema({ solicitacoes });
    vi.resetModules();
    await import('../script.js');
    expect(document.getElementById('abertas').textContent).toBe('1');
    expect(document.getElementById('andamento').textContent).toBe('1');
    expect(document.getElementById('concluidas').textContent).toBe('1');
    expect(document.getElementById('canceladas').textContent).toBe('1');
  });

  it('gera resumo com total de solicitações e moradores', async () => {
    const moradores = [{ id: 'm1', nome: 'Ana Souza' }];
    const solicitacoes = [{ id: 's1', moradorId: 'm1', morador: 'Ana Souza', tipo: 'Iluminação pública', descricao: 'Poste apagado', data: '2026-11-17', status: 'Aberta' }];
    dom.window.close();
    iniciarSistema({ moradores, solicitacoes });
    vi.resetModules();
    await import('../script.js');
    document.querySelector('[data-page="relatorios"]').click();
    const resumo = document.getElementById('resumoRelatorio').textContent;
    expect(resumo).toContain('Total de solicitações: 1');
    expect(resumo).toContain('Total de moradores cadastrados: 1');
  });

  it('prepara a exportação do relatório CSV', async () => {
    const moradores = [{ id: 'm1', nome: 'Ana Souza' }];
    const solicitacoes = [{ id: 's1', moradorId: 'm1', morador: 'Ana Souza', tipo: 'Iluminação pública', descricao: 'Poste apagado', data: '2026-11-17', status: 'Aberta', observacao: 'Verificar poste' }];
    dom.window.close();
    iniciarSistema({ moradores, solicitacoes });
    vi.resetModules();
    await import('../script.js');
    document.getElementById('exportarCSV').click();
    expect(window.URL.createObjectURL).toHaveBeenCalledOnce();
    expect(window.URL.revokeObjectURL).toHaveBeenCalledWith('blob:teste');
    expect(window.HTMLAnchorElement.prototype.click).toHaveBeenCalled();
  });
});
