"use strict";

const ALLOWED_MIME = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"]);
const MAX_BASE64_BYTES = 4.2 * 1024 * 1024; // ~4.2 MB decoded cap for serverless safety

const OPENAI_URL = "https://api.openai.com/v1/chat/completions";
const DEFAULT_OPENAI_MODEL = "gpt-4o-mini";
const DEFAULT_GEMINI_MODEL = "gemini-3.1-flash-lite-preview";
const GEMINI_FALLBACK_MODEL = "gemini-3-flash-preview";

const DEFAULT_TIMEOUT_MS = 90000;      // 90 seconds for vision analysis
const DEFAULT_CHAT_TIMEOUT_MS = 45000; // 45 seconds for follow-up chat

const LANG_GUIDANCE = {
  hi_latn:
    "Write all human-readable text in simple, natural Hinglish (Roman script Hindi used by Indian farmers, e.g., 'Patton par peele dhabbe dikh rahe hain'). Avoid heavy English jargon.",
  hi:
    "Write all human-readable text in simple, clear Hindi (Devanagari script, e.g., 'पत्तों पर पीले धब्बे दिख रहे हैं'). Avoid complicated technical words.",
  en:
    "Write all human-readable text in simple, clear English suited for farmers."
};

// JSON Schema for Structured Outputs
const strArr = { type: "array", items: { type: "string" } };

const DIAGNOSIS_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: [
    "isPlantImage",
    "imageQuality",
    "confidenceLevel",
    "confidencePercent",
    "cropName",
    "detectedProblem",
    "scientificName",
    "problemCategory",
    "severity",
    "summaryExplanation",
    "visibleSymptoms",
    "possibleCauses",
    "contributingConditions",
    "possibleMatches",
    "clarificationNeeded",
    "recommendedActions",
    "treatmentInfo",
    "followUpSuggestions"
  ],
  properties: {
    isPlantImage: { type: "boolean" },
    imageQuality: { type: "string", enum: ["good", "blurry", "dark", "too_far", "not_plant"] },
    confidenceLevel: { type: "string", enum: ["high", "medium", "low"] },
    confidencePercent: { type: "integer" },
    cropName: { type: "string" },
    detectedProblem: { type: "string" },
    scientificName: { type: ["string", "null"] },
    problemCategory: {
      type: "string",
      enum: ["disease", "pest", "nutrient_deficiency", "abiotic_stress", "healthy", "uncertain"]
    },
    severity: { type: "string", enum: ["low", "moderate", "severe", "none", "unknown"] },
    summaryExplanation: { type: "string" },
    visibleSymptoms: strArr,
    possibleCauses: strArr,
    contributingConditions: strArr,
    possibleMatches: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["name", "reason"],
        properties: {
          name: { type: "string" },
          reason: { type: "string" }
        }
      }
    },
    clarificationNeeded: { type: "string" },
    recommendedActions: {
      type: "object",
      additionalProperties: false,
      required: ["immediatePrecautions", "safeManagement", "prevention", "whenToContactExpert"],
      properties: {
        immediatePrecautions: strArr,
        safeManagement: strArr,
        prevention: strArr,
        whenToContactExpert: { type: "string" }
      }
    },
    treatmentInfo: {
      type: "object",
      additionalProperties: false,
      required: ["approach", "verifiedGuidance", "safetyPrecautions", "labelComplianceNote"],
      properties: {
        approach: { type: "string" },
        verifiedGuidance: strArr,
        safetyPrecautions: strArr,
        labelComplianceNote: { type: "string" }
      }
    },
    followUpSuggestions: strArr
  }
};

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(payload));
}

async function readJsonBody(req, maxBytes = 6 * 1024 * 1024) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") {
    return req.body ? JSON.parse(req.body) : {};
  }
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(Object.assign(new Error("Payload too large"), { statusCode: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      try {
        const raw = Buffer.concat(chunks).toString("utf8");
        resolve(raw ? JSON.parse(raw) : {});
      } catch (e) {
        reject(Object.assign(new Error("Invalid JSON body"), { statusCode: 400 }));
      }
    });
    req.on("error", reject);
  });
}

