/****************************************
 ✅ Load ENV
****************************************/
require("dotenv").config();

console.log("✅ Server starting…");

const express = require("express");
const cors = require("cors");
const multer = require("multer");
const PDFParser = require("pdf2json");
const fs = require("fs");

/****************************************
 ✅ LOCAL OLLAMA SETTINGS
****************************************/
const OLLAMA_URL = "http://localhost:11434/api/generate";
const DEFAULT_MODEL = "llama3.2:3b";   // ⭐ Best local model you have


/****************************************
 ✅ Express config
****************************************/
const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const upload = multer({ storage: multer.memoryStorage() });

/****************************************
 ✅ ROOT TEST
****************************************/
app.get("/", (req, res) => {
  res.send("✅ Smart Study Planner API is running");
});


/****************************************
 ✅ PDF → Text endpoint
****************************************/
app.post("/upload", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const parser = new PDFParser();

    parser.on("pdfParser_dataReady", (PDFdata) => {
      let extracted = "";

      PDFdata.Pages?.forEach((page) => {
        page.Texts?.forEach((textObj) => {
          textObj.R?.forEach((r) => {
            if (r.T) extracted += decodeURIComponent(r.T) + " ";
          });
        });
        extracted += "\n\n";
      });

      return res.json({ extractedText: extracted.trim() });
    });

    parser.on("pdfParser_dataError", (err) => {
      console.error("PDF ERROR:", err);
      res.status(500).json({ error: "Error processing PDF" });
    });

    parser.parseBuffer(req.file.buffer);

  } catch (err) {
    console.error("SERVER ERROR:", err);
    res.status(500).json({ error: "Server crashed" });
  }
});


/****************************************
 ✅ Generate quiz from text via Ollama
****************************************/
app.post("/generate-quiz", async (req, res) => {
  try {
    const { text, model } = req.body;
    const selectedModel = model || DEFAULT_MODEL;

    if (!text) {
      return res.status(400).json({ error: "No text provided" });
    }

    console.log("📨 Text received:", text.substring(0, 80));

    const prompt = `
Create 5 quiz questions and answers from this text.
Respond ONLY in valid JSON array form:

[
  {"question": "...", "answer": "..."},
  ...
]

TEXT:
${text}
`;

    // ✅ Call Ollama
    const response = await fetch(OLLAMA_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: selectedModel,
        prompt,
        stream: false,
      }),
    });

    const data = await response.json();

    let raw = data.response?.trim();
    if (!raw) {
      console.log("⚠ No text returned from Ollama");
      return res.json({ quiz: [], warning: "no response" });
    }

    let quiz;
    try {
      quiz = JSON.parse(raw);
    } catch (e) {
      console.log("⚠ JSON parse failed; returning raw");
      quiz = raw;
    }

    res.json({ quiz });

  } catch (err) {
    console.error("❌ QUIZ ERROR:", err);
    res.status(500).json({ error: "Failed to generate quiz" });
  }
});


/****************************************
 ✅ Port startup
****************************************/
const PORT = 3001;
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
