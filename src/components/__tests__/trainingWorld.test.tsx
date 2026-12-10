import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { TrainingWorld } from '../TrainingWorld';
import { EVENT_DATA } from '../../data/event';

describe('TrainingWorld online training schedule, Zoom CTA, credentials, copy action, and SVG QR code', () => {
  it('renders verified dates, hours, Zoom platform, Meeting ID, Passcode, safe Zoom link, and scannable SVG QR code', () => {
    render(<TrainingWorld />);

    expect(screen.getAllByText(/9–13 Aralık 2026 \(Çarşamba–Pazar\)/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/19:30–22:30/).length).toBeGreaterThan(0);
    expect(screen.getByText('Zoom')).toBeInTheDocument();
    expect(screen.getByText('779 8173 2843')).toBeInTheDocument();
    expect(screen.getByText('p93DY5')).toBeInTheDocument();

    const joinLink = screen.getByRole('link', { name: /ZOOM İLE KATIL/i });
    expect(joinLink).toHaveAttribute('href', EVENT_DATA.training.meetingUrl);
    expect(joinLink).toHaveAttribute('target', '_blank');
    expect(joinLink).toHaveAttribute('rel', 'noopener noreferrer');

    const qrSvg = screen.getByRole('img', {
      name: /GençTEK Konya Çevrim İçi Eğitim Zoom QR Kodu/i,
    });
    expect(qrSvg.tagName.toLowerCase()).toBe('svg');
    expect(qrSvg.querySelector('path')?.getAttribute('d')).toBeTruthy();
  });

  it('copies the Zoom meeting URL to clipboard and shows accessible status feedback', async () => {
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
        /Zoom toplantı bağlantısı panoya kopyalandı/i
      );
    });
  });
});
