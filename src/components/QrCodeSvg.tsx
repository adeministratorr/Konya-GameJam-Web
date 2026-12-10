import React, { useMemo } from 'react';
import QRCode from 'qrcode';

interface QrCodeSvgProps {
  value: string;
  label: string;
  className?: string;
}

/**
 * Deterministically renders an ISO/IEC 18004 scannable QR code as crisp inline SVG
 * with a standard 4-module pure white quiet zone and zero external requests.
 */
export function QrCodeSvg({ value, label, className = 'w-44 h-44' }: QrCodeSvgProps) {
  const qr = useMemo(() => {
    const matrix = QRCode.create(value, { errorCorrectionLevel: 'M' });
    const size = matrix.modules.size;
    const data = matrix.modules.data;
    const margin = 4;

    const commands: string[] = [];
    for (let y = 0; y < size; y += 1) {
      for (let x = 0; x < size; x += 1) {
        if (data[y * size + x]) {
          commands.push(`M${x + margin} ${y + margin}h1v1h-1z`);
        }
      }
    }

    return {
      viewBoxSize: size + margin * 2,
      pathData: commands.join(''),
    };
  }, [value]);

  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`0 0 ${qr.viewBoxSize} ${qr.viewBoxSize}`}
      shapeRendering="crispEdges"
      className={className}
    >
      <title>{label}</title>
      <rect width={qr.viewBoxSize} height={qr.viewBoxSize} fill="#FFFFFF" />
      <path d={qr.pathData} fill="#000000" />
    </svg>
  );
}