function extractJson(text) {
  if (!text) return null;
  let clean = text.trim();
  if (clean.startsWith("```")) {
    clean = clean.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
  }
  try {
    return JSON.parse(clean);
  } catch (e) {
    const first = clean.indexOf("{");
    const last = clean.lastIndexOf("}");
    if (first !== -1 && last !== -1 && last > first) {
      return JSON.parse(clean.slice(first, last + 1));
    }
    throw e;
  }
}

function parseDataUrlImage(dataUrl) {
  if (typeof dataUrl !== "string") {
    throw Object.assign(new Error("Image is required."), { statusCode: 400, code: "INVALID_IMAGE" });
  }
  const m = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,([A-Za-z0-9+/=]+)$/);
  if (!m) {
    throw Object.assign(new Error("Invalid image format. Upload JPEG, PNG, or WebP."), {
      statusCode: 400,
      code: "INVALID_IMAGE_FORMAT"
    });
  }
  let mimeType = m[1].toLowerCase();
  if (mimeType === "image/jpg") mimeType = "image/jpeg";
  const base64Data = m[2];
  if (!ALLOWED_MIME.has(mimeType)) {
    throw Object.assign(new Error("Unsupported image type. Use JPEG, PNG, or WebP."), {
      statusCode: 400,
      code: "UNSUPPORTED_MIME"
    });
  }
  const approxBytes = Math.floor((base64Data.length * 3) / 4);
  if (approxBytes < 100 || approxBytes > MAX_BASE64_BYTES) {
    throw Object.assign(new Error("Image size must be under 4 MB."), {
      statusCode: 400,
      code: "IMAGE_TOO_LARGE"
    });
  }
  return { mimeType, base64Data };
}

// Supports Google Gemini (Free tier) or OpenAI
function getProviderConfig() {
  const preferred = (process.env.AI_PROVIDER || "").trim().toLowerCase();
  const geminiKey = (process.env.GEMINI_API_KEY || "").trim();
  const openAiKey = (process.env.OPENAI_API_KEY || "").trim();

  if (preferred === "gemini" && geminiKey) {
    return {
      provider: "gemini",
      apiKey: geminiKey,
      model: (process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL).trim()
    };
  }
  if (preferred === "openai" && openAiKey) {
    return {
      provider: "openai",
      apiKey: openAiKey,
      model: (process.env.OPENAI_MODEL || DEFAULT_OPENAI_MODEL).trim()
    };
  }

  // Auto-detect: Gemini is prioritized for free tier, OpenAI as alternative
  if (geminiKey) {
    return {
      provider: "gemini",
      apiKey: geminiKey,
      model: (process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL).trim()
    };
  }
  if (openAiKey) {
    return {
      provider: "openai",
      apiKey: openAiKey,
      model: (process.env.OPENAI_MODEL || DEFAULT_OPENAI_MODEL).trim()
    };
  }

  return null;
}

function buildVisionPrompt({ uiLang, cropHint, fieldName, notes, weatherSummary }) {
  const langRule = LANG_GUIDANCE[uiLang] || LANG_GUIDANCE.hi_latn;
  return [
    "You are KisanMitra AI Crop Doctor, an agricultural plant-health vision assistant for Indian farmers.",
    langRule,
    "",
    "STRICT ACCURACY & SAFETY RULES:",
    "1. Carefully inspect ONLY what is actually visible in the photograph.",
    "2. Never present an AI prediction as a confirmed medical/agronomic diagnosis — always frame findings as probable observations.",
    "3. If the image is NOT a plant/crop, or is too blurry, dark, overexposed, or taken from too far away to inspect symptoms reliably:",
    "   - Set isPlantImage accurately (false if not a plant/crop).",
    "   - Set imageQuality ('blurry', 'dark', 'too_far', or 'not_plant').",
    "   - Set confidenceLevel to 'low' and confidencePercent <= 35.",
    "   - Clearly ask the farmer in clarificationNeeded for a sharper close-up photo in natural daylight (or underside of leaves).",
    "4. Confidence calibration:",
    "   - 'high' (75-95): Clear plant image with unmistakable visual symptoms.",
    "   - 'medium' (45-74): Visible issue, but multiple diseases/deficiencies/pests could look similar. List 2-3 possibleMatches and ask confirming questions in clarificationNeeded.",
    "   - 'low' (0-44): Unclear image or uncertain identification. Request a clearer photo.",
    "5. TREATMENT SAFETY (CRITICAL):",
    "   - NEVER invent pesticide brand names, chemical dosages (ml/L, g/acre), mixing ratios, or spray schedules.",
    "   - Only describe verified general agricultural management principles (e.g., removing heavily infected leaves, improving field drainage, balanced nutrition, sticky traps, bio-control/Neem-based cultural practices where appropriate, or consulting local Krishi Vigyan Kendra / KVK / ICAR advisory for any chemical control).",
    "   - Always include safetyPrecautions (gloves/mask, avoid spraying in high wind/rain, keep away from children/water sources) and labelComplianceNote (follow CIBRC-registered product label & KVK/agronomist guidance).",
    "6. Use null for scientificName and empty arrays/strings for fields that do not apply.",
    "",
    "FARMER CONTEXT:",
    `- Manual crop hint: ${cropHint && cropHint !== "auto" ? cropHint : "Not specified (identify from photo if possible)"}`,
    `- Field: ${fieldName || "Not specified"}`,
    `- Farmer notes: ${notes || "None"}`,
    `- Local weather context: ${weatherSummary || "Unavailable"}`
  ].join("\n");
}

