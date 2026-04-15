import { useState } from 'react'
import { Menu } from '@/ui/Menu'
import { StepByStep } from '@/modes/stepByStep/StepByStep'
import { SpeedRun } from '@/modes/speedRun/SpeedRun'
import { SpeedRunSelect } from '@/modes/speedRun/SpeedRunSelect'
import type { SpeedRunConfig } from '@/modes/speedRun/config'
import type { YearRange } from '@/engine/randomDate'

type Screen =
  | { kind: 'menu' }
  | { kind: 'stepByStep'; range: YearRange }
  | { kind: 'speedRunSelect'; range: YearRange }
  | { kind: 'speedRun'; range: YearRange; config: SpeedRunConfig }

export default function App() {
  const [screen, setScreen] = useState<Screen>({ kind: 'menu' })

  const backToMenu = () => setScreen({ kind: 'menu' })

  if (screen.kind === 'menu') {
    return (
      <Menu
        onSelect={(mode, range) => {
          if (mode === 'stepByStep') setScreen({ kind: 'stepByStep', range })
          else if (mode === 'speedRun') setScreen({ kind: 'speedRunSelect', range })
        }}
      />
    )
  }

  if (screen.kind === 'stepByStep') {
    return <StepByStep range={screen.range} onExit={backToMenu} />
  }

  if (screen.kind === 'speedRunSelect') {
    return (
      <SpeedRunSelect
        onExit={backToMenu}
        onStart={(config) =>
          setScreen({ kind: 'speedRun', range: screen.range, config })
        }
      />
    )
  }

  return (
    <SpeedRun
      range={screen.range}
      config={screen.config}
      onExit={() =>
        setScreen({ kind: 'speedRunSelect', range: screen.range })
      }
    />
  )
}
