// src/pdfWorker.js

import { WorkerMessageHandler } from "pdfjs-dist/build/pdf.worker.mjs";

// Create a worker from the handler
const code = `(${WorkerMessageHandler.toString()})()`;
const blob = new Blob([code], { type: "text/javascript" });
const url = URL.createObjectURL(blob);

export default url;
