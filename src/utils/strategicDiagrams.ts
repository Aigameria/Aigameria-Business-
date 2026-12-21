import type { DiagramId } from '../data/chapters/types';
import { runAllScenarios } from '../model/financialModel';

export function renderDiagramSvg(id: DiagramId): string {
  if (id === 'ecosystem_architecture') {
    return `<svg viewBox="0 0 760 320" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="AIGAMERIA Four-Layer Ecosystem Architecture">
  <rect x="0" y="0" width="760" height="320" fill="#FAF8F4" stroke="#D6D3CD" stroke-width="1"/>
  <text x="24" y="28" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700" fill="#1E3A8A" letter-spacing="1.2">AIGAMERIA FOUR-LAYER INTELLIGENCE ARCHITECTURE</text>
  
  <!-- Layer 4 -->
  <rect x="24" y="44" width="712" height="54" rx="4" fill="#EFF6FF" stroke="#93C5FD"/>
  <text x="40" y="66" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700" fill="#1E3A8A">LAYER 4 — B2B &amp; GLOBAL INTELLIGENCE INFRASTRUCTURE (Pillars K &amp; L)</text>
  <text x="40" y="84" font-family="Plus Jakarta Sans, sans-serif" font-size="10" fill="#334155">Studio Churn &amp; Sentiment SaaS · Metered RAG/Sub APIs · Federated Agent Schemas · Differential Privacy Exports</text>

  <!-- Layer 3 -->
  <rect x="24" y="110" width="712" height="62" rx="4" fill="#FFFFFF" stroke="#CBD5E1"/>
  <text x="40" y="131" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700" fill="#0F172A">LAYER 3 — ECOSYSTEM SURFACES &amp; PARTICIPATION (Pillars D, E, F, G, I, J)</text>
  <rect x="40" y="140" width="106" height="22" rx="3" fill="#F1F5F9" stroke="#CBD5E1"/>
  <text x="93" y="155" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="9.5" fill="#1E293B">Connected Network</text>
  <rect x="154" y="140" width="106" height="22" rx="3" fill="#F1F5F9" stroke="#CBD5E1"/>
  <text x="207" y="155" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="9.5" fill="#1E293B">Free Arena Cups</text>
  <rect x="268" y="140" width="110" height="22" rx="3" fill="#F1F5F9" stroke="#CBD5E1"/>
  <text x="323" y="155" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="9.5" fill="#1E293B">Console Companion</text>
  <rect x="386" y="140" width="110" height="22" rx="3" fill="#F1F5F9" stroke="#CBD5E1"/>
  <text x="441" y="155" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="9.5" fill="#1E293B">HTML5 Game Archive</text>
  <rect x="504" y="140" width="106" height="22" rx="3" fill="#F1F5F9" stroke="#CBD5E1"/>
  <text x="557" y="155" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="9.5" fill="#1E293B">Creator Economy</text>
  <rect x="618" y="140" width="102" height="22" rx="3" fill="#F1F5F9" stroke="#CBD5E1"/>
  <text x="669" y="155" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="9.5" fill="#1E293B">Economy OS (Fiat)</text>

  <!-- Layer 2 -->
  <rect x="24" y="184" width="712" height="56" rx="4" fill="#F8FAFC" stroke="#94A3B8"/>
  <text x="40" y="206" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700" fill="#0F172A">LAYER 2 — DOMAIN AI REASONING ENGINES (Pillars B, C, H)</text>
  <text x="40" y="224" font-family="Plus Jakarta Sans, sans-serif" font-size="10" fill="#334155">Personal AI Gaming Intelligence · AI Coach &amp; Drill Diagnostics · Game Sub Localization &amp; Accessibility · Patch RAG</text>

  <!-- Layer 1 -->
  <rect x="24" y="252" width="712" height="52" rx="4" fill="#1C1917"/>
  <text x="40" y="273" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700" fill="#FBF9F5">LAYER 1 — GAMER INTELLIGENCE IDENTITY &amp; TRUST CORE (Pillar A + GDPR/AADC Vault)</text>
  <text x="40" y="291" font-family="Plus Jakarta Sans, sans-serif" font-size="10" fill="#D6D3CD">Cross-Platform OAuth Graph (PC/Console/Mobile/Web) · Playstyle Vectors · Consent Permissions · Zero-Trust KMS</text>
</svg>`;
  }

  if (id === 'tam_sam_som') {
    return `<svg viewBox="0 0 760 260" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Bottom-Up TAM SAM SOM Funnel">
  <rect x="0" y="0" width="760" height="260" fill="#FAF8F4" stroke="#D6D3CD" stroke-width="1"/>
  <text x="24" y="28" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700" fill="#1E3A8A" letter-spacing="1.2">BOTTOM-UP ADDRESSABLE MARKET SIZING (2027 LAUNCH VS. 2031 MATURITY)</text>
  
  <rect x="24" y="48" width="712" height="44" rx="4" fill="#E2E8F0" stroke="#94A3B8"/>
  <text x="40" y="67" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700" fill="#0F172A">Macro Context (Non-Addressable): Global Video Games Software Market — $213.9B–$216.9B (2026E, Newzoo)</text>
  <text x="40" y="83" font-family="Plus Jakarta Sans, sans-serif" font-size="10" fill="#475569">3.70 Billion Global Players · Includes AAA box sales &amp; mobile IAP (excluded from AIGAMERIA TAM)</text>

  <rect x="54" y="104" width="652" height="44" rx="4" fill="#DBEAFE" stroke="#60A5FA"/>
  <text x="70" y="123" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700" fill="#1E3A8A">TAM (Intelligence, Tooling, Localization, HTML5 Ads &amp; B2B Analytics) — $15.50B (2027)</text>
  <text x="70" y="139" font-family="Plus Jakarta Sans, sans-serif" font-size="10" fill="#1E40AF">Consumer AI &amp; Coaching $3.2B · B2B Telemetry $3.1B · Localization $2.65B · HTML5 Discovery $4.4B · Creator Tools $2.15B</text>

  <rect x="114" y="160" width="532" height="40" rx="4" fill="#1E3A8A"/>
  <text x="130" y="178" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700" fill="#FFFFFF">SAM (Contestable Cross-Platform Segments) — $6.40B (2027) -> $15.10B (2031)</text>
  <text x="130" y="193" font-family="Plus Jakarta Sans, sans-serif" font-size="9.5" fill="#DBEAFE">Excludes closed first-party console store monopolies &amp; bespoke AAA studio voice-acting contracts</text>

  <rect x="214" y="210" width="332" height="36" rx="4" fill="#14532D"/>
  <text x="380" y="226" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700" fill="#FFFFFF">SOM (Base Case 2031): $20.96M Recognized Rev</text>
  <text x="380" y="240" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="9.5" fill="#DCFCE7">0.14% of 2031 SAM · 4.62M MAU (0.31% of 1.5B core gamers)</text>
</svg>`;
  }

  if (id === 'ai_multi_model_routing') {
    return `<svg viewBox="0 0 760 240" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Multi-Model AI Orchestration Pipeline">
  <rect x="0" y="0" width="760" height="240" fill="#FAF8F4" stroke="#D6D3CD" stroke-width="1"/>
  <text x="24" y="28" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700" fill="#1E3A8A" letter-spacing="1.2">MULTI-MODEL AI ORCHESTRATION &amp; UNIT-COST CONTROL PIPELINE</text>

  <rect x="24" y="54" width="136" height="72" rx="4" fill="#FFFFFF" stroke="#94A3B8"/>
  <text x="92" y="78" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="10.5" font-weight="700" fill="#0F172A">1. Player Query</text>
  <text x="92" y="95" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="9.5" fill="#475569">+ Gamer Identity</text>
  <text x="92" y="110" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="9.5" fill="#475569">+ Patch Version</text>

  <path d="M160 90 L186 90" stroke="#475569" stroke-width="1.5" marker-end="url(#arrow)"/>

  <rect x="188" y="54" width="150" height="72" rx="4" fill="#EFF6FF" stroke="#60A5FA"/>
  <text x="263" y="78" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="10.5" font-weight="700" fill="#1E3A8A">2. Semantic Cache</text>
  <text x="263" y="95" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="9.5" fill="#334155">&amp; Intent Classifier</text>
  <text x="263" y="110" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="9.5" fill="#1E40AF">~35% Zero-Token Hit</text>

  <path d="M338 90 L364 90" stroke="#475569" stroke-width="1.5"/>

  <rect x="366" y="44" width="176" height="42" rx="4" fill="#ECFDF5" stroke="#34D399"/>
  <text x="454" y="62" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="10" font-weight="700" fill="#065F46">3A. Fast SLM / Flash (50%)</text>
  <text x="454" y="77" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="9" fill="#047857">Lookups, Builds, Game Sub</text>

  <rect x="366" y="96" width="176" height="42" rx="4" fill="#FEF3C7" stroke="#F59E0B"/>
  <text x="454" y="114" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="10" font-weight="700" fill="#92400E">3B. Frontier Reasoning (15%)</text>
  <text x="454" y="129" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="9" fill="#B45309">Pro VOD Diagnostics &amp; Strategy</text>

  <path d="M542 90 L568 90" stroke="#475569" stroke-width="1.5"/>

  <rect x="570" y="54" width="166" height="72" rx="4" fill="#1C1917"/>
  <text x="653" y="78" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="10.5" font-weight="700" fill="#FBF9F5">4. RAG + Eval Gate</text>
  <text x="653" y="95" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="9.5" fill="#D6D3CD">Citation Verification</text>
  <text x="653" y="110" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="9.5" fill="#D6D3CD">&gt;= 92% Grounded Acc</text>

  <rect x="24" y="156" width="712" height="62" rx="4" fill="#FFFFFF" stroke="#CBD5E1"/>
  <text x="40" y="178" font-family="Plus Jakarta Sans, sans-serif" font-size="10.5" font-weight="700" fill="#0F172A">FinOps Guardrail &amp; Provider Resilience</text>
  <text x="40" y="196" font-family="Plus Jakarta Sans, sans-serif" font-size="9.5" fill="#475569">• Blended Free-Tier AI Inference Ceiling: &lt;= $0.029/MAU/mo (Y1) optimizing to &lt;= $0.017/MAU/mo (Y5)</text>
  <text x="40" y="210" font-family="Plus Jakarta Sans, sans-serif" font-size="9.5" fill="#475569">• Multi-vendor abstraction prevents single-LLM lock-in and enables automatic fallback during provider rate limits</text>
</svg>`;
  }

  if (id === 'revenue_flywheel') {
    return `<svg viewBox="0 0 760 220" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Free-to-User Value Flywheel">
  <rect x="0" y="0" width="760" height="220" fill="#FAF8F4" stroke="#D6D3CD" stroke-width="1"/>
  <text x="24" y="28" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700" fill="#1E3A8A" letter-spacing="1.2">FREE-TO-USER VALUE &amp; COMMERCIAL FLYWHEEL</text>

  <rect x="24" y="54" width="160" height="110" rx="4" fill="#FFFFFF" stroke="#94A3B8"/>
  <text x="104" y="78" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="10.5" font-weight="700" fill="#0F172A">1. Free Utility</text>
  <text x="104" y="96" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="9.5" fill="#475569">Identity + AI Discovery</text>
  <text x="104" y="111" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="9.5" fill="#475569">HTML5 Play + LFG</text>
  <text x="104" y="142" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="9" font-weight="600" fill="#1E3A8A">Zero Paywall Friction</text>

  <rect x="208" y="54" width="160" height="110" rx="4" fill="#FFFFFF" stroke="#94A3B8"/>
  <text x="288" y="78" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="10.5" font-weight="700" fill="#0F172A">2. Context Moat</text>
  <text x="288" y="96" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="9.5" fill="#475569">Cross-Platform Taste</text>
  <text x="288" y="111" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="9.5" fill="#475569">Skill &amp; Churn Signals</text>
  <text x="288" y="142" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="9" font-weight="600" fill="#1E3A8A">Consented Graph</text>

  <rect x="392" y="54" width="160" height="110" rx="4" fill="#EFF6FF" stroke="#60A5FA"/>
  <text x="472" y="78" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="10.5" font-weight="700" fill="#1E3A8A">3. Optional Pro</text>
  <text x="472" y="96" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="9.5" fill="#334155">Deep AI Coach VOD</text>
  <text x="472" y="111" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="9.5" fill="#334155">Ad-Free &amp; Game Sub</text>
  <text x="472" y="142" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="9" font-weight="600" fill="#1E3A8A">0.8% -&gt; 2.0% Conv</text>

  <rect x="576" y="54" width="160" height="110" rx="4" fill="#1C1917"/>
  <text x="656" y="78" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="10.5" font-weight="700" fill="#FBF9F5">4. B2B &amp; Sponsors</text>
  <text x="656" y="96" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="9.5" fill="#D6D3CD">Studio Churn &amp; Demand</text>
  <text x="656" y="111" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="9.5" fill="#D6D3CD">APIs &amp; Ethical Quests</text>
  <text x="656" y="142" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="9" font-weight="600" fill="#93C5FD">~84% Gross Margin</text>

  <text x="380" y="196" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="10" fill="#475569">B2B &amp; Pro cash flows fund continuous Free-to-User AI quality, expanding global MAU without forced paywalls</text>
</svg>`;
  }

  // financial_trajectory — live SVG chart built from actual scenario outputs
  const scenarios = runAllScenarios();
  const years = scenarios.base.annual.map((a) => a.year);
  const maxRev = Math.max(...scenarios.aggressive.annual.map((a) => a.recognizedRevenue));
  const chartLeft = 68;
  const chartRight = 720;
  const chartTop = 48;
  const chartBottom = 218;
  const w = chartRight - chartLeft;
  const h = chartBottom - chartTop;

  const polyline = (vals: number[]) =>
    vals
      .map((v, i) => {
        const x = chartLeft + (i / (vals.length - 1)) * w;
        const y = chartBottom - (v / maxRev) * h;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');

  return `<svg viewBox="0 0 760 270" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="11-Year Revenue Trajectory Across Scenarios">
  <rect x="0" y="0" width="760" height="270" fill="#FAF8F4" stroke="#D6D3CD" stroke-width="1"/>
  <text x="24" y="28" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700" fill="#1E3A8A" letter-spacing="1.2">RECOGNIZED REVENUE TRAJECTORY BY SCENARIO (2027–2037, USD)</text>

  ${[0, 0.25, 0.5, 0.75, 1]
    .map((frac) => {
      const y = chartBottom - frac * h;
      const valM = ((maxRev * frac) / 1_000_000).toFixed(0);
      return `<line x1="${chartLeft}" y1="${y.toFixed(1)}" x2="${chartRight}" y2="${y.toFixed(1)}" stroke="#E5E7EB" stroke-width="1"/>
      <text x="${chartLeft - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-family="IBM Plex Mono, monospace" font-size="9" fill="#64748B">$${valM}M</text>`;
    })
    .join('')}

  ${years
    .map((yr, i) => {
      const x = chartLeft + (i / (years.length - 1)) * w;
      return `<text x="${x.toFixed(1)}" y="${chartBottom + 16}" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="9" fill="#64748B">${yr}</text>`;
    })
    .join('')}

  <polyline fill="none" stroke="#94A3B8" stroke-width="2" stroke-dasharray="4 3" points="${polyline(scenarios.conservative.annual.map((a) => a.recognizedRevenue))}"/>
  <polyline fill="none" stroke="#1E3A8A" stroke-width="2.8" points="${polyline(scenarios.base.annual.map((a) => a.recognizedRevenue))}"/>
  <polyline fill="none" stroke="#14532D" stroke-width="2.2" points="${polyline(scenarios.aggressive.annual.map((a) => a.recognizedRevenue))}"/>

  <rect x="70" y="242" width="14" height="3" fill="#94A3B8"/>
  <text x="90" y="247" font-family="Plus Jakarta Sans, sans-serif" font-size="9.5" fill="#334155">Conservative ($37.4M Y11)</text>
  <rect x="270" y="242" width="14" height="3" fill="#1E3A8A"/>
  <text x="290" y="247" font-family="Plus Jakarta Sans, sans-serif" font-size="9.5" font-weight="700" fill="#1E3A8A">Base ($137.2M Y11)</text>
  <rect x="460" y="242" width="14" height="3" fill="#14532D"/>
  <text x="480" y="247" font-family="Plus Jakarta Sans, sans-serif" font-size="9.5" fill="#14532D">Aggressive ($345.9M Y11)</text>
</svg>`;
}
