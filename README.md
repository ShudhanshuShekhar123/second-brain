# Second Brain 🧠

A full-stack **Retrieval-Augmented Generation (RAG)** web application that acts as your personal knowledge base. Upload PDF documents, index them using vector embeddings in **MongoDB Atlas Vector Search**, and ask natural-language questions to receive accurate, grounded answers with sidebar-mounted source citations.

## 📸 Preview
<p align="center">
  <img width="100%" alt="Second Brain App Screenshot" src="https://github.com/user-attachments/assets/b5f4d312-d2b0-4e79-9e36-875c1d961946" />
</p>

---

## ✨ Key Features
- **PDF Ingestion & Parsing:** Upload PDF documents via Express multipart handling and automatically extract clean text.
- **Overlapping Text Chunking:** Splits documents into semantic chunks (`chunkSize: 800`, `overlap: 150`) to preserve context across boundaries.
- **Vector Search & Retrieval:** Generates embeddings and performs cosine-similarity search via **MongoDB Atlas Vector Search**.
- **Grounded AI Responses:** Answers user queries based strictly on retrieved context, minimizing hallucinations.
- **Sidebar Source Citations:** Displays exact referenced sources neatly in a dedicated sidebar alongside compact Markdown responses.
- **Modern Responsive UI:** Clean, modular React interface featuring full light and dark mode themes.

---

## 🛠️ Tech Stack

**Frontend**
- React.js & TypeScript (Vite 6)
- Tailwind CSS
- Compact Markdown rendering & icon library
- Deployed on **Vercel**

**Backend**
- Node.js & Express.js
- TypeScript
- Mongoose ODM

**Database & AI**
- MongoDB Atlas (with Vector Search)
- Google Gemini API (`@google/genai`)
- Deployed on **Render**

---

## ⚙️ Setup & Installation

### Prerequisites
- Node.js (v18+)
- MongoDB Atlas account with a Vector Search index configured
- Google Gemini API key

### 1. Clone the Repository
```bash
git clone [https://github.com/ShudhanshuShekhar123/second-brain.git](https://github.com/ShudhanshuShekhar123/second-brain.git)
cd second-brain
