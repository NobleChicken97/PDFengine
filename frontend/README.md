# LovePdfEngine Frontend

A powerful, privacy-focused PDF toolkit built with React and TypeScript.

## Features

- **Merge PDFs** - Combine multiple PDF files into one
- **Split PDFs** - Divide PDFs by pages, ranges, or chunks
- **Extract Content** - Extract text and metadata
- **Convert** - Convert PDFs to TXT, HTML, or JSON

## Tech Stack

- **Vite** - Fast build tool
- **React 18** - UI library
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **pdf-lib** - PDF manipulation
- **pdf.js** - PDF rendering and text extraction
- **Zustand** - State management
- **React Router** - Client-side routing

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Project Structure

```
src/
├── components/
│   ├── ui/         # Reusable UI components
│   └── layout/     # Layout components
├── pages/          # Route pages
├── lib/
│   └── pdf/        # PDF processing functions
├── hooks/          # Custom React hooks
├── stores/         # Zustand stores
├── types/          # TypeScript types
└── App.tsx         # Main app component
```

## Privacy

All PDF processing happens 100% client-side. Your files never leave your device.
