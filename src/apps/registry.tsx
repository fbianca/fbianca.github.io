import type { AppDefinition } from './types'
import { MSN_CONFIG } from '../config/msn'
import { ReadmeApp } from './readme/ReadmeApp'
import { GalleryApp } from './gallery/GalleryApp'
import { CatOsApp } from './catos/CatOsApp'
import { PlaulistApp } from './plaulist/PlaulistApp'
import { MsnApp } from './msn/MsnApp'
import { MsnLogo } from './msn/MsnLogo'
import { SuperMigasApp } from './superMigas/SuperMigasApp'

/**
 * ÚNICO lugar para plugar novos conteúdos no desktop.
 * A ordem aqui define a ordem dos ícones e do menu Iniciar.
 */
export const APPS: AppDefinition[] = [
  {
    id: 'readme',
    title: 'README.md',
    icon: '📄',
    component: ReadmeApp,
    defaultSize: { width: 440, height: 0 },
    autoHeight: true,
  },
  {
    id: 'plaulist',
    title: 'Plaulist',
    icon: '🎵',
    component: PlaulistApp,
    defaultSize: { width: 420, height: 520 },
  },
  {
    id: 'gallery',
    title: 'Fotos',
    icon: '🖼️',
    component: GalleryApp,
    defaultSize: { width: 520, height: 380 },
  },
  {
    id: 'catos',
    title: 'CAT-OS',
    icon: '🐱',
    component: CatOsApp,
    defaultSize: { width: 480, height: 540 },
  },
  {
    id: 'super-migas',
    title: 'Super_Migas.exe',
    icon: '🦸🏻‍♀️',
    component: SuperMigasApp,
    defaultSize: { width: 640, height: 470 },
  },
  {
    // Abre sozinho (useMsnAutoOpen) e, depois da 1ª mensagem, pelo ícone da bandeja;
    // sem ícone na área de trabalho e fora do menu Iniciar.
    id: MSN_CONFIG.appId,
    title: MSN_CONFIG.contact.name,
    icon: <MsnLogo />,
    component: MsnApp,
    defaultSize: { width: 560, height: 430 },
    desktopIcon: false,
    startMenu: false,
  },
]
