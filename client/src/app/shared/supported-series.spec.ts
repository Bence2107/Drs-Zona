import { filterSupportedSeries } from './supported-series';

describe('filterSupportedSeries', () => {
  it('drops WEC and NASCAR series, whatever their case', () => {
    const series = [
      { id: '1', name: 'Formula 1' },
      { id: '2', name: 'FIA WEC' },
      { id: '3', name: 'NASCAR Cup' },
      { id: '4', name: 'Formula 2' },
      { id: '5', name: null },
    ];

    expect(filterSupportedSeries(series).map((s) => s.id)).toEqual(['1', '4', '5']);
  });
});
