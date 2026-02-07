# LovePdfEngine Report

## Project Overview

**LovePdfEngine** is a full-featured PDF toolkit application that combines traditional PDF manipulation tools with AI-powered chat capabilities. It allows users to merge, split, extract, and convert PDFs, as well as interact with their documents using a Retrieval-Augmented Generation (RAG) system powered by Google Gemini AI.

The project is structured as a monorepo containing both the frontend and backend applications.

## Architecture

The application follows a standard client-server architecture:

### Frontend (Client)
- **Framework**: React 18 with TypeScript and Vite.
- **State Management**: Zustand.
- **Styling**: Tailwind CSS.
- **PDF Processing**:
  - `pdf-lib`: For client-side PDF manipulation (merge, split, etc.).
  - `pdfjs-dist`: For rendering PDFs in the browser.
- **Communication**: Interacts with the backend via REST API.

### Backend (Server)
- **Framework**: Node.js with Express and TypeScript.
- **AI Integration**: Google Gemini API (`@google/generative-ai`).
- **PDF Generation**: `pdfkit` (for generating PDFs from text/markdown).
- **PDF Extraction**: `pdf-parse` (for extracting text from uploaded PDFs).
- **Storage**: AWS S3 (optional) for file storage.
- **Vector Search**: Custom in-memory implementation for RAG.

## Key Features

1.  **PDF Tools**:
    -   **Merge**: Combine multiple PDFs into one.
    -   **Split**: Extract specific pages or split by range.
    -   **Extract**: Extract text and images from PDFs.
    -   **Convert**: Convert images to PDF.
    -   **Markdown/Text to PDF**: Generate PDFs from markdown or plain text.

2.  **AI Chat (RAG)**:
    -   **Chat with Documents**: Upload PDFs and ask questions about their content.
    -   **Context-Aware Answers**: Uses embeddings to find relevant sections of the document.
    -   **Source Citations**: AI responses include references to the source pages.

## Code Structure

### Backend (`/backend`)
-   `src/services/`: Core business logic.
    -   `ai-service.ts`: Handles interactions with Google Gemini for text generation and enhancement.
    -   `rag-service.ts`: Implements the RAG system, including embedding generation, vector similarity search, and chat history.
    -   `pdf-service.ts`: Handles PDF file processing using `pdf-parse`.
    -   `pdf-generator.ts`: Uses `pdfkit` to create PDFs.
-   `src/routes/`: API endpoints definitions.
-   `src/middleware/`: Express middleware (e.g., error handling, file upload with `multer`).

### Frontend (`/frontend`)
-   `src/components/`: Reusable UI components.
-   `src/pages/`: Application views (routes).
-   `src/lib/`: Utility functions and PDF manipulation logic using `pdf-lib`.
-   `src/stores/`: Global state management.

## Technical Observations

1.  **In-Memory RAG Implementation**:
    -   The RAG system (`rag-service.ts`) uses an in-memory `Map` to store document embeddings and chat history.
    -   **Implication**: All indexed documents and chat history are lost when the backend server restarts. This is suitable for a demo or single-session use but would need a persistent vector database (e.g., Pinecone, pgvector) for production use.

2.  **AI Models**:
    -   **Embeddings**: `text-embedding-004`.
    -   **Chat**: `gemini-1.5-flash` (fast and cost-effective) and `gemini-pro` (for other tasks like summarization).

3.  **Client-Side Heavy**:
    -   Significant PDF manipulation logic resides in the frontend, leveraging `pdf-lib`. This reduces server load for operations like merging and splitting.

4.  **Deployment**:
    -   Designed to be deployed on services like AWS EC2 (backend) and Cloudflare Pages (frontend), as suggested in the README.
