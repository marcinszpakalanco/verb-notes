import React, { useEffect, useRef, useState } from 'react';
import { Button, Dialog, Heading, Modal, ModalOverlay } from 'react-aria-components';
import { Icon } from './icons.jsx';
import { me } from './data.js';
import videoBackground from '../assets/login-collage-desktop.png';
import videoPoster from '../assets/video-poster.png';
import videoFrame from '../assets/video-frame.png';

const cx = (...a) => a.filter(Boolean).join(' ');
const focusRing = ({ isFocusVisible }) => (isFocusVisible ? 'effect-focus-neutral' : '');
const DURATION = 60; // the tour is 1 minute
const SPEEDS = [1, 1.5, 2];
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

// The video tour (2.0 poster with the play button, 2.1 playing with its progress, time and controls). The prototype has no
// video file: the poster and one frame of the tour stand for it, and the time runs as the video would.
function Player({ playing, onPlay, isMobile }) {
  const ref = useRef(null);
  const [time, setTime] = useState(playing ? 12 : 0);
  const [paused, setPaused] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [muted, setMuted] = useState(false);
  const ended = time >= DURATION;

  useEffect(() => {
    if (!playing || paused || ended) return undefined;
    const id = setInterval(() => setTime((t) => Math.min(DURATION, t + 0.25 * speed)), 250);
    return () => clearInterval(id);
  }, [playing, paused, ended, speed]);

  if (!playing) {
    return (
      <div className="vn-player vn-player--poster">
        <img className="vn-player-bg" src={videoBackground} alt="" />
        <img className="vn-player-poster" src={videoPoster} alt="" />
        <Button className={(s) => cx('vn-player-play', 'motion-feedback-press', focusRing(s))} aria-label="Play the 1-minute tour" onPress={onPlay}>
          <Icon name="play" size={isMobile ? 20 : 24} />
        </Button>
      </div>
    );
  }

  const toggle = () => {
    if (ended) { setTime(0); setPaused(false); return; }
    setPaused((p) => !p);
  };
  return (
    <div ref={ref} className="vn-player vn-player--playing motion-enter-fade">
      <img className="vn-player-bg" src={videoFrame} alt="The tour: the welcome note in Verb Notes" />
      <div className="vn-player-controls">
        <div
          className="vn-player-progress"
          role="progressbar"
          aria-label="Tour progress"
          aria-valuemin={0}
          aria-valuemax={DURATION}
          aria-valuenow={Math.round(time)}
          aria-valuetext={`${clock(time)} of ${clock(DURATION)}`}
        >
          <span style={{ width: `${(time / DURATION) * 100}%` }} />
        </div>
        <div className="vn-player-toolbar">
          <Button className={(s) => cx('vn-player-button', focusRing(s))} aria-label={ended ? 'Replay' : paused ? 'Play' : 'Pause'} onPress={toggle}>
            <Icon name={paused || ended ? 'play' : 'pause'} size={16} />
          </Button>
          <span className="vn-player-time" aria-hidden="true">{clock(time)} / {clock(DURATION)}</span>
          <div className="vn-player-buttons">
            <Button
              className={(s) => cx('vn-player-speed', focusRing(s))}
              aria-label={`Playback speed ${speed.toFixed(1)}x`}
              onPress={() => setSpeed((v) => SPEEDS[(SPEEDS.indexOf(v) + 1) % SPEEDS.length])}
            >
              {speed.toFixed(1)}x
            </Button>
            <Button className={(s) => cx('vn-player-button', focusRing(s))} aria-label={muted ? 'Unmute' : 'Mute'} aria-pressed={muted} onPress={() => setMuted((m) => !m)}>
              <Icon name={muted ? 'muted' : 'sound'} size={24} />
            </Button>
            <Button
              className={(s) => cx('vn-player-button', focusRing(s))}
              aria-label="Full screen"
              onPress={() => {
                const el = ref.current;
                if (document.fullscreenElement) document.exitFullscreen?.();
                else el?.requestFullscreen?.().catch(() => {});
              }}
            >
              <Icon name="fullscreen" size={24} />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

// 2. Onboarding: the welcome pop-up after the first log-in. Skip for now, the close button and Esc close it for good;
// the welcome note keeps a link to the tour.
export function Onboarding({ state, workspace, isMobile, onPlay, onClose }) {
  const title = isMobile ? `Welcome, ${me.firstName}` : `Welcome to ${workspace.name}, ${me.firstName}`;
  const text = isMobile
    ? `Brooklyn added you to ${workspace.name}. Here's a 1‑minute tour of Verb Notes.`
    : "Brooklyn added you to this workspace. Here's a 1‑minute tour of Verb Notes.";
  return (
    <ModalOverlay isOpen={!!state} onOpenChange={(o) => !o && onClose()} isDismissable={false} className="vn-scrim vn-scrim--dialog motion-enter-scrim motion-exit-scrim">
      <Modal className="vn-dialog motion-enter-dialog motion-exit-dialog">
        <Dialog className="vn-dialog-inner">
          <div className="vn-dialog-top">
            <Heading slot="title" className="vn-dialog-title">{title}</Heading>
            <Button className={(s) => cx('vn-icon-button', 'vn-icon-button--40', 'vn-icon-button--square', 'motion-feedback-hover', 'motion-feedback-press', focusRing(s))} aria-label="Close" onPress={onClose}>
              <Icon name="close" />
            </Button>
          </div>
          <div className="vn-dialog-content">
            <p className="vn-dialog-text">{text}</p>
            <Player key={state} playing={state === 'playing'} onPlay={onPlay} isMobile={isMobile} />
            <div className="vn-dialog-buttons">
              <Button className={(s) => cx('vn-button-secondary', 'motion-feedback-press', focusRing(s))} onPress={onClose}>Skip for now</Button>
            </div>
          </div>
        </Dialog>
      </Modal>
    </ModalOverlay>
  );
}
