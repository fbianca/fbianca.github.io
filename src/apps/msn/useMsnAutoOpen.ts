import { useEffect } from 'react'
import { MSN_CONFIG } from '../../config/msn'

/**
 * Abre a janela do MSN sozinha depois de `autoOpenDelaySeconds` na área de
 * trabalho. (O som toca depois, junto com a 1ª mensagem: useMsnConversation.)
 * Roda uma vez por montagem do Desktop; o timer é cancelado se o Desktop
 * desmontar (ex.: logoff).
 */
export function useMsnAutoOpen(openWindow: (id: string) => void) {
  useEffect(() => {
    const timer = setTimeout(() => openWindow(MSN_CONFIG.appId), MSN_CONFIG.autoOpenDelaySeconds * 1000)
    return () => clearTimeout(timer)
  }, [openWindow])
}
