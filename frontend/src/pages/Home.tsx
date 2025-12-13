import { Link } from 'react-router-dom';
import { Combine, Scissors, FileSearch, FileOutput, FileText, MessageSquare, ArrowRight } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui';

const features = [
  {
    title: 'AI Chat',
    description: 'Upload PDFs and chat with AI to ask questions, get summaries, and extract insights.',
    icon: MessageSquare,
    path: '/chat',
    color: 'text-indigo-500',
    bgColor: 'bg-indigo-500/10',
    badge: 'NEW',
  },
  {
    title: 'Merge PDFs',
    description: 'Combine multiple PDF files into a single document. Drag and drop to reorder.',
    icon: Combine,
    path: '/merge',
    color: 'text-blue-500',
    bgColor: 'bg-blue-500/10',
  },
  {
    title: 'Split PDF',
    description: 'Divide a PDF into multiple documents by pages, ranges, or extract specific pages.',
    icon: Scissors,
    path: '/split',
    color: 'text-green-500',
    bgColor: 'bg-green-500/10',
  },
  {
    title: 'Extract Content',
    description: 'Extract text, images, and metadata from PDF files for easy copying.',
    icon: FileSearch,
    path: '/extract',
    color: 'text-purple-500',
    bgColor: 'bg-purple-500/10',
  },
  {
    title: 'Convert',
    description: 'Convert PDFs to Word, HTML, or plain text format.',
    icon: FileOutput,
    path: '/convert',
    color: 'text-orange-500',
    bgColor: 'bg-orange-500/10',
  },
  {
    title: 'Markdown to PDF',
    description: 'Convert markdown content to beautifully formatted PDF documents with AI enhancement.',
    icon: FileText,
    path: '/markdown-to-pdf',
    color: 'text-pink-500',
    bgColor: 'bg-pink-500/10',
  },
];

export function Home() {
  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold tracking-tight">
          Love<span className="text-primary">PdfEngine</span>
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          A powerful, privacy-focused PDF toolkit. Merge, split, extract, and convert PDFs 
          entirely in your browser. Your files never leave your device.
        </p>
        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-green-500/10 text-green-600">
            <span className="w-2 h-2 rounded-full bg-green-500" />
            100% Client-Side
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-blue-500/10 text-blue-600">
            No File Size Limits
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-purple-500/10 text-purple-600">
            Free & Open Source
          </span>
        </div>
      </div>

      {/* Feature Cards */}
      <div className="grid md:grid-cols-2 gap-6">
        {features.map((feature) => {
          const Icon = feature.icon;
          return (
            <Link key={feature.path} to={feature.path}>
              <Card className="h-full transition-all hover:shadow-md hover:border-primary/50 cursor-pointer group">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`p-3 rounded-lg ${feature.bgColor}`}>
                        <Icon className={`h-6 w-6 ${feature.color}`} />
                      </div>
                      {'badge' in feature && feature.badge && (
                        <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-indigo-500 text-white">
                          {feature.badge}
                        </span>
                      )}
                    </div>
                    <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                  </div>
                  <CardTitle className="mt-4">{feature.title}</CardTitle>
                  <CardDescription>{feature.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <span className="text-sm text-primary font-medium">
                    Get started →
                  </span>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* How It Works */}
      <Card>
        <CardHeader>
          <CardTitle>How It Works</CardTitle>
          <CardDescription>
            LovePdfEngine processes everything locally in your browser
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center space-y-2">
              <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center mx-auto font-bold">
                1
              </div>
              <h3 className="font-medium">Upload Files</h3>
              <p className="text-sm text-muted-foreground">
                Drag & drop or select PDF files from your device
              </p>
            </div>
            <div className="text-center space-y-2">
              <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center mx-auto font-bold">
                2
              </div>
              <h3 className="font-medium">Process Locally</h3>
              <p className="text-sm text-muted-foreground">
                Files are processed entirely in your browser
              </p>
            </div>
            <div className="text-center space-y-2">
              <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center mx-auto font-bold">
                3
              </div>
              <h3 className="font-medium">Download Result</h3>
              <p className="text-sm text-muted-foreground">
                Get your processed PDF instantly
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
