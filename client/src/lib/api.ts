import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:4000";

export const shortenUrl = async ({
  fullUrl,
  expiresAt,
}: {
  fullUrl: string;
  expiresAt?: string;
}) => {
  const res = await axios.post(`${API_URL}/api/shorten`, {
    fullUrl,
    expiresAt: expiresAt ? new Date(expiresAt).toISOString() : undefined,
  });
  return res.data;
};
