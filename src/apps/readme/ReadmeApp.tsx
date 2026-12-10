import { USER } from '../../config/site'

/** Janela de exemplo com conteúdo de verdade, para testar a estética. */
export function ReadmeApp() {
  return (
    <div className="app-pad readme">
      <p>Oi, {USER.name}! 💕</p>
      <p>
        Faz um tempo que eu não te presenteio. Acho que tem sido dificil encontrar algo legal por que eu sempre busquei por coisas que de alguma forma fizesse referencia a alguma coisinha só nossa. Nada tem me chamado a atenção mas, a vontade de querer te dar algo bacana foi maior e ai com a ajuda de IA criei esse projetinho pra você. Espero que goste! 
      </p>
      <small>ps.: explorar o APP com a pequena seleção que eu fiz da nossa plaulist fica mais legal rs</small>
    </div>
  )
}
