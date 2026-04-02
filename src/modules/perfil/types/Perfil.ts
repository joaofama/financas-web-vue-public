export interface PerfilUsuario {
  uuid: string
  nome: string
  email: string
  saldoInicial: number
  fotoPerfilUrl: string | null
  dataCadastro: string
}

export interface AtualizarPerfilPayload {
  nome: string
  email: string
  saldoInicial: number
}

export interface AtualizarSenhaPayload {
  senhaAtual: string
  novaSenha: string
}