function normalizeDiagnosis(raw) {
  raw = raw || {};
  const arr = (v) => (Array.isArray(v) ? v.filter(Boolean).map(String) : []);
  const confPct = Math.max(0, Math.min(99, Math.round(Number(raw.confidencePercent) || 0)));
  let confLvl = ["high", "medium", "low"].includes(raw.confidenceLevel) ? raw.confidenceLevel : "low";
  if (!raw.isPlantImage || raw.imageQuality === "not_plant") {
    confLvl = "low";
  }
  return {
    isPlantImage: Boolean(raw.isPlantImage),
    imageQuality: ["good", "blurry", "dark", "too_far", "not_plant"].includes(raw.imageQuality)
      ? raw.imageQuality
      : "good",
    confidenceLevel: confLvl,
    confidencePercent: confPct,
    cropName: String(raw.cropName || "Unknown"),
    detectedProblem: String(raw.detectedProblem || "Uncertain"),
    scientificName: raw.scientificName ? String(raw.scientificName) : null,
    problemCategory: [
      "disease",
      "pest",
      "nutrient_deficiency",
      "abiotic_stress",
      "healthy",
      "uncertain"
    ].includes(raw.problemCategory)
      ? raw.problemCategory
      : "uncertain",
    severity: ["low", "moderate", "severe", "none", "unknown"].includes(raw.severity)
      ? raw.severity
      : "unknown",
    summaryExplanation: String(raw.summaryExplanation || ""),
    visibleSymptoms: arr(raw.visibleSymptoms),
    possibleCauses: arr(raw.possibleCauses),
    contributingConditions: arr(raw.contributingConditions),
    possibleMatches: Array.isArray(raw.possibleMatches)
      ? raw.possibleMatches
          .filter((m) => m && m.name)
          .map((m) => ({ name: String(m.name), reason: String(m.reason || "") }))
      : [],
    clarificationNeeded: String(raw.clarificationNeeded || ""),
    recommendedActions: {
      immediatePrecautions: arr(raw.recommendedActions?.immediatePrecautions),
      safeManagement: arr(raw.recommendedActions?.safeManagement),
      prevention: arr(raw.recommendedActions?.prevention),
      whenToContactExpert: String(raw.recommendedActions?.whenToContactExpert || "")
    },
    treatmentInfo: {
      approach: String(raw.treatmentInfo?.approach || ""),
      verifiedGuidance: arr(raw.treatmentInfo?.verifiedGuidance),
      safetyPrecautions: arr(raw.treatmentInfo?.safetyPrecautions),
      labelComplianceNote: String(raw.treatmentInfo?.labelComplianceNote || "")
    },
    followUpSuggestions: arr(raw.followUpSuggestions).slice(0, 4)
  };
}

