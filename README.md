# FashionMesh
https://fashionmesh.vercel.app/

A fashion discovery app for Indian storefronts. It pulls live catalogues from 31
real shops, groups the same garment type across stores so every card compares
3+ shops (and shows which store is cheapest), and opens the real product page
when you buy. Sections are topped up with clearly-labelled **demo listings**
that use sample prices, never link out, and open the in-app comparison instead.

Also included: AI virtual try-on, an AI outfit story + price analysis on the
Compare page, a saved page, a seller page, and a **Local** page for connecting
with tailors and street vendors.

AI virtual try-on needs no API key: it runs on the public
`Kwai-Kolors/Kolors-Virtual-Try-On` Gradio Space (CPU hardware, so there is no
GPU quota). When `HF_API_KEY` is set, `yisol/IDM-VTON` is tried as a
higher-quality fallback. A try-on takes about 40 seconds when the queue is
quiet and up to two minutes when it is busy.

## Run it

```bash
npm install
cp .env.example .env     # Windows: copy .env.example .env
npm run dev              # http://localhost:5173
```

Production build:

```bash
npm run build
npm run preview
```

The app runs fine with an empty `.env` — the AI extras just fall back to their
built-in states. Keys are read only by the Vite dev server (`vite.config.js`)
and are never bundled into the browser code.

## Keys (all optional)

Copy `.env.example` to `.env` and fill in what you have:

| Key | What it powers | Without it |
| --- | --- | --- |
| `HF_API_KEY` | Adds the higher-quality `yisol/IDM-VTON` Space as a second try-on engine | Try-on still works — it uses `Kwai-Kolors/Kolors-Virtual-Try-On`, which runs on CPU and needs no key or GPU quota. A free read token from <https://huggingface.co/settings/tokens> unlocks the IDM-VTON fallback. |
| `GROQ_API_KEY` | AI outfit story on product cards and the buying analysis on the Compare page | Those AI blurbs stay hidden; everything else works. Free key: <https://console.groq.com/keys> |
| `GEMINI_API_KEY` | Optional image model override (not used by default) | — |

## Pages

- `/` — home, trending
- `/discover` — live catalogue, Women / Men / Kids, 30 items each
- `/compare/:id` — the 3+ store price table and which store to buy from
- `/categories` — browse by category
- `/try-on` — AI virtual try-on studio
- `/local` — tailors and street vendors near you
- `/saved` — products you saved
- `/seller` — sell on FashionMesh

## Notes

- Live prices come from each shop's public `/products.json`. Nothing is
  invented for a real store; demo listings are badged and use sample prices.
- Demo listing ids start with `demo-`, live comparison ids start with `cmp-`.
