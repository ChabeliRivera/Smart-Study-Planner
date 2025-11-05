import React, { useState } from "react";
import "./App.css";

import * as pdfjsLib from "pdfjs-dist";
import workerSrc from "./pdfWorker";

pdfjsLib.GlobalWorkerOptions.workerSrc = workerSrc;

function App() {
  const [inputText, setInputText] = useState("");
  const [quiz, setQuiz] = useState(null);

  // ✅ Extract text from uploaded PDF
  const extractPdfText = async (file) => {
    const buffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;

    let fullText = "";
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      fullText += content.items.map((t) => t.str).join(" ") + " ";
    }
    return fullText;
  };

  // ✅ Handle PDF input
  const handlePdfUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    try {
      const text = await extractPdfText(file);
      setInputText(text);
    } catch (err) {
      alert("Error reading PDF.");
      console.error(err);
    }
  };

  // ✅ Send text to backend to generate quiz
  const generateQuiz = async () => {
    if (!inputText.trim()) {
      alert("Please paste text or upload a PDF first!");
      return;
    }

    try {
      const response = await fetch("http://localhost:3001/generate-quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: inputText }),
      });

      const data = await response.json();

      // ✅ SAFETY PROTECTION
      if (Array.isArray(data.quiz)) {
        setQuiz(data.quiz);
      } else {
        console.warn("⚠ Server did not return JSON quiz array:", data);
        setQuiz([]); // prevent crashing
      }
    } catch (err) {
      alert("Error contacting quiz server.");
      console.error(err);
      setQuiz([]); // prevent crashing
    }
  };

  return (
    <div className="page">
      <div className="cloud left-cloud" />
      <div className="cloud right-cloud" />

      <h1 className="title">
        <span role="img" aria-label="book">📘</span> Smart Study Quest
      </h1>

      {/* ✅ Upload PDF */}
      <label className="upload-label">
        Upload PDF
        <input type="file" accept="application/pdf" onChange={handlePdfUpload} />
      </label>

      {/* ✅ Manual textbox */}
      <textarea
        className="input-box"
        value={inputText}
        placeholder="Paste study text here or upload PDF..."
        onChange={(e) => setInputText(e.target.value)}
      />

      <button className="generate-btn" onClick={generateQuiz}>
        GENERATE QUIZ
      </button>

      <h2 className="quiz-header">📄 Quiz</h2>

      {/* ✅ QUIZ DISPLAY */}
      {!quiz || quiz.length === 0 ? (
        <p>No valid quiz data yet.</p>
      ) : Array.isArray(quiz) ? (
        <div className="quiz-box">
          {quiz.map((q, i) => (
            <div key={i} className="quiz-item">
              <p><strong>Q:</strong> {q.question}</p>
              <p><strong>A:</strong> {q.answer}</p>
              <hr />
            </div>
          ))}
        </div>
      ) : (
        <p>⚠ Could not read quiz format.</p>
      )}
    </div>
  );
}

export default App;
