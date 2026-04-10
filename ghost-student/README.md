# 👻 Ghost Student Prevention System

An AI-powered early warning system for teachers to identify silently disengaging students before they fall behind — built with **Next.js**, **TypeScript**, **Tailwind CSS**, and **Google Gemini AI**.

---

## 🚀 Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Add your Gemini API key

Copy the example env file:

```bash
cp .env.local.example .env.local
```

Then open `.env.local` and add your key:

```
GEMINI_API_KEY=your_actual_key_here
```

> Get a free API key at: https://aistudio.google.com/app/apikey

### 3. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📁 Project Structure

```
src/
├── app/
│   ├── page.tsx                    # Landing page
│   ├── layout.tsx                  # Root layout
│   ├── globals.css                 # Global styles + fonts
│   ├── dashboard/
│   │   └── page.tsx                # Main teacher dashboard
│   └── api/
│       ├── analyze/
│       │   └── route.ts            # POST /api/analyze (Gemini risk analysis)
│       └── generate-message/
│           └── route.ts            # POST /api/generate-message (Gemini message gen)
├── components/
│   ├── StudentForm.tsx             # Manual entry form
│   ├── CSVUploader.tsx             # CSV file upload
│   ├── StudentQueue.tsx            # Queue of students pending analysis
│   ├── StudentCard.tsx             # Result card for each student
│   ├── RiskBadge.tsx               # Colored risk level badge
│   └── sampleData.ts               # Demo student data + sample CSV
└── types/
    └── index.ts                    # TypeScript interfaces
```

---

## 📊 CSV Format

Upload a CSV file with these columns:

```csv
name,missed_assignments,quiz_average,activity_trend,message,teacher_note
Alex,3,58,down,"I keep trying but I still don't understand fractions.","seems quieter than before"
Maya,0,91,stable,"Everything is going fine so far.","participates well"
Jordan,2,65,down,"I am confused about loops and I feel behind.","missed last lab"
Sam,1,78,slightly_down,"The class is okay, but I got stuck on the last assignment.","late submission once"
```

**activity_trend** values: `up`, `stable`, `slightly_down`, `down`

`teacher_note` is optional.

---

## 🤖 Gemini Integration

- **Model**: `gemini-1.5-flash` (fast, free tier available)
- **API route**: `/api/analyze` — receives student array, returns JSON risk analysis per student
- **API route**: `/api/generate-message` — receives one student + analysis, returns a supportive teacher message
- The API key is **server-side only** — never exposed to the browser

### Analysis JSON returned per student:

```json
{
  "risk_level": "low | medium | high",
  "reason": "short explanation",
  "teacher_action": "one specific intervention suggestion",
  "confidence_note": "brief note"
}
```

---

## 🎨 Features

- ✅ Manual student entry form
- ✅ CSV bulk upload
- ✅ One-click sample demo data
- ✅ Real Gemini AI risk analysis (not mocked)
- ✅ Color-coded risk badges (green / yellow / red)
- ✅ Per-student intervention suggestions
- ✅ Generate personalized teacher → student messages
- ✅ Copy-to-clipboard for generated messages
- ✅ Results sorted by risk level (high first)
- ✅ Summary stats bar
- ✅ Loading states + error handling
- ✅ Responsive design

---

## 🛠 Tech Stack

| Tool | Purpose |
|------|---------|
| Next.js 14 | React framework with App Router |
| TypeScript | Type safety |
| Tailwind CSS | Styling |
| Google Gemini API (`gemini-1.5-flash`) | AI risk analysis + message generation |
| PapaParse | CSV parsing |

---

## 📝 Notes

- No database or authentication required — pure MVP
- All state is in-memory (resets on page refresh)
- Gemini calls are batched with `Promise.all` for speed
- The API key is validated server-side with a helpful error message if missing
