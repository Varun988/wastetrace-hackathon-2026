# WasteTrace Lite ♻️

A traceable, AI-assisted waste flow network prototype built for a sustainability hackathon.

WasteTrace Lite enables QR-based waste batch tracking, AI-assisted waste classification, lifecycle status updates, and dashboard visibility across key stages of the waste ecosystem.

---

## 1. Project Overview

WasteTrace Lite is a lightweight prototype designed to improve visibility and traceability in the waste management chain.

In many real-world waste systems, waste moves through several stakeholders such as collectors, aggregators, informal workers, middlemen, and recyclers. However, the data about that waste often does not move with it. This creates an opaque system where recyclable material can be lost, routing is inefficient, and downstream recyclers have limited visibility into available material supply.

This prototype focuses on one practical slice of the waste flow:

```text
Collector → Aggregator → Recycler
```

The system allows a collector to create a waste batch, classify the waste using AI assistance, generate a QR code, and track the batch as it moves through different stages.

---

## 2. Problem Statement

The selected hackathon problem is:

> Building a Traceable Waste Flow Network

The current waste ecosystem faces several challenges:

- No end-to-end tracking of waste movement
- Opaque and undocumented material flow
- High-value recyclable waste lost due to poor sorting and routing
- Limited visibility for industries and recyclers into available recyclable supply
- Informal workers and collectors disconnected from structured digital systems

WasteTrace Lite addresses these issues by creating a simple, low-friction traceability layer for waste batches.

---

## 3. Solution Summary

WasteTrace Lite provides:

- AI-assisted waste classification from an uploaded image
- Manual category override for practical field usage
- Waste batch creation with category and weight
- Unique batch ID generation
- QR code generation for each waste batch
- Batch tracking through lifecycle states
- Status updates across stakeholders
- Audit history for each batch
- Dashboard showing total tracked waste by category and status
- Mock fallback if Hugging Face AI is unavailable

---

## 4. Key Features

### 4.1 Waste Batch Creation

A collector can create a waste batch by providing:

- Waste image
- Waste category
- Weight in kilograms

The system generates:

- Unique Batch ID
- QR code
- Initial status: `CREATED`

---

### 4.2 AI-Assisted Waste Classification

The user can upload an image of waste and click:

```text
AI Classify Waste
```

The backend sends the image to Hugging Face Inference API using a supported image classification model.

The AI prediction is mapped to one of the supported waste categories:

- Plastic
- Paper
- Metal
- Glass
- Organic
- Mixed

If Hugging Face is unavailable, the system uses a mock fallback so that the demo remains stable.

---

### 4.3 QR-Based Traceability

Every waste batch receives a QR code containing the batch tracking URL.

This enables stakeholders to retrieve batch information quickly and update its movement status.

---

### 4.4 Lifecycle Status Updates

A batch can move through the following lifecycle:

```text
CREATED → RECEIVED → SORTED → RECYCLED
```

Each status update is stored in the batch history with a timestamp.

---

### 4.5 Dashboard Visibility

The dashboard provides network-level visibility:

- Total number of batches
- Total waste weight by category
- Batch count by current status

This helps stakeholders understand what material is available, where it is in the flow, and how much has been processed.

---

## 5. Tech Stack

### Backend

- Node.js
- Express.js
- Multer for image upload handling
- QRCode library for QR generation
- Hugging Face Inference API for image classification

### Frontend

- HTML
- CSS
- Vanilla JavaScript

### Data Storage

- In-memory JavaScript object

For hackathon simplicity, no external database is used in the current prototype.

---

## 6. System Architecture

```text
User Interface
    |
    | Upload image / create batch / update status
    v
Express Backend
    |
    |-- /api/classify  → Hugging Face AI classification
    |
    |-- /api/batch     → Create waste batch
    |
    |-- /api/batch/:id → Retrieve batch details
    |
    |-- /api/batch/:id/status → Update lifecycle status
    |
    |-- /api/dashboard → Dashboard summary
    v
In-Memory Batch Store
```

---

## 7. Data Model

Each waste batch follows this structure:

```json
{
  "id": "B1779209003996",
  "category": "Plastic",
  "weight": 10,
  "status": "CREATED",
  "history": [
    {
      "status": "CREATED",
      "timestamp": "2026-05-19T17:00:00.000Z"
    }
  ]
}
```

---

## 8. API Endpoints

### 8.1 Health Check

```http
GET /
```

Response:

```text
WasteTrace API is running ✅
```

---

### 8.2 AI Classify Waste

```http
POST /api/classify
```

Request:

- Form data
- Field name: `image`
- Type: image file

Response example:

```json
{
  "category": "Plastic",
  "confidence": 0.87,
  "source": "hugging-face",
  "rawLabel": "water bottle",
  "model": "google/vit-base-patch16-224"
}
```

Fallback response example:

```json
{
  "category": "Metal",
  "confidence": 0.92,
  "source": "mock-fallback",
  "rawLabel": "mock"
}
```

---

### 8.3 Create Batch

```http
POST /api/batch
```

Request:

```json
{
  "category": "Plastic",
  "weight": 10
}
```

Response:

```json
{
  "batchId": "B1779209003996",
  "qrCode": "data:image/png;base64,..."
}
```

---

### 8.4 Get Batch Details

```http
GET /api/batch/:id
```

