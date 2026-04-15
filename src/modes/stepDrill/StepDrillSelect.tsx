import { Key } from '@/ui/Key'
import { Panel } from '@/ui/Panel'
import { RangeSelector } from '@/ui/RangeSelector'
import type { RangeId } from '@/ui/ranges'
import { TopBar } from '@/ui/TopBar'
import { DRILL_KIND_BLURB, DRILL_KIND_LABEL } from './drillQuestions'
import type { DrillKind } from './drillQuestions'
import styles from './StepDrillSelect.module.css'

type Props = {
  rangeId: RangeId
  onRangeChange: (id: RangeId) => void
  onStart: (kind: DrillKind) => void
  onExit: () => void
}

const KINDS: DrillKind[] = ['centuryAnchor', 'yearDoomsday', 'mixed']

export function StepDrillSelect({
  rangeId,
  onRangeChange,
  onStart,
  onExit,
}: Props) {
  return (
    <Panel className={styles.root}>
      <TopBar label="Step Drill" onBack={onExit} />
      <div className={styles.body}>
        <ul className={styles.tiles}>
          {KINDS.map((kind) => (
            <li key={kind}>
              <Key className={styles.tile} onClick={() => onStart(kind)}>
                <span className={styles.tileTitle}>{DRILL_KIND_LABEL[kind]}</span>
                <span className={styles.tileBlurb}>{DRILL_KIND_BLURB[kind]}</span>
                <span className={styles.arrow}>›</span>
              </Key>
            </li>
          ))}
        </ul>

        <RangeSelector
          rangeId={rangeId}
          onChange={onRangeChange}
          className={styles.rangeGroup}
        />
      </div>
    </Panel>
  )
}
