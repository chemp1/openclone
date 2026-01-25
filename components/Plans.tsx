
import React from 'react';

const PlanCard: React.FC<{
  name: string;
  price: string;
  description: string;
  features: string[];
  isCurrent?: boolean;
  isPopular?: boolean;
}> = ({ name, price, description, features, isCurrent, isPopular }) => (
  <div className={`relative flex flex-col p-8 bg-white dark:bg-slate-900 border rounded-3xl shadow-sm transition-all hover:shadow-xl ${
    isPopular ? 'border-indigo-500 ring-4 ring-indigo-500/5' : 'border-slate-200 dark:border-slate-800'
  } ${isCurrent ? 'bg-indigo-50/30 dark:bg-indigo-600/5' : ''}`}>
    {isPopular && (
      <div className="absolute top-0 right-8 -translate-y-1/2 px-3 py-1 bg-indigo-600 text-white text-[10px] font-black rounded-full uppercase tracking-widest">
        Recommended
      </div>
    )}
    
    <div className="mb-8">
      <h3 className="text-xl font-black text-slate-900 dark:text-white mb-2">{name}</h3>
      <div className="flex items-baseline gap-1 mb-4">
        <span className="text-4xl font-black text-slate-900 dark:text-white">{price}</span>
        <span className="text-slate-500 dark:text-slate-400 text-sm font-bold">/month</span>
      </div>
      <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
        {description}
      </p>
    </div>

    <ul className="space-y-4 mb-10 flex-1">
      {features.map((feature, i) => (
        <li key={i} className="flex items-center gap-3 text-sm font-medium text-slate-700 dark:text-slate-300">
          <svg className="w-5 h-5 text-indigo-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
          </svg>
          {feature}
        </li>
      ))}
    </ul>

    {isCurrent ? (
      <div className="w-full py-3 bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 rounded-xl font-bold text-center text-sm border border-slate-200 dark:border-slate-700">
        Current Active Plan
      </div>
    ) : (
      <button className={`w-full py-3 rounded-xl font-bold text-sm transition-all active:scale-95 ${
        isPopular ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/20' : 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90'
      }`}>
        Upgrade Now
      </button>
    )}
  </div>
);

const Plans: React.FC = () => {
  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="text-center mb-16">
        <h1 className="text-4xl md:text-5xl font-black tracking-tight text-slate-900 dark:text-white mb-4 uppercase">Choose Your Tier</h1>
        <p className="text-lg text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">
          Scale your AI infrastructure with flexible billing and optimized model routing.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <PlanCard 
          name="Starter"
          price="$0"
          description="Perfect for developers experimenting with the unified API."
          features={[
            "100,000 tokens per month",
            "Access to Llama & DeepSeek",
            "Basic Latency Routing",
            "Single API Key",
            "Community Support"
          ]}
        />
        <PlanCard 
          name="Professional"
          price="$29"
          isPopular
          description="Advanced routing for production-ready applications."
          features={[
            "5,000,000 tokens per month",
            "Access to All Models",
            "Advanced Multi-Provider Routing",
            "Unlimited API Keys",
            "Priority Support",
            "Usage Analytics"
          ]}
        />
        <PlanCard 
          name="Enterprise"
          price="$299"
          isCurrent
          description="The ultimate choice for high-scale enterprise solutions."
          features={[
            "100M+ tokens (Custom Limits)",
            "Dedicated Infrastructure",
            "SLA Guarantees",
            "Account Manager",
            "Custom Model Deployment",
            "Role-based Access Control"
          ]}
        />
      </div>

      <div className="mt-20 p-8 bg-indigo-600 rounded-3xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8 shadow-2xl shadow-indigo-600/20">
        <div className="relative z-10 text-center md:text-left">
          <h2 className="text-2xl font-black text-white mb-2">Need a Custom Quote?</h2>
          <p className="text-indigo-100 font-medium">Talk to us about volume discounts and specialized routing needs.</p>
        </div>
        <button className="relative z-10 px-8 py-4 bg-white text-indigo-600 rounded-2xl font-black transition-transform hover:scale-105 active:scale-95 shadow-xl">
          Contact Sales
        </button>
        {/* Abstract Background Decoration */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 blur-[80px] -mr-32 -mt-32 rounded-full"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-black/10 blur-[60px] -ml-24 -mb-24 rounded-full"></div>
      </div>
    </div>
  );
};

export default Plans;