Response:

```json
{
  "id": "B1779209003996",
  "category": "Plastic",
  "weight": 10,
  "status": "CREATED",
  "history": []
}
```

---

### 8.5 Update Batch Status

```http
PUT /api/batch/:id/status
```

Request:

```json
{
  "status": "SORTED"
}
```

Response:

```json
{
  "message": "Status updated",
  "batch": {
    "id": "B1779209003996",
    "status": "SORTED"
  }
}
```

---

### 8.6 Dashboard

```http
GET /api/dashboard
```

Response:

```json
{
  "total": 3,
  "categories": {
    "Plastic": 10,
    "Metal": 5,
    "Organic": 3
  },
  "statusCounts": {
    "CREATED": 2,
    "RECYCLED": 1
  }
}
```

---

## 9. Folder Structure

```text
wastetrace-hackathon-2026/
├── public/
│   └── index.html
├── server.js
├── package.json
├── package-lock.json
└── README.md
```

---

## 10. Setup Instructions

### 10.1 Clone or open the project

```bash
git clone <repo-url>
cd wastetrace-hackathon-2026
```

If working directly in SAP Business Application Studio, open the project folder in BAS.

---

### 10.2 Install dependencies

```bash
npm install
```

Required packages:

```bash
npm install express cors multer qrcode
```

---

### 10.3 Set Hugging Face Token

Create a Hugging Face access token with Inference Providers permission.

Then export it in the same terminal where the server will run:

```bash
export HF_TOKEN=your_hugging_face_token_here
```

Optional: explicitly set the model:

```bash
export HF_MODEL=google/vit-base-patch16-224
```

Do not commit or expose your token.

---

### 10.4 Start the server

```bash
node server.js
```

Expected output:

```text
Server running on http://localhost:8000 🚀
```

---

### 10.5 Open the app

If running locally:

```text
http://localhost:8000
```

If running in SAP Business Application Studio, open the exposed/forwarded port URL for port `8000`.

---

## 11. Demo Flow

Use the following flow during the hackathon demo:

### Step 1: Create a waste batch

1. Upload an image of waste.
2. Click `AI Classify Waste`.
3. Confirm or manually change the suggested category.
4. Enter weight in kilograms.
5. Click `Create Batch`.
6. Show generated Batch ID and QR code.

### Step 2: Track the batch

1. Copy or use the generated Batch ID.
2. Click `Fetch Batch Details`.
3. Show category, weight, status, and history.

### Step 3: Simulate stakeholder updates

Click:

```text
Mark Received → Mark Sorted → Mark Recycled
```

Show that the batch history updates after every action.

### Step 4: Show dashboard

Click:

```text
Refresh Dashboard
```

Show:

- Total batches tracked
- Waste by category
- Batches by status

---

## 12. Why This Solution Matters

WasteTrace Lite is designed around a practical insight:

> Waste may physically move through the ecosystem, but the data about that waste is often lost.

This prototype creates a digital layer around waste flow without requiring a complete replacement of the existing ecosystem.

The system is practical because:

- It uses simple QR-based tracking.
- It supports low-friction data capture.
- It allows manual override of AI results.
- It does not require advanced hardware.
- It can be extended to work with informal workers, aggregators, recyclers, and municipalities.

---

## 13. Practical Real-World Extensions

Future improvements can include:

- Persistent database such as MongoDB, PostgreSQL, or Firebase
- User roles for collector, aggregator, recycler, and admin
- Mobile QR scanning using camera
- GPS/location capture at each status update
- Offline-first mode for low-connectivity environments
- Recycler demand matching
- Route optimization for collectors
- Tamper-proof event log using blockchain or distributed ledger
- Incentive tracking for collectors and informal workers
- Analytics for municipalities and recycling industries

---

## 14. Known Limitations

This is a hackathon prototype, so some limitations are intentional:

- Data is stored in memory and resets when the server restarts.
- Authentication is not implemented.
- QR scanning is represented through Batch ID lookup.
- AI classification uses a general image classification model, not a custom-trained waste model.
- AI predictions may be imperfect, so manual override is provided.
- No production-grade validation or authorization is included.

---

## 15. Environment Variables

```bash
HF_TOKEN=your_hugging_face_token_here
HF_MODEL=google/vit-base-patch16-224
PORT=8000
```

Only `HF_TOKEN` is required for real Hugging Face AI classification.

---

## 16. Security Notes

- Do not commit Hugging Face tokens to GitHub.
- Use environment variables for secrets.
- Add `.env` to `.gitignore` if using environment files.
- For production, add authentication and role-based access control.

---

## 17. Suggested `.gitignore`

```gitignore
node_modules/
.env
.DS_Store
npm-debug.log
```

---

## 18. Project Title

```text
WasteTrace Lite: AI-Assisted Traceable Waste Flow Network
```

---

## 19. Short Description

WasteTrace Lite is an AI-assisted, QR-based waste traceability prototype that tracks recyclable waste batches from collection to recycling. It helps stakeholders classify waste, generate batch IDs, update lifecycle status, and view network-level waste flow insights through a dashboard.

---

## 20. Team / Hackathon Note

This project was built as a learning-focused sustainability hackathon prototype. The goal is to demonstrate a practical and extendable system design that improves waste traceability, data visibility, and decision-making across fragmented waste ecosystems.
