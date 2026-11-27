# Bonus — Mijoz ilovasi

Customer-facing app for the Bonus loyalty system: bonus balance, purchases,
bonus history, referral code, friends, and digital warranty cards with online
return / repair requests.

React 19 + Vite + TypeScript + Tailwind v4. Mobile-first. Talks to the Bonus API.

> Xodimlar paneli alohida saytda (`admin`). Bu bundle ichida admin kodi,
> endpointlari yoki matnlari yo‘q — ataylab shunday.

## Ishga tushirish

```bash
npm install
cp .env.example .env
npm run dev          # http://localhost:5174
```

Dev rejimida `/api` so‘rovlari `http://localhost:4000` ga proxy qilinadi
(`VITE_API_PROXY` bilan o‘zgartiriladi). API alohida repoda.

```bash
npm run typecheck
npm run build        # dist/
```

## Sahifalar

- `/` — telefon + PIN bilan kirish, so‘ng bonus balansi, xaridlar, bonus tarixi,
  taklif kodi, do‘stlar va kafolat varaqalari.
- `/check` — **login talab qilmaydi.** Qog‘oz kafolat varaqasidagi raqam +
  mijozning telefon raqami kiritilsa, kafolat amalda ekanini ko‘rsatadi.

## Netlify

`netlify.toml` tayyor: `npm run build`, `publish = dist`, va SPA uchun
`/* -> /index.html` redirect — `/check` sahifasi to‘g‘ridan-to‘g‘ri ochilishi
yoki yangilanishi uchun **majburiy**.

Netlify UI'da (Site configuration → Environment variables):

| O‘zgaruvchi | Qiymat |
| --- | --- |
| `VITE_API_URL` | API manzili, masalan `https://api.example.uz/api` |
| `VITE_TOKEN_KEY` | `bonus.portal.token` (admin saytidan farqli bo‘lishi kerak) |

**`VITE_API_URL` o‘rnatilmasa**, sayt `/api` ga murojaat qiladi va kirish
ishlamaydi — API hali joylanmagan bo‘lsa shunday bo‘ladi.

## shared/

`src/shared/` — ikkala frontend ishlatadigan UI kit va helperlar; admin repoda
ham **nusxasi** bor (har bir repo mustaqil build bo‘lishi uchun). O‘zgartirsangiz
ikkinchi repoga ham ko‘chiring.
