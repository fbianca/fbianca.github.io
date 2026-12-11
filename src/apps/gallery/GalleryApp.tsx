import { useEffect, useState } from 'react'
import { asset } from '../../lib/asset'
import { UnderConstruction } from '../../components/UnderConstruction'
import type { AppComponentProps } from '../types'

export interface Photo {
  file: string
  caption?: string
}

/** Adicione as fotos aqui (e coloque os arquivos em public/photos/). */
const PHOTOS: Photo[] = [
  { file: 'photo1.jpg', caption: 'A primeira de todas, no RedShow ❤️' },
  { file: 'photo2.jpg', caption: 'Essa aqui foi na Saraiva do shopping de SCS, a gente estava matando um tempo juntas lá' },
  { file: 'photo3.jpg', caption: 'Eu gosto muito dessa, foi em algum shopping do ABC no fim de ano. Lembro que tinha bastante decoração de Natal por lá' },
  { file: 'photo4.jpg', caption: 'Na sua casita de scs. Eu amava ir pra lá e passar o dia ouvindo musicas, comendo coisinhas gostosas e só aproveitando da melhor forma a sua companhia' },
  { file: 'photo5.jpg', caption: 'Aqui foi quando a gente deu uma de Cosmo e Wanda sem querer com nossos cabelitchos' },
  { file: 'photo6.jpg', caption: 'Fefe Potter e a Super Miga Filosofal' },
  { file: 'photo7.jpg', caption: 'O primeiro show do BMTH que vimos juntas, esse dia foi muito bom' },
  { file: 'photo8.jpg', caption: 'Você sentadinha no pé do Will no segundo IWBT me enchendo de carinhooo 🥰' },
  { file: 'photo9.jpg', caption: 'Fumando um debaixo da chuva, no Lolla com a minha melhor companhia!' },
  { file: 'photo10.jpg', caption: 'Eu amo a gente. 🥹' },
]

const isTextField = (el: EventTarget | null) =>
  el instanceof HTMLElement &&
  (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName))

export function GalleryApp({ focused }: AppComponentProps) {
  const [index, setIndex] = useState<number | null>(null)

  const viewing = index !== null

  // O listener só existe enquanto esta janela está ativa e uma foto está aberta.
  // Minimizar, trocar de janela ou fechar remove o listener (cleanup do effect).
  useEffect(() => {
    if (!focused || !viewing) return

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
      if (isTextField(e.target)) return
      e.preventDefault()
      const step = e.key === 'ArrowRight' ? 1 : -1
      setIndex((i) => (i === null ? i : (i + step + PHOTOS.length) % PHOTOS.length))
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [focused, viewing])

  if (PHOTOS.length === 0) return <UnderConstruction title="Fotos" />

  const go = (step: number) =>
    setIndex((i) => (i === null ? i : (i + step + PHOTOS.length) % PHOTOS.length))

  const selected = index !== null ? PHOTOS[index] : null

  return (
    <div className={`app-pad${selected ? ' gallery--viewing' : ''}`}>
      {selected ? (
        <figure className="gallery__view">
          <img src={asset(`photos/${selected.file}`)} alt={selected.caption ?? ''} />
          <figcaption>{selected.caption}</figcaption>
          <div className="gallery__nav">
            <button className="xp-btn" onClick={() => go(-1)} aria-label="Foto anterior">
              ◀
            </button>
            <span className="app-muted">
              {index! + 1} / {PHOTOS.length}
            </span>
            <button className="xp-btn" onClick={() => go(1)} aria-label="Próxima foto">
              ▶
            </button>
            <button className="xp-btn" onClick={() => setIndex(null)}>
              Voltar
            </button>
          </div>
        </figure>
      ) : (
        <ul className="gallery__grid">
          {PHOTOS.map((p, i) => (
            <li key={p.file}>
              <button className="gallery__thumb" onClick={() => setIndex(i)}>
                <img src={asset(`photos/${p.file}`)} alt={p.caption ?? ''} loading="lazy" />
                <span>{p.caption}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
