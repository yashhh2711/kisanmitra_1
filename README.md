# KisanMitra (किसान मित्र)

Smart daily farming advisor, live 5-day weather forecast (Open-Meteo with offline fallback), Plan B rescheduler, crop memory logbook (याददाश्त), voice guidance (मुझे समझाओ), and **AI Crop Doctor – बीमारी पहचानो**.

---

## 🩺 AI Crop Doctor – बीमारी पहचानो

The AI Crop Doctor allows Indian farmers to photograph or upload pictures of affected crop leaves, stems, or fruits to receive immediate, transparent plant health screening and verified agronomic management advice.

### Key Capabilities

1. **Multimodal Plant Health Analysis**:
   - Identifies crops, probable diseases, nutrient deficiencies, or pest damage.
   - Evaluates visible symptoms, possible causes, and environmental contributing conditions.
   - 3-tier calibrated confidence system:
     - **High confidence**: Clear visual symptoms with supporting observations.
     - **Medium confidence**: Possible alternative matches + clarifying follow-up questions.
     - **Low confidence**: Explains why the image cannot be reliably analyzed and requests a clearer photo.
   - **Farmer Safety Guarantee**: Strictly adheres to verified general agricultural management practices and CIBRC label compliance. Never invents pesticide brand names, chemical dosages (ml/L), or arbitrary spray schedules.

2. **KisanMitra Deep Integration**:
   - **Yaaddasht (Memory Logbook)**: Automatically logs the diagnosis date, thumbnail, crop name, identified problem, symptoms, and recommendations. Includes a direct "पूरी जांच देखें" button to reopen past reports.
   - **Farmer Profiles**: Each diagnosis is stored under the currently active farmer profile.
   - **Field Association**: Farmers can select which field is affected, and history can be filtered by field.
   - **Samjhao (Voice Guidance)**: "Mujhe samjhao" button navigates to the voice explanation tab, reading aloud the diagnosis via Web Speech API in Hindi, Hinglish, or English.

3. **Additional Farmer-Friendly Features**:
   - **Side-by-Side Comparison**: Compare any 2 past diagnosis records to track progress over time.
   - **Follow-up AI Chat**: Farmers can ask follow-up questions (e.g., "Will this spread to nearby plants?") with 1-tap chip suggestions.
   - **Report Download & Share**: Download full text diagnosis reports or share them via WhatsApp/Web Share.
   - **Expert Consultation**: 1-tap dialer for India's toll-free Kisan Call Centre (`1800-180-1551`) and KVK summary copy button.
   - **Full Language Support**: Hinglish (HI), Hindi (हि), and English (EN) with dynamic label and content translation.

---

## Environment Variables

Copy `.env.example` to `.env.local` for local development:

```bash
cp .env.example .env.local
```

Configure your environment variables:

```ini
# Primary Vision Model (Google Gemini API - Recommended)
GEMINI_API_KEY=your_google_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash

# Optional Alternative Vision Model (OpenAI)
# OPENAI_API_KEY=your_openai_api_key
# OPENAI_MODEL=gpt-4o-mini

# Server Port
PORT=3000
```

---

## Run Locally

```bash
node server.js
```

Then open `http://localhost:3000` in your browser.

---

## How to Test the Feature

1. **Start the server**: Run `node server.js`.
2. **Open the web app**: Visit `http://localhost:3000`.
3. **Navigate to AI Crop Doctor**:
   - Tap the **🩺 AI Crop Doctor** banner on the Today screen, or
   - Tap the **🩺 Doctor** tab in the bottom navigation.
4. **Select Field & Crop**:
   - Choose an affected field from the dropdown (or leave as general).
   - The crop will automatically link to the field, or you can select a crop manually.
5. **Capture or Upload a Photo**:
   - Use **📷 Camera se khincho** (mobile camera capture) or **🖼️ Gallery se chuno**.
   - Review the image preview and file dimensions/size.
6. **Tap "बीमारी पहचानें"**:
   - When `GEMINI_API_KEY` is configured in `.env.local`, live AI analysis identifies the crop condition, confidence percentage, symptoms, and verified cultural/preventative management.
   - When the API key is not yet configured, a clear, friendly alert explains that `GEMINI_API_KEY` needs to be set.
7. **Test Interactions**:
   - Tap **"🔊 Mujhe samjhao"** to hear the diagnosis read aloud via Web Speech API.
   - Tap **"⬇ Report download"** or **"📤 Share report"** to export the diagnosis.
   - Tap **"⚖️ Compare"** in history to compare 2 previous diagnoses side-by-side.
   - Switch language between **Hinglish (HI)**, **Hindi (हि)**, and **English (EN)** using the top language button to see all sections and labels adapt dynamically.

---

## Deploy to Vercel

1. Set your `GEMINI_API_KEY` in Vercel Project Settings -> Environment Variables.
2. Deploy:
   ```bash
   npx vercel --prod
   ```
