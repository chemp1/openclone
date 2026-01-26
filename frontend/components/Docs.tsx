import React, { useState } from 'react';

type DocTab = 'quickstart' | 'api' | 'pricing';

const Docs: React.FC = () => {
  const [activeTab, setActiveTab] = useState<DocTab>('quickstart');

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
          Documentation
        </h1>
        <p className="text-slate-600 dark:text-slate-400">
          Get started with OpenRouter
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 mb-6 border-b border-slate-200 dark:border-slate-800">
        <button
          onClick={() => setActiveTab('quickstart')}
          className={`px-4 py-2.5 text-sm font-medium rounded-t-lg transition-colors border-b-2 -mb-[1px] ${
            activeTab === 'quickstart'
              ? 'text-blue-600 dark:text-blue-400 border-blue-600 dark:border-blue-400 bg-slate-50 dark:bg-slate-900/50'
              : 'text-slate-600 dark:text-slate-400 border-transparent hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          Quickstart
        </button>
        <button
          onClick={() => setActiveTab('api')}
          className={`px-4 py-2.5 text-sm font-medium rounded-t-lg transition-colors border-b-2 -mb-[1px] ${
            activeTab === 'api'
              ? 'text-blue-600 dark:text-blue-400 border-blue-600 dark:border-blue-400 bg-slate-50 dark:bg-slate-900/50'
              : 'text-slate-600 dark:text-slate-400 border-transparent hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          API Reference
        </button>
        <button
          onClick={() => setActiveTab('pricing')}
          className={`px-4 py-2.5 text-sm font-medium rounded-t-lg transition-colors border-b-2 -mb-[1px] ${
            activeTab === 'pricing'
              ? 'text-blue-600 dark:text-blue-400 border-blue-600 dark:border-blue-400 bg-slate-50 dark:bg-slate-900/50'
              : 'text-slate-600 dark:text-slate-400 border-transparent hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          Pricing
        </button>
      </div>

      {/* Content Area */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 md:p-8">
        {activeTab === 'quickstart' && <QuickstartContent />}
        {activeTab === 'api' && <ApiContent />}
        {activeTab === 'pricing' && <PricingContent />}
      </div>

      {/* Support Footer */}
      <div className="mt-8 p-6 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/10 dark:to-indigo-900/10 border border-blue-200 dark:border-blue-800/50 rounded-2xl">
        <h3 className="text-lg font-semibold mb-4 text-slate-900 dark:text-white">
          Need Help?
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <a
            href="https://t.me/openhegaibot"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 p-3 bg-white dark:bg-slate-800/50 rounded-xl hover:shadow-md transition-shadow border border-slate-200 dark:border-slate-700"
          >
            <div className="w-10 h-10 rounded-lg bg-blue-500/10 dark:bg-blue-400/10 flex items-center justify-center">
              <svg className="w-5 h-5 text-blue-600 dark:text-blue-400" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.894 8.221l-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.446 1.394c-.14.18-.357.295-.6.295-.002 0-.003 0-.005 0l.213-3.054 5.56-5.022c.24-.213-.054-.334-.373-.121l-6.869 4.326-2.96-.924c-.64-.203-.654-.64.135-.954l11.566-4.458c.538-.196 1.006.128.832.941z"/>
              </svg>
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold text-slate-900 dark:text-white">Telegram Bot</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">@openhegaibot</div>
            </div>
          </a>
          <a
            href="mailto:pavel@heg.ai"
            className="flex items-center gap-3 p-3 bg-white dark:bg-slate-800/50 rounded-xl hover:shadow-md transition-shadow border border-slate-200 dark:border-slate-700"
          >
            <div className="w-10 h-10 rounded-lg bg-purple-500/10 dark:bg-purple-400/10 flex items-center justify-center">
              <svg className="w-5 h-5 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold text-slate-900 dark:text-white">Email Support</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">pavel@heg.ai</div>
            </div>
          </a>
          <a
            href="https://open.hegai.net"
            className="flex items-center gap-3 p-3 bg-white dark:bg-slate-800/50 rounded-xl hover:shadow-md transition-shadow border border-slate-200 dark:border-slate-700"
          >
            <div className="w-10 h-10 rounded-lg bg-green-500/10 dark:bg-green-400/10 flex items-center justify-center">
              <svg className="w-5 h-5 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold text-slate-900 dark:text-white">Dashboard</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">open.hegai.net</div>
            </div>
          </a>
        </div>
      </div>
    </div>
  );
};

const QuickstartContent: React.FC = () => (
  <div className="prose prose-slate dark:prose-invert max-w-none">
    <h2 className="text-2xl font-bold mb-4 text-slate-900 dark:text-white">Get started with OpenRouter</h2>
    <p className="text-slate-600 dark:text-slate-400 mb-8">
      OpenRouter provides a unified API that gives you access to hundreds of AI models through a single endpoint,
      while automatically handling fallbacks and selecting the most cost-effective options.
    </p>

    <div className="bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-500 p-4 rounded-r-lg mb-8">
      <p className="text-sm text-blue-800 dark:text-blue-200 m-0">
        <strong>Base URL:</strong> <code className="bg-blue-100 dark:bg-blue-900/40 px-2 py-0.5 rounded">https://open.hegai.net/v1</code>
      </p>
      <p className="text-sm text-blue-800 dark:text-blue-200 m-0 mt-2">
        <strong>Authorization:</strong> Bearer Token
      </p>
    </div>

    <h3 className="text-xl font-semibold mt-8 mb-4 text-slate-900 dark:text-white">1. Get your API key</h3>
    <ol className="space-y-2 mb-6">
      <li>Sign in to <a href="https://open.hegai.net" target="_blank" rel="noopener noreferrer">open.hegai.net</a></li>
      <li>Navigate to the <strong>Keys</strong> section</li>
      <li>Click <strong>Create New Key</strong></li>
      <li>Copy your key (shown only once!)</li>
    </ol>

    <h3 className="text-xl font-semibold mt-8 mb-4 text-slate-900 dark:text-white">2. Make your first request</h3>

    <div className="space-y-4">
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">Python</span>
        </div>
        <pre className="bg-slate-900 dark:bg-slate-950 text-slate-100 p-4 rounded-lg overflow-x-auto text-sm border border-slate-700"><code>{`from openai import OpenAI

client = OpenAI(
    api_key="your_hegai_key",
    base_url="https://open.hegai.net/v1"
)

response = client.chat.completions.create(
    model="gpt-5",
    messages=[{"role": "user", "content": "Hello!"}]
)

print(response.choices[0].message.content)`}</code></pre>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">JavaScript</span>
        </div>
        <pre className="bg-slate-900 dark:bg-slate-950 text-slate-100 p-4 rounded-lg overflow-x-auto text-sm border border-slate-700"><code>{`import OpenAI from 'openai';

const client = new OpenAI({
    apiKey: 'your_hegai_key',
    baseURL: 'https://open.hegai.net/v1',
});

const response = await client.chat.completions.create({
    model: 'gpt-5',
    messages: [{ role: 'user', content: 'Hello!' }],
});

console.log(response.choices[0].message.content);`}</code></pre>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">cURL</span>
        </div>
        <pre className="bg-slate-900 dark:bg-slate-950 text-slate-100 p-4 rounded-lg overflow-x-auto text-sm border border-slate-700"><code>{`curl https://open.hegai.net/v1/chat/completions \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer your_hegai_key" \\
  -d '{
    "model": "gpt-5",
    "messages": [{"role": "user", "content": "Hello!"}]
  }'`}</code></pre>
      </div>
    </div>

    <div className="bg-green-50 dark:bg-green-900/20 border-l-4 border-green-500 p-4 rounded-r-lg mt-8">
      <p className="text-sm text-green-800 dark:text-green-200 m-0">
        <strong>Tip:</strong> Start with <code className="bg-green-100 dark:bg-green-900/40 px-2 py-0.5 rounded">gpt-4o-mini</code> for testing — it's the most cost-effective model!
      </p>
    </div>
  </div>
);

const ApiContent: React.FC = () => (
  <div className="prose prose-slate dark:prose-invert max-w-none">
    <h2 className="text-2xl font-bold mb-4 text-slate-900 dark:text-white">API Reference</h2>

    <section className="mb-8">
      <h3 className="text-xl font-semibold mt-6 mb-4 text-slate-900 dark:text-white flex items-center gap-2">
        <span className="px-2 py-1 bg-green-500/10 text-green-600 dark:text-green-400 text-xs font-bold rounded">POST</span>
        /v1/chat/completions
      </h3>
      <p className="text-slate-600 dark:text-slate-400">Primary endpoint for all text models.</p>

      <h4 className="text-lg font-semibold mt-6 mb-3 text-slate-900 dark:text-white">Required Parameters</h4>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-slate-100 dark:bg-slate-800">
              <th className="p-3 text-left font-semibold border border-slate-300 dark:border-slate-600">Parameter</th>
              <th className="p-3 text-left font-semibold border border-slate-300 dark:border-slate-600">Type</th>
              <th className="p-3 text-left font-semibold border border-slate-300 dark:border-slate-600">Description</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="p-3 border border-slate-200 dark:border-slate-700"><code>model</code></td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">string</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">Model ID (see Pricing tab)</td>
            </tr>
            <tr>
              <td className="p-3 border border-slate-200 dark:border-slate-700"><code>messages</code></td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">array</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">Array of conversation messages</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h4 className="text-lg font-semibold mt-6 mb-3 text-slate-900 dark:text-white">Optional Parameters</h4>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-slate-100 dark:bg-slate-800">
              <th className="p-3 text-left font-semibold border border-slate-300 dark:border-slate-600">Parameter</th>
              <th className="p-3 text-left font-semibold border border-slate-300 dark:border-slate-600">Type</th>
              <th className="p-3 text-left font-semibold border border-slate-300 dark:border-slate-600">Default</th>
              <th className="p-3 text-left font-semibold border border-slate-300 dark:border-slate-600">Description</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="p-3 border border-slate-200 dark:border-slate-700"><code>temperature</code></td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">number (0-2)</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">0.7</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">Response creativity</td>
            </tr>
            <tr>
              <td className="p-3 border border-slate-200 dark:border-slate-700"><code>max_tokens</code></td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">integer</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">2048</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">Max tokens in response</td>
            </tr>
            <tr>
              <td className="p-3 border border-slate-200 dark:border-slate-700"><code>stream</code></td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">boolean</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">false</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">Enable streaming</td>
            </tr>
            <tr>
              <td className="p-3 border border-slate-200 dark:border-slate-700"><code>top_p</code></td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">number (0-1)</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">1.0</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">Nucleus sampling</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h4 className="text-lg font-semibold mt-6 mb-3 text-slate-900 dark:text-white">Example Request</h4>
      <pre className="bg-slate-900 dark:bg-slate-950 text-slate-100 p-4 rounded-lg overflow-x-auto text-sm border border-slate-700"><code>{`{
  "model": "gpt-5",
  "messages": [
    {"role": "system", "content": "You are a helpful assistant."},
    {"role": "user", "content": "Explain quantum computing"}
  ],
  "temperature": 0.7,
  "max_tokens": 2048
}`}</code></pre>

      <h4 className="text-lg font-semibold mt-6 mb-3 text-slate-900 dark:text-white">Example Response</h4>
      <pre className="bg-slate-900 dark:bg-slate-950 text-slate-100 p-4 rounded-lg overflow-x-auto text-sm border border-slate-700"><code>{`{
  "id": "chatcmpl-abc123",
  "object": "chat.completion",
  "model": "gpt-5",
  "choices": [{
    "message": {
      "role": "assistant",
      "content": "Quantum computing is..."
    },
    "finish_reason": "stop"
  }],
  "usage": {
    "prompt_tokens": 25,
    "completion_tokens": 150,
    "total_tokens": 175
  }
}`}</code></pre>
    </section>

    <section className="mb-8">
      <h3 className="text-xl font-semibold mt-8 mb-4 text-slate-900 dark:text-white flex items-center gap-2">
        <span className="px-2 py-1 bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-bold rounded">GET</span>
        /v1/models
      </h3>
      <p className="text-slate-600 dark:text-slate-400">Get list of available models.</p>
      <pre className="bg-slate-900 dark:bg-slate-950 text-slate-100 p-4 rounded-lg overflow-x-auto text-sm border border-slate-700 mt-4"><code>{`curl https://open.hegai.net/v1/models \\
  -H "Authorization: Bearer your_key"`}</code></pre>
    </section>

    <section>
      <h3 className="text-xl font-semibold mt-8 mb-4 text-slate-900 dark:text-white">Error Codes</h3>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-slate-100 dark:bg-slate-800">
              <th className="p-3 text-left font-semibold border border-slate-300 dark:border-slate-600">HTTP</th>
              <th className="p-3 text-left font-semibold border border-slate-300 dark:border-slate-600">Type</th>
              <th className="p-3 text-left font-semibold border border-slate-300 dark:border-slate-600">Cause</th>
              <th className="p-3 text-left font-semibold border border-slate-300 dark:border-slate-600">Solution</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="p-3 border border-slate-200 dark:border-slate-700"><strong>400</strong></td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">invalid_request</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">Invalid JSON</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">Check request format</td>
            </tr>
            <tr>
              <td className="p-3 border border-slate-200 dark:border-slate-700"><strong>401</strong></td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">authentication</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">Invalid key</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">Check API key</td>
            </tr>
            <tr>
              <td className="p-3 border border-slate-200 dark:border-slate-700"><strong>403</strong></td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">permission</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">Limit exceeded</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">Top up balance</td>
            </tr>
            <tr>
              <td className="p-3 border border-slate-200 dark:border-slate-700"><strong>404</strong></td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">not_found</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">Model not found</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">Check model ID</td>
            </tr>
            <tr>
              <td className="p-3 border border-slate-200 dark:border-slate-700"><strong>429</strong></td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">rate_limit</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">Too many requests</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">Wait 30-60 seconds</td>
            </tr>
            <tr>
              <td className="p-3 border border-slate-200 dark:border-slate-700"><strong>500</strong></td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">server_error</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">Server error</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">Retry request</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
);

const PricingContent: React.FC = () => (
  <div className="prose prose-slate dark:prose-invert max-w-none">
    <h2 className="text-2xl font-bold mb-4 text-slate-900 dark:text-white">Pricing</h2>
    <p className="text-slate-600 dark:text-slate-400 mb-8">
      Post-paid model — pay only for tokens used. All prices are per 1,000 tokens.
    </p>

    <section className="mb-8">
      <h3 className="text-xl font-semibold mt-6 mb-4 text-slate-900 dark:text-white">OpenAI GPT-5 Series</h3>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-slate-100 dark:bg-slate-800">
              <th className="p-3 text-left font-semibold border border-slate-300 dark:border-slate-600">Model</th>
              <th className="p-3 text-left font-semibold border border-slate-300 dark:border-slate-600">Description</th>
              <th className="p-3 text-left font-semibold border border-slate-300 dark:border-slate-600">Input</th>
              <th className="p-3 text-left font-semibold border border-slate-300 dark:border-slate-600">Output</th>
              <th className="p-3 text-left font-semibold border border-slate-300 dark:border-slate-600">Use Case</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="p-3 border border-slate-200 dark:border-slate-700"><code className="text-xs">gpt-5</code></td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">With reasoning</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">$0.00125/1k</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">$0.01/1k</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">Complex tasks, math, code</td>
            </tr>
            <tr>
              <td className="p-3 border border-slate-200 dark:border-slate-700"><code className="text-xs">gpt-5-chat</code></td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">No reasoning</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">$0.00125/1k</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">$0.01/1k</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">Fast dialogue</td>
            </tr>
            <tr>
              <td className="p-3 border border-slate-200 dark:border-slate-700"><code className="text-xs">gpt-5-mini</code></td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">Efficient</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">$0.00025/1k</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">$0.002/1k</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">Best price/quality ratio</td>
            </tr>
            <tr>
              <td className="p-3 border border-slate-200 dark:border-slate-700"><code className="text-xs">gpt-5.1</code></td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">Improved</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">$0.012/1k</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">$0.036/1k</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">Maximum accuracy</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section className="mb-8">
      <h3 className="text-xl font-semibold mt-6 mb-4 text-slate-900 dark:text-white">OpenAI GPT-4 Series</h3>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-slate-100 dark:bg-slate-800">
              <th className="p-3 text-left font-semibold border border-slate-300 dark:border-slate-600">Model</th>
              <th className="p-3 text-left font-semibold border border-slate-300 dark:border-slate-600">Description</th>
              <th className="p-3 text-left font-semibold border border-slate-300 dark:border-slate-600">Input</th>
              <th className="p-3 text-left font-semibold border border-slate-300 dark:border-slate-600">Output</th>
              <th className="p-3 text-left font-semibold border border-slate-300 dark:border-slate-600">Use Case</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="p-3 border border-slate-200 dark:border-slate-700"><code className="text-xs">gpt-4o</code></td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">Multimodal</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">$0.0025/1k</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">$0.01/1k</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">Image processing</td>
            </tr>
            <tr>
              <td className="p-3 border border-slate-200 dark:border-slate-700"><code className="text-xs">gpt-4o-mini</code></td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">Most affordable</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">$0.00015/1k</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">$0.0006/1k</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">Batch processing</td>
            </tr>
            <tr>
              <td className="p-3 border border-slate-200 dark:border-slate-700"><code className="text-xs">gpt-4.1</code></td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">Improved</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">$0.005/1k</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">$0.015/1k</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">Balanced quality</td>
            </tr>
            <tr>
              <td className="p-3 border border-slate-200 dark:border-slate-700"><code className="text-xs">gpt-4.1-mini</code></td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">Economical</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">$0.00015/1k</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">$0.0006/1k</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">High-volume tasks</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section className="mb-8">
      <h3 className="text-xl font-semibold mt-6 mb-4 text-slate-900 dark:text-white">Anthropic Claude Series</h3>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-slate-100 dark:bg-slate-800">
              <th className="p-3 text-left font-semibold border border-slate-300 dark:border-slate-600">Model</th>
              <th className="p-3 text-left font-semibold border border-slate-300 dark:border-slate-600">Description</th>
              <th className="p-3 text-left font-semibold border border-slate-300 dark:border-slate-600">Input</th>
              <th className="p-3 text-left font-semibold border border-slate-300 dark:border-slate-600">Output</th>
              <th className="p-3 text-left font-semibold border border-slate-300 dark:border-slate-600">Use Case</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="p-3 border border-slate-200 dark:border-slate-700"><code className="text-xs">claude-sonnet-4-5</code></td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">Fast</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">$0.003/1k</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">$0.015/1k</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">Programming, chat</td>
            </tr>
            <tr>
              <td className="p-3 border border-slate-200 dark:border-slate-700"><code className="text-xs">claude-opus-4-1</code></td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">Powerful</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">$0.015/1k</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">$0.075/1k</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">Complex reasoning</td>
            </tr>
            <tr>
              <td className="p-3 border border-slate-200 dark:border-slate-700"><code className="text-xs">claude-haiku-4-5</code></td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">Super fast</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">$0.0008/1k</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">$0.004/1k</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">Simple tasks</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section className="mb-8">
      <h3 className="text-xl font-semibold mt-6 mb-4 text-slate-900 dark:text-white">xAI Grok Series</h3>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-slate-100 dark:bg-slate-800">
              <th className="p-3 text-left font-semibold border border-slate-300 dark:border-slate-600">Model</th>
              <th className="p-3 text-left font-semibold border border-slate-300 dark:border-slate-600">Description</th>
              <th className="p-3 text-left font-semibold border border-slate-300 dark:border-slate-600">Input</th>
              <th className="p-3 text-left font-semibold border border-slate-300 dark:border-slate-600">Output</th>
              <th className="p-3 text-left font-semibold border border-slate-300 dark:border-slate-600">Use Case</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="p-3 border border-slate-200 dark:border-slate-700"><code className="text-xs">grok-4-fast-reasoning</code></td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">Fast reasoning</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">$0.0002/1k</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">$0.0005/1k</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">Reasoning tasks</td>
            </tr>
            <tr>
              <td className="p-3 border border-slate-200 dark:border-slate-700"><code className="text-xs">grok-3-mini</code></td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">Economical</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">$0.0003/1k</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">$0.0005/1k</td>
              <td className="p-3 border border-slate-200 dark:border-slate-700">General tasks</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section>
      <h3 className="text-xl font-semibold mt-6 mb-4 text-slate-900 dark:text-white">How Billing Works</h3>
      <div className="bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-6">
        <p className="text-sm text-slate-700 dark:text-slate-300 mb-4">
          <strong>Formula:</strong>
        </p>
        <pre className="bg-white dark:bg-slate-900 p-4 rounded text-sm border border-slate-200 dark:border-slate-700"><code>Cost = (Input Tokens × Input Price) + (Output Tokens × Output Price)</code></pre>
        <div className="mt-6">
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Example:</p>
          <ul className="text-sm text-slate-600 dark:text-slate-400 space-y-1">
            <li>• Model: <code>gpt-5</code></li>
            <li>• Input: 1,000 tokens × $0.010 = <strong>$0.01</strong></li>
            <li>• Output: 2,000 tokens × $0.030 = <strong>$0.06</strong></li>
            <li className="font-bold text-slate-900 dark:text-white">• Total: $0.07</li>
          </ul>
        </div>
      </div>

      <div className="mt-6 bg-amber-50 dark:bg-amber-900/20 border-l-4 border-amber-500 p-4 rounded-r-lg">
        <p className="text-sm text-amber-800 dark:text-amber-200 m-0">
          <strong>Monitoring:</strong> Track your spending in the <a href="#dashboard" className="underline">Dashboard</a> section.
          Connect <a href="https://t.me/openhegaibot" target="_blank" rel="noopener noreferrer" className="underline">@openhegaibot</a> for usage alerts.
        </p>
      </div>
    </section>
  </div>
);

export default Docs;
