
/**
 * Static Mock Service for Open Hegai
 * This replaces the live Gemini API with simulated responses to make the app purely static/demo-ready.
 */
export class GeminiService {
  async testModel(prompt: string, modelName: string): Promise<string> {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 800));

    const mockResponses: Record<string, string> = {
      'GPT-4o': `[Open Hegai Router: Routing request to GPT-4o]
As an advanced multimodal model, I've analyzed your request. Based on the complexity of "${prompt.substring(0, 20)}...", I recommend a hierarchical approach to the solution. Here is a structured breakdown of the steps required to achieve your goal with maximum efficiency.`,
      
      'Claude 3.5 Sonnet': `[Open Hegai Router: Routing request to Claude 3.5 Sonnet]
I've carefully considered your inquiry. For coding and reasoning tasks like this, it's best to maintain clear documentation and modular design. My analysis suggests that you should focus on the edge cases first. How can I further assist you with the implementation details?`,
      
      'Gemini 1.5 Pro': `[Open Hegai Router: Routing request to Gemini 1.5 Pro]
Processing large context... [Context Window: 1M tokens active]. I've scanned the relevant patterns in your prompt. The most likely outcome for "${prompt.substring(0, 15)}" involves leveraging the specialized long-context capabilities of this architecture.`,
      
      'DeepSeek V3': `[Open Hegai Router: Routing request to DeepSeek V3]
Response generated with high efficiency (0.0001$/1k tokens). To address your request: I suggest implementing a lightweight solution that scales horizontally. This aligns with the cost-performance ratio you are targeting.`,
      
      'Llama 3.1 70B': `[Open Hegai Router: Routing request to Llama 3.1 70B]
Greetings! As an open-weights model, I am processing your request with a focus on instruction-following. For "${prompt}", I would suggest the following three-step protocol to ensure robust output.`
    };

    return mockResponses[modelName] || `[Open Hegai Router: Routing request to ${modelName}]
This is a simulated response from the static demo version of Open Hegai. In a live environment, this would be a real-time completion from the requested provider.`;
  }
}

export const geminiService = new GeminiService();
