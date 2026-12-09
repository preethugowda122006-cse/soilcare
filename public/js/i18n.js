'use strict';

window.SoilI18n = {
  currentLang: localStorage.getItem('soilcare_lang') || 'en',

  languages: [
    { code: 'en', label: 'English' },
    { code: 'kn', label: 'ಕನ್ನಡ' },
    { code: 'hi', label: 'हिन्दी' }
  ],

  dict: {
    en: {
      nav_home: 'Home',
      nav_labs: 'Labs & Packages',
      nav_calc: 'Soil Calculator',
      nav_community: 'Community Hub',
      nav_guide: 'Sampling & Track',
      btn_login: 'Login',
      btn_register: 'Register',
      btn_dashboard: 'Dashboard',
      btn_lab_portal: 'Lab Portal',
      btn_logout: 'Logout',

      hero_eyebrow: 'SMART AGRICULTURE • HEALTHY SOIL',
      hero_title: 'Know Your Soil. Grow Better.',
      hero_sub: 'Book soil testing appointments online, track sample progress in real time, convert lab numbers into exact fertilizer plans, and learn from farmers and agronomists in your district.',
      hero_cta_start: 'Get Started →',
      hero_cta_dash: 'Open My Dashboard →',
      hero_cta_labs: 'Explore Labs & Packages',
      hero_cta_calc: 'Try Soil Calculator',
      badge_easy: 'Easy',
      badge_easy_sub: 'Online Slot Booking',
      badge_action: 'Actionable',
      badge_action_sub: 'NPK & Lime Plans',
      badge_conn: 'Connected',
      badge_conn_sub: 'District Community',
      hub_title: '🌾 Healthy Soil Hub',
      hub_sub: 'Preview tools before creating an account',
      hub_live: 'Live Portal',
      hub_labs: '🧪 4 District Labs',
      hub_labs_sub: 'Compare test prices & turnaround',
      hub_qa: '💬 District Q&A',
      hub_qa_sub: 'Verified lab staff advice',
      track_label: 'Track Sample Status (try SC-2026-1042)',
      track_placeholder: 'Enter Tracking ID (e.g. SC-2026-1042)',
      track_btn: 'Track',

      svc_eyebrow: 'OUR SERVICES',
      svc_title: 'Everything You Need in One Place',
      svc_sub: 'From soil sample collection to crop-specific fertilizer guidance and community support.',
      svc_1_title: 'Online Lab Booking',
      svc_1_desc: 'Browse NABL & state-approved district labs, compare packages transparently, and reserve your testing slot in under a minute.',
      svc_1_cta: 'Browse Labs →',
      svc_2_title: 'Interactive Soil Reports',
      svc_2_desc: 'Inspect visual N-P-K, pH, EC, and micronutrient gauges with automatic Urea, DAP, MOP, and Lime/Gypsum calculations.',
      svc_2_cta: 'Open Analyzer →',
      svc_3_title: 'District Soil Community',
      svc_3_desc: 'See anonymized soil health trends in your district and ask questions answered by peer farmers and lab agronomists.',
      svc_3_cta: 'Join Discussions →',

      proc_eyebrow: 'SIMPLE PROCESS',
      proc_title: 'How SoilCare Works',
      proc_sub: 'Four clear steps from your field to an actionable crop nutrition plan.',
      proc_1_t: 'Register & Select Lab',
      proc_1_d: 'Pick a nearby district lab and test package with transparent pricing.',
      proc_2_t: 'Collect Clean Sample',
      proc_2_d: 'Follow our crop-depth sampling guide so your lab numbers are accurate.',
      proc_3_t: 'Track Testing Live',
      proc_3_d: 'Monitor Booked → Received → Testing → Published status using your Tracking ID.',
      proc_4_t: 'Apply Smart Dosage',
      proc_4_d: 'Download your Soil Health Card and get exact fertilizer doses per acre.',
      sample_banner_t: 'Want to preview a real Soil Health Report?',
      sample_banner_d: 'Inspect a complete sample report with nutrient gauges and crop dosage advice without signing in.',
      sample_banner_btn: 'View Sample Digital Report',

      labs_title: 'Participating Soil Testing Labs',
      labs_sub: 'Compare accredited laboratories across districts, check test packages & fees, and book your testing slot directly.',
      calc_title: 'Soil Report Analyzer & Fertilizer Calculator',
      calc_sub: 'Enter values from any soil test report to visualize nutrient health and calculate exact Urea, DAP, MOP, Compost, and Lime/Gypsum doses for your crop.',
      comm_title: 'District Soil Community Hub',
      comm_sub: 'Learn from peer farmers and verified lab agronomists in your district, and monitor anonymized local soil health trends.',
      guide_title: 'Sample Collection Guide & Live Tracker',
      guide_sub: 'Accurate lab results start in the field. Follow these 5 steps before dropping off your sample, and track any booking anytime.',

      footer_tagline: 'Empowering farmers through digital soil testing, actionable crop nutrition insights, and a connected district farming community.',
      footer_platform: 'Platform',
      footer_support: 'Support',
      footer_rights: '© 2026 SoilCare. All Rights Reserved.',
      footer_note: 'Built for smarter, healthier soil decisions.',

      chat_fab: 'Ask SoilCare AI',
      chat_title: '🌱 SoilCare AI Assistant',
      chat_subtitle: 'Soil Analysis • Lab Finder • Sample Tracker',
      chat_placeholder: 'Ask about soil pH, NPK, labs, or tracking ID...',
      chat_send: 'Send',
      chat_chip_acid: 'Analyze acidic soil',
      chat_chip_track: 'Track SC-2026-1042',
      chat_chip_labs: 'Mandya labs',
      chat_chip_guide: 'Sampling steps',
      chat_welcome: 'Hi! I am the **SoilCare AI Assistant** 🌱. Ask me about your soil pH/NPK readings, fertilizer dosages, district labs, sampling steps, or sample tracking IDs.',
      map_title: 'Interactive Soil Labs & District Health Map',
      map_find_nearest: '📍 Find Nearest Lab',
      map_directions: 'Directions',
      map_away: 'km away'
    },

    kn: {
      nav_home: 'ಮುಖಪುಟ',
      nav_labs: 'ಪ್ರಯೋಗಾಲಯಗಳು',
      nav_calc: 'ಮಣ್ಣಿನ ಕ್ಯಾಲ್ಕುಲೇಟರ್',
      nav_community: 'ರೈತ ಸಮುದಾಯ',
      nav_guide: 'ಮಾದರಿ & ಟ್ರ್ಯಾಕ್',
      btn_login: 'ಲಾಗಿನ್',
      btn_register: 'ನೋಂದಣಿ',
      btn_dashboard: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
      btn_lab_portal: 'ಲ್ಯಾಬ್ ಪೋರ್ಟಲ್',
      btn_logout: 'ಲಾಗ್‌ಔಟ್',

      hero_eyebrow: 'ಸ್ಮಾರ್ಟ್ ಕೃಷಿ • ಆರೋಗ್ಯಕರ ಮಣ್ಣು',
      hero_title: 'ನಿಮ್ಮ ಮಣ್ಣನ್ನು ತಿಳಿಯಿರಿ. ಉತ್ತಮ ಬೆಳೆ ಬೆಳೆಯಿರಿ.',
      hero_sub: 'ಆನ್‌ಲೈನ್‌ನಲ್ಲಿ ಮಣ್ಣಿನ ಪರೀಕ್ಷಾ ಸ್ಲಾಟ್ ಬುಕ್ ಮಾಡಿ, ನೇರವಾಗಿ ಮಾದರಿ ಸ್ಥಿತಿಯನ್ನು ಟ್ರ್ಯಾಕ್ ಮಾಡಿ, ಲ್ಯಾಬ್ ವರದಿಯಿಂದ ನಿಖರ ರಸಗೊಬ್ಬರ ಪ್ರಮಾಣ ಪಡೆಯಿರಿ ಮತ್ತು ನಿಮ್ಮ ಜಿಲ್ಲೆಯ ರೈತರು ಹಾಗೂ ಕೃಷಿ ತಜ್ಞರಿಂದ ಸಲಹೆ ಪಡೆಯಿರಿ.',
      hero_cta_start: 'ಪ್ರಾರಂಭಿಸಿ →',
      hero_cta_dash: 'ನನ್ನ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ ತೆರೆಯಿರಿ →',
      hero_cta_labs: 'ಪ್ರಯೋಗಾಲಯಗಳನ್ನು ನೋಡಿ',
      hero_cta_calc: 'ಮಣ್ಣಿನ ಕ್ಯಾಲ್ಕುಲೇಟರ್',
      badge_easy: 'ಸುಲಭ',
      badge_easy_sub: 'ಆನ್‌ಲೈನ್ ಸ್ಲಾಟ್ ಬುಕಿಂಗ್',
      badge_action: 'ನಿಖರ',
      badge_action_sub: 'NPK & ಸುಣ್ಣದ ಯೋಜನೆ',
      badge_conn: 'ಸಂಪರ್ಕ',
      badge_conn_sub: 'ಜಿಲ್ಲಾ ರೈತ ಸಮುದಾಯ',
      hub_title: '🌾 ಆರೋಗ್ಯಕರ ಮಣ್ಣಿನ ಕೇಂದ್ರ',
      hub_sub: 'ಖಾತೆ ತೆರೆಯುವ ಮೊದಲು ಸೇವೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿ',
      hub_live: 'ಲೈವ್ ಪೋರ್ಟಲ್',
      hub_labs: '🧪 4 ಜಿಲ್ಲಾ ಲ್ಯಾಬ್‌ಗಳು',
      hub_labs_sub: 'ದರ ಮತ್ತು ಸಮಯ ಹೋಲಿಸಿ',
      hub_qa: '💬 ಜಿಲ್ಲಾ ಪ್ರಶ್ನೋತ್ತರ',
      hub_qa_sub: 'ಲ್ಯಾಬ್ ತಜ್ಞರ ಸಲಹೆ',
      track_label: 'ಮಾದರಿ ಸ್ಥಿತಿ ಟ್ರ್ಯಾಕ್ ಮಾಡಿ (ಉದಾ: SC-2026-1042)',
      track_placeholder: 'ಟ್ರ್ಯಾಕಿಂಗ್ ID ನಮೂದಿಸಿ (SC-2026-1042)',
      track_btn: 'ಟ್ರ್ಯಾಕ್',

      svc_eyebrow: 'ನಮ್ಮ ಸೇವೆಗಳು',
      svc_title: 'ರೈತರಿಗೆ ಬೇಕಾದ ಎಲ್ಲವೂ ಒಂದೇ ಕಡೆ',
      svc_sub: 'ಮಣ್ಣು ಸಂಗ್ರಹದಿಂದ ಬೆಳೆಗೆ ತಕ್ಕ ರಸಗೊಬ್ಬರ ಸಲಹೆ ಮತ್ತು ಸಮುದಾಯದ ಬೆಂಬಲದವರೆಗೆ.',
      svc_1_title: 'ಆನ್‌ಲೈನ್ ಲ್ಯಾಬ್ ಬುಕಿಂಗ್',
      svc_1_desc: 'ಪ್ರಮಾಣೀಕೃತ ಜಿಲ್ಲಾ ಪ್ರಯೋಗಾಲಯಗಳನ್ನು ಹುಡುಕಿ, ದರಗಳನ್ನು ಹೋಲಿಸಿ ಮತ್ತು ನಿಮಿಷದಲ್ಲಿ ಪರೀಕ್ಷಾ ಸ್ಲಾಟ್ ಕಾಯ್ದಿರಿಸಿ.',
      svc_1_cta: 'ಲ್ಯಾಬ್‌ಗಳನ್ನು ನೋಡಿ →',
      svc_2_title: 'ಸಂವಾದಾತ್ಮಕ ಮಣ್ಣಿನ ವರದಿ',
      svc_2_desc: 'N-P-K, pH, EC ಮಟ್ಟಗಳನ್ನು ದೃಶ್ಯ ರೂಪದಲ್ಲಿ ನೋಡಿ ಮತ್ತು ಯೂರಿಯಾ, DAP, MOP, ಸುಣ್ಣ/ಜಿಪ್ಸಮ್ ಪ್ರಮಾಣ ತಿಳಿಯಿರಿ.',
      svc_2_cta: 'ವಿಶ್ಲೇಷಕ ತೆರೆಯಿರಿ →',
      svc_3_title: 'ಜಿಲ್ಲಾ ಮಣ್ಣು ಸಮುದಾಯ',
      svc_3_desc: 'ನಿಮ್ಮ ಜಿಲ್ಲೆಯ ಮಣ್ಣಿನ ಆರೋಗ್ಯ ಪ್ರವೃತ್ತಿಗಳನ್ನು ನೋಡಿ ಮತ್ತು ರೈತರು ಹಾಗೂ ತಜ್ಞರೊಂದಿಗೆ ಚರ್ಚಿಸಿ.',
      svc_3_cta: 'ಚರ್ಚೆಗೆ ಸೇರಿ →',

      proc_eyebrow: 'ಸರಳ ಪ್ರಕ್ರಿಯೆ',
      proc_title: 'SoilCare ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ',
      proc_sub: 'ನಿಮ್ಮ ಹೊಲದಿಂದ ನಿಖರ ಬೆಳೆ ಪೋಷಣಾ ಯೋಜನೆಗೆ ನಾಲ್ಕು ಸರಳ ಹಂತಗಳು.',
      proc_1_t: 'ನೋಂದಣಿ & ಲ್ಯಾಬ್ ಆಯ್ಕೆ',
      proc_1_d: 'ಹತ್ತಿರದ ಜಿಲ್ಲಾ ಲ್ಯಾಬ್ ಮತ್ತು ಪರೀಕ್ಷಾ ಪ್ಯಾಕೇಜ್ ಆಯ್ಕೆಮಾಡಿ.',
      proc_2_t: 'ಶುದ್ಧ ಮಾದರಿ ಸಂಗ್ರಹಿಸಿ',
      proc_2_d: 'ನಿಖರ ಫಲಿತಾಂಶಕ್ಕಾಗಿ ನಮ್ಮ 5 ಹಂತದ ಮಣ್ಣು ಸಂಗ್ರಹ ಮಾರ್ಗದರ್ಶಿ ಅನುಸರಿಸಿ.',
      proc_3_t: 'ಲೈವ್ ಸ್ಥಿತಿ ಟ್ರ್ಯಾಕ್ ಮಾಡಿ',
      proc_3_d: 'ಬುಕ್ → ಸ್ವೀಕೃತ → ಪರೀಕ್ಷೆ → ವರದಿ ಸಿದ್ಧ ಹಂತಗಳನ್ನು ಟ್ರ್ಯಾಕ್ ಮಾಡಿ.',
      proc_4_t: 'ನಿಖರ ಗೊಬ್ಬರ ಪ್ರಮಾಣ',
      proc_4_d: 'ಡಿಜಿಟಲ್ ಮಣ್ಣಿನ ಆರೋಗ್ಯ ಕಾರ್ಡ್ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ ಎಕರೆಗೆ ತಕ್ಕ ಗೊಬ್ಬರ ಬಳಸಿ.',
      sample_banner_t: 'ಮಾದರಿ ಮಣ್ಣಿನ ಆರೋಗ್ಯ ವರದಿಯನ್ನು ನೋಡಬೇಕೆ?',
      sample_banner_d: 'ಲಾಗಿನ್ ಆಗದೆ ಪೋಷಕಾಂಶ ಗ್ರಾಫ್ ಮತ್ತು ಗೊಬ್ಬರ ಸಲಹೆಯೊಂದಿಗೆ ಸಂಪೂರ್ಣ ಮಾದರಿ ವರದಿ ಪರಿಶೀಲಿಸಿ.',
      sample_banner_btn: 'ಮಾದರಿ ವರದಿ ನೋಡಿ',

      labs_title: 'ಭಾಗವಹಿಸುವ ಮಣ್ಣು ಪರೀಕ್ಷಾ ಪ್ರಯೋಗಾಲಯಗಳು',
      labs_sub: 'ಜಿಲ್ಲಾವಾರು ಪ್ರಮಾಣೀಕೃತ ಲ್ಯಾಬ್‌ಗಳು, ಪರೀಕ್ಷಾ ಪ್ಯಾಕೇಜ್‌ಗಳು ಮತ್ತು ಶುಲ್ಕಗಳನ್ನು ಹೋಲಿಸಿ ಸ್ಲಾಟ್ ಬುಕ್ ಮಾಡಿ.',
      calc_title: 'ಮಣ್ಣಿನ ವರದಿ ವಿಶ್ಲೇಷಕ & ರಸಗೊಬ್ಬರ ಕ್ಯಾಲ್ಕುಲೇಟರ್',
      calc_sub: 'ಯಾವುದೇ ಮಣ್ಣು ವರದಿಯ ಮೌಲ್ಯಗಳನ್ನು ನಮೂದಿಸಿ ಯೂರಿಯಾ, DAP, MOP, ಸಾವಯವ ಗೊಬ್ಬರ ಮತ್ತು ಸುಣ್ಣದ ಪ್ರಮಾಣ ಲೆಕ್ಕಹಾಕಿ.',
      comm_title: 'ಜಿಲ್ಲಾ ಮಣ್ಣು ಸಮುದಾಯ ಕೇಂದ್ರ',
      comm_sub: 'ನಿಮ್ಮ ಜಿಲ್ಲೆಯ ರೈತರು ಮತ್ತು ಲ್ಯಾಬ್ ಕೃಷಿ ತಜ್ಞರಿಂದ ಕಲಿಯಿರಿ ಮತ್ತು ಸ್ಥಳೀಯ ಮಣ್ಣಿನ ಪ್ರವೃತ್ತಿಗಳನ್ನು ಗಮನಿಸಿ.',
      guide_title: 'ಮಣ್ಣು ಮಾದರಿ ಸಂಗ್ರಹ ಮಾರ್ಗದರ್ಶಿ & ಟ್ರ್ಯಾಕರ್',
      guide_sub: 'ನಿಖರ ಪರೀಕ್ಷಾ ಫಲಿತಾಂಶಕ್ಕಾಗಿ ಈ 5 ಹಂತಗಳನ್ನು ಅನುಸರಿಸಿ ಮತ್ತು ಮಾದರಿ ಸ್ಥಿತಿಯನ್ನು ಟ್ರ್ಯಾಕ್ ಮಾಡಿ.',

      footer_tagline: 'ಡಿಜಿಟಲ್ ಮಣ್ಣು ಪರೀಕ್ಷೆ, ಬೆಳೆ ಪೋಷಣಾ ಮಾಹಿತಿ ಮತ್ತು ಜಿಲ್ಲಾ ರೈತ ಸಮುದಾಯದ ಮೂಲಕ ರೈತರ ಸಬಲೀಕರಣ.',
      footer_platform: 'ವೇದಿಕೆ',
      footer_support: 'ಸಹಾಯ',
      footer_rights: '© 2026 SoilCare. ಎಲ್ಲಾ ಹಕ್ಕುಗಳು ಕಾಯ್ದಿರಿಸಲಾಗಿದೆ.',
      footer_note: 'ಆರೋಗ್ಯಕರ ಮಣ್ಣಿನ ನಿರ್ಧಾರಗಳಿಗಾಗಿ ನಿರ್ಮಿಸಲಾಗಿದೆ.',

      chat_fab: 'SoilCare AI ಕೇಳಿ',
      chat_title: '🌱 SoilCare AI ಸಹಾಯಕ',
      chat_subtitle: 'ಮಣ್ಣು ವಿಶ್ಲೇಷಣೆ • ಲ್ಯಾಬ್ ಹುಡುಕಾಟ • ಟ್ರ್ಯಾಕರ್',
      chat_placeholder: 'ಮಣ್ಣಿನ pH, NPK, ಲ್ಯಾಬ್ ಅಥವಾ ಟ್ರ್ಯಾಕಿಂಗ್ ID ಕೇಳಿ...',
      chat_send: 'ಕಳುಹಿಸಿ',
      chat_chip_acid: 'ಆಮ್ಲೀಯ ಮಣ್ಣು ಪರೀಕ್ಷಿಸಿ',
      chat_chip_track: 'SC-2026-1042 ಟ್ರ್ಯಾಕ್',
      chat_chip_labs: 'ಮಂಡ್ಯ ಲ್ಯಾಬ್‌ಗಳು',
      chat_chip_guide: 'ಮಾದರಿ ಹಂತಗಳು',
      chat_welcome: 'ನಮಸ್ಕಾರ! ನಾನು **SoilCare AI ಸಹಾಯಕ** 🌱. ನಿಮ್ಮ ಮಣ್ಣಿನ pH/NPK ಮೌಲ್ಯಗಳು, ರಸಗೊಬ್ಬರ ಪ್ರಮಾಣ, ಜಿಲ್ಲಾ ಲ್ಯಾಬ್‌ಗಳು ಅಥವಾ ಟ್ರ್ಯಾಕಿಂಗ್ ID ಕುರಿತು ಕೇಳಿ.',
      map_title: 'ಸಂವಾದಾತ್ಮಕ ಮಣ್ಣಿನ ಲ್ಯಾಬ್ & ಜಿಲ್ಲಾ ಆರೋಗ್ಯ ನಕ್ಷೆ',
      map_find_nearest: '📍 ಹತ್ತಿರದ ಲ್ಯಾಬ್ ಹುಡುಕಿ',
      map_directions: 'ಮಾರ್ಗ',
      map_away: 'ಕಿ.ಮೀ ದೂರ'
    },

    hi: {
      nav_home: 'होम',
      nav_labs: 'प्रयोगशालाएं',
      nav_calc: 'मृदा कैलकुलेटर',
      nav_community: 'किसान समुदाय',
      nav_guide: 'सैंपल और ट्रैक',
      btn_login: 'लॉगिन',
      btn_register: 'पंजीकरण',
      btn_dashboard: 'डैशबोर्ड',
      btn_lab_portal: 'लैब पोर्टल',
      btn_logout: 'लॉगआउट',

      hero_eyebrow: 'स्मार्ट कृषि • स्वस्थ मिट्टी',
      hero_title: 'अपनी मिट्टी को जानें। बेहतर फसल उगाएं।',
      hero_sub: 'ऑनलाइन मिट्टी जांच स्लॉट बुक करें, लाइव सैंपल स्थिति ट्रैक करें, लैब रिपोर्ट से सटीक खाद की मात्रा जानें और अपने जिले के किसानों व कृषि विशेषज्ञों से जुड़ें।',
      hero_cta_start: 'शुरू करें →',
      hero_cta_dash: 'मेरा डैशबोर्ड खोलें →',
      hero_cta_labs: 'लैब और पैकेज देखें',
      hero_cta_calc: 'मृदा कैलकुलेटर आजमाएं',
      badge_easy: 'आसान',
      badge_easy_sub: 'ऑनलाइन स्लॉट बुकिंग',
      badge_action: 'सटीक',
      badge_action_sub: 'NPK व चूना योजना',
      badge_conn: 'जुड़ाव',
      badge_conn_sub: 'जिला किसान समुदाय',
      hub_title: '🌾 स्वस्थ मिट्टी केंद्र',
      hub_sub: 'खाता बनाने से पहले टूल देखें',
      hub_live: 'लाइव पोर्टल',
      hub_labs: '🧪 4 जिला प्रयोगशालाएं',
      hub_labs_sub: 'शुल्क और समय की तुलना करें',
      hub_qa: '💬 जिला प्रश्नोत्तर',
      hub_qa_sub: 'प्रमाणित लैब विशेषज्ञ सलाह',
      track_label: 'सैंपल स्थिति ट्रैक करें (जैसे SC-2026-1042)',
      track_placeholder: 'ट्रैकिंग ID दर्ज करें (SC-2026-1042)',
      track_btn: 'ट्रैक करें',

      svc_eyebrow: 'हमारी सेवाएं',
      svc_title: 'किसानों की सभी जरूरतें एक ही जगह',
      svc_sub: 'मिट्टी के नमूने से लेकर फसल-वार उर्वरक सलाह और सामुदायिक सहयोग तक।',
      svc_1_title: 'ऑनलाइन लैब बुकिंग',
      svc_1_desc: 'मान्यता प्राप्त जिला प्रयोगशालाएं खोजें, जांच पैकेज की कीमत तुलना करें और तुरंत स्लॉट बुक करें।',
      svc_1_cta: 'लैब देखें →',
      svc_2_title: 'इंटरैक्टिव मृदा रिपोर्ट',
      svc_2_desc: 'N-P-K, pH, EC स्तर विज़ुअल मीटर में देखें और यूरिया, DAP, MOP, चूना/जिप्सम की सटीक मात्रा पाएं।',
      svc_2_cta: 'एनालाइजर खोलें →',
      svc_3_title: 'जिला मृदा समुदाय',
      svc_3_desc: 'अपने जिले की मिट्टी के रुझान देखें और साथी किसानों व लैब कृषि वैज्ञानिकों से सवाल पूछें।',
      svc_3_cta: 'चर्चा में जुड़ें →',

      proc_eyebrow: 'सरल प्रक्रिया',
      proc_title: 'SoilCare कैसे काम करता है',
      proc_sub: 'आपके खेत से सटीक फसल पोषण योजना तक चार आसान कदम।',
      proc_1_t: 'पंजीकरण और लैब चुनें',
      proc_1_d: 'नजदीकी जिला लैब और पारदर्शी शुल्क वाला जांच पैकेज चुनें।',
      proc_2_t: 'सही सैंपल लें',
      proc_2_d: 'सटीक जांच परिणाम के लिए हमारे 5-चरणीय सैंपल गाइड का पालन करें।',
      proc_3_t: 'लाइव स्थिति ट्रैक करें',
      proc_3_d: 'बुक → प्राप्त → जांच जारी → रिपोर्ट तैयार तक हर चरण देखें।',
      proc_4_t: 'स्मार्ट खाद मात्रा अपनाएं',
      proc_4_d: 'डिजिटल मृदा स्वास्थ्य कार्ड डाउनलोड करें और प्रति एकड़ सही खाद डालें।',
      sample_banner_t: 'क्या आप एक असली मृदा स्वास्थ्य रिपोर्ट देखना चाहते हैं?',
      sample_banner_d: 'बिना लॉगिन किए पोषक मीटर और फसल खाद सलाह के साथ नमूना रिपोर्ट देखें।',
      sample_banner_btn: 'नमूना डिजिटल रिपोर्ट देखें',

      labs_title: 'सहभागी मिट्टी जांच प्रयोगशालाएं',
      labs_sub: 'जिलेवार मान्यता प्राप्त लैब, जांच पैकेज और शुल्क तुलना करें और सीधे स्लॉट बुक करें।',
      calc_title: 'मृदा रिपोर्ट विश्लेषक और उर्वरक कैलकुलेटर',
      calc_sub: 'किसी भी मिट्टी रिपोर्ट के मान दर्ज करें और अपनी फसल के लिए यूरिया, DAP, MOP, गोबर खाद व चूना/जिप्सम की मात्रा जानें।',
      comm_title: 'जिला मृदा समुदाय केंद्र',
      comm_sub: 'अपने जिले के किसानों व प्रमाणित लैब विशेषज्ञों से सीखें और स्थानीय मिट्टी के स्वास्थ्य रुझान देखें।',
      guide_title: 'सैंपल संग्रह गाइड और लाइव ट्रैकर',
      guide_sub: 'सटीक परिणामों के लिए खेत में ये 5 कदम अपनाएं और किसी भी बुकिंग को कभी भी ट्रैक करें।',

      footer_tagline: 'डिजिटल मिट्टी जांच, सटीक फसल पोषण सलाह और जिला किसान समुदाय के माध्यम से किसानों को सशक्त बनाना।',
      footer_platform: 'प्लेटफ़ॉर्म',
      footer_support: 'सहायता',
      footer_rights: '© 2026 SoilCare. सर्वाधिकार सुरक्षित।',
      footer_note: 'बेहतर और स्वस्थ मिट्टी निर्णयों के लिए निर्मित।',

      chat_fab: 'SoilCare AI पूछें',
      chat_title: '🌱 SoilCare AI सहायक',
      chat_subtitle: 'मृदा विश्लेषण • लैब खोज • सैंपल ट्रैकर',
      chat_placeholder: 'मिट्टी pH, NPK, लैब या ट्रैकिंग ID पूछें...',
      chat_send: 'भेजें',
      chat_chip_acid: 'अम्लीय मिट्टी जांचें',
      chat_chip_track: 'SC-2026-1042 ट्रैक',
      chat_chip_labs: 'मंड्या लैब',
      chat_chip_guide: 'सैंपल के नियम',
      chat_welcome: 'नमस्ते! मैं **SoilCare AI सहायक** 🌱 हूँ। मुझसे मिट्टी के pH/NPK मान, खाद की मात्रा, जिला लैब, सैंपल लेने के तरीके या ट्रैकिंग ID के बारे में पूछें।',
      map_title: 'इंटरैक्टिव मृदा लैब और जिला स्वास्थ्य मानचित्र',
      map_find_nearest: '📍 नज़दीकी लैब खोजें',
      map_directions: 'दिशा-निर्देश',
      map_away: 'किमी दूर'
    }
  },

  setLang(code) {
    if (!this.dict[code]) return;
    this.currentLang = code;
    localStorage.setItem('soilcare_lang', code);
    document.documentElement.lang = code;
    this.applyStaticTranslations();
    if (window.SoilApp) {
      window.SoilApp.renderNavActions();
      window.SoilApp.renderRoute();
    }
    if (window.SoilChatbot) {
      window.SoilChatbot.refreshLanguage();
    }
  },

  t(key) {
    const langDict = this.dict[this.currentLang] || this.dict.en;
    return langDict[key] || this.dict.en[key] || key;
  },

  applyStaticTranslations() {
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      el.textContent = this.t(key);
    });
    const sel = document.getElementById('langSwitcher');
    if (sel && sel.value !== this.currentLang) {
      sel.value = this.currentLang;
    }
  }
};
