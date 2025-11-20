"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import axios from "axios";
import ShortHeading from "@/components/ShortHeading";
import ToastSuccess from "@/components/ToastSuccess";
import { QrCode } from "lucide-react";
import Button from "@/components/ui/Button";

export default function ShortResultPage() {
  const { slug } = useParams();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [data, setData] = useState<any>(null);
  const [showToast, setShowToast] = useState(false);
  const [showQR, setShowQR] = useState(false);

  useEffect(() => {
    if (slug) {
      axios
        .get(`${process.env.NEXT_PUBLIC_API_BASE}/api/links/${slug}`)
        .then((res) => setData(res.data));
    }
  }, [slug]);

  const handleCopy = () => {
    navigator.clipboard.writeText(`${window.location.origin}/${data.slug}`);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2000);
  };

  if (!data) return <p className="text-center mt-10 text-white">Loading...</p>;

  return (
    <main className="min-h-screen bg-[#121212] px-4 py-40 text-white flex flex-col items-center">
      <ShortHeading />

      <div className="bg-[#1f1f1f] p-6 rounded-lg shadow-md w-full max-w-2xl text-center">
        <h2 className="text-xl font-semibold mb-6 text-center">
          Your shortened URL
        </h2>
        <div className="flex flex-col items-center sm:flex-row sm:items-stretch sm:gap-4">
          {/* Input field */}
          <input
            type="url"
            className="w-full sm:w-auto flex-grow bg-[#121212] text-white text-lg px-4 py-3 border border-gray-700 rounded-md sm:rounded-md"
            readOnly
            value={`${window.location.origin}/${data.slug}`}
          />

          {/* Copy button with relative toast */}
          <div className="relative mt-3 sm:mt-0">
            <Button onClick={handleCopy}>Copy URL</Button>

            {showToast && (
              <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 z-30">
                <ToastSuccess
                  title="Link Copied"
                  message="The link was copied to your clipboard."
                  onClose={() => setShowToast(false)}
                />
              </div>
            )}
          </div>
        </div>
        <div className="mt-4 text-lg text-left w-full">
          <p className="text-gray-400">Long URL:</p>
          <a
            href={data.fullUrl}
            target="_blank"
            className="text-blue-300 break-words"
          >
            {data.fullUrl}
          </a>
        </div>

        <div className="mt-4 text-sm text-gray-400 w-full text-left">
          <p>
            This Short URL was created on{" "}
            <span className="text-white">
              {new Date(data.createdAt).toLocaleString()}
            </span>
            {data.expiresAt && (
              <>
                {" "}
                and will expire on{" "}
                <span className="text-red-400">
                  {new Date(data.expiresAt).toLocaleString()}
                </span>
              </>
            )}
            .
          </p>
        </div>

        {/* QR Code section */}
        {/* <QrCodeButton slug={data.slug} /> */}

        <div className="mt-6 flex flex-col sm:flex-row justify-center gap-4">
          <Button href="/">Short Another URL</Button>
        </div>
      </div>
    </main>
  );
}
