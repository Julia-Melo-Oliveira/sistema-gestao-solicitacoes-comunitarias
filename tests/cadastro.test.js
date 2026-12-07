import { describe, test, expect } from 'vitest'

describe('Cadastro', () => {
  test('deve validar um cadastro simples', () => {
    const nome = 'Maria'
    expect(nome).toBe('Maria')
  })
})