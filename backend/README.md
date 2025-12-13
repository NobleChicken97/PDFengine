# LovePdfEngine Backend API

Express.js API server for PDF generation, AI services, and file storage.

## Features

- **PDF Generation**: Convert Markdown and plain text to PDF
- **AI Integration**: Gemini AI for content enhancement and generation
- **Storage**: AWS S3 presigned URLs for file uploads/downloads
- **Security**: Rate limiting, CORS, and Helmet protection

## Quick Start

### Prerequisites

- Node.js 18+
- npm or pnpm

### Installation

```bash
cd backend
npm install
```

### Configuration

1. Copy the example environment file:
```bash
cp .env.example .env
```

2. Edit `.env` with your configuration:
```env
PORT=3001
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173

# Optional: Gemini AI (for AI features)
GEMINI_API_KEY=your_api_key_here

# Optional: AWS S3 (for file storage)
AWS_ACCESS_KEY_ID=your_key
AWS_SECRET_ACCESS_KEY=your_secret
AWS_REGION=ap-south-1
S3_BUCKET=lovepdfengine
```

### Running Locally

```bash
# Development mode (with hot reload)
npm run dev

# Production build
npm run build
npm start
```

## API Endpoints

### Health Check

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Server health status |
| GET | `/api/health/ready` | Readiness probe |
| GET | `/api/health/live` | Liveness probe |

### PDF Generation

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/generate/md-to-pdf` | Convert Markdown to PDF |
| POST | `/api/generate/text-to-pdf` | Convert plain text to PDF |

**Request body for `/api/generate/md-to-pdf`:**
```json
{
  "markdown": "# Hello World\n\nThis is **markdown**!",
  "options": {
    "title": "My Document",
    "author": "Author Name",
    "fontSize": 12,
    "pageSize": "A4"
  }
}
```

### AI Services (requires Gemini API key)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/ai/status` | Check AI availability |
| POST | `/api/ai/enhance` | Enhance markdown content |
| POST | `/api/ai/generate` | Generate markdown from prompt |
| POST | `/api/ai/summarize` | Summarize text content |

**Request body for `/api/ai/enhance`:**
```json
{
  "markdown": "some messy markdown content..."
}
```

### Storage (requires AWS credentials)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/storage/status` | Check storage availability |
| POST | `/api/storage/upload-url` | Get presigned upload URL |
| POST | `/api/storage/download-url` | Get presigned download URL |

## Rate Limits

- **General API**: 100 requests/minute per IP
- **AI endpoints**: 10 requests/minute per IP

## Project Structure

```
backend/
├── src/
│   ├── config/          # Environment configuration
│   ├── middleware/      # Express middleware
│   ├── routes/          # API route handlers
│   ├── services/        # Business logic
│   ├── utils/           # Utility functions
│   └── index.ts         # Server entry point
├── .env.example         # Environment template
├── package.json
└── tsconfig.json
```

## Deployment

See the main project's `plan.md` for AWS EC2 deployment instructions.

## License

MIT
