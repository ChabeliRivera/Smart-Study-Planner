import React, { useState } from "react";
import "./App.css";
import * as pdfjsLib from "pdfjs-dist";

pdfjsLib.GlobalWorkerOptions.workerSrc =
  `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

function App() {
  const [inputText, setInputText] = useState("");
  const [quiz, setQuiz] = useState(null);

  // Extract PDF text
  const extractPdfText = async (file) => {
    const buffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
    let fullText = "";

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      fullText += content.items.map((t) => t.str).join(" ") + "\n";
    }
    return fullText;
  };

  const handlePdfUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const text = await extractPdfText(file);
    setInputText(text);
  };

  const generateQuiz = async () => {
    if (!inputText.trim()) return alert("Please paste text or upload a PDF first!");

    const response = await fetch("http://localhost:3001/generate-quiz", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: inputText }),
    });

    const data = await response.json();
    setQuiz(data.quiz || []);
  };

  return (
    <div className="page">
      <div className="cloud left-cloud" />
      <div className="cloud right-cloud" />

      <h1 className="title">
        <span role="img" aria-label="book">📘</span> Smart Study Quest
      </h1>

      <label className="upload-label">
        Upload PDF
        <input type="file" accept="application/pdf" onChange={handlePdfUpload} />
      </label>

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

      {!quiz ? (
        <p>No quiz generated yet.</p>
      ) : (
        <div className="quiz-box">
          {quiz.map((q, i) => (
            <div key={i} className="quiz-item">
              <p><strong>Q:</strong> {q.question}</p>
              <p><strong>A:</strong> {q.answer}</p>
              <hr />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default App;
