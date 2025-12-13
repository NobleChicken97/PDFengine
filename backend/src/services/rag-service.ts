import { GoogleGenerativeAI } from '@google/generative-ai';
import { config } from '../config/index.js';
import { ApiError } from '../utils/api-response.js';
import { PDFChunk, getDocument } from './pdf-service.js';

let genAI: GoogleGenerativeAI | null = null;

/**
 * Initialize the Gemini AI client
 */
function getGeminiClient(): GoogleGenerativeAI {
  if (!config.gemini.apiKey) {
    throw ApiError.internal('Gemini API key not configured');
  }
  
  if (!genAI) {
    genAI = new GoogleGenerativeAI(config.gemini.apiKey);
  }
  
  return genAI;
}

/**
 * Vector store for document embeddings (in-memory)
 */
interface EmbeddingEntry {
  chunkId: string;
  documentId: string;
  embedding: number[];
  text: string;
  pageNumber: number;
}

const embeddingStore = new Map<string, EmbeddingEntry[]>();

/**
 * Generate embeddings for text using Gemini
 * 
 * @param text - Text to embed
 * @returns Embedding vector
 */
export async function generateEmbedding(text: string): Promise<number[]> {
  const client = getGeminiClient();
  const model = client.getGenerativeModel({ model: 'text-embedding-004' });
  
  try {
    const result = await model.embedContent(text);
    return result.embedding.values;
  } catch (error) {
    console.error('Embedding generation error:', error);
    throw ApiError.internal('Failed to generate embedding');
  }
}

/**
 * Index all chunks of a document with embeddings
 * 
 * @param documentId - Document ID to index
 * @param chunks - Array of text chunks
 */
export async function indexDocument(documentId: string, chunks: PDFChunk[]): Promise<void> {
  console.log(`Indexing ${chunks.length} chunks for document ${documentId}...`);
  
  const entries: EmbeddingEntry[] = [];
  
  // Process chunks in batches to avoid rate limits
  const batchSize = 5;
  for (let i = 0; i < chunks.length; i += batchSize) {
    const batch = chunks.slice(i, i + batchSize);
    
    const embeddings = await Promise.all(
      batch.map(async (chunk) => {
        const embedding = await generateEmbedding(chunk.text);
        return {
          chunkId: chunk.id,
          documentId,
          embedding,
          text: chunk.text,
          pageNumber: chunk.pageNumber,
        };
      })
    );
    
    entries.push(...embeddings);
    
    // Small delay between batches to respect rate limits
    if (i + batchSize < chunks.length) {
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }
  
  embeddingStore.set(documentId, entries);
  console.log(`Indexed ${entries.length} chunks for document ${documentId}`);
}

/**
 * Calculate cosine similarity between two vectors
 */
function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) {
    throw new Error('Vectors must have the same length');
  }
  
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  
  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  
  if (normA === 0 || normB === 0) {
    return 0;
  }
  
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

/**
 * Search for relevant chunks using semantic similarity
 * 
 * @param documentId - Document ID to search in
 * @param query - User's question
 * @param topK - Number of results to return
 * @returns Most relevant chunks with similarity scores
 */
export async function searchSimilarChunks(
  documentId: string,
  query: string,
  topK: number = 5
): Promise<Array<EmbeddingEntry & { similarity: number }>> {
  const entries = embeddingStore.get(documentId);
  
  if (!entries || entries.length === 0) {
    throw ApiError.notFound('Document not indexed. Please upload and process the document first.');
  }
  
  // Generate embedding for the query
  const queryEmbedding = await generateEmbedding(query);
  
  // Calculate similarity for each chunk
  const results = entries.map(entry => ({
    ...entry,
    similarity: cosineSimilarity(queryEmbedding, entry.embedding),
  }));
  
  // Sort by similarity (highest first) and return top K
  return results
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, topK);
}

/**
 * Chat message interface
 */
export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  sources?: Array<{ pageNumber: number; text: string }>;
}

/**
 * Chat history store (in-memory)
 */
const chatHistoryStore = new Map<string, ChatMessage[]>();

/**
 * Generate a chat response using RAG
 * 
 * @param documentId - Document ID for context
 * @param userMessage - User's question
 * @returns AI response with sources
 */
export async function chat(
  documentId: string,
  userMessage: string
): Promise<ChatMessage> {
  // Get the document
  const document = getDocument(documentId);
  if (!document) {
    throw ApiError.notFound('Document not found');
  }
  
  // Get relevant chunks
  const relevantChunks = await searchSimilarChunks(documentId, userMessage, 5);
  
  // Build context from relevant chunks
  const context = relevantChunks
    .map((chunk, i) => `[Source ${i + 1}, Page ${chunk.pageNumber}]:\n${chunk.text}`)
    .join('\n\n---\n\n');
  
  // Get chat history
  const history = chatHistoryStore.get(documentId) || [];
  const recentHistory = history.slice(-6); // Last 3 exchanges
  
  // Build conversation context
  const conversationContext = recentHistory
    .map(msg => `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.content}`)
    .join('\n');
  
  // Build the prompt
  const prompt = `You are a helpful AI assistant that answers questions about PDF documents. 
You have access to the following context from the document "${document.filename}":

${context}

${conversationContext ? `Previous conversation:\n${conversationContext}\n\n` : ''}

User's question: ${userMessage}

Instructions:
1. Answer based ONLY on the provided context from the document
2. If the answer is not in the context, say "I couldn't find this information in the document"
3. Be concise and helpful
4. When citing information, mention which page it came from
5. If the question is unclear, ask for clarification

Your response:`;

  // Generate response using Gemini
  const client = getGeminiClient();
  const model = client.getGenerativeModel({ model: 'gemini-1.5-flash' });
  
  try {
    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    
    // Create the response message
    const assistantMessage: ChatMessage = {
      role: 'assistant',
      content: responseText,
      timestamp: new Date(),
      sources: relevantChunks.map(chunk => ({
        pageNumber: chunk.pageNumber,
        text: chunk.text.slice(0, 200) + '...',
      })),
    };
    
    // Store in chat history
    const userMsg: ChatMessage = {
      role: 'user',
      content: userMessage,
      timestamp: new Date(),
    };
    
    if (!chatHistoryStore.has(documentId)) {
      chatHistoryStore.set(documentId, []);
    }
    chatHistoryStore.get(documentId)!.push(userMsg, assistantMessage);
    
    return assistantMessage;
  } catch (error) {
    console.error('Chat generation error:', error);
    throw ApiError.internal('Failed to generate response');
  }
}

/**
 * Get chat history for a document
 */
export function getChatHistory(documentId: string): ChatMessage[] {
  return chatHistoryStore.get(documentId) || [];
}

/**
 * Clear chat history for a document
 */
export function clearChatHistory(documentId: string): void {
  chatHistoryStore.delete(documentId);
}

/**
 * Check if a document is indexed
 */
export function isDocumentIndexed(documentId: string): boolean {
  return embeddingStore.has(documentId);
}

/**
 * Delete document embeddings
 */
export function deleteDocumentEmbeddings(documentId: string): void {
  embeddingStore.delete(documentId);
  chatHistoryStore.delete(documentId);
}
