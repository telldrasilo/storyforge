import OpenAI from 'openai';

export interface ChatCompletionOptions {
  systemPrompt: string;
  userPrompt: string;
  maxTokens?: number;
  temperature?: number;
}

export interface ChatCompletionResult {
  content: string;
  error?: string;
}

/**
 * Creates an OpenAI client with the provided API key
 */
export function createOpenAIClient(apiKey: string): OpenAI {
  return new OpenAI({
    apiKey,
  });
}

/**
 * Generates text using OpenAI Chat Completions API
 */
export async function generateWithOpenAI(
  apiKey: string,
  options: ChatCompletionOptions
): Promise<ChatCompletionResult> {
  const { systemPrompt, userPrompt, maxTokens = 4000, temperature = 0.7 } = options;

  try {
    const openai = createOpenAIClient(apiKey);

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      max_tokens: maxTokens,
      temperature,
    });

    const content = completion.choices[0]?.message?.content || '';

    return { content };
  } catch (error) {
    console.error('OpenAI API Error:', error);
    
    if (error instanceof OpenAI.APIError) {
      return {
        content: '',
        error: `OpenAI API Error: ${error.message}`,
      };
    }
    
    return {
      content: '',
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Validates an OpenAI API key by making a simple request
 */
export async function validateOpenAIKey(apiKey: string): Promise<{ valid: boolean; error?: string }> {
  try {
    const openai = createOpenAIClient(apiKey);
    
    // Make a minimal request to validate the key
    await openai.models.list();
    
    return { valid: true };
  } catch (error) {
    if (error instanceof OpenAI.APIError) {
      if (error.status === 401) {
        return { valid: false, error: 'Неверный API ключ' };
      }
      return { valid: false, error: `Ошибка API: ${error.message}` };
    }
    return { valid: false, error: 'Не удалось проверить ключ' };
  }
}
