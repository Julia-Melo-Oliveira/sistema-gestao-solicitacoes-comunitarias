import { describe, test, expect } from 'vitest'

describe('Solicitações', () => {
  test('deve criar uma solicitação', () => {
    const solicitacao = {
      id: 1,
      titulo: 'Troca de lâmpada'
    }

    expect(solicitacao.titulo).toBe('Troca de lâmpada')
  })
})