import { SeriesLookupDto } from '../api/models/series-lookup-dto';

// Standings and results are only kept for single-seater series; WEC and NASCAR have news only.
export function filterSupportedSeries(series: SeriesLookupDto[]): SeriesLookupDto[] {
  return series.filter((s) => {
    const name = s.name?.toLowerCase() ?? '';
    return !name.includes('wec') && !name.includes('nascar');
  });
}
