import { useState } from 'react'
import { Menu } from '@/ui/Menu'
import type { ModeId } from '@/ui/Menu'
import { StepByStep } from '@/modes/stepByStep/StepByStep'

type Screen = { kind: 'menu' } | { kind: 'mode'; mode: ModeId }

export default function App() {
  const [screen, setScreen] = useState<Screen>({ kind: 'menu' })

  if (screen.kind === 'menu') {
    return <Menu onSelect={(mode) => setScreen({ kind: 'mode', mode })} />
  }

  if (screen.mode === 'stepByStep') {
    return <StepByStep onExit={() => setScreen({ kind: 'menu' })} />
  }

  return <Menu onSelect={(mode) => setScreen({ kind: 'mode', mode })} />
}
