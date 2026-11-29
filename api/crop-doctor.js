"use strict";

const { sendJson, readJsonBody, analyzeCropImage, getProviderConfig } = require("./_ai");

module.exports = async function handler(req, res) {
  if (req.method === "GET") {
    const cfg = getProviderConfig();
    return sendJson(res, 200, {
      ok: true,
      configured: Boolean(cfg),
      provider: cfg?.provider || null,
      model: cfg?.model || null
    });
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return sendJson(res, 405, { error: "METHOD_NOT_ALLOWED", message: "Use POST to analyze a crop image." });
  }

  try {
    const body = await readJsonBody(req);
    const out = await analyzeCropImage({
      imageDataUrl: body.imageDataUrl,
      uiLang: body.uiLang || "hi_latn",
      cropHint: body.cropHint || "auto",
      fieldName: body.fieldName || "",
      notes: body.notes || "",
      weatherSummary: body.weatherSummary || ""
    });
    return sendJson(res, 200, out);
  } catch (err) {
    const status = err.statusCode || 500;
    return sendJson(res, status, {
      error: err.code || "ANALYSIS_FAILED",
      message: err.message || "Crop analysis failed."
    });
  }
};
