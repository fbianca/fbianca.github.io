import { useEffect, useState } from 'react'
import { CAT_QUOTES } from '../../data/catQuotes'
import { catUrl } from '../../lib/cataas'
import './catos.css'

/** Depois deste tempo sem a imagem chegar, mostramos o aviso de erro (a CATAAS às vezes demora). */
const LOAD_TIMEOUT_MS = 15_000

type Status = 'loading' | 'loaded' | 'error'

interface CatState {
  quote: string
  src: string
  status: Status
}

/** Sorteia uma frase diferente da anterior (nunca repete duas vezes seguidas). */
function pickQuote(previous?: string): string {
  const options = CAT_QUOTES.filter((q) => q !== previous)
  const pool = options.length > 0 ? options : CAT_QUOTES
  return pool[Math.floor(Math.random() * pool.length)]
}

/** Nova frase + nova URL (com cache-buster) e volta para o estado "carregando". */
function newCat(previousQuote?: string): CatState {
  const quote = pickQuote(previousQuote)
  return { quote, src: catUrl(quote), status: 'loading' }
}

export function CatOsApp() {
  // Função no useState: o gatinho é sorteado só uma vez, ao abrir a janela.
  const [cat, setCat] = useState<CatState>(() => newCat())
  const { quote, src, status } = cat

  // Imagem que não chega a tempo vira erro (a <img> sai da tela e o download é cancelado).
  useEffect(() => {
    if (status !== 'loading') return
    const timer = setTimeout(() => {
      setCat((c) => (c.src === src && c.status === 'loading' ? { ...c, status: 'error' } : c))
    }, LOAD_TIMEOUT_MS)
    return () => clearTimeout(timer)
  }, [src, status])

  const loading = status === 'loading'

  const markStatus = (next: Status) =>
    setCat((c) => (c.src === src ? { ...c, status: next } : c))

  // Tentar de novo mantém a frase, mas pede outra imagem (nova URL).
  const retry = () => setCat((c) => ({ ...c, src: catUrl(c.quote), status: 'loading' }))

  return (
    <div className="catos">
      <div className="catos__frame">
        {status !== 'error' && (
          // key={src}: cada URL é um <img> novo, então eventos de imagens antigas são ignorados.
          <img
            key={src}
            className={`catos__img${status === 'loaded' ? ' is-loaded' : ''}`}
            src={src}
            alt={`Gatinho dizendo: ${quote}`}
            draggable={false}
            onLoad={() => markStatus('loaded')}
            onError={() => markStatus('error')}
          />
        )}

        {loading && (
          <div className="catos__loading" role="status">
            <span className="catos__paw" aria-hidden="true">🐾</span>
            Procurando um gatinho...
          </div>
        )}

        {status === 'error' && (
          <div className="catos__error" role="alert">
            <span className="catos__error-cat" aria-hidden="true">😿</span>
            <strong>O gatinho se escondeu!</strong>
            <span>
              A CATAAS está demorando ou fora do ar. Confira a internet e tente de novo.
            </span>
            <button className="xp-btn" onClick={retry}>
              Tentar de novo
            </button>
          </div>
        )}
      </div>

      <p className="catos__caption" aria-live="polite">“{quote}”</p>

      <div className="catos__actions">
        {/* disabled enquanto carrega: evita cliques duplicados e imagens chegando fora de ordem */}
        <button
          className="xp-btn catos__next"
          onClick={() => setCat((c) => newCat(c.quote))}
          disabled={loading}
        >
          {loading ? 'Carregando...' : 'Outro gatinho 🐾'}
        </button>
      </div>
    </div>
  )
}
