# 💖 LovePdfEngine

A full-featured PDF toolkit with AI-powered chat capabilities. Merge, split, extract, convert PDFs and chat with your documents using Google Gemini AI.

![LovePdfEngine](https://img.shields.io/badge/PDF-Engine-blue?style=for-the-badge)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Node.js](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white)

## ✨ Features

### PDF Tools
- **🔗 Merge** - Combine multiple PDFs into one
- **✂️ Split** - Extract specific pages or split by range
- **📄 Extract** - Extract text and images from PDFs
- **🔄 Convert** - Convert images to PDF
- **📝 Markdown to PDF** - Generate beautiful PDFs from Markdown

### AI Chat (RAG-powered)
- **💬 Chat with PDFs** - Ask questions about your documents
- **🧠 Smart Answers** - AI understands context and provides accurate responses
- **📚 Multi-document** - Upload multiple PDFs and query across all of them
- **🔍 Source Citations** - See which pages the answers come from

## 🛠️ Tech Stack

### Frontend
- React 18 + TypeScript
- Vite (build tool)
- Tailwind CSS (styling)
- Zustand (state management)
- PDF-lib & PDF.js (PDF processing)

### Backend
- Node.js + Express + TypeScript
- Google Gemini AI (chat & embeddings)
- AWS S3 (file storage)
- PDFKit (PDF generation)

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn
- Google Gemini API key (free)
- AWS S3 bucket (optional, for cloud storage)

### 1. Clone the repository
```bash
git clone https://github.com/NobleChicken97/lovepdfengine.git
cd lovepdfengine
```

### 2. Setup Backend
```bash
cd backend
npm install

# Create .env file
cp .env.example .env
# Edit .env with your API keys
```

**Backend `.env` configuration:**
```env
PORT=3001
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173

# Required: Gemini AI
GEMINI_API_KEY=your_gemini_api_key

# Optional: AWS S3
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_REGION=ap-south-1
S3_BUCKET=your-bucket-name
```

### 3. Setup Frontend
```bash
cd frontend
npm install
```

### 4. Run Development Servers

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### 5. Open in Browser
Visit [http://localhost:5173](http://localhost:5173)

## 📁 Project Structure

```
LovePdfEngine/
├── frontend/                 # React frontend
│   ├── src/
│   │   ├── components/       # UI components
│   │   ├── pages/           # Route pages
│   │   ├── hooks/           # Custom hooks
│   │   ├── lib/             # Utilities & PDF tools
│   │   ├── stores/          # Zustand stores
│   │   └── types/           # TypeScript types
│   └── ...
├── backend/                  # Express backend
│   ├── src/
│   │   ├── routes/          # API routes
│   │   ├── services/        # Business logic
│   │   ├── middleware/      # Express middleware
│   │   ├── config/          # Configuration
│   │   └── utils/           # Utilities
│   └── ...
├── scripts/                  # Deployment scripts
└── README.md
```

## 🔌 API Endpoints

### Health
- `GET /api/health` - Server health check
- `GET /api/health/ready` - Readiness check
- `GET /api/health/live` - Liveness check

### PDF Operations
- `POST /api/pdf/upload` - Upload PDF for processing
- `GET /api/pdf/documents` - List uploaded documents
- `GET /api/pdf/:id` - Get document info
- `GET /api/pdf/:id/text` - Extract text from PDF
- `DELETE /api/pdf/:id` - Delete document

### AI Chat
- `POST /api/chat/upload` - Upload PDF for chat
- `POST /api/chat/message` - Send message and get AI response
- `GET /api/chat/documents` - List chat documents
- `DELETE /api/chat/documents/:id` - Remove document from chat

### PDF Generation
- `POST /api/generate/md-to-pdf` - Convert Markdown to PDF
- `POST /api/generate/text-to-pdf` - Convert text to PDF

### AI Services
- `GET /api/ai/status` - AI service status
- `POST /api/ai/enhance` - Enhance text with AI
- `POST /api/ai/generate` - Generate content with AI

### Storage (S3)
- `GET /api/storage/status` - Storage status
- `POST /api/storage/upload-url` - Get presigned upload URL
- `POST /api/storage/download-url` - Get presigned download URL

## 🌐 Deployment

### AWS Deployment (Free Tier)

**Architecture:**
- **Backend**: EC2 t3.micro (free tier) with PM2
- **Storage**: S3 bucket (free tier)
- **Frontend**: Cloudflare Pages (free)
- **AI**: Gemini API (free tier - 1,500 req/day)

**Quick Deploy to EC2:**
```bash
# On EC2 instance
git clone https://github.com/NobleChicken97/lovepdfengine.git
cd lovepdfengine/backend
npm install && npm run build
cp .env.example .env  # Edit with your keys
pm2 start ecosystem.config.cjs
```

**Monthly Cost: $0**

## 🔐 Environment Variables

### Backend
| Variable | Description | Required |
|----------|-------------|----------|
| `PORT` | Server port | No (default: 3001) |
| `NODE_ENV` | Environment | No (default: development) |
| `CORS_ORIGIN` | Frontend URL | Yes |
| `GEMINI_API_KEY` | Google Gemini API key | Yes (for AI features) |
| `AWS_ACCESS_KEY_ID` | AWS access key | No (for S3) |
| `AWS_SECRET_ACCESS_KEY` | AWS secret key | No (for S3) |
| `AWS_REGION` | AWS region | No (default: ap-south-1) |
| `S3_BUCKET` | S3 bucket name | No |

### Frontend
| Variable | Description | Required |
|----------|-------------|----------|
| `VITE_API_URL` | Backend API URL | No (default: http://localhost:3001) |

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 🙏 Acknowledgments

- [PDF-lib](https://pdf-lib.js.org/) - PDF manipulation
- [PDF.js](https://mozilla.github.io/pdf.js/) - PDF rendering
- [Google Gemini](https://ai.google.dev/) - AI capabilities
- [Tailwind CSS](https://tailwindcss.com/) - Styling

---

**Made with ❤️ by [NobleChicken97](https://github.com/NobleChicken97)**
