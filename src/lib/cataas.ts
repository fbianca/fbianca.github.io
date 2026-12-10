/**
 * Integração com a CATAAS (Cat as a Service): https://cataas.com/
 * Para mudar o visual do texto ou o tamanho das imagens, ajuste CATAAS_STYLE.
 */

const CATAAS_BASE = 'https://cataas.com/cat/says'

/** Parâmetros fixos enviados à API (documentação: https://cataas.com/doc.html). */
const CATAAS_STYLE = {
  // Proporção 4:3 fixa e imagem leve: carrega rápido, inclusive no celular.
  width: '640',
  height: '480',
  fit: 'cover',
  // JPEG evita PNGs grandes (nos testes, um PNG chegou a 800 KB e levou 9 s).
  format: 'jpeg',
  // Tarja preta atrás do texto: a frase fica legível em qualquer foto.
  fontSize: '30',
  fontColor: 'white',
  fontBackground: 'black',
} as const

/**
 * Monta a URL de um gatinho dizendo `phrase`.
 * O parâmetro `t` (cache-buster) torna a URL única a cada chamada, então o
 * navegador nunca reaproveita uma imagem anterior, mesmo com a frase repetida.
 */
export function catUrl(phrase: string): string {
  const params = new URLSearchParams({ ...CATAAS_STYLE, t: String(Date.now()) })
  return `${CATAAS_BASE}/${encodeURIComponent(phrase)}?${params}`
}
