import { useCallback, useReducer } from 'react'

export interface WindowState {
  id: string
  minimized: boolean
  maximized: boolean
  z: number
  /** Índice de abertura, usado para escalonar a posição inicial. */
  slot: number
}

interface State {
  windows: WindowState[]
  topZ: number
  slotCounter: number
}

type Action =
  | { type: 'open'; id: string }
  | { type: 'close'; id: string }
  | { type: 'focus'; id: string }
  | { type: 'minimize'; id: string }
  | { type: 'toggleMaximize'; id: string }
  | { type: 'taskbarClick'; id: string; focusedId: string | null }

const initial: State = { windows: [], topZ: 10, slotCounter: 0 }

function focusWin(s: State, id: string): State {
  const topZ = s.topZ + 1
  return {
    ...s,
    topZ,
    windows: s.windows.map((w) => (w.id === id ? { ...w, z: topZ, minimized: false } : w)),
  }
}

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case 'open': {
      if (s.windows.some((w) => w.id === a.id)) return focusWin(s, a.id)
      const topZ = s.topZ + 1
      return {
        topZ,
        slotCounter: s.slotCounter + 1,
        windows: [
          ...s.windows,
          { id: a.id, minimized: false, maximized: false, z: topZ, slot: s.slotCounter },
        ],
      }
    }
    case 'close':
      return { ...s, windows: s.windows.filter((w) => w.id !== a.id) }
    case 'focus':
      return focusWin(s, a.id)
    case 'minimize':
      return {
        ...s,
        windows: s.windows.map((w) => (w.id === a.id ? { ...w, minimized: true } : w)),
      }
    case 'toggleMaximize':
      return {
        ...s,
        windows: s.windows.map((w) => (w.id === a.id ? { ...w, maximized: !w.maximized } : w)),
      }
    case 'taskbarClick': {
      const w = s.windows.find((x) => x.id === a.id)
      if (!w) return s
      // Janela já em foco e visível => minimiza; caso contrário traz para frente.
      if (!w.minimized && a.focusedId === a.id) {
        return {
          ...s,
          windows: s.windows.map((x) => (x.id === a.id ? { ...x, minimized: true } : x)),
        }
      }
      return focusWin(s, a.id)
    }
  }
}

export function useWindowManager() {
  const [state, dispatch] = useReducer(reducer, initial)

  const visible = state.windows.filter((w) => !w.minimized)
  const focusedId = visible.length
    ? visible.reduce((a, b) => (a.z > b.z ? a : b)).id
    : null

  return {
    windows: state.windows,
    focusedId,
    open: useCallback((id: string) => dispatch({ type: 'open', id }), []),
    close: useCallback((id: string) => dispatch({ type: 'close', id }), []),
    focus: useCallback((id: string) => dispatch({ type: 'focus', id }), []),
    minimize: useCallback((id: string) => dispatch({ type: 'minimize', id }), []),
    toggleMaximize: useCallback((id: string) => dispatch({ type: 'toggleMaximize', id }), []),
    taskbarClick: useCallback(
      (id: string, focusedId: string | null) => dispatch({ type: 'taskbarClick', id, focusedId }),
      [],
    ),
  }
}
