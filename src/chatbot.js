'use strict';

const { CROP_PROFILES, analyzeSoilAndRecommend } = require('./agronomy');

function extractSoilParameters(text) {
  const lower = text.toLowerCase();
  const params = {};

  const phMatch = lower.match(/\bph\s*(?:is|of|=|:)?\s*(\d+(?:\.\d+)?)/);
  if (phMatch) params.ph = Number(phMatch[1]);

  const ecMatch = lower.match(/\bec\s*(?:is|of|=|:)?\s*(\d+(?:\.\d+)?)/);
  if (ecMatch) params.ec = Number(ecMatch[1]);

  const ocMatch = lower.match(/\b(?:oc|organic\s*carbon)\s*(?:is|of|=|:)?\s*(\d+(?:\.\d+)?)/);
  if (ocMatch) params.oc = Number(ocMatch[1]);

  const nMatch = lower.match(/\b(?:n|nitrogen)\s*(?:is|of|=|:)?\s*(\d+(?:\.\d+)?)/);
  if (nMatch) params.nitrogen = Number(nMatch[1]);

  const pMatch = lower.match(/\b(?:p|phosphorus)\s*(?:is|of|=|:)?\s*(\d+(?:\.\d+)?)/);
  if (pMatch) params.phosphorus = Number(pMatch[1]);

  const kMatch = lower.match(/\b(?:k|potassium)\s*(?:is|of|=|:)?\s*(\d+(?:\.\d+)?)/);
  if (kMatch) params.potassium = Number(kMatch[1]);

  const znMatch = lower.match(/\b(?:zn|zinc)\s*(?:is|of|=|:)?\s*(\d+(?:\.\d+)?)/);
  if (znMatch) params.zinc = Number(znMatch[1]);

  const bMatch = lower.match(/\b(?:boron)\s*(?:is|of|=|:)?\s*(\d+(?:\.\d+)?)/);
  if (bMatch) params.boron = Number(bMatch[1]);

  const areaMatch = lower.match(/(\d+(?:\.\d+)?)\s*(acres?|hectares?|ha)\b/);
  if (areaMatch) {
    params.area = Number(areaMatch[1]);
    params.areaUnit = areaMatch[2].startsWith('h') ? 'hectare' : 'acre';
  }

  for (const [key, profile] of Object.entries(CROP_PROFILES)) {
    const cleanName = profile.name.toLowerCase();
    if (lower.includes(key) || lower.includes(cleanName) || (key === 'rice' && lower.includes('paddy'))) {
      params.crop = key;
      break;
    }
  }

  const hasSoilReading = ['ph', 'ec', 'oc', 'nitrogen', 'phosphorus', 'potassium', 'zinc', 'boron']
    .some((k) => params[k] !== undefined);

  return hasSoilReading ? params : null;
}

function buildLiveContext(db, user, message) {
  const labs = db.prepare('SELECT id, name, district, address, phone, turnaround_days, packages_json FROM labs').all()
    .map((l) => ({
      name: l.name,
      district: l.district,
      address: l.address,
      phone: l.phone,
      turnaroundDays: l.turnaround_days,
      packages: JSON.parse(l.packages_json)
    }));

  const districtStats = db.prepare(`
    SELECT district, COUNT(*) AS samples, ROUND(AVG(ph), 2) AS avgPh,
           ROUND(AVG(oc), 2) AS avgOc, ROUND(AVG(nitrogen), 0) AS avgN,
           ROUND(AVG(health_score), 0) AS avgScore
    FROM reports GROUP BY district
  `).all();

  const trackingMatch = message.toUpperCase().match(/\bSC-\d{4}-\d{4}\b/);
  let trackedSample = null;
  if (trackingMatch) {
    trackedSample = db.prepare(`
      SELECT b.tracking_code, b.status, b.package_name, b.crop_planned, b.slot_date, b.slot_time, l.name AS lab_name
      FROM bookings b JOIN labs l ON l.id = b.lab_id
      WHERE UPPER(b.tracking_code) = ?
    `).get(trackingMatch[0]) || null;
  }

  let userContext = null;
  if (user) {
    const bookings = db.prepare(`
      SELECT b.tracking_code, b.status, b.package_name, b.slot_date, l.name AS lab_name
      FROM bookings b JOIN labs l ON l.id = b.lab_id
      WHERE b.farmer_id = ? ORDER BY b.created_at DESC LIMIT 3
    `).all(user.id);

    const latestReport = db.prepare(`
      SELECT r.*, b.tracking_code, b.farm_area, b.area_unit, l.name AS lab_name
      FROM reports r
      JOIN bookings b ON b.id = r.booking_id
      JOIN labs l ON l.id = r.lab_id
      WHERE r.farmer_id = ?
      ORDER BY r.published_at DESC LIMIT 1
    `).get(user.id);

    userContext = {
      name: `${user.first_name} ${user.last_name}`,
      role: user.role,
      village: user.village,
      district: user.district,
      bookings,
      latestReport
    };
  }

  return { labs, districtStats, trackedSample, userContext };
}

