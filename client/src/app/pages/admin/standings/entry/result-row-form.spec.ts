import { FormBuilder } from '@angular/forms';

import {
  isF1Qualifying,
  linkRaceTimeToStatus,
  resultColumns,
  resultRowControls,
} from './result-row-form';

describe('result-row-form', () => {
  const fb = new FormBuilder();
  const f1 = { pointSystem: 'F1' };

  function row() {
    const group = fb.group({
      raceTime: ['1:30:00.000'],
      ...resultRowControls({
        finishPosition: 1,
        lapsCompleted: 57,
        status: 'Finished',
        isPole: false,
        isFastestLap: false,
        q1: null,
        q2: null,
        q3: null,
      }),
    });
    linkRaceTimeToStatus(group);
    return group;
  }

  it('treats only F1 qualifying as a qualifying session', () => {
    expect(isF1Qualifying(f1, 'Időmérő')).toBe(true);
    expect(isF1Qualifying(f1, 'Futam')).toBe(false);
    expect(isF1Qualifying({ pointSystem: 'F2' }, 'Időmérő')).toBe(false);
    expect(isF1Qualifying(null, 'Időmérő')).toBe(false);
  });

  it('puts the session columns after the leading ones', () => {
    expect(resultColumns(f1, 'Időmérő', ['driver'])).toEqual([
      'driver',
      'q1',
      'q2',
      'q3',
      'lapsCompleted',
      'status',
      'pole',
      'actions',
    ]);
    expect(resultColumns(f1, 'Futam', ['driver'])).toEqual([
      'driver',
      'raceTime',
      'lapsCompleted',
      'status',
      'pole',
      'fastestLap',
      'actions',
    ]);
  });

  it('validates position and laps', () => {
    const group = row();
    expect(group.valid).toBe(true);

    group.patchValue({ finishPosition: 100, lapsCompleted: -1 });

    expect(group.get('finishPosition')!.hasError('max')).toBe(true);
    expect(group.get('lapsCompleted')!.hasError('min')).toBe(true);
  });

  it('locks the race time unless the driver finished', () => {
    const group = row();
    const raceTime = group.get('raceTime')!;

    group.get('status')!.setValue('DNF');
    expect(raceTime.value).toBe('-');
    expect(raceTime.disabled).toBe(true);

    group.get('status')!.setValue('Finished');
    expect(raceTime.value).toBe('');
    expect(raceTime.enabled).toBe(true);
  });
});
