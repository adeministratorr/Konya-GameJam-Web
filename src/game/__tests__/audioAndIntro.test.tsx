import { act, fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { IntroScreen } from '../../components/IntroScreen';
import { RetroAudioManager, retroAudio } from '../audio';

describe('RetroAudioManager explicit audio intent & priority (TECH-03 / T02)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('stays locked and silent on arbitrary document clicks/keys until explicit unlock()', () => {
    const manager = new RetroAudioManager();
    expect(manager.getSettings().unlocked).toBe(false);
    expect(manager.getSettings().activeTrack).toBe('none');

    // Simulate document gestures that previously triggered blanket auto-unlock
    document.dispatchEvent(new Event('pointerdown'));
    document.dispatchEvent(new Event('click'));
    document.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape' }));

    expect(manager.getSettings().unlocked).toBe(false);
    expect(manager.getSettings().activeTrack).toBe('none');
    manager.destroy();
  });

  it('persists mute preference cleanly and never starts music while muted', () => {
    const manager = new RetroAudioManager();
    manager.setMuted(true);
    expect(manager.getSettings().muted).toBe(true);
    expect(manager.getSettings().activeTrack).toBe('none');

    // Reloading reads persisted mute preference
    const reloaded = new RetroAudioManager();
    expect(reloaded.getSettings().muted).toBe(true);
    expect(reloaded.getSettings().activeTrack).toBe('none');

    manager.destroy();
    reloaded.destroy();
  });
});

describe('IntroScreen audio intents, duplicate trigger guard & cleanup (TECH-03 / T01 / T02 / T03)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('triggers zero audio on "Doğrudan Siteye Geç" and Escape', () => {
    const unlockSpy = vi.spyOn(retroAudio, 'unlock');
    const sfxSpy = vi.spyOn(retroAudio, 'playSfx');
    const onSetMuted = vi.fn();
    const onComplete = vi.fn();

    render(
      <IntroScreen
        visible={true}
        muted={false}
        onSetMuted={onSetMuted}
        onComplete={onComplete}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Doğrudan Siteye Geç/i }));
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(unlockSpy).not.toHaveBeenCalled();
    expect(sfxSpy).not.toHaveBeenCalled();
    expect(onSetMuted).not.toHaveBeenCalled();
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('sets muted=true and plays zero audio on "Sessiz Başlat"', () => {
    const unlockSpy = vi.spyOn(retroAudio, 'unlock');
    const sfxSpy = vi.spyOn(retroAudio, 'playSfx');
    const onSetMuted = vi.fn();
    const onComplete = vi.fn();

    render(
      <IntroScreen
        visible={true}
        muted={false}
        onSetMuted={onSetMuted}
        onComplete={onComplete}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Sessiz Başlat/i }));
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(onSetMuted).toHaveBeenCalledWith(true);
    expect(unlockSpy).not.toHaveBeenCalled();
    expect(sfxSpy).not.toHaveBeenCalled();
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('guards against rapid repeated P/Enter starts and cleans up timers on unmount', () => {
    const sfxSpy = vi.spyOn(retroAudio, 'playSfx').mockImplementation(() => {});
    const unlockSpy = vi.spyOn(retroAudio, 'unlock').mockImplementation(() => {});
    const onComplete = vi.fn();

    const { unmount } = render(
      <IntroScreen
        visible={true}
        muted={false}
        onSetMuted={vi.fn()}
        onComplete={onComplete}
      />
    );

    fireEvent.keyDown(window, { code: 'KeyP' });
    fireEvent.keyDown(window, { code: 'KeyP' });
    fireEvent.keyDown(window, { code: 'Enter' });

    expect(unlockSpy).toHaveBeenCalledTimes(1);
    expect(sfxSpy).toHaveBeenCalledWith('start');

    // Unmount mid-transition -> onComplete must NOT fire after cleanup
    unmount();
    act(() => {
      vi.advanceTimersByTime(1500);
    });
    expect(onComplete).not.toHaveBeenCalled();
  });

  it('traps Tab focus inside IntroScreen dialog', () => {
    render(
      <IntroScreen
        visible={true}
        muted={false}
        onSetMuted={vi.fn()}
        onComplete={vi.fn()}
      />
    );

    const dialog = screen.getByRole('dialog');
    const focusables = Array.from(
      dialog.querySelectorAll<HTMLElement>('button:not([disabled]), [href]')
    );
    const first = focusables[0];
    const last = focusables[focusables.length - 1];

    last.focus();
    fireEvent.keyDown(window, { key: 'Tab' });
    expect(document.activeElement).toBe(first);

    fireEvent.keyDown(window, { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(last);
  });
});