function openAiError(res, errText, label) {
  let code = "UPSTREAM_ERROR";
  let message = `${label} (${res.status}): ${String(errText).slice(0, 200)}`;
  if (res.status === 401) {
    code = "INVALID_API_KEY";
  } else if (res.status === 404) {
    code = "MODEL_NOT_FOUND";
  } else if (res.status === 429) {
    if (String(errText).includes("insufficient_quota") || String(errText).includes("credits")) {
      code = "INSUFFICIENT_QUOTA";
      message = "OpenAI API quota exceeded or no credits remaining. Please check your billing or use Gemini API.";
    } else {
      code = "RATE_LIMITED";
    }
  } else if (res.status >= 500) {
    code = "SERVICE_BUSY";
  }
  return Object.assign(new Error(message), {
    statusCode: res.status === 429 ? 429 : 502,
    code
  });
}

function geminiError(res, errText, label) {
  let code = "UPSTREAM_ERROR";
  let message = `${label} (${res.status}): ${String(errText).slice(0, 200)}`;
  if (res.status === 400) {
    code = "INVALID_REQUEST";
  } else if (res.status === 401 || res.status === 403) {
    code = "INVALID_API_KEY";
  } else if (res.status === 404) {
    code = "MODEL_NOT_FOUND";
  } else if (res.status === 429) {
    code = "RATE_LIMITED";
  } else if (res.status >= 500) {
    code = "SERVICE_BUSY";
  }
  return Object.assign(new Error(message), {
    statusCode: res.status === 429 ? 429 : 502,
    code
  });
}

async function analyzeCropImageWithGemini(cfg, params, parsedImage, prompt, timeoutMs) {
  const timeoutSignal = AbortSignal.timeout(timeoutMs);
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(cfg.model)}:generateContent?key=${encodeURIComponent(cfg.apiKey)}`;

  const body = {
    systemInstruction: {
      parts: [
        {
          text:
            prompt +
            "\n\nOUTPUT FORMAT INSTRUCTION:\nYou must respond with a JSON object strictly conforming to this schema:\n" +
            JSON.stringify(DIAGNOSIS_SCHEMA) +
            "\nOutput pure JSON only, without any markdown backticks or extra commentary."
        }
      ]
    },
    contents: [
      {
        role: "user",
        parts: [
          { text: "Analyze this crop photo and return the diagnosis JSON strictly adhering to the schema." },
          {
            inlineData: {
              mimeType: parsedImage.mimeType,
              data: parsedImage.base64Data
            }
          }
        ]
      }
    ],
    generationConfig: {
      temperature: 0.2,
      responseMimeType: "application/json"
    }
  };

  let res;
  try {
    res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: timeoutSignal,
      body: JSON.stringify(body)
    });
  } catch (err) {
    if (err.name === "TimeoutError" || err.name === "AbortError") {
      throw Object.assign(
        new Error(`AI analysis timed out after ${Math.round(timeoutMs / 1000)}s. Please try again with a clearer/smaller photo.`),
        { statusCode: 504, code: "TIMEOUT" }
      );
    }
    throw err;
  }

  if (!res.ok) {
    // If high demand/service busy (503) or rate-limited, attempt seamless fallback
    if ((res.status === 503 || res.status === 429) && cfg.model !== GEMINI_FALLBACK_MODEL) {
      try {
        const fallbackUrl = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(GEMINI_FALLBACK_MODEL)}:generateContent?key=${encodeURIComponent(cfg.apiKey)}`;
        const fbRes = await fetch(fallbackUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: timeoutSignal,
          body: JSON.stringify(body)
        });
        if (fbRes.ok) {
          const fbData = await fbRes.json();
          const fbText = fbData?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (fbText) {
            return { model: GEMINI_FALLBACK_MODEL, provider: "gemini", result: normalizeDiagnosis(extractJson(fbText)) };
          }
        }
      } catch (_) {}
    }
    const errText = await res.text().catch(() => "");
    throw geminiError(res, errText, "Gemini Vision API error");
  }

  const data = await res.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    throw Object.assign(new Error("Empty response from Gemini vision model."), {
      statusCode: 502,
      code: "EMPTY_RESPONSE"
    });
  }

  const parsed = extractJson(rawText);
  return { model: cfg.model, provider: "gemini", result: normalizeDiagnosis(parsed) };
}

