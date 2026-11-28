import catalog from './stations.json';

export type Station = {
  id: string; name: string; category: string; description: string;
  image: string; source: string; streams: string[];
};

export const stations: Station[] = catalog;
export const cover = (station: Station) => '/images/' + station.image + '.jpg';

export function normalizeSearch(text: string) {
  return text.toLocaleLowerCase('vi').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').trim();
}

