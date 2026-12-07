import { FormGroup, Validators } from '@angular/forms';
import { GrandPrixChampionshipContextDto } from '../../../../api/models/grand-prix-championship-context-dto';

export const STATUS_OPTIONS = ['Finished', 'DNF', 'DNS', 'DSQ', 'DNQ'];

const QUALIFYING_COLUMNS = ['q1', 'q2', 'q3', 'lapsCompleted', 'status', 'pole', 'actions'];
const RACE_COLUMNS = ['raceTime', 'lapsCompleted', 'status', 'pole', 'fastestLap', 'actions'];

export function isF1Qualifying(
  ctx: GrandPrixChampionshipContextDto | null,
  session: string,
): boolean {
  return ctx?.pointSystem === 'F1' && session.includes('Időmérő');
}

/** The result columns of a session, after the page's own leading columns. */
export function resultColumns(
  ctx: GrandPrixChampionshipContextDto | null,
  session: string,
  leading: readonly string[],
): string[] {
  return [...leading, ...(isF1Qualifying(ctx, session) ? QUALIFYING_COLUMNS : RACE_COLUMNS)];
}

export interface ResultRowValues {
  finishPosition?: number | string | null;
  lapsCompleted?: number | string | null;
  status?: string | null;
  isPole?: boolean | null;
  isFastestLap?: boolean | null;
  q1?: string | null;
  q2?: string | null;
  q3?: string | null;
}

/**
 * The controls both entry pages share. Each page adds its own row identity and race-time control,
 * because new rows get the race-time validator from the chosen session and saved rows always have it.
 */
export function resultRowControls(v: ResultRowValues) {
  return {
    finishPosition: [
      v.finishPosition,
      [Validators.required, Validators.min(1), Validators.max(99)],
    ],
    lapsCompleted: [v.lapsCompleted, [Validators.required, Validators.min(0)]],
    status: [v.status, Validators.required],
    isPole: [v.isPole],
    isFastestLap: [v.isFastestLap],
    q1: [v.q1],
    q2: [v.q2],
    q3: [v.q3],
  };
}

/** Only finishers have a race time, so any other status locks it to '-'. */
export function linkRaceTimeToStatus(group: FormGroup): void {
  // Not torn down on purpose: it watches the group's own control and ends with the group.
  group.get('status')!.valueChanges.subscribe((status) => {
    if (typeof status !== 'string') return;
    const raceTime = group.get('raceTime')!;
    if (status !== 'Finished') {
      raceTime.setValue('-');
      raceTime.disable();
    } else {
      raceTime.setValue('');
      raceTime.enable();
    }
  });
}
