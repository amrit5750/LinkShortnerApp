"use client";

import { useEffect, useState } from "react";
import { use } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import Link from "next/link";
import Button from "@/components/ui/Button";

export default function RedirectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const router = useRouter();

  const [status, setStatus] = useState<
    "loading" | "expired" | "notfound" | "redirecting"
  >("loading");

  const [meta, setMeta] = useState<{
    createdAt?: string;
    expiresAt?: string;
  }>({});

  useEffect(() => {
    const checkAndRedirect = async () => {
      try {
        const res = await axios.get(
          `${process.env.NEXT_PUBLIC_API_BASE}/api/links/${slug}`
        );

        const { fullUrl, createdAt, expiresAt } = res.data;

        if (fullUrl) {
          const expires = expiresAt ? new Date(expiresAt) : null;
          const now = new Date();

          if (expires && now > expires) {
            setStatus("expired");
            setMeta({ createdAt, expiresAt });
          } else {
            setStatus("redirecting");
            window.location.href = fullUrl;
          }
        } else {
          setStatus("notfound");
        }
      } catch {
        setStatus("notfound");
      }
    };

    checkAndRedirect();
  }, [slug]);

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center gap-3">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm text-gray-300">Checking link...</p>
      </div>
    );
  }

  if (status === "expired") {
    const created = meta.createdAt
      ? new Date(meta.createdAt).toLocaleString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric",
          hour: "numeric",
          minute: "numeric",
        })
      : null;

    const expired = meta.expiresAt
      ? new Date(meta.expiresAt).toLocaleString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric",
          hour: "numeric",
          minute: "numeric",
        })
      : null;

    return (
      <div className="min-h-screen bg-[#121212] px-4 py-40 text-white flex flex-col items-center">
        <p className="text-xl font-semibold text-red-400">
          This link has expired.
        </p>

        {created && expired && (
          <div className="mt-2 text-sm text-gray-400 w-full text-center">
            <p>
              This Short URL was created on{" "}
              <span className="text-white">{created}</span> and has expired on{" "}
              <span className="text-red-400">{expired}</span>.
            </p>
          </div>
        )}

        <Button className="mt-4" onClick={() => router.push("/")}>
          Create a new link
        </Button>
      </div>
    );
  }

  if (status === "notfound") {
    return (
      <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center gap-3 text-center">
        <p className="text-xl font-semibold text-red-500">
          Short link not found.
        </p>
        <Link href="/" className="text-blue-400 underline">
          Go to homepage
        </Link>
      </div>
    );
  }

  return null;
}
