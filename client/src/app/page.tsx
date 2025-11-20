/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { useEffect, useState } from "react";
import { shortenUrl } from "@/lib/api";
import { useRouter } from "next/navigation";
import ShortHeading from "@/components/ShortHeading";
import Button from "@/components/ui/Button";

export default function Home() {
  const [fullUrl, setFullUrl] = useState("");
  const [showErrorToast, setShowErrorToast] = useState<string | false>(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showExpiryInput, setShowExpiryInput] = useState(false);
  const [expiryDays, setExpiryDays] = useState<number | "">(30); // Default to 30 days

  useEffect(() => {
    if (showErrorToast) {
      const timer = setTimeout(() => setShowErrorToast(false), 4000);
      return () => clearTimeout(timer);
    }
  }, [showErrorToast]);

  const router = useRouter();

  const handleSubmit = async (e: any) => {
    e.preventDefault();

    if (isLoading) return; // prevent rapid double-submit
    if (!fullUrl.trim()) {
      setShowErrorToast("Please enter a valid URL");
      return;
    }

    setIsLoading(true);

    try {
      const expiresAt = expiryDays
        ? new Date(
            Date.now() + Number(expiryDays) * 24 * 60 * 60 * 1000
          ).toISOString()
        : undefined;

      const res = await shortenUrl({ fullUrl, expiresAt });
      router.push(`/result/${res.short}`);
    } catch (err: any) {
      const msg = err?.response?.data?.error || "Something went wrong";
      setShowErrorToast(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#121212] px-4 py-40 text-white flex flex-col items-center">
      {/* Heading outside the card */}
      <ShortHeading />

      {/* Card */}
      <div className="w-full max-w-4xl p-10 bg-[#1f1f1f] rounded-xl shadow-lg flex flex-col items-center">
        <h2 className="text-xl font-semibold mb-6 text-center">
          Paste the URL to be shortened
        </h2>

        <form
          onSubmit={handleSubmit}
          className="w-full flex flex-col sm:flex-row gap-3"
        >
          <input
            type="url"
            value={fullUrl}
            onChange={(e) => setFullUrl(e.target.value)}
            className="flex-grow bg-[#121212] border border-gray-700 text-white text-lg p-4 rounded-md sm:rounded-l-md sm:rounded-r-none placeholder-gray-500"
            placeholder="Enter URL to Shorten"
          />

          <Button type="submit" disabled={isLoading}>
            {isLoading ? "Shortening..." : "Shorten URL"}
          </Button>
        </form>

        <div className="mt-4 w-full">
          <button
            type="button"
            onClick={() => setShowExpiryInput(!showExpiryInput)}
            className="mt-4 bg-gray-800 text-white text-md px-4 py-2 rounded-md hover:bg-gray-700 transition-colors"
          >
            {showExpiryInput ? "Hide Expiry Settings" : "Set Expiry"}
          </button>

          {showExpiryInput && (
            <div className="mt-3 flex items-center gap-3">
              <input
                type="number"
                min="1"
                placeholder="Days"
                className="w-20 bg-[#121212] border border-gray-700 text-white text-lg p-2 rounded-md"
                value={expiryDays}
                onChange={(e) => {
                  const value = e.target.value;
                  if (value === "") return setExpiryDays("");
                  const parsed = parseInt(value, 10);
                  if (!isNaN(parsed)) setExpiryDays(parsed);
                }}
              />
              <span className="text-gray-300 text-lg">Days</span>
            </div>
          )}
        </div>

        {showErrorToast && (
          <div
            className="mt-4 w-full max-w-2xl flex items-start gap-3 p-4 rounded-md border border-red-600 bg-red-950 text-red-300"
            role="alert"
          >
            <svg
              className="w-5 h-5 mt-0.5 text-red-500 shrink-0"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M8.257 3.099c.366-.78 1.42-.78 1.786 0l6.518 13.89A1 1 0 0115.518 18H4.482a1 1 0 01-.894-1.512L10.106 3.1zM11 14a1 1 0 10-2 0 1 1 0 002 0zm-1-2a.75.75 0 01-.75-.75v-3.5a.75.75 0 011.5 0v3.5A.75.75 0 0110 12z"
                clipRule="evenodd"
              />
            </svg>
            <span className="text-md font-medium">{showErrorToast}</span>
            <button
              onClick={() => setShowErrorToast(false)}
              className="ml-auto text-red-400 hover:text-red-200"
              aria-label="Close"
            >
              ✕
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
