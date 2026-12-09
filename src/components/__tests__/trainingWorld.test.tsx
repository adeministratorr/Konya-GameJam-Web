import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { TrainingWorld } from '../TrainingWorld';
import { EVENT_DATA } from '../../data/event';

describe('TrainingWorld online training schedule, Microsoft Teams CTA, copy action, and QR code', () => {
  it('renders verified dates, hours, platform, safe Teams link, and scannable QR image', () => {
    render(<TrainingWorld />);

    expect(screen.getAllByText(/9–13 Aralık 2026 \(Çarşamba–Pazar\)/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/19:30–22:30/).length).toBeGreaterThan(0);
    expect(screen.getByText('Microsoft Teams')).toBeInTheDocument();

    const joinLink = screen.getByRole('link', { name: /TEAMS İLE KATIL/i });
    expect(joinLink).toHaveAttribute('href', EVENT_DATA.training.meetingUrl);
    expect(joinLink).toHaveAttribute('target', '_blank');
    expect(joinLink).toHaveAttribute('rel', 'noopener noreferrer');

    const qrImg = screen.getByRole('img', {
      name: /GençTEK Konya Çevrim İçi Eğitim Microsoft Teams QR Kodu/i,
    });
    expect(qrImg).toHaveAttribute('src', '/assets/aistudio/image_d5a77e20.png');
    expect(qrImg).toHaveAttribute('referrerpolicy', 'no-referrer');
  });

  it('copies the Teams meeting URL to clipboard and shows accessible status feedback', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    render(<TrainingWorld />);

    const copyBtn = screen.getByRole('button', { name: /BAĞLANTIYI KOPYALA/i });
    fireEvent.click(copyBtn);

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith(EVENT_DATA.training.meetingUrl);
      expect(screen.getByRole('button', { name: /BAĞLANTI KOPYALANDI/i })).toBeInTheDocument();
      expect(screen.getByRole('status')).toHaveTextContent(
        /Microsoft Teams toplantı bağlantısı panoya kopyalandı/i
      );
    });
  });

  it('shows a clean fallback box instead of a broken image if the QR asset fails to load', () => {
    render(<TrainingWorld />);

    const qrImg = screen.getByRole('img', {
      name: /GençTEK Konya Çevrim İçi Eğitim Microsoft Teams QR Kodu/i,
    });
    fireEvent.error(qrImg);

    expect(
      screen.queryByRole('img', {
        name: /GençTEK Konya Çevrim İçi Eğitim Microsoft Teams QR Kodu/i,
      })
    ).not.toBeInTheDocument();
    expect(screen.getByText(/TEAMS QR KODU/i)).toBeInTheDocument();
  });
});
