# Testes automatizados — Sistema de Gestão Comunitária

## 1. Pré-requisito
Instale o Node.js LTS pelo site https://nodejs.org/ e feche/abra novamente o PowerShell ou terminal do VS Code.

Confirme a instalação:

```powershell
node -v
npm -v
```

## 2. Instalar as dependências
Abra o terminal na pasta do projeto (a pasta que contém `package.json`) e execute:

```powershell
npm install
```

## 3. Executar os testes

```powershell
npm test
```

O Vitest deve mostrar a quantidade de testes aprovados (` passed`).

## 4. Gerar cobertura

```powershell
npm run coverage
```

Consulte o resumo `Coverage` no terminal. O relatório detalhado em HTML será criado em `coverage/index.html`.

## 5. Evidências para a atividade
Tire uma captura de tela do terminal depois de executar `npm test` e outra depois de `npm run coverage`. Deixe visíveis os resultados `PASS`/`passed`, o tempo de execução e a tabela de cobertura.

**Importante:** não preencha a porcentagem antes de executar `npm run coverage`. Use o percentual real apresentado pelo relatório. Os testes incluídos verificam fluxos integrados da interface e do armazenamento local; não há banco de dados no código enviado, então não é correto afirmar que testes de integração com banco foram executados.
