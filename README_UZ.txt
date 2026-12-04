SAYTLAR DO'KONI — SUPABASE CHAT FAYL YUKLASH

Paket tarkibi:
- index.html: Firebase Storage o'rniga Netlify Function orqali Supabase upload
- netlify/functions/upload-chat-file.mjs: Firebase ID tokenni tekshiradi va Supabase'ga yuklaydi
- package.json, netlify.toml: Netlify sozlamalari

NETLIFY ENVIRONMENT VARIABLES:
SUPABASE_URL = https://dyaqspvydctwcyszlyqd.supabase.co
SUPABASE_SECRET_KEY = Supabase Secret key (sb_secret_...)

BUCKET:
- Supabase Storage bucket nomi: chat-uploads
- Private bo'lib qolsin; Public bucketni yoqmang.
- Secret key faqat Netlify environment variables ichida bo'lsin, HTMLga qo'ymang.

DEPLOY:
Netlify'dagi sayt deploy manbasiga ushbu papka tarkibini (index.html, package.json, netlify.toml va netlify/ papkasi) joylash kerak.
Faqat index.html faylini alohida yuklash Netlify Function'ni joylamaydi.
Deploy tugagach, chatda rasm yoki HTML yuborib tekshiring.

Eslatma:
- Rasmlar: JPG, PNG, WEBP; 5 MB gacha.
- HTML: 2 MB gacha.
- Private bucketdagi fayllar uchun 1 yillik signed URL yaratiladi.
