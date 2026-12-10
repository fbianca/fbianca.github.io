/**
 * Resolve um caminho da pasta /public respeitando o `base` do Vite.
 * Use SEMPRE isto para imagens/vídeos estáticos, senão quebram no GitHub Pages.
 *   asset('photos/praia.jpg')  ->  './photos/praia.jpg'  (ou /repo/photos/praia.jpg)
 */
export const asset = (path: string) =>
  `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`
