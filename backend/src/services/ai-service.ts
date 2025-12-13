import { GoogleGenerativeAI } from '@google/generative-ai';
import { config } from '../config/index.js';
import { ApiError } from '../utils/api-response.js';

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
 * Enhance markdown content using Gemini AI
 * - Improves formatting and structure
 * - Fixes grammatical errors
 * - Adds proper headings and lists
 * 
 * @param markdown - Raw markdown content
 * @returns Enhanced markdown content
 */
export async function enhanceMarkdown(markdown: string): Promise<string> {
  const client = getGeminiClient();
  const model = client.getGenerativeModel({ model: 'gemini-pro' });
  
  const prompt = `You are a markdown editor. Enhance the following markdown content by:
1. Improving formatting and structure
2. Fixing any grammatical or spelling errors
3. Adding proper headings where appropriate
4. Converting text lists to proper markdown lists
5. Ensuring code blocks are properly formatted

Keep the original meaning and content intact. Only improve the formatting.
Do not add any commentary - just return the enhanced markdown.

Original markdown:
${markdown}`;

  try {
    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = response.text();
    
    // Remove any markdown code fence that Gemini might add
    return text.replace(/^```markdown\n?/i, '').replace(/\n?```$/i, '').trim();
  } catch (error) {
    console.error('Gemini AI error:', error);
    throw ApiError.internal('Failed to enhance markdown with AI');
  }
}

/**
 * Generate markdown content from a prompt
 * 
 * @param prompt - Description of what to generate
 * @returns Generated markdown content
 */
export async function generateMarkdown(prompt: string): Promise<string> {
  const client = getGeminiClient();
  const model = client.getGenerativeModel({ model: 'gemini-pro' });
  
  const fullPrompt = `Generate well-formatted markdown content based on the following request. 
Use proper markdown syntax including:
- Headers (#, ##, ###)
- Lists (-, *, 1.)
- Code blocks (\`\`\`)
- Bold and italic where appropriate
- Tables if needed

Do not include any commentary - just return the markdown content.

Request: ${prompt}`;

  try {
    const result = await model.generateContent(fullPrompt);
    const response = result.response;
    const text = response.text();
    
    return text.replace(/^```markdown\n?/i, '').replace(/\n?```$/i, '').trim();
  } catch (error) {
    console.error('Gemini AI error:', error);
    throw ApiError.internal('Failed to generate markdown with AI');
  }
}

/**
 * Summarize text content using AI
 * 
 * @param text - Text to summarize
 * @param maxLength - Approximate maximum length of summary
 * @returns Summarized text
 */
export async function summarizeText(text: string, maxLength: number = 500): Promise<string> {
  const client = getGeminiClient();
  const model = client.getGenerativeModel({ model: 'gemini-pro' });
  
  const prompt = `Summarize the following text in approximately ${maxLength} characters or less. 
Keep the key points and maintain clarity.

Text to summarize:
${text}`;

  try {
    const result = await model.generateContent(prompt);
    const response = result.response;
    return response.text().trim();
  } catch (error) {
    console.error('Gemini AI error:', error);
    throw ApiError.internal('Failed to summarize text with AI');
  }
}

/**
 * Check if AI service is available
 */
export function isAiAvailable(): boolean {
  return !!config.gemini.apiKey;
}