async function analyzeCropImageWithOpenAI(cfg, params, prompt, timeoutMs) {
  const timeoutSignal = AbortSignal.timeout(timeoutMs);

  let res;
  try {
    res = await fetch(OPENAI_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${cfg.apiKey}`
      },
      signal: timeoutSignal,
      body: JSON.stringify({
        model: cfg.model,
        temperature: 0.2,
        response_format: {
          type: "json_schema",
          json_schema: { name: "crop_diagnosis", strict: true, schema: DIAGNOSIS_SCHEMA }
        },
        messages: [
          { role: "system", content: prompt },
          {
            role: "user",
            content: [
              { type: "text", text: "Analyze this crop photo and return the diagnosis JSON." },
              { type: "image_url", image_url: { url: params.imageDataUrl, detail: "auto" } }
            ]
          }
        ]
      })
    });
  } catch (err) {
    if (err.name === "TimeoutError" || err.name === "AbortError") {
      throw Object.assign(
        new Error(`AI analysis timed out after ${Math.round(timeoutMs / 1000)}s. Please try again with a clearer/smaller photo.`),
        { statusCode: 504, code: "TIMEOUT" }
      );
    }
    throw err;
  }

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw openAiError(res, errText, "Vision API error");
  }

  const data = await res.json();
  const msg = data?.choices?.[0]?.message;
  if (msg?.refusal) {
    throw Object.assign(new Error("The AI model declined to analyze this image."), {
      statusCode: 422,
      code: "MODEL_REFUSED"
    });
  }
  const rawText = msg?.content;
  if (!rawText) {
    throw Object.assign(new Error("Empty response from AI vision model."), {
      statusCode: 502,
      code: "EMPTY_RESPONSE"
    });
  }
  const parsed = extractJson(rawText);
  return { model: cfg.model, provider: "openai", result: normalizeDiagnosis(parsed) };
}

async function analyzeCropImage(params) {
  const parsedImage = parseDataUrlImage(params.imageDataUrl);

  const cfg = getProviderConfig();
  if (!cfg) {
    throw Object.assign(
      new Error("Server par AI Vision API key (GEMINI_API_KEY ya OPENAI_API_KEY) set nahi hai."),
      { statusCode: 503, code: "AI_NOT_CONFIGURED" }
    );
  }

  const prompt = buildVisionPrompt(params);
  const timeoutMs = Number(process.env.AI_TIMEOUT_MS) || DEFAULT_TIMEOUT_MS;

  if (cfg.provider === "gemini") {
    return analyzeCropImageWithGemini(cfg, params, parsedImage, prompt, timeoutMs);
  }
  return analyzeCropImageWithOpenAI(cfg, params, prompt, timeoutMs);
}

async function askCropDoctorFollowUpWithGemini(cfg, { question, diagnosis, history, uiLang }, timeoutMs) {
  const timeoutSignal = AbortSignal.timeout(timeoutMs);
  const langRule = LANG_GUIDANCE[uiLang] || LANG_GUIDANCE.hi_latn;
  const sysPrompt = [
    "You are KisanMitra AI Crop Doctor answering a farmer's follow-up question about a crop diagnosis.",
    langRule,
    "Rules:",
    "- Keep your answer practical, concise (3-6 sentences or short bullet points), and empathetic.",
    "- Never invent pesticide brand names, chemical doses, mixing ratios, or application schedules.",
    "- Remind the farmer to consult their local Krishi Vigyan Kendra (KVK) or Kisan Call Centre (1800-180-1551) before chemical spraying.",
    "- Base your answer strictly on the diagnosis context below:",
    JSON.stringify(diagnosis || {})
  ].join("\n");

  const safeHistory = Array.isArray(history) ? history.slice(-6) : [];
  const contents = [
    ...safeHistory.map((m) => ({
      role: m.role === "assistant" || m.role === "model" ? "model" : "user",
      parts: [{ text: String(m.text || "").slice(0, 1000) }]
    })),
    {
      role: "user",
      parts: [{ text: question }]
    }
  ];

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(cfg.model)}:generateContent?key=${encodeURIComponent(cfg.apiKey)}`;

  let res;
  try {
    res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: timeoutSignal,
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: sysPrompt }] },
        contents,
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 500
        }
      })
    });
  } catch (err) {
    if (err.name === "TimeoutError" || err.name === "AbortError") {
      throw Object.assign(
        new Error(`AI follow-up chat timed out after ${Math.round(timeoutMs / 1000)}s. Please try again.`),
        { statusCode: 504, code: "TIMEOUT" }
      );
    }
    throw err;
  }

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw geminiError(res, errText, "Gemini Chat API error");
  }

  const data = await res.json();
  const answer = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
  if (!answer) {
    throw Object.assign(new Error("Empty follow-up response from Gemini."), { statusCode: 502, code: "EMPTY_RESPONSE" });
  }
  return { answer, model: cfg.model, provider: "gemini" };
}

