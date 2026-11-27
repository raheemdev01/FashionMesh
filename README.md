# FashionMesh 🛍️
### India's AI-Powered Fashion Aggregator

> Discover Local. Compare Smart. Try Virtually. Shop Confidently.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-fashionmesh.vercel.app-gold?style=for-the-badge)](https://fashionmesh.vercel.app)
[![GitHub](https://img.shields.io/badge/GitHub-raheemdev01-purple?style=for-the-badge&logo=github)](https://github.com/raheemdev01/FashionMesh)
[![Built with React](https://img.shields.io/badge/React-Vite-blue?style=for-the-badge&logo=react)](https://vitejs.dev)

---

## 🌟 What is FashionMesh?

FashionMesh is an AI-powered fashion discovery and price comparison platform built for Indian shoppers and sellers. It aggregates clothing from small local boutiques and major platforms (Myntra, Ajio, Nykaa, Amazon), compares prices in real time, and lets you virtually try on outfits using AI — all in one place.

**Built for the Code to Cart: AI × E-commerce Hackathon by KartAI × CodeXcelerate**

---

## 🚀 Live Demo

👉 **[fashionmesh.vercel.app](https://fashionmesh.vercel.app)**

---

## ✨ Key Features

| Feature | Description |
|---|---|
| 🔍 **Smart Discovery** | Browse fashion from local Indian stores and major platforms in one Pinterest-style feed |
| 💰 **Price Comparison** | Same outfit, multiple platforms, instant comparison — AI highlights the best deal |
| 👗 **AI Virtual Try-On** | Upload your photo and see any outfit on you using AI (no API key needed!) |
| 🤖 **Meera AI Stylist** | Smart chatbot that understands occasions, budgets and style preferences |
| 🏪 **Local Store Discovery** | Find tailors and boutiques near you on the Local page |
| 💾 **Wishlist** | Save outfits and compare your shortlist |
| 🏬 **Seller Portal** | Small sellers can list products and reach 60M+ shoppers |
| 🧠 **AI Price Intelligence** | AI analysis of whether current price is a good deal |

---

## 📸 Pages

- `/` — Home with trending picks and AI-powered search
- `/discover` — Live catalogue with Women / Men / Kids toggle and smart filters
- `/compare/:id` — Price table across 4 platforms with AI recommendation
- `/categories` — Browse by Ethnic, Western, Fusion, Accessories, Footwear
- `/try-on` — AI Virtual Try-On Studio powered by IDM-VTON
- `/local` — Tailors and street vendors near you
- `/saved` — Your saved wishlist
- `/seller` — Seller onboarding with commission structure
- `/about` — Our story and mission

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React.js + Vite |
| Styling | Custom CSS with dark purple and gold theme |
| Routing | React Router v6 |
| AI Try-On | Kwai-Kolors/Kolors-Virtual-Try-On (free, no key needed) + IDM-VTON (optional) |
| AI Chat | Groq API (llama-3.3-70b-versatile) |
| AI Analysis | Groq API for outfit stories and price intelligence |
| Deployment | Vercel |
| Version Control | GitHub |

---

## 🚀 Run Locally

```bash
git clone https://github.com/raheemdev01/FashionMesh.git
cd FashionMesh
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173` 🎉

---

## 🔑 API Keys (All Optional!)

The app works fully without any API keys. Keys unlock enhanced AI features:

| Key | What it powers | Get it free |
|---|---|---|
| `GROQ_API_KEY` | AI outfit stories + price intelligence | [console.groq.com](https://console.groq.com/keys) |
| `HF_API_KEY` | Higher quality IDM-VTON try-on | [huggingface.co/settings/tokens](https://huggingface.co/settings/tokens) |
| `GEMINI_API_KEY` | Optional image model override | [aistudio.google.com/apikey](https://aistudio.google.com/apikey) |

---

## 💰 Revenue Model

- **Affiliate commissions** — earn 3-8% on purchases driven to Myntra, Ajio, Nykaa, Amazon
- **Promoted listings** — sellers pay to appear at top of search results
- **Seller subscription plans** — Free, Growth (₹299/mo), Pro (₹799/mo)
- **Display advertising** — fashion brand promotions

---

## 🎯 Problem We Solve

1. **Small sellers are invisible** — 5 lakh+ boutiques have no digital reach
2. **Price comparison is exhausting** — shoppers check 4 apps manually
3. **Buying blind leads to returns** — 30-40% return rate in Indian fashion

---

## 👨‍💻 Team

**United Fashion**

| Name | Role |
|---|---|
| SK Abdul Raheem | Founder, Full Stack Developer & AI Architect |

---

## 📊 Market Opportunity

- India fashion e-commerce: **$14 billion**, growing 15% yearly
- Online fashion shoppers: **60 million+**
- Small fashion sellers with no online presence: **5 lakh+**
- Fashion return cost to industry: **₹2,000+ crore annually**

---

## 🏆 Built For

**Code to Cart: AI × E-commerce Hackathon**
KartAI × CodeXcelerate | Round 2 Buildathon
November 28-29, 2026

---

*Made with ❤️ in India 🇮🇳*
