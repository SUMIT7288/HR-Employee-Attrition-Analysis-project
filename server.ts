import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

// Load environment variables
dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Initialize Gemini SDK with telemetry User-Agent as required by the guidelines
let ai: GoogleGenAI | null = null;
const apiKey = process.env.GEMINI_API_KEY;

if (apiKey) {
  ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
} else {
  console.warn("Waring: GEMINI_API_KEY is not defined in the environment. AI advising features will decline gracefully.");
}

// Full-stack API routes first
app.post("/api/retention-advisor", async (req, res) => {
  try {
    const {
      age,
      jobRole,
      department,
      yearsAtCompany,
      overTime,
      monthlyIncome,
      workLifeBalance,
      distanceFromHome,
      riskScore,
    } = req.body;

    if (!ai) {
      return res.status(503).json({
        error: "AI Advisor is currently unavailable (Missing API Key). Please set up GEMINI_API_KEY.",
      });
    }

    const systemPrompt = `You are a Senior Strategic HR Officer and a Talent Retention Consultant specializing in organizational health and people analytics.
Your goal is to provide a customized, highly professional, actionable, and specific 3-point retention mitigation plan for a single employee based on their metrics and calculated attrition risk score.
Keep the advice realistic, pragmatic, empathetic, and direct. Avoid high-level generic advice; instead, specify interventions relative to their Job Role, Overtime, and Compensation.`;

    const prompt = `Analyze this employee profiles to generate an Actionable 3-Point Mitigation Plan.
- Job Role: ${jobRole} (Dept: ${department})
- Age: ${age} years old
- Tenure at Company: ${yearsAtCompany} years
- Monthly Income: $${monthlyIncome}
- Overtime Requirements: ${overTime}
- Work-Life Balance Rating (1-4 Scale): ${workLifeBalance}/4
- Distance From Home: ${distanceFromHome} miles
- Calculated RF Attrition Risk Score: ${riskScore}%

Please format the response in strict JSON with the following schema:
{
  "summary": "Short 1-sentence assessment of their churn trigger.",
  "actions": [
    {
      "title": "Action Title (Direct, e.g., Worklife adjustment, Comp review)",
      "impact": "High / Medium / Low",
      "description": "Specific tactical step the manager or HR BP should take immediately.",
      "rationale": "Why this matches their specific statistics (e.g., citing high distance or low comp)."
    }
  ]
}
Note: Return exactly 3 specific actions.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
      },
    });

    const responseText = response.text || "";
    const parsedData = JSON.parse(responseText.trim());
    res.json(parsedData);
  } catch (error: any) {
    console.error("Gemini Retention Advisor API Error:", error);
    res.status(550).json({
      error: "Failed to generate plan from AI Advisor: " + (error.message || error),
    });
  }
});

// Serve health status
app.get("/api/health", (req, res) => {
  res.json({ status: "healthy", apiKeyConfigured: !!apiKey });
});

async function start() {
  if (process.env.NODE_ENV !== "production") {
    // Development mode
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite dev middleware mounted successfully.");
  } else {
    // Production mode
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*all", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Production static files server mounted.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express Server running on port ${PORT}`);
  });
}

start().catch((err) => {
  console.error("Error starting full-stack server:", err);
});