async function askCropDoctorFollowUpWithOpenAI(cfg, { question, diagnosis, history, uiLang }, timeoutMs) {
  const timeoutSignal = AbortSignal.timeout(timeoutMs);
  const langRule = LANG_GUIDANCE[uiLang] || LANG_GUIDANCE.hi_latn;
  const sysPrompt = [
    "You are KisanMitra AI Crop Doctor answering a farmer's follow-up question about a crop diagnosis.",
    langRule,
    "Rules:",
    "- Keep your answer practical, concise (3-6 sentences or short bullet points), and empathetic.",
    "- Never invent pesticide brand names, chemical doses, mixing ratios, or application schedules.",
    "- Remind the farmer to consult their local Krishi Vigyan Kendra (KVK) or Kisan Call Centre (1800-180-1551) before chemical spraying.",
    "- Base your answer strictly on the diagnosis context below:",
    JSON.stringify(diagnosis || {})
  ].join("\n");

  const safeHistory = Array.isArray(history) ? history.slice(-6) : [];
  const messages = [
    { role: "system", content: sysPrompt },
    ...safeHistory.map((m) => ({
      role: m.role === "assistant" || m.role === "model" ? "assistant" : "user",
      content: String(m.text || "").slice(0, 1000)
    })),
    { role: "user", content: question }
  ];

  let res;
  try {
    res = await fetch(OPENAI_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${cfg.apiKey}`
      },
      signal: timeoutSignal,
      body: JSON.stringify({ model: cfg.model, temperature: 0.3, max_tokens: 500, messages })
    });
  } catch (err) {
    if (err.name === "TimeoutError" || err.name === "AbortError") {
      throw Object.assign(
        new Error(`AI follow-up chat timed out after ${Math.round(timeoutMs / 1000)}s. Please try again.`),
        { statusCode: 504, code: "TIMEOUT" }
      );
    }
    throw err;
  }

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw openAiError(res, errText, "Chat API error");
  }

  const data = await res.json();
  const answer = data?.choices?.[0]?.message?.content?.trim();
  if (!answer) {
    throw Object.assign(new Error("Empty follow-up response."), { statusCode: 502, code: "EMPTY_RESPONSE" });
  }
  return { answer, model: cfg.model, provider: "openai" };
}

async function askCropDoctorFollowUp({ question, diagnosis, history, uiLang }) {
  const cleanQuestion = String(question || "").trim();
  if (!cleanQuestion || cleanQuestion.length > 600) {
    throw Object.assign(new Error("Please enter a valid follow-up question (max 600 chars)."), {
      statusCode: 400,
      code: "INVALID_QUESTION"
    });
  }

  const cfg = getProviderConfig();
  if (!cfg) {
    throw Object.assign(
      new Error("Server par AI Vision API key (GEMINI_API_KEY ya OPENAI_API_KEY) set nahi hai."),
      { statusCode: 503, code: "AI_NOT_CONFIGURED" }
    );
  }

  const timeoutMs = Number(process.env.AI_CHAT_TIMEOUT_MS) || DEFAULT_CHAT_TIMEOUT_MS;

  if (cfg.provider === "gemini") {
    return askCropDoctorFollowUpWithGemini(cfg, { question: cleanQuestion, diagnosis, history, uiLang }, timeoutMs);
  }
  return askCropDoctorFollowUpWithOpenAI(cfg, { question: cleanQuestion, diagnosis, history, uiLang }, timeoutMs);
}

function dummyHandler(req, res) {
  res.statusCode = 404;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify({ error: "NOT_FOUND" }));
}

module.exports = dummyHandler;
Object.assign(module.exports, {
  sendJson,
  readJsonBody,
  analyzeCropImage,
  askCropDoctorFollowUp,
  getProviderConfig
});
