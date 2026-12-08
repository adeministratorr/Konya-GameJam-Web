import { act, fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../../App';
import { EVENT_DATA } from '../../data/event';
import { EventHero } from '../EventHero';
import { GameSection } from '../GameSection';
import { IntroScreen } from '../IntroScreen';

describe('App modal inertness, hash skip & storage resilience (TECH-05 / TECH-09 / T02 / T14)', () => {
  beforeEach(() => {
    sessionStorage.clear();
    localStorage.clear();
    window.location.hash = '';
  });

  afterEach(() => {
    vi.restoreAllMocks();
    window.location.hash = '';
  });

  it('marks background content aria-hidden/inert while IntroScreen is visible and skips intro on hash deep-link', () => {
    const { unmount } = render(<App />);
    expect(screen.getByRole('dialog', { name: /açılış ekranı/i })).toBeInTheDocument();
    const main = document.getElementById('main-content');
    expect(main?.parentElement).toHaveAttribute('aria-hidden', 'true');
    unmount();

    // Direct deep-link skips intro automatically
    window.location.hash = '#muracaat';
    render(<App />);
    expect(screen.queryByRole('dialog', { name: /açılış ekranı/i })).not.toBeInTheDocument();
    expect(screen.getAllByText(EVENT_DATA.application.officialStatement).length).toBeGreaterThan(0);
  });

  it('keeps event information accessible when storage throws and Canvas 2D is unavailable (TECH-09 / T14)', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('Storage blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Storage blocked');
    });
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);

    render(
      <GameSection
        audio={{
          muted: false,
          musicVolume: 0.45,
          sfxVolume: 0.72,
          unlocked: false,
          activeTrack: 'none',
        }}
        onToggleMute={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /OYUNU BAŞLAT/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/Canvas 2D kullanılamıyor/i);
    expect(screen.getByText(/Erişilebilir Görev Özeti/i)).toBeInTheDocument();
  });
});

describe('EventHero dynamic Europe/Istanbul day counter & single-source tips (TECH-06 / T11)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('updates camp day counter across Istanbul midnight when returning to tab', () => {
    // 17 Dec 2026 23:59 Istanbul (= 20:59 UTC) -> 1 GÜN KALDI
    vi.setSystemTime(new Date('2026-12-17T20:59:00Z'));
    render(<EventHero />);
    expect(screen.getByText('1 GÜN KALDI')).toBeInTheDocument();

    // Cross Istanbul midnight to 18 Dec 2026 00:02 Istanbul (= 21:02 UTC) and trigger focus/visibility
    vi.setSystemTime(new Date('2026-12-17T21:02:00Z'));
    act(() => {
      window.dispatchEvent(new Event('focus'));
    });
    expect(screen.getByText('KAMP SÜRÜYOR')).toBeInTheDocument();
  });

  it('renders verbatim official advisor statement from EVENT_DATA on first screen', () => {
    render(<EventHero />);
    expect(screen.getByText(EVENT_DATA.application.officialStatement)).toBeInTheDocument();
  });

  it('renders top online training announcement strip with direct Teams link and QR jump in Hero', () => {
    render(<EventHero />);
    const teamsLink = screen.getByRole('link', { name: /TEAMS İLE KATIL/i });
    expect(teamsLink).toHaveAttribute('href', EVENT_DATA.training.meetingUrl);
    expect(teamsLink).toHaveAttribute('target', '_blank');
    expect(teamsLink).toHaveAttribute('rel', 'noopener noreferrer');

    const qrJump = screen.getByRole('link', { name: /QR KOD & DETAY/i });
    expect(qrJump).toHaveAttribute('href', '#training');
    expect(screen.getByText(/9–13 Aralık 2026 \(Çarşamba–Pazar\) · 19:30–22:30/)).toBeInTheDocument();
  });

  it('shows compact online training strip with Teams link on IntroScreen and preserves Enter navigation', () => {
    const onComplete = vi.fn();
    render(
      <IntroScreen
        visible={true}
        muted={true}
        onSetMuted={vi.fn()}
        onComplete={onComplete}
      />
    );

    const teamsLink = screen.getByRole('link', { name: /TEAMS İLE KATIL/i });
    expect(teamsLink).toHaveAttribute('href', EVENT_DATA.training.meetingUrl);
    expect(teamsLink).toHaveAttribute('target', '_blank');
    expect(teamsLink).toHaveAttribute('rel', 'noopener noreferrer');
    expect(screen.getByText(/9–13 Aralık 2026 \(Çarşamba–Pazar\) · 19:30–22:30/)).toBeInTheDocument();

    teamsLink.focus();
    fireEvent.keyDown(window, { code: 'Enter', key: 'Enter' });
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(onComplete).not.toHaveBeenCalled();
  });
});
