'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type Hls from 'hls.js';
import { stations, type Station } from './stations';

type Status = 'idle' | 'loading' | 'playing' | 'paused' | 'error';
type Session = { audio: HTMLAudioElement; hls?: Hls; timeout?: number };

export function useRadio() {
  const [station, setStation] = useState(stations[0]);
  const [status, setStatus] = useState<Status>('idle');
  const [volume, setVolume] = useState(0.7);
  const [muted, setMuted] = useState(false);
  const active = useRef<Session | null>(null);

  const release = useCallback(() => {
    const session = active.current;
    active.current = null;
    if (!session) return;
    window.clearTimeout(session.timeout);
    session.hls?.destroy();
    session.audio.pause();
    session.audio.removeAttribute('src');
    session.audio.load();
  }, []);

  useEffect(() => release, [release]);
  useEffect(() => {
    if (active.current) {
      active.current.audio.volume = volume;
      active.current.audio.muted = muted;
    }
  }, [volume, muted]);

  function pause() {
    release();
    setStatus('paused');
  }

  function start(channel: Station) {
    setStation(channel);
    setStatus('loading');
    async function connect(index: number) {
      release();
      const url = channel.streams[index];
      if (!url) { setStatus('error'); return; }
      const audio = new Audio();
      const session: Session = { audio };
      active.current = session;
      const current = () => active.current === session;
      const retry = () => { if (current()) void connect(index + 1); };
      function wait() {
        if (!current()) return;
        setStatus('loading');
        window.clearTimeout(session.timeout);
        session.timeout = window.setTimeout(retry, 16000);
      }
      wait();
      audio.volume = volume;
      audio.muted = muted;
      audio.onplaying = () => {
        if (!current()) return;
        window.clearTimeout(session.timeout);
        setStatus('playing');
      };
      audio.onwaiting = wait;
      audio.onended = retry;
      audio.onerror = retry;
      audio.onpause = () => {
        if (current() && !audio.ended) { window.clearTimeout(session.timeout); setStatus('paused'); }
      };
      function play() {
        if (!current()) return;
        void audio.play().catch((error: DOMException) => {
          if (!current()) return;
          if (error.name === 'NotAllowedError') pause();
          else retry();
        });
      }
      try {
        const isHls = new URL(url).pathname.toLowerCase().endsWith('.m3u8');
        if (!isHls || audio.canPlayType('application/vnd.apple.mpegurl')) {
          audio.src = url;
          play();
          return;
        }
        const { default: HlsPlayer } = await import('hls.js');
        if (!current()) return;
        if (!HlsPlayer.isSupported()) { release(); setStatus('error'); return; }
        const hls = new HlsPlayer({ maxBufferLength: 20 });
        session.hls = hls;
        hls.on(HlsPlayer.Events.ERROR, (_, error) => { if (error.fatal) retry(); });
        hls.on(HlsPlayer.Events.MANIFEST_PARSED, play);
        hls.attachMedia(audio);
        hls.loadSource(url);
      } catch { retry(); }
    }
    void connect(0);
  }
  function toggle(channel = station) {
    if (channel.id === station.id && (status === 'playing' || status === 'loading')) pause();
    else start(channel);
  }
  function skip(offset: number) {
    const index = stations.findIndex(item => item.id === station.id);
    start(stations[(index + offset + stations.length) % stations.length]);
  }
  return { station, status, toggle, skip, volume, muted, setMuted, setVolume };
}

