"use client";

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";

interface QrCodeCanvasProps {
  value: string;
  size?: number;
  darkColor?: string;
  lightColor?: string;
  className?: string;
  alt?: string;
}

export function QrCodeCanvas({
  value,
  size = 180,
  darkColor = "#08080a",
  lightColor = "#f2f0f1",
  className = "",
  alt = "QR Code",
}: QrCodeCanvasProps) {
  const [dataUrl, setDataUrl] = useState<string>("");

  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(value, {
      width: size * 2,
      margin: 2,
      errorCorrectionLevel: "M",
      color: {
        dark: darkColor,
        light: lightColor,
      },
    })
      .then((url) => {
        if (!cancelled) setDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setDataUrl("");
      });
    return () => {
      cancelled = true;
    };
  }, [value, size, darkColor, lightColor]);

  if (!dataUrl) {
    return (
      <div
        style={{ width: size, height: size }}
        className={`flex items-center justify-center rounded bg-[#131315] text-[10px] text-[#9a9598] ${className}`}
      >
        QR lädt…
      </div>
    );
  }

  return (
    <img
      src={dataUrl}
      width={size}
      height={size}
      alt={alt}
      className={`rounded ${className}`}
    />
  );
}
