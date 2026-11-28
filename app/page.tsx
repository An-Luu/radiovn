'use client';

import { useEffect, useRef, useState } from 'react';
import { AudioLines, Heart, Search, Play, Pause, Radio, SkipBack, SkipForward, Volume2, VolumeX, X, LoaderCircle } from 'lucide-react';
import { stations, normalizeSearch, cover, type Station } from '../src/stations';
import { useRadio } from '../src/use-radio';

const pages = { 'kham-pha': 'Khám phá', 'kenh-radio': 'Kênh radio', 'yeu-thich': 'Yêu thích', 'tim-kiem': 'Tìm kiếm' };
type Page = keyof typeof pages;
const genres = ['Tất cả', ...new Set(stations.map(item => item.category))];
const favoriteKey = 'lan-song:favorites:v1';
const statusLabels = { idle: 'Sẵn sàng phát', loading: 'Đang kết nối…', playing: 'Đang phát', paused: 'Đã dừng', error: 'Mất kết nối' };

export default function Home() {
  const player = useRadio();
  const [page, setPage] = useState<Page>('kham-pha');
  const [genre, setGenre] = useState('Tất cả');
  const [query, setQuery] = useState('');
  const [favorites, setFavorites] = useState<string[]>([]);
  const searchBox = useRef<HTMLInputElement>(null);
  const featured = stations[0];
  const busy = player.status === 'loading' || player.status === 'playing';

  useEffect(() => {
    function syncPage() {
      const hash = window.location.hash.slice(1);
      setPage(Object.hasOwn(pages, hash) ? hash as Page : 'kham-pha');
      window.scrollTo(0, 0);
    }
    syncPage();
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(favoriteKey) || '[]');
      if (Array.isArray(saved)) setFavorites(stations.filter(s => saved.includes(s.id)).map(s => s.id));
    } catch { /* Storage may be unavailable in private browsing. */ }
    window.addEventListener('hashchange', syncPage);
    return () => window.removeEventListener('hashchange', syncPage);
  }, []);
  useEffect(() => {
    document.title = pages[page] + ' · Làn Sóng';
    if (page === 'tim-kiem') searchBox.current?.focus({ preventScroll: true });
  }, [page]);

  function save(station: Station) {
    const next = favorites.includes(station.id) ? favorites.filter(id => id !== station.id) : [...favorites, station.id];
    setFavorites(next);
    try { localStorage.setItem(favoriteKey, JSON.stringify(next)); } catch { /* Still usable for this session. */ }
  }
  function playing(s: Station) { return player.station.id === s.id && busy; }
  function playLabel(s: Station) {
    return (playing(s) ? 'Dừng ' : 'Nghe ') + s.name;
  }
  function stationCard(s: Station) {
    const saved = favorites.includes(s.id);
    return <article className="station-card" key={s.id}>
      <button type="button" className="card-play" aria-label={playLabel(s)} onClick={() => player.toggle(s)}>
        <img src={cover(s)} alt="" className="cover" />
        <span className="card-copy"><small>{s.category}</small><strong>{s.name}</strong>
          <span className="card-action">{playing(s) ? <AudioLines size={18}/> : <Play size={14}/>}
            {playing(s) ? statusLabels[player.status] : 'Nghe kênh'}
          </span>
        </span>
      </button>
      <button className={'heart icon ' + (saved ? 'saved' : '')} onClick={() => save(s)} aria-label={(saved ? 'Bỏ lưu ' : 'Lưu ') + s.name} aria-pressed={saved}><Heart size={18} fill={saved ? 'currentColor' : 'none'}/></button>
    </article>;
  }
  const words = normalizeSearch(query).split(/\s+/).filter(Boolean);
  const visible = stations.filter(s => {
    if (page === 'yeu-thich') return favorites.includes(s.id);
    if (page === 'kenh-radio') return genre === 'Tất cả' || s.category === genre;
    const text = normalizeSearch([s.name, s.category, s.description].join(' '));
    return words.every(word => text.includes(word));
  });
  return <>
    <a className="skip" href="#content" onClick={e => {e.preventDefault(); document.getElementById('content')?.focus();}}>Đến nội dung</a>
    <header><div className="wrap top">
      <a className="brand" href="#kham-pha"><AudioLines aria-hidden="true"/>Làn Sóng</a>
      <nav aria-label="Điều hướng chính">{(['kham-pha','kenh-radio','yeu-thich'] as const).map(id => <a key={id} href={'#'+id} aria-current={id === page ? 'page' : undefined}>{pages[id]}</a>)}</nav>
      <a href="#tim-kiem" className="search-link icon" aria-label="Tìm kiếm kênh" aria-current={page === 'tim-kiem' ? 'page' : undefined}><Search/></a>
    </div></header>
    <main className="wrap" id="content" tabIndex={-1}>
    {page === 'kham-pha' ? <>
      <section className="hero">
        <div className="intro"><span className="eyebrow"><Radio size={17}/> KÊNH NỔI BẬT</span>
          <h1>VOV3 <span>Âm nhạc</span></h1><p>Văn học, nghệ thuật và âm nhạc<br/>trên sóng Đài Tiếng nói Việt Nam.</p>
          <button className="primary" onClick={() => player.toggle(featured)}>{playing(featured) ? <Pause/> : <Play/>}{playing(featured) ? 'Dừng phát' : 'Nghe trực tiếp'}</button>
        </div><img className="hero-photo" src={cover(featured)} alt="Máy đĩa bên hiên nhà nhìn ra thành phố lúc chạng vạng" fetchPriority="high"/>
      </section>
      <section><div className="section-heading"><h2>Khám phá kênh</h2><a href="#kenh-radio">Tất cả kênh</a></div><div className="grid">{[stations[1],stations[2],stations[3]].map(stationCard)}</div></section>
    </> : <section className="listing"><h1>{pages[page]}</h1>
      {page === 'kenh-radio' && <div className="genres" role="group" aria-label="Lọc theo thể loại">{genres.map(g => <button key={g} aria-pressed={genre === g} onClick={() => setGenre(g)}>{g}</button>)}</div>}
      {page === 'tim-kiem' && <label className="search-field"><Search/><input type="search" ref={searchBox} value={query} onChange={e => setQuery(e.target.value)} placeholder="Tên kênh, thể loại hoặc địa phương" aria-label="Tìm kênh radio"/>{query && <button className="icon" aria-label="Xóa tìm kiếm" onClick={() => {setQuery(''); searchBox.current?.focus();}}><X/></button>}</label>}
      {page !== 'kenh-radio' && <p className="count" aria-live="polite">{visible.length} {page === 'yeu-thich' ? 'kênh đã lưu' : 'kênh phù hợp'}</p>}
      {visible.length ? <div className={'grid '+(page === 'yeu-thich' ? 'saved-list' : '')}>{visible.map(stationCard)}</div> : <div className="empty">{page === 'yeu-thich' ? <><Heart/><h2>Chưa có kênh yêu thích</h2><p>Chạm vào trái tim trên thẻ kênh để lưu tại đây.</p><a className="primary" href="#kenh-radio">Khám phá các kênh</a></> : <><Search/><h2>Chưa tìm thấy kênh</h2><p>Thử “VOV”, “âm nhạc” hoặc “giao thông”.</p></>}</div>}
    </section>}
    </main>
    <footer aria-label="Trình phát radio">
      {player.status === 'error' && <div className="error" role="alert">Chưa kết nối được tới {player.station.name}. <button onClick={() => player.toggle()}>Thử lại</button> <a href={player.station.source} target="_blank" rel="noreferrer">Mở trang đài</a></div>}
      <div className="wrap player"><div className="now"><img src={cover(player.station)} alt=""/><div><strong>{player.station.name}</strong><small role="status">{statusLabels[player.status]}</small></div></div>
      <div className="transport"><button className="icon previous" aria-label="Kênh trước" onClick={() => player.skip(-1)}><SkipBack/></button>
      <button className="main-play" aria-label={playLabel(player.station)} onClick={() => player.toggle()}>{player.status === 'loading' ? <LoaderCircle className="spin"/> : busy ? <Pause/> : <Play/>}</button>
      <button className="icon" aria-label="Kênh kế tiếp" onClick={() => player.skip(1)}><SkipForward/></button></div>
      <div className="volume"><button className="icon" aria-label={player.muted ? 'Bật tiếng' : 'Tắt tiếng'} aria-pressed={player.muted} onClick={() => player.setMuted(!player.muted)}>{player.muted || player.volume === 0 ? <VolumeX/> : <Volume2/>}</button>
      <input type="range" min="0" max="1" step=".01" aria-label="Âm lượng" value={player.muted ? 0 : player.volume} onChange={e => {player.setMuted(false); player.setVolume(Number(e.target.value));}}/></div>
      </div></footer>
  </>;
}
