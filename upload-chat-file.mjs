import { createClient } from "@supabase/supabase-js";

const FIREBASE_API_KEY = "AIzaSyA_4dfDRXv5Hp-AaMPZpL9X6x9dH6uF2lw";
const BUCKET = "chat-uploads";
const MAX_IMAGE = 5 * 1024 * 1024;
const MAX_HTML = 2 * 1024 * 1024;

export default async (req) => {
  if (req.method !== "POST") {
    return Response.json({ error: "Faqat POST so‘rovi mumkin" }, { status: 405 });
  }

  try {
    const auth = req.headers.get("authorization") || "";
    const idToken = auth.startsWith("Bearer ") ? auth.slice(7) : "";
    if (!idToken) return Response.json({ error: "Kirish talab qilinadi" }, { status: 401 });

    // Verify Firebase ID token with Google's Identity Toolkit endpoint.
    const verify = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${FIREBASE_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken })
      }
    );
    if (!verify.ok) return Response.json({ error: "Firebase sessiyasi tasdiqlanmadi" }, { status: 401 });
    const identity = await verify.json();
    const uid = identity.users?.[0]?.localId;
    if (!uid) return Response.json({ error: "Foydalanuvchi aniqlanmadi" }, { status: 401 });

    const { fileName, mimeType, base64 } = await req.json();
    if (typeof fileName !== "string" || typeof base64 !== "string" || base64.length > 7_200_000) {
      return Response.json({ error: "Fayl ma’lumoti noto‘g‘ri yoki juda katta" }, { status: 400 });
    }

    const cleanName = fileName.split(/[\\/]/).pop().replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 100);
    const isImage = ["image/jpeg", "image/png", "image/webp"].includes(mimeType);
    const isHtml = cleanName.toLowerCase().endsWith(".html") &&
      ["text/html", "application/octet-stream", ""].includes(mimeType);
    if (!isImage && !isHtml) {
      return Response.json({ error: "Faqat JPG, PNG, WEBP yoki HTML fayl yuborish mumkin" }, { status: 400 });
    }

    const bytes = Buffer.from(base64, "base64");
    const limit = isImage ? MAX_IMAGE : MAX_HTML;
    if (!bytes.length || bytes.length > limit) {
      return Response.json({ error: "Fayl hajmi limitdan katta" }, { status: 400 });
    }

    const supabaseUrl = process.env.SUPABASE_URL;
    const secretKey = process.env.SUPABASE_SECRET_KEY;
    if (!supabaseUrl || !secretKey) {
      return Response.json({ error: "Server sozlamalari topilmadi" }, { status: 500 });
    }

    const supabase = createClient(supabaseUrl, secretKey, {
      auth: { persistSession: false, autoRefreshToken: false }
    });
    const path = `${uid}/${Date.now()}-${crypto.randomUUID()}-${cleanName}`;
    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(path, bytes, { contentType: isImage ? mimeType : "text/html", upsert: false });
    if (uploadError) throw uploadError;

    const { data, error: signedError } = await supabase.storage
      .from(BUCKET)
      .createSignedUrl(path, 60 * 60 * 24 * 365);
    if (signedError) throw signedError;

    return Response.json({ fileURL: data.signedUrl, path, kind: isImage ? "image" : "file" });
  } catch (error) {
    console.error("upload-chat-file:", error);
    return Response.json({ error: "Fayl yuklashda xatolik. Keyinroq urinib ko‘ring." }, { status: 500 });
  }
};

export const config = { path: "/.netlify/functions/upload-chat-file" };
