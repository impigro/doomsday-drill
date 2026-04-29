import { useState } from 'react'
import { Menu } from '@/ui/Menu'
import { Help } from '@/ui/Help'
import { rangeFromId } from '@/ui/ranges'
import type { RangeId } from '@/ui/ranges'
import { StepByStep } from '@/modes/stepByStep/StepByStep'
import { SpeedRun } from '@/modes/speedRun/SpeedRun'
import { SpeedRunSelect } from '@/modes/speedRun/SpeedRunSelect'
import { Challenge } from '@/modes/speedRun/Challenge'
import type { FinishableConfig } from '@/modes/speedRun/config'
import { StepDrill } from '@/modes/stepDrill/StepDrill'
import { StepDrillSelect } from '@/modes/stepDrill/StepDrillSelect'
import type { DrillKind } from '@/modes/stepDrill/drillQuestions'
import { Guided } from '@/modes/guided/Guided'

type Screen =
  | { kind: 'menu' }
  | { kind: 'help' }
  | { kind: 'guided' }
  | { kind: 'stepByStep' }
  | { kind: 'speedRunSelect' }
  | { kind: 'speedRun'; config: FinishableConfig }
  | { kind: 'challenge' }
  | { kind: 'stepDrillSelect' }
  | { kind: 'stepDrill'; drillKind: DrillKind }

export default function App() {
  const [screen, setScreen] = useState<Screen>({ kind: 'menu' })
  const [rangeId, setRangeId] = useState<RangeId>('wide')

  const backToMenu = () => setScreen({ kind: 'menu' })
  const range = rangeFromId(rangeId)

  if (screen.kind === 'menu') {
    return (
      <Menu
        rangeId={rangeId}
        onRangeChange={setRangeId}
        onHelp={() => setScreen({ kind: 'help' })}
        onSelect={(mode) => {
          if (mode === 'guided') setScreen({ kind: 'guided' })
          else if (mode === 'stepByStep') setScreen({ kind: 'stepByStep' })
          else if (mode === 'speedRun') setScreen({ kind: 'speedRunSelect' })
          else if (mode === 'stepDrill') setScreen({ kind: 'stepDrillSelect' })
        }}
      />
    )
  }

  if (screen.kind === 'help') {
    return <Help onExit={backToMenu} />
  }

  if (screen.kind === 'guided') {
    return <Guided onExit={backToMenu} />
  }

  if (screen.kind === 'stepByStep') {
    return <StepByStep range={range} rangeId={rangeId} onExit={backToMenu} />
  }

  if (screen.kind === 'speedRunSelect') {
    return (
      <SpeedRunSelect
        rangeId={rangeId}
        onRangeChange={setRangeId}
        onExit={backToMenu}
        onStart={(config) => {
          if (config.kind === 'challenge') setScreen({ kind: 'challenge' })
          else setScreen({ kind: 'speedRun', config })
        }}
      />
    )
  }

  if (screen.kind === 'speedRun') {
    return (
      <SpeedRun
        range={range}
        rangeId={rangeId}
        config={screen.config}
        onExit={() => setScreen({ kind: 'speedRunSelect' })}
      />
    )
  }

  if (screen.kind === 'challenge') {
    return (
      <Challenge
        range={range}
        rangeId={rangeId}
        onExit={() => setScreen({ kind: 'speedRunSelect' })}
      />
    )
  }

  if (screen.kind === 'stepDrillSelect') {
    return (
      <StepDrillSelect
        rangeId={rangeId}
        onRangeChange={setRangeId}
        onExit={backToMenu}
        onStart={(drillKind) => setScreen({ kind: 'stepDrill', drillKind })}
      />
    )
  }

  return (
    <StepDrill
      kind={screen.drillKind}
      range={range}
      rangeId={rangeId}
      onExit={() => setScreen({ kind: 'stepDrillSelect' })}
    />
  )
}