function getLanguageName(code) {
  if (code === 'kn') return 'Kannada (ಕನ್ನಡ)';
  if (code === 'hi') return 'Hindi (हिन्दी)';
  return 'English';
}

function generateRuleBasedReply(message, db, user, language = 'en') {
  const lower = message.toLowerCase().trim();
  const ctx = buildLiveContext(db, user, message);
  const actions = [];

  // 1. Sample tracking ID detected
  const trackingMatch = message.toUpperCase().match(/\bSC-\d{4}-\d{4}\b/);
  if (trackingMatch) {
    if (ctx.trackedSample) {
      const s = ctx.trackedSample;
      actions.push({ label: 'Open Sample Tracker', href: '/guide' });
      return {
        reply: `**Sample ${s.tracking_code}** (${s.lab_name}):\n• **Current Status:** ${s.status}\n• **Package:** ${s.package_name}\n• **Crop:** ${s.crop_planned}\n• **Slot:** ${s.slot_date} at ${s.slot_time}`,
        actions,
        mode: 'soilcare-grounded'
      };
    }
    return {
      reply: `I couldn't find a sample matching **${trackingMatch[0]}**. Double-check the code or look it up on the Sampling & Track page.`,
      actions: [{ label: 'Open Sample Tracker', href: '/guide' }],
      mode: 'soilcare-grounded'
    };
  }

  // 2. Natural-language soil metrics provided -> run agronomy calculator
  const extracted = extractSoilParameters(message);
  if (extracted) {
    const analysisInput = {
      crop: extracted.crop || 'rice',
      area: extracted.area || 1,
      areaUnit: extracted.areaUnit || 'acre',
      ph: extracted.ph ?? 6.5,
      ec: extracted.ec ?? 0.45,
      oc: extracted.oc ?? 0.55,
      nitrogen: extracted.nitrogen ?? 280,
      phosphorus: extracted.phosphorus ?? 16,
      potassium: extracted.potassium ?? 180,
      zinc: extracted.zinc,
      boron: extracted.boron
    };
    const res = analyzeSoilAndRecommend(analysisInput);
    const lines = [
      `Here is your soil analysis for **${res.cropName}** (${res.area} ${res.areaUnit}):`,
      `• **Soil Health Score:** ${res.healthScore}/100 (${res.healthGrade})`,
      `• **Recommended Fertilizers:** Urea **${res.fertilizers.ureaKg} kg**, DAP **${res.fertilizers.dapKg} kg**, MOP **${res.fertilizers.mopKg} kg**, Compost/FYM **${res.fertilizers.compostTons} t**`
    ];
    if (res.amendments.length) {
      lines.push(`• **Soil Corrections:** ${res.amendments.map((a) => `${a.type} (${a.amount})`).join('; ')}`);
    }
    lines.push(`• **Tip:** ${res.tips[0]}`);
    actions.push(user?.role === 'lab_staff'
      ? { label: 'Open Lab Soil Calculator', href: '/lab-portal' }
      : { label: 'Lab Scientist Login', href: '/lab-login' });
    return { reply: lines.join('\n'), actions, mode: 'soilcare-grounded' };
  }

  // 3. Farmer asking about their own bookings or reports
  if (/\b(my report|my booking|my sample|my soil|latest report|my status)\b/.test(lower)) {
    if (!user) {
      return {
        reply: 'Please sign in to view your personal bookings and Soil Health Cards. You can also try our **1-click Demo Farmer** on the login page!',
        actions: [{ label: 'Login / Demo Access', href: '/login' }],
        mode: 'soilcare-grounded'
      };
    }
    const lines = [`Hi **${ctx.userContext.name}** (${ctx.userContext.village}, ${ctx.userContext.district}):`];
    if (ctx.userContext.bookings.length) {
      lines.push('**Your recent bookings:**');
      ctx.userContext.bookings.forEach((b) => {
        lines.push(`• **${b.tracking_code}** — ${b.status} (${b.lab_name}, ${b.slot_date})`);
      });
    } else {
      lines.push('You do not have any bookings yet.');
    }
    if (ctx.userContext.latestReport) {
      const r = ctx.userContext.latestReport;
      lines.push(`\n**Latest Report (${r.tracking_code}):** Score **${r.health_score}/100**, pH **${r.ph}**, N **${r.nitrogen}**, P **${r.phosphorus}**, K **${r.potassium}** kg/ha.\nLab advice: _${r.lab_remarks}_`);
    }
    actions.push({ label: 'Open My Dashboard', href: user.role === 'lab_staff' ? '/lab-portal' : '/dashboard' });
    return { reply: lines.join('\n'), actions, mode: 'soilcare-grounded' };
  }

  // 4. Labs / pricing / booking questions
  if (/\b(lab|labs|laboratory|price|cost|fee|package|book|appointment|slot)\b/.test(lower)) {
    const matchedDistrict = ctx.labs.find((l) => lower.includes(l.district.toLowerCase()));
    const list = matchedDistrict ? [matchedDistrict] : ctx.labs;
    const lines = [
      matchedDistrict
        ? `Here is the accredited lab in **${matchedDistrict.district}**:`
        : 'SoilCare partners with **4 accredited district laboratories**:'
    ];
    list.forEach((l) => {
      lines.push(`• **${l.name}** (${l.district}) — ${l.turnaroundDays}-day turnaround • 📞 ${l.phone}`);
    });
    lines.push('\n**Packages:** Basic NPK & pH (**₹150**), Organic & Salinity Check (**₹250**), Comprehensive Micronutrient (**₹350**).');
    return {
      reply: lines.join('\n'),
      actions: [{ label: 'Explore Labs & Book', href: '/labs' }],
      mode: 'soilcare-grounded'
    };
  }

  // 5. District soil trends / community questions
  const mentionedDistrict = ctx.districtStats.find((d) => lower.includes(d.district.toLowerCase()));
  if (mentionedDistrict || /\b(district|community|trend|forum|discuss|average)\b/.test(lower)) {
    const targets = mentionedDistrict ? [mentionedDistrict] : ctx.districtStats;
    const lines = ['**District Soil Health Snapshot (from published lab reports):**'];
    targets.forEach((d) => {
      lines.push(`• **${d.district}** (${d.samples} samples): Avg Score **${d.avgScore}/100**, Avg pH **${d.avgPh}**, Avg OC **${d.avgOc}%**, Avg N **${d.avgN} kg/ha**`);
    });
    return {
      reply: lines.join('\n'),
      actions: [{ label: 'Open Community Hub', href: '/community' }],
      mode: 'soilcare-grounded'
    };
  }

  // 6. Sampling instructions
  if (/\b(collect|sample|sampling|depth|dry|bag|how to take)\b/.test(lower)) {
    return {
      reply: 'To collect an accurate composite soil sample:\n1. Pick **8–10 zigzag spots** away from bunds and manure heaps.\n2. Dig a **15 cm** V-shaped slice (30 cm for orchards).\n3. Mix in a clean bucket and quarter down to **500 g**.\n4. **Shade-dry** for 24 hours (never oven/sun dry).\n5. Label the bag with your SoilCare Tracking ID.',
      actions: [{ label: 'View Sampling Guide', href: '/guide' }],
      mode: 'soilcare-grounded'
    };
  }

  // 7. Crop symptom / nutrient agronomy Q&A
  if (/\b(yellow|pale|acid|acidic|lime|alkaline|gypsum|salin|salt|boron|flower drop|zinc|organic carbon|compost|green manure)\b/.test(lower)) {
    const tips = [];
    if (/yellow|pale/.test(lower)) {
      tips.push('• **Yellowing / pale leaves** often point to **Nitrogen deficiency**, **low Zinc**, or **acidic pH (< 5.8)** locking up nutrients.');
    }
    if (/acid|lime/.test(lower)) {
      tips.push('• **Acidic soil (pH < 5.8):** Apply **Agricultural Lime (CaCO3)** 2–3 weeks before sowing to unlock P and micronutrients.');
    }
    if (/alkaline|gypsum|salin|salt/.test(lower)) {
      tips.push('• **Alkaline / saline soil (pH > 8.2 or EC > 1.5):** Incorporate **Gypsum (CaSO4)** and flush excess salts with clean irrigation water.');
    }
    if (/boron|flower drop/.test(lower)) {
      tips.push('• **Blossom / flower drop:** Often linked to **Boron deficiency** — a foliar spray of **0.2% Solubor** before flowering helps fruit set.');
    }
    if (/zinc/.test(lower)) {
      tips.push('• **Low Zinc:** Mix **Zinc Sulphate (ZnSO4)** with well-rotted compost separately from DAP.');
    }
    if (/organic carbon|compost|green manure/.test(lower)) {
      tips.push('• **Low Organic Carbon (< 0.5%):** Incorporate **Dhaincha / Sunhemp** green manure at 45 days and add 4–5 tonnes/acre compost.');
    }
    return {
      reply: `${tips.join('\n')}\n\nShare your exact pH and N-P-K numbers here (for example: _"pH 5.5, N 200, P 10, K 120 for sugarcane 2 acres"_) and I'll calculate exact fertilizer doses!`,
      actions: [
        { label: 'Open Soil Calculator', href: '/calculator' },
        { label: 'Ask Community Experts', href: '/community' }
      ],
      mode: 'soilcare-grounded'
    };
  }

  // Default helpful greeting / capabilities
  if (language === 'kn') {
    return {
      reply: 'ನಮಸ್ಕಾರ! ನಾನು **SoilCare AI ಸಹಾಯಕ** 🌱. ನಾನು ನಿಮಗೆ ಸಹಾಯ ಮಾಡಬಲ್ಲೆ:\n• **ಮಣ್ಣು ವಿಶ್ಲೇಷಣೆ:** ಉದಾ. _"pH 5.4, N 195, P 9, K 115 for sugarcane 2 acres"_\n• **ಮಾದರಿ ಟ್ರ್ಯಾಕ್:** ಉದಾ. _"Track SC-2026-1042"_\n• **ಜಿಲ್ಲಾ ಲ್ಯಾಬ್‌ಗಳು & ದರ:** ಉದಾ. _"Labs in Mandya"_\n\nಇಂದು ನಿಮಗೆ ಏನು ಸಹಾಯ ಬೇಕು?',
      actions: [
        { label: 'ಮಣ್ಣಿನ ಕ್ಯಾಲ್ಕುಲೇಟರ್', href: '/calculator' },
        { label: 'ಪ್ರಯೋಗಾಲಯಗಳು', href: '/labs' },
        { label: 'ರೈತ ಸಮುದಾಯ', href: '/community' }
      ],
      mode: 'soilcare-grounded'
    };
  }
  if (language === 'hi') {
    return {
      reply: 'नमस्ते! मैं **SoilCare AI सहायक** 🌱 हूँ। मैं आपकी मदद कर सकता हूँ:\n• **मिट्टी विश्लेषण:** जैसे _"pH 5.4, N 195, P 9, K 115 for sugarcane 2 acres"_\n• **सैंपल ट्रैक:** जैसे _"Track SC-2026-1042"_\n• **जिला लैब और शुल्क:** जैसे _"Labs in Mandya"_\n\nआज आपको क्या सहायता चाहिए?',
      actions: [
        { label: 'मृदा कैलकुलेटर', href: '/calculator' },
        { label: 'प्रयोगशालाएं', href: '/labs' },
        { label: 'किसान समुदाय', href: '/community' }
      ],
      mode: 'soilcare-grounded'
    };
  }
  return {
    reply: 'Hi! I am the **SoilCare AI Assistant** 🌱. I can help you with:\n• **Analyze soil readings:** e.g. _"pH 5.4, N 195, P 9, K 115 for sugarcane 2 acres"_\n• **Track samples:** e.g. _"Track SC-2026-1042"_\n• **Find district labs & pricing:** e.g. _"Labs in Mandya"_\n• **District soil trends & sampling guide**\n\nWhat would you like help with today?',
    actions: [
      { label: 'Soil Calculator', href: '/calculator' },
      { label: 'Find Labs', href: '/labs' },
      { label: 'Community Hub', href: '/community' }
    ],
    mode: 'soilcare-grounded'
  };
}

