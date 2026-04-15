import { useState } from 'react'
import { Menu } from '@/ui/Menu'
import type { ModeId } from '@/ui/Menu'
import { StepByStep } from '@/modes/stepByStep/StepByStep'
import type { YearRange } from '@/engine/randomDate'

type Screen = { kind: 'menu' } | { kind: 'mode'; mode: ModeId; range: YearRange }

export default function App() {
  const [screen, setScreen] = useState<Screen>({ kind: 'menu' })

  if (screen.kind === 'menu') {
    return (
      <Menu onSelect={(mode, range) => setScreen({ kind: 'mode', mode, range })} />
    )
  }

  if (screen.mode === 'stepByStep') {
    return (
      <StepByStep
        range={screen.range}
        onExit={() => setScreen({ kind: 'menu' })}
      />
    )
  }

  return <Menu onSelect={(mode, range) => setScreen({ kind: 'mode', mode, range })} />
}
