"use client";

import { useState } from "react";
import { QrCode } from "lucide-react";
import { QRCodeCanvas } from "qrcode.react";
import Button from "@/components/ui/Button";

interface QrCodeButtonProps {
  slug: string;
}

export default function QrCodeButton({ slug }: QrCodeButtonProps) {
  const [showQR, setShowQR] = useState(false);

  return (
    <div className="relative w-fit mt-6 text-left">
      <Button onClick={() => setShowQR(!showQR)}>
        <QrCode className="w-5 h-5 mr-1" />
        QR
      </Button>

      {showQR && (
        <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 z-30 bg-white p-3 rounded shadow-lg">
          <QRCodeCanvas
            value={`${window.location.origin}/${slug}`}
            size={128}
          />
        </div>
      )}
    </div>
  );
}