async function tryExternalLLM(message, history, db, user, language = 'en') {
  const geminiKey = (process.env.GEMINI_API_KEY || '').trim().replace(/^["']|["']$/g, '');
  const openaiKey = (process.env.OPENAI_API_KEY || '').trim().replace(/^["']|["']$/g, '');
  if (!geminiKey && !openaiKey) return { result: null, reason: 'missing_key' };

  const ctx = buildLiveContext(db, user, message);
  const extracted = extractSoilParameters(message);
  const calc = extracted ? analyzeSoilAndRecommend({
    crop: extracted.crop || 'rice',
    area: extracted.area || 1,
    areaUnit: extracted.areaUnit || 'acre',
    ph: extracted.ph ?? 6.5,
    ec: extracted.ec ?? 0.45,
    oc: extracted.oc ?? 0.55,
    nitrogen: extracted.nitrogen ?? 280,
    phosphorus: extracted.phosphorus ?? 16,
    potassium: extracted.potassium ?? 180,
    zinc: extracted.zinc,
    boron: extracted.boron
  }) : null;

  const langName = getLanguageName(language);
  const systemPrompt = [
    'You are the SoilCare AI Assistant, a helpful agronomy and portal guide for SoilCare.',
    `Always respond in ${langName} using clear, practical, farmer-friendly wording.`,
    'Keep answers concise and never invent bookings or lab numbers.',
    `Live Labs: ${JSON.stringify(ctx.labs)}`,
    `District Soil Stats: ${JSON.stringify(ctx.districtStats)}`,
    ctx.trackedSample ? `Tracked Sample: ${JSON.stringify(ctx.trackedSample)}` : '',
    ctx.userContext ? `Signed-in User Context: ${JSON.stringify(ctx.userContext)}` : '',
    calc ? `Calculated Agronomy Recommendation: ${JSON.stringify(calc)}` : ''
  ].filter(Boolean).join('\n');

  let lastReason = 'unknown';

  try {
    if (geminiKey) {
      const recent = (Array.isArray(history) ? history.slice(-6) : [])
        .map((m) => `${m.role === 'user' ? 'Farmer' : 'Assistant'}: ${m.text}`)
        .join('\n');
      const prompt = `${systemPrompt}\n\nConversation:\n${recent}\nFarmer: ${message}\nAssistant:`;
      const models = Array.from(new Set([
        process.env.GEMINI_MODEL || 'gemini-2.5-flash',
        'gemini-2.0-flash',
        'gemini-flash-latest'
      ]));
      for (const model of models) {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(geminiKey)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: { temperature: 0.4, maxOutputTokens: 450 }
            })
          }
        );
        const data = await res.json().catch(() => ({}));
        if (res.ok) {
          const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (text) return { result: { reply: text.trim(), actions: [], mode: 'gemini', model }, reason: null };
          lastReason = `${model}: empty_response`;
        } else {
          const errMsg = data?.error?.message || `HTTP ${res.status}`;
          lastReason = `${model}: ${errMsg}`;
        }
      }
      console.error('Gemini fallback reason:', lastReason);
    }

    if (openaiKey) {
      const msgs = [
        { role: 'system', content: systemPrompt },
        ...(Array.isArray(history) ? history.slice(-6) : []).map((m) => ({
          role: m.role === 'user' ? 'user' : 'assistant',
          content: String(m.text || '')
        })),
        { role: 'user', content: message }
      ];
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openaiKey}`
        },
        body: JSON.stringify({
          model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
          messages: msgs,
          temperature: 0.4,
          max_tokens: 450
        })
      });
      if (res.ok) {
        const data = await res.json();
        const text = data?.choices?.[0]?.message?.content;
        if (text) return { result: { reply: text.trim(), actions: [], mode: 'openai' }, reason: null };
      }
    }
  } catch (err) {
    lastReason = err.message || 'network_error';
    console.error('External LLM error:', lastReason);
  }
  return { result: null, reason: lastReason };
}

async function handleChatMessage({ message, history, language, user, db }) {
  const clean = String(message || '').trim();
  if (!clean) {
    throw new Error('Please type a question for the SoilCare AI Assistant.');
  }

  const lang = ['en', 'kn', 'hi'].includes(language) ? language : 'en';
  const { result, reason } = await tryExternalLLM(clean, history, db, user, lang);
  if (result) return result;

  const fallback = generateRuleBasedReply(clean, db, user, lang);
  return { ...fallback, fallbackReason: reason };
}

module.exports = { handleChatMessage, extractSoilParameters };
