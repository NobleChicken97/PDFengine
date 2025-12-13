import { useState, useRef, useEffect } from 'react';
import { FileDropzone } from '@/components/ui/file-dropzone';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/components/ui/toast';
import {
  uploadPDF,
  listDocuments,
  deleteDocument,
  sendChatMessage,
  getChatHistory,
  clearChatHistory,
  type PDFDocument,
  type ChatMessage,
} from '@/lib/api';
import {
  Send,
  Trash2,
  FileText,
  Bot,
  User,
  Loader2,
  MessageSquare,
  Upload,
  ChevronDown,
  X,
  Download,
} from 'lucide-react';
import { cn, downloadBlob } from '@/lib/utils';

export function Chat() {
  // Document state
  const [documents, setDocuments] = useState<PDFDocument[]>([]);
  const [selectedDocument, setSelectedDocument] = useState<PDFDocument | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Chat state
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Toast notifications
  const { addToast } = useToast();

  // Refs
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Load documents on mount
  useEffect(() => {
    loadDocuments();
  }, []);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Load chat history when document is selected
  useEffect(() => {
    if (selectedDocument) {
      loadChatHistory(selectedDocument.id);
    } else {
      setMessages([]);
    }
  }, [selectedDocument]);

  async function loadDocuments() {
    try {
      const docs = await listDocuments();
      setDocuments(docs);
    } catch (err) {
      console.error('Failed to load documents:', err);
    }
  }

  async function loadChatHistory(documentId: string) {
    try {
      const history = await getChatHistory(documentId);
      setMessages(history.messages || []);
    } catch (err) {
      console.error('Failed to load chat history:', err);
      setMessages([]);
    }
  }

  async function handleFileSelect(files: File[]) {
    if (files.length === 0) return;

    const file = files[0];
    if (file.type !== 'application/pdf') {
      setError('Please upload a PDF file');
      addToast('Please upload a PDF file', 'error');
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);
    setError(null);

    // Simulate progress
    const progressInterval = setInterval(() => {
      setUploadProgress((prev) => Math.min(prev + 10, 90));
    }, 200);

    try {
      const doc = await uploadPDF(file);
      setDocuments((prev) => [doc, ...prev]);
      setSelectedDocument(doc);
      setUploadProgress(100);
      addToast(`"${file.name}" uploaded successfully!`, 'success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload PDF');
      addToast('Failed to upload PDF', 'error');
    } finally {
      clearInterval(progressInterval);
      setIsUploading(false);
      setTimeout(() => setUploadProgress(0), 500);
    }
  }

  async function handleDeleteDocument(docId: string) {
    try {
      await deleteDocument(docId);
      setDocuments((prev) => prev.filter((d) => d.id !== docId));
      if (selectedDocument?.id === docId) {
        setSelectedDocument(null);
        setMessages([]);
      }
      addToast('Document deleted', 'info');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete document');
      addToast('Failed to delete document', 'error');
    }
  }

  async function handleClearChat() {
    if (!selectedDocument) return;

    try {
      await clearChatHistory(selectedDocument.id);
      setMessages([]);
      addToast('Chat history cleared', 'info');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to clear chat');
      addToast('Failed to clear chat', 'error');
    }
  }

  function handleDownloadTranscript() {
    if (!selectedDocument || messages.length === 0) return;

    const transcript = messages
      .map((msg) => {
        const role = msg.role === 'user' ? 'You' : 'Assistant';
        const time = new Date(msg.timestamp).toLocaleString();
        let text = `[${time}] ${role}:\n${msg.content}`;
        if (msg.sources && msg.sources.length > 0) {
          text += `\n\nSources:\n${msg.sources.map((s) => `- Page ${s.pageNumber}: "${s.text.substring(0, 100)}..."`).join('\n')}`;
        }
        return text;
      })
      .join('\n\n---\n\n');

    const header = `Chat Transcript\nDocument: ${selectedDocument.filename}\nDate: ${new Date().toLocaleString()}\n\n${'='.repeat(50)}\n\n`;
    
    const blob = new Blob([header + transcript], { type: 'text/plain' });
    downloadBlob(blob, `chat_${selectedDocument.filename.replace(/\.pdf$/i, '')}_${new Date().toISOString().split('T')[0]}.txt`);
    addToast('Transcript downloaded!', 'success');
  }

  async function handleSendMessage() {
    if (!inputMessage.trim() || !selectedDocument || isSending) return;

    const userMessage: ChatMessage = {
      role: 'user',
      content: inputMessage.trim(),
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputMessage('');
    setIsSending(true);
    setError(null);

    try {
      const response = await sendChatMessage(selectedDocument.id, userMessage.content);
      
      const assistantMessage: ChatMessage = {
        role: 'assistant',
        content: response.message,
        timestamp: response.timestamp,
        sources: response.sources,
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send message');
      addToast('Failed to send message', 'error');
      // Remove the user message if sending failed
      setMessages((prev) => prev.slice(0, -1));
    } finally {
      setIsSending(false);
      inputRef.current?.focus();
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  }

  return (
    <div className="h-[calc(100vh-4rem)] flex">
      {/* Documents Sidebar */}
      <div className="w-72 border-r bg-muted/20 flex flex-col">
        {/* Upload Section */}
        <div className="p-4 border-b">
          <h3 className="font-semibold mb-3 flex items-center gap-2">
            <Upload className="h-4 w-4" />
            Upload PDF
          </h3>
          <FileDropzone
            onFilesSelected={handleFileSelect}
            accept={{ 'application/pdf': ['.pdf'] }}
            maxFiles={1}
            disabled={isUploading}
            className="h-24"
          />
          {isUploading && (
            <Progress value={uploadProgress} className="mt-2" />
          )}
        </div>

        {/* Documents List */}
        <div className="flex-1 overflow-y-auto p-2">
          <h3 className="font-semibold px-2 py-1 text-sm text-muted-foreground">
            Documents ({documents.length})
          </h3>
          {documents.length === 0 ? (
            <p className="text-sm text-muted-foreground px-2 py-4 text-center">
              No documents uploaded yet
            </p>
          ) : (
            <div className="space-y-1 mt-2">
              {documents.map((doc) => (
                <div
                  key={doc.id}
                  className={cn(
                    'group flex items-center gap-2 px-2 py-2 rounded-lg cursor-pointer transition-colors',
                    selectedDocument?.id === doc.id
                      ? 'bg-primary text-primary-foreground'
                      : 'hover:bg-muted'
                  )}
                  onClick={() => setSelectedDocument(doc)}
                >
                  <FileText className="h-4 w-4 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{doc.filename}</p>
                    <p className={cn(
                      'text-xs',
                      selectedDocument?.id === doc.id
                        ? 'text-primary-foreground/70'
                        : 'text-muted-foreground'
                    )}>
                      {doc.pageCount} pages • {doc.chunkCount} chunks
                    </p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteDocument(doc.id);
                    }}
                    className={cn(
                      'opacity-0 group-hover:opacity-100 p-1 rounded transition-opacity',
                      selectedDocument?.id === doc.id
                        ? 'hover:bg-primary-foreground/20'
                        : 'hover:bg-destructive/20 hover:text-destructive'
                    )}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        {selectedDocument ? (
          <>
            {/* Chat Header */}
            <div className="px-4 py-3 border-b flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <MessageSquare className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h2 className="font-semibold">{selectedDocument.filename}</h2>
                  <p className="text-sm text-muted-foreground">
                    {selectedDocument.pageCount} pages • Ask me anything about this document
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClearChat}
                disabled={messages.length === 0}
              >
                <Trash2 className="h-4 w-4 mr-1" />
                Clear Chat
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleDownloadTranscript}
                disabled={messages.length === 0}
              >
                <Download className="h-4 w-4 mr-1" />
                Download
              </Button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center">
                  <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                    <Bot className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">Start a conversation</h3>
                  <p className="text-muted-foreground max-w-md">
                    Ask questions about "{selectedDocument.filename}" and I'll help you find answers
                    from the document content.
                  </p>
                  <div className="mt-6 grid gap-2">
                    <SuggestedQuestion 
                      text="What is this document about?" 
                      onClick={() => setInputMessage('What is this document about?')}
                    />
                    <SuggestedQuestion 
                      text="Summarize the key points" 
                      onClick={() => setInputMessage('Summarize the key points of this document')}
                    />
                    <SuggestedQuestion 
                      text="What are the main topics covered?" 
                      onClick={() => setInputMessage('What are the main topics covered in this document?')}
                    />
                  </div>
                </div>
              ) : (
                messages.map((msg, idx) => (
                  <ChatMessageBubble key={idx} message={msg} />
                ))
              )}
              {isSending && (
                <div className="flex items-start gap-3">
                  <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Bot className="h-4 w-4 text-primary" />
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Thinking...</span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Error Message */}
            {error && (
              <div className="px-4 py-2 bg-destructive/10 border-t border-destructive/20">
                <p className="text-sm text-destructive">{error}</p>
              </div>
            )}

            {/* Input Area */}
            <div className="p-4 border-t">
              <div className="flex gap-2">
                <textarea
                  ref={inputRef}
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask a question about your PDF..."
                  className="flex-1 min-h-[44px] max-h-32 resize-none rounded-lg border bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  rows={1}
                  disabled={isSending}
                />
                <Button
                  onClick={handleSendMessage}
                  disabled={!inputMessage.trim() || isSending}
                  className="h-[44px] px-4"
                >
                  {isSending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground mt-2 text-center">
                Press Enter to send, Shift+Enter for new line
              </p>
            </div>
          </>
        ) : (
          /* No Document Selected */
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
            <div className="h-20 w-20 rounded-full bg-muted flex items-center justify-center mb-6">
              <FileText className="h-10 w-10 text-muted-foreground" />
            </div>
            <h2 className="text-2xl font-semibold mb-2">No document selected</h2>
            <p className="text-muted-foreground max-w-md mb-6">
              Upload a PDF document or select one from the sidebar to start chatting with AI about its
              contents.
            </p>
            <div className="w-full max-w-sm">
              <FileDropzone
                onFilesSelected={handleFileSelect}
                accept={{ 'application/pdf': ['.pdf'] }}
                maxFiles={1}
                disabled={isUploading}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Chat message bubble component
function ChatMessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === 'user';
  const [showSources, setShowSources] = useState(false);

  return (
    <div className={cn('flex items-start gap-3', isUser && 'flex-row-reverse')}>
      <div
        className={cn(
          'h-8 w-8 rounded-full flex items-center justify-center flex-shrink-0',
          isUser ? 'bg-primary' : 'bg-primary/10'
        )}
      >
        {isUser ? (
          <User className="h-4 w-4 text-primary-foreground" />
        ) : (
          <Bot className="h-4 w-4 text-primary" />
        )}
      </div>
      <div className={cn('flex-1 max-w-[80%]', isUser && 'flex flex-col items-end')}>
        <div
          className={cn(
            'rounded-lg px-4 py-2',
            isUser ? 'bg-primary text-primary-foreground' : 'bg-muted'
          )}
        >
          <p className="text-sm whitespace-pre-wrap">{message.content}</p>
        </div>
        {message.sources && message.sources.length > 0 && (
          <div className="mt-2">
            <button
              onClick={() => setShowSources(!showSources)}
              className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              <ChevronDown
                className={cn('h-3 w-3 transition-transform', showSources && 'rotate-180')}
              />
              {message.sources.length} source{message.sources.length > 1 ? 's' : ''}
            </button>
            {showSources && (
              <div className="mt-2 space-y-2">
                {message.sources.map((source, idx) => (
                  <Card key={idx} className="p-2">
                    <p className="text-xs font-medium text-muted-foreground mb-1">
                      Page {source.pageNumber}
                    </p>
                    <p className="text-xs text-muted-foreground line-clamp-3">{source.text}</p>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}
        <p className="text-xs text-muted-foreground mt-1">
          {new Date(message.timestamp).toLocaleTimeString()}
        </p>
      </div>
    </div>
  );
}

// Suggested question button
function SuggestedQuestion({ text, onClick }: { text: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="px-4 py-2 text-sm border rounded-lg hover:bg-muted transition-colors text-left"
    >
      {text}
    </button>
  );
}
