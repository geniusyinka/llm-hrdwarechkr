import Link from "next/link";

const plans = [
  {
    name: "Free",
    price: "$0",
    cadence: "forever",
    cta: "Start Free",
    highlighted: false,
    features: [
      "1 workspace",
      "Basic hardware and model compatibility",
      "Basic speed estimates",
      "Manual compare (up to 3 models)",
      "Community support",
    ],
  },
  {
    name: "Pro",
    price: "$15",
    cadence: "per user/month",
    cta: "Upgrade To Pro",
    highlighted: true,
    features: [
      "Unlimited workspaces",
      "Saved hardware profiles",
      "Advanced scenario simulator",
      "Local vs cloud cost calculator",
      "Recommendation constraints (budget, latency, memory)",
      "CSV and PDF export",
      "Email support",
    ],
  },
  {
    name: "Team",
    price: "$79",
    cadence: "per month (5 seats included)",
    cta: "Start Team Plan",
    highlighted: false,
    features: [
      "Everything in Pro",
      "Shared workspaces",
      "Role-based access control",
      "Policy templates (privacy, low-cost, low-latency)",
      "Recommendation approval workflows",
      "Usage analytics dashboard",
      "Priority support and SLA target",
    ],
  },
  {
    name: "Enterprise",
    price: "Custom",
    cadence: "annual contract",
    cta: "Book Team Demo",
    highlighted: false,
    features: [
      "Everything in Team",
      "SSO/SAML",
      "Audit logs and retention controls",
      "Private model catalog",
      "On-prem or VPC deployment",
      "Security review and dedicated CSM",
    ],
  },
];

const faqs = [
  {
    question: "Do you replace benchmarking?",
    answer:
      "No. We complement benchmarking by turning constraints and benchmark data into repeatable decisions.",
  },
  {
    question: "Can I stay on Free forever?",
    answer:
      "Yes. Free is available for individuals evaluating local model fit.",
  },
  {
    question: "Do you offer annual discounts?",
    answer:
      "Yes. Annual billing includes a 20% discount on Pro and Team plans.",
  },
];

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-[#0a0a0a] text-zinc-100">
      <header className="border-b border-zinc-800 bg-[#0a0a0a]/90 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold tracking-tight">Pricing</h1>
            <p className="text-sm text-zinc-500">
              Plans for local AI model and infrastructure decisions
            </p>
          </div>
          <Link
            href="/"
            className="px-3 py-2 rounded-lg border border-zinc-700 text-zinc-300 hover:text-white hover:border-zinc-500 transition-colors text-sm"
          >
            Back to Checker
          </Link>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <section className="mb-12">
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-white max-w-3xl">
            Choose the plan for local AI decisions.
          </h2>
          <p className="text-zinc-400 mt-4 max-w-2xl">
            Find the best model and hardware setup in minutes, forecast
            real-world costs, and standardize decisions across your team.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href="#plans"
              className="px-4 py-2 rounded-lg bg-cyan-500 text-black font-medium hover:bg-cyan-400 transition-colors"
            >
              Start Free
            </a>
            <a
              href="#enterprise"
              className="px-4 py-2 rounded-lg border border-zinc-700 text-zinc-300 hover:text-white hover:border-zinc-500 transition-colors"
            >
              Book Team Demo
            </a>
          </div>
        </section>

        <section id="plans" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 mb-14">
          {plans.map((plan) => (
            <article
              key={plan.name}
              className={`rounded-2xl p-5 border ${
                plan.highlighted
                  ? "border-cyan-400/40 bg-cyan-500/5"
                  : "border-zinc-800 bg-[#111117]"
              }`}
            >
              <h3 className="text-lg font-semibold text-white">{plan.name}</h3>
              <p className="mt-2">
                <span className="text-3xl font-bold text-white">{plan.price}</span>
                <span className="text-zinc-500 text-sm ml-2">{plan.cadence}</span>
              </p>
              <button
                className={`mt-4 w-full rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  plan.highlighted
                    ? "bg-cyan-500 text-black hover:bg-cyan-400"
                    : "border border-zinc-700 text-zinc-300 hover:text-white hover:border-zinc-500"
                }`}
              >
                {plan.cta}
              </button>
              <ul className="mt-4 space-y-2 text-sm text-zinc-300">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex gap-2">
                    <span className="text-cyan-400">•</span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </section>

        <section className="rounded-2xl border border-zinc-800 bg-[#111117] p-6 mb-14">
          <h3 className="text-lg font-semibold text-white mb-4">Add-ons</h3>
          <div className="grid gap-3 sm:grid-cols-3 text-sm">
            <div className="rounded-xl border border-zinc-800 p-4">
              <p className="text-zinc-300">Benchmark Ingestion Pack</p>
              <p className="text-white font-semibold mt-1">$199/month</p>
            </div>
            <div className="rounded-xl border border-zinc-800 p-4">
              <p className="text-zinc-300">Extra Audit Retention (12 to 36 months)</p>
              <p className="text-white font-semibold mt-1">$99/month</p>
            </div>
            <div className="rounded-xl border border-zinc-800 p-4">
              <p className="text-zinc-300">White-label Reports</p>
              <p className="text-white font-semibold mt-1">$149/month</p>
            </div>
          </div>
        </section>

        <section id="enterprise" className="mb-14">
          <h3 className="text-lg font-semibold text-white mb-4">FAQ</h3>
          <div className="space-y-3">
            {faqs.map((faq) => (
              <article key={faq.question} className="rounded-xl border border-zinc-800 bg-[#111117] p-4">
                <h4 className="font-medium text-white">{faq.question}</h4>
                <p className="text-sm text-zinc-400 mt-1">{faq.answer}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-zinc-800 bg-[#111117] p-6">
          <h3 className="text-lg font-semibold text-white">API Contract</h3>
          <p className="text-zinc-400 text-sm mt-2">
            Full schema and endpoint contract is available in{" "}
            <code className="text-zinc-200">docs/api-contract.md</code>.
          </p>
        </section>
      </main>
    </div>
  );
}
