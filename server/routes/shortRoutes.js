import ShortUrl from "../models/ShortUrl.js";
import { customAlphabet } from "nanoid";
import axios from "axios";

const nanoid = customAlphabet(
  "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789",
  6
);

const generateUniqueSlug = async () => {
  let slug,
    exists = true;
  while (exists) {
    slug = nanoid();
    exists = await ShortUrl.exists({ short: slug });
  }
  return slug;
};

function isValidHttpUrl(str) {
  try {
    const url = new URL(str);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch (_) {
    return false;
  }
}

export async function isReachableUrl(url) {
  try {
    const headRes = await axios.head(url, { timeout: 5000 });
    return headRes.status >= 200 && headRes.status < 400;
  } catch (err) {
    const status = err?.response?.status;
    console.log(status);

    // Fallback to GET if HEAD is not allowed or forbidden
    if (status === 403 || status === 405) {
      try {
        const getRes = await axios.get(url, {
          timeout: 5000,
          maxRedirects: 3,
        });
        return getRes.status >= 200 && getRes.status < 400;
      } catch (getErr) {
        console.warn(`❌ GET also failed: ${url}`);
        console.warn("Error:", getErr.message || getErr);
        return false;
      }
    }

    console.warn(`❌ Failed to reach URL: ${url}`);
    console.warn("Error:", err.message || err);
    return false;
  }
}

export default [
  {
    method: "POST",
    path: "/api/shorten",
    handler: async (req, h) => {
      const { fullUrl, expiresAt, customSlug } = req.payload;

      try {
        // ✅ Format check
        if (!isValidHttpUrl(fullUrl)) {
          return h.response({ error: "Invalid URL format." }).code(400);
        }

        // ⚠️ Optional: Live ping check
        /*
        const reachable = await isReachableUrl(fullUrl);
        if (!reachable) {
          console.warn(`Ping failed: ${fullUrl}`);
          return h
            .response({
              error: "The destination URL appears to be unreachable.",
            })
            .code(400);
        }
        */

        // ✅ Check if custom slug is already taken
        if (customSlug) {
          const exists = await ShortUrl.findOne({ short: customSlug });
          if (exists) {
            return h
              .response({ error: "Custom slug already exists." })
              .code(409);
          }
        }

        const short = customSlug || (await generateUniqueSlug());
        //Create the short URL document
        const insertData = {
          full: fullUrl,
          short,
          expiresAt: expiresAt
            ? new Date(expiresAt)
            : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
        };

        if (customSlug) {
          insertData.userSlug = customSlug;
        }

        const shortUrl = await ShortUrl.create(insertData);

        return h.response(shortUrl).code(201);
      } catch (error) {
        console.error("Error creating short URL:", error);

        if (error.code === 11000) {
          return h.response({ error: "Custom slug already exists." }).code(409);
        }

        return h.response({ error: "Failed to create short URL." }).code(500);
      }
    },
  },
  {
    method: "GET",
    path: "/{short}",
    handler: async (req, h) => {
      const shortUrl = await ShortUrl.findOne({ short: req.params.short });
      if (!shortUrl) return h.response("Not found").code(404);
      if (shortUrl.expiresAt && shortUrl.expiresAt < new Date()) {
        return h.response("This link has expired.").code(410);
      }
      shortUrl.clicks++;
      await shortUrl.save();
      return h.redirect(shortUrl.full);
    },
  },

  {
    method: "GET",
    path: "/api/links/{slug}",
    handler: async (req, h) => {
      const { slug } = req.params;
      const link = await ShortUrl.findOne({ short: slug }).lean();
      if (!link) return h.response({ error: "Link not found" }).code(404);
      return h.response({
        slug: link.short,
        fullUrl: link.full,
        clicks: link.clicks,
        createdAt: link.createdAt,
        expiresAt: link.expiresAt,
      });
    },
  },
];
