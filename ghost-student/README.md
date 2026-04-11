# 🎓 Ghost Student Prevention System

A modern, AI-powered platform that helps teachers identify and support at-risk students before they fail. Built with Next.js, TypeScript, and Google Gemini AI.

## ✨ Features

- **🤖 AI-Powered Risk Analysis**: Uses Google Gemini AI to analyze student engagement patterns
- **📊 Manual & Bulk Entry**: Add students individually or upload CSV files for batch processing
- **📧 Automated Support Messages**: Automatically sends personalized, supportive emails to high-risk students
- **🎨 Beautiful UI**: Modern, user-friendly interface with purple and gold theme
- **📱 Responsive Design**: Works perfectly on desktop and mobile devices

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- Google Gemini API key

### Installation

1. **Clone and navigate to the project:**
   ```bash
   cd ghost-student
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   Create a `.env.local` file in the root directory:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASS=your_app_password
   ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```

5. **Open your browser:**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📖 How to Use

### For Teachers
1. **Access the Teacher Dashboard** - Click "Teacher Dashboard" from the homepage
2. **Add Students** - Use the form to manually add student information
3. **Bulk Upload** - Upload CSV files with multiple students for automatic processing
4. **Review Analysis** - View AI-generated risk assessments and recommended actions
5. **Send Support Messages** - Copy and send personalized messages to students

### For Students
1. **Access Student Dashboard** - Click "Student Dashboard" from the homepage
2. **Share Your Experience** - Fill out the anonymous form about how you're doing
3. **Get Support** - Receive personalized messages from your teacher if needed

## 📋 CSV Upload Format

Your CSV file should include these columns:
- `name` - Student full name
- `student_email` - Student email address
- `subject` - Subject/class name (optional)
- `missed_assignments` - Number of missed assignments
- `quiz_average` - Quiz average percentage (0-100)
- `activity_trend` - "up", "stable", "slightly_down", or "down"
- `message` - Student's message about how they're doing
- `teacher_note` - Optional teacher notes

### Sample CSV:
```csv
name,student_email,subject,missed_assignments,quiz_average,activity_trend,message,teacher_note
Alex Johnson,alex@school.edu,Math,3,58,down,"I keep trying but I still don't understand fractions.","seems quieter than before"
Maya Chen,maya@school.edu,English,0,91,stable,"Everything is going fine so far.","participates well"
```

## 🎨 Design System

- **Primary Color**: Purple (#49306e)
- **Accent Color**: Gold (#febd11)
- **Typography**: Inter font family for modern, readable text
- **Components**: Rounded corners, subtle shadows, smooth animations

## 🔧 API Endpoints

- `POST /api/student-submit` - Submit student information
- `POST /api/analyze` - Analyze student risk using Gemini AI
- `POST /api/generate-message` - Generate personalized messages
- `POST /api/send-alert` - Send automated email alerts
- `POST /api/upload-csv` - Process CSV file uploads

## 🛠️ Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript
- **Styling**: Tailwind CSS
- **AI**: Google Gemini AI
- **Email**: Nodemailer
- **CSV Processing**: PapaParse
- **Deployment**: Ready for Vercel, Netlify, or any Node.js hosting

## 📧 Email Configuration

For email functionality, you'll need:
1. A Gmail account or SMTP provider
2. An "App Password" if using Gmail (not your regular password)
3. Environment variables set up as shown above

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is built for educational purposes and hackathons.

## 🙏 Acknowledgments

- Built with ❤️ for teachers and students
- Powered by Google Gemini AI
- Designed for the hackathon community

---

**Made with ❤️ for Education**</content>
<parameter name="oldString"># 👻 Ghost Student Prevention System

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

- **Model**: `gemini-2.5-flash` (fast, free tier available)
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
| Google Gemini API (`gemini-2.5-flash`) | AI risk analysis + message generation |
| PapaParse | CSV parsing |

---

## 📝 Notes

- No database or authentication required — pure MVP
- All state is in-memory (resets on page refresh)
- Gemini calls are batched with `Promise.all` for speed
- The API key is validated server-side with a helpful error message if missing
