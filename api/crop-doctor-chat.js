"use strict";

const { sendJson, readJsonBody, askCropDoctorFollowUp } = require("./_ai");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return sendJson(res, 405, { error: "METHOD_NOT_ALLOWED", message: "Use POST for follow-up questions." });
  }

  try {
    const body = await readJsonBody(req, 1024 * 1024);
    const out = await askCropDoctorFollowUp({
      question: body.question,
      diagnosis: body.diagnosis,
      history: body.history,
      uiLang: body.uiLang || "hi_latn"
    });
    return sendJson(res, 200, out);
  } catch (err) {
    const status = err.statusCode || 500;
    return sendJson(res, status, {
      error: err.code || "CHAT_FAILED",
      message: err.message || "Follow-up question failed."
    });
  }
};
