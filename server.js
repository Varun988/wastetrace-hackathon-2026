const express = require("express");
const cors = require("cors");
const multer = require("multer");
const QRCode = require("qrcode");
const upload = multer({ storage: multer.memoryStorage() });

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static("public"));
// In-memory DB (for hackathon simplicity)
let batches = {};

// ========== TEST ROUTE ==========
app.get("/", (req, res) => {
  res.send("WasteTrace API is running ✅");
});

// ========== CREATE BATCH ==========
app.post("/api/batch", async (req, res) => {
  const { category, weight } = req.body;

  const batchId = "B" + Date.now();

  const batch = {
    id: batchId,
    category,
    weight,
    status: "CREATED",
    history: [
      {
        status: "CREATED",
        timestamp: new Date(),
      },
    ],
  };

  batches[batchId] = batch;

  // Generate QR code (contains batch API URL)
  const qrData = `${req.protocol}://${req.get("host")}/api/batch/${batchId}`;
  const qrCode = await QRCode.toDataURL(qrData);

  res.json({
    batchId,
    qrCode,
  });
});

// ========== GET BATCH ==========
app.get("/api/batch/:id", (req, res) => {
  const batch = batches[req.params.id];

  if (!batch) {
    return res.status(404).json({ error: "Batch not found" });
  }

  res.json(batch);
});

// ========== UPDATE STATUS ==========
app.put("/api/batch/:id/status", (req, res) => {
  const { status } = req.body;
  const batch = batches[req.params.id];

  if (!batch) {
    return res.status(404).json({ error: "Batch not found" });
  }

  batch.status = status;
  batch.history.push({
    status,
    timestamp: new Date(),
  });

  res.json({ message: "Status updated", batch });
});

// ========== DASHBOARD ==========
app.get("/api/dashboard", (req, res) => {
  const data = Object.values(batches);

  const summary = {
    total: data.length,
    categories: {},
    statusCounts: {},
  };

  data.forEach((b) => {
    summary.categories[b.category] =
      (summary.categories[b.category] || 0) + b.weight;

    summary.statusCounts[b.status] =
      (summary.statusCounts[b.status] || 0) + 1;
  });

  res.json(summary);
});

// ========== AI CLASSIFICATION WITH HUGGING FACE + MOCK FALLBACK ==========

function getMockClassification() {
  const categories = ["Plastic", "Paper", "Metal", "Glass", "Organic", "Mixed"];

  const randomCategory =
    categories[Math.floor(Math.random() * categories.length)];

  const confidence = (Math.random() * (0.95 - 0.65) + 0.65).toFixed(2);

  return {
    category: randomCategory,
    confidence: Number(confidence),
    source: "mock-fallback",
    rawLabel: "mock",
    note: "Mock fallback used because Hugging Face was unavailable or no image was uploaded."
  };
}

function mapHuggingFaceLabelToWasteCategory(label) {
  const normalized = String(label || "").toLowerCase();

  if (normalized.includes("plastic")) return "Plastic";
  if (normalized.includes("paper") || normalized.includes("cardboard")) return "Paper";
  if (normalized.includes("metal")) return "Metal";
  if (normalized.includes("glass")) return "Glass";
  if (
    normalized.includes("organic") ||
    normalized.includes("biological") ||
    normalized.includes("food") ||
    normalized.includes("bio")
  ) {
    return "Organic";
  }

  return "Mixed";
}

app.post("/api/classify", upload.single("image"), async (req, res) => {
  try {
    // If no image uploaded, keep demo working with fallback
    if (!req.file) {
      return res.json(getMockClassification());
    }

    const hfToken = process.env.HF_TOKEN;

    if (!hfToken) {
      console.log("HF_TOKEN missing. Using mock fallback.");
      return res.json(getMockClassification());
    }

    
    const model = process.env.HF_MODEL || "google/vit-base-patch16-224";
    const hfUrl = `https://router.huggingface.co/hf-inference/models/${model}`;

    const hfResponse = await fetch(hfUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${hfToken}`,
        "Content-Type": req.file.mimetype || "application/octet-stream"
      },
      body: req.file.buffer
    });

    if (!hfResponse.ok) {
      const errorText = await hfResponse.text();
      console.log("Hugging Face API error:", errorText);
      return res.json(getMockClassification());
    }

    const hfResult = await hfResponse.json();

    if (!Array.isArray(hfResult) || hfResult.length === 0) {
      console.log("Unexpected Hugging Face response:", hfResult);
      return res.json(getMockClassification());
    }

    const topPrediction = hfResult[0];

    const category = mapHuggingFaceLabelToWasteCategory(topPrediction.label);
    const confidence = Number((topPrediction.score || 0).toFixed(2));

    res.json({
      category,
      confidence,
      source: "hugging-face",
      rawLabel: topPrediction.label,
      model,
      allPredictions: hfResult.slice(0, 3)
    });
  } catch (error) {
    console.error("Classification error:", error.message);
    res.json(getMockClassification());
  }
});
const PORT = process.env.PORT || 8000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT} 🚀`);
});