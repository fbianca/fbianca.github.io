/**
 * Configurações do "presente". Edite aqui para trocar nome, avatar e dica.
 *
 * A senha NÃO fica em texto puro: guardamos só o hash PBKDF2-SHA256.
 * Atenção: por ser um site estático, isso é uma "porta de brincadeira" e não
 * segurança real (quem abrir o código-fonte pode tentar força bruta).
 * Para gerar outro hash, veja o README (seção "Trocar a senha").
 */
export const USER = {
  name: 'Ferlita',
  /** Caminho relativo à pasta /public. Se o arquivo não existir, aparece o placeholder. */
  avatarSrc: 'avatars/kuromi.jpg',
} as const

export const PASSWORD_HINT =
  'o primeiro presente de todos, tudo minusculo e troque a por @'

export const PASSWORD_CHECK = {
  salt: 'fefeandbixinha-4ever',
  iterations: 100_000,
  hashHex: '1e5ca1cc2c25e1cc782dcba2f0f53eda6cc0eab1fb4fa6d07a6bad94a7154c9f',
} as const
