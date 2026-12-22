// VidyaGram - AI Assistant Service (VidyaMitra for Students & GuruSahayak for Teachers)
// Created by Team AROHA

export const STUDENT_QUICK_PROMPTS = [
  { label: "🍰 Explain Fractions simply", prompt: "Explain Fractions simply with an everyday example like sharing a roti." },
  { label: "📝 Give me 3 practice questions", prompt: "Give me 3 practice questions on fractions and science to test myself." },
  { label: "💡 Explain Ohm's Law simply", prompt: "Can you explain Ohm's Law with a simple real-life analogy like water flowing in a pipe?" },
  { label: "🌱 How does photosynthesis work?", prompt: "Explain the process of photosynthesis step-by-step for school Biology." },
  { label: "📐 Solve quadratic equation step-by-step", prompt: "How do I solve 2x² + 5x - 3 = 0 step by step? Explain the logic clearly." }
];

export function getStudentQuickPrompts(grade = 8, language = 'en') {
  const g = Number(grade) || 8;
  if (g <= 6) {
    if (language === 'hi') {
      return [
        { label: '🍰 भिन्न को सरल तरीके से समझाएं', prompt: 'रोटी बांटने के उदाहरण से भिन्न (Fractions) को सरल तरीके से समझाएं।' },
        { label: '🌿 पौधे कैसे बढ़ते हैं? (EVS)', prompt: 'पौधे अपना भोजन कैसे बनाते हैं और कैसे बढ़ते हैं? कक्षा 5 के लिए सरल भाषा में बताएं।' },
        { label: '✖️ गुणा याद रखने की आसान ट्रिक', prompt: 'पहाड़े और गुणा (Multiplication) को जल्दी करने की आसान तरकीब बताएं।' },
        { label: '📖 अंग्रेज़ी पढ़ने में मदद करें', prompt: 'मुझे रोज़ाना अंग्रेज़ी के 5 आसान शब्द और छोटे वाक्य पढ़ना सिखाएं।' },
      ];
    }
    if (language === 'kn') {
      return [
        { label: '🍰 ಭಿನ್ನರಾಶಿಗಳನ್ನು ಸುಲಭವಾಗಿ ವಿವರಿಸಿ', prompt: 'ರೊಟ್ಟಿ ಹಂಚುವ ಉದಾಹರಣೆಯೊಂದಿಗೆ ಭಿನ್ನರಾಶಿಗಳನ್ನು (Fractions) ಸುಲಭವಾಗಿ ವಿವರಿಸಿ.' },
        { label: '🌿 ಸಸ್ಯಗಳು ಹೇಗೆ ಬೆಳೆಯುತ್ತವೆ? (EVS)', prompt: 'ಸಸ್ಯಗಳು ಆಹಾರ ತಯಾರಿಸುವುದು ಮತ್ತು ಬೆಳೆಯುವುದು ಹೇಗೆ? 5ನೇ ತರಗತಿಗೆ ಸರಳವಾಗಿ ತಿಳಿಸಿ.' },
        { label: '✖️ ಗುಣಾಕಾರದ ಸುಲಭ ತಂತ್ರಗಳು', prompt: 'ಮಗ್ಗಿ ಮತ್ತು ಗುಣಾಕಾರವನ್ನು (Multiplication) ಸುಲಭವಾಗಿ ಕಲಿಯುವ ತಂತ್ರ ತಿಳಿಸಿ.' },
        { label: '📖 ಓದುವ ಅಭ್ಯಾಸಕ್ಕೆ ಸಹಾಯ ಮಾಡಿ', prompt: 'ಇಂಗ್ಲಿಷ್‌ನ 5 ಸರಳ ಪದಗಳು ಮತ್ತು ಸಣ್ಣ ವಾಕ್ಯಗಳನ್ನು ಓದಲು ಸಹಾಯ ಮಾಡಿ.' },
      ];
    }
    return [
      { label: '🍰 Explain Fractions simply', prompt: 'Explain Fractions simply with an everyday example like sharing a roti.' },
      { label: '🌿 EVS: How plants make food', prompt: 'Explain how green plants grow and make their food for Class 5 EVS.' },
      { label: '✖️ Multiplication tips', prompt: 'Teach me simple tricks to remember multiplication tables and multiply fast.' },
      { label: '📖 Reading help', prompt: 'Give me 5 easy English words and short sentences to practise reading today.' },
    ];
  }

  if (language === 'hi') {
    return [
      { label: '💡 ओम का नियम समझाएं', prompt: "Can you explain Ohm's Law with a simple real-life analogy like water flowing in a pipe?" },
      { label: '🔎 किरण प्रकाशिकी (Ray Optics)', prompt: 'अवतल और उत्तल दर्पण से बनने वाले प्रतिबिंबों को सरल उदाहरण से समझाएं।' },
      { label: '🧪 अम्ल और क्षार (pH)', prompt: 'अम्ल, क्षार और उदासीन विलयन क्या होते हैं? pH स्केल से समझाएं।' },
      { label: '🌱 प्रकाश संश्लेषण कैसे होता है?', prompt: 'Explain the process of photosynthesis step-by-step for school Biology.' },
    ];
  }
  if (language === 'kn') {
    return [
      { label: '💡 ಓಮ್ ನಿಯಮ ವಿವರಿಸಿ', prompt: "Can you explain Ohm's Law with a simple real-life analogy like water flowing in a pipe?" },
      { label: '🔎 ಬೆಳಕಿನ ಪ್ರತಿಫಲನ (Ray Optics)', prompt: 'ನಿಮ್ನ ಮತ್ತು ಪೀನ ದರ್ಪಣಗಳಲ್ಲಿ ಪ್ರತಿಬಿಂಬ ಹೇಗೆ ಉಂಟಾಗುತ್ತದೆ ಎಂದು ಸರಳವಾಗಿ ವಿವರಿಸಿ.' },
      { label: '🧪 ಆಮ್ಲಗಳು ಮತ್ತು ಪ್ರತ್ಯಾಮ್ಲಗಳು', prompt: 'ಆಮ್ಲ, ಪ್ರತ್ಯಾಮ್ಲ ಮತ್ತು ತಟಸ್ಥ ದ್ರಾವಣಗಳನ್ನು pH ಮಾಪಕದ ಮೂಲಕ ವಿವರಿಸಿ.' },
      { label: '🌱 ದ್ಯುತಿಸಂಶ್ಲೇಷಣೆ ಹೇಗೆ ನಡೆಯುತ್ತದೆ?', prompt: 'Explain the process of photosynthesis step-by-step for school Biology.' },
    ];
  }
  return [
    { label: "💡 Ohm's Law analogy", prompt: "Can you explain Ohm's Law with a simple real-life analogy like water flowing in a pipe?" },
    { label: '🔎 Ray Optics basics', prompt: 'Explain image formation by concave mirrors and convex lenses simply.' },
    { label: '🧪 Acids, Bases & pH', prompt: 'Explain acids, bases, and neutral solutions using the pH scale and everyday items.' },
    { label: '🌱 Photosynthesis steps', prompt: 'Explain the process of photosynthesis step-by-step for school Biology.' },
  ];
}

export const TEACHER_QUICK_PROMPTS = [
  { label: "📋 Draft 45-min Lesson Plan", type: "lesson_plan", prompt: "Draft a 45-minute lesson plan for Science on 'Structure of the Atom' with 5E model." },
  { label: "❓ Generate 5 MCQs", type: "mcq_gen", prompt: "Generate 5 multiple-choice questions on Light Reflection and Refraction with 4 options, correct answer, and explanation." },
  { label: "🍎 Everyday Analogy for Voltage", type: "analogy", prompt: "Provide 3 simple everyday analogies to explain electrical potential difference (voltage) to rural school students." },
  { label: "📄 1-Page Revision Notes", type: "revision", prompt: "Draft concise bulleted revision notes for Periodic Classification of Elements." }
];

export const SUBJECT_QUICK_CHIPS = {
  General: ["Explain this simply", "Give me practice questions", "Connect it to everyday life"],
  Mathematics: ["Explain fractions", "Solve step by step", "Give me a maths practice question"],
  Science: ["Explain a science concept", "Use a village example", "Quiz me on science"],
  "Social Science": ["Explain this topic simply", "Connect it to local life", "Give me revision questions"],
  English: ["Explain this in simple English", "Help me with grammar", "Give me a writing prompt"],
  "Hindi / Kannada": ["Explain in my language", "Teach me new words", "Help me practise reading"]
};

// Offline & Rule-based Knowledge Engine
export function generateStudentAIResponse(query, context = { grade: 8, language: 'en' }) {
  const q = query.toLowerCase().trim();
  const lang = context.language || 'en';
  const grade = context.grade || 8;

  if (q.includes("fraction") || q.includes("numerator") || q.includes("denominator") || q.includes("compare") || q.includes("भिन्न") || q.includes("ಭಿನ್ನ")) {
    return {
      text: lang === 'kn' ?
        `ಬನ್ನಿ ಭಿನ್ನರಾಶಿಗಳನ್ನು (Fractions) ಸುಲಭವಾಗಿ ಕಲಿಯೋಣ!\n\n೧. **ರೊಟ್ಟಿ ಉದಾಹರಣೆ:** ಒಂದು ರೊಟ್ಟಿಯನ್ನು 4 ಸಮ ಭಾಗಗಳಾಗಿ ಕತ್ತರಿಸಿ.\n   - ನೀವು 1 ಭಾಗ ತಿಂದರೆ = **1/4** (ಕಾಲು ಭಾಗ).\n   - ನೀವು 3 ಭಾಗ ತಿಂದರೆ = **3/4** (ಮುಕ್ಕಾಲು ಭಾಗ).\n\n೨. **ಅಂಶ ಮತ್ತು ಛೇದ (Numerator & Denominator):**\n   - ಮೇಲಿನ ಸಂಖ್ಯೆ = ಎಷ್ಟು ಭಾಗ ತೆಗೆದುಕೊಂಡಿದ್ದೀರಿ.\n   - ಕೆಳಗಿನ ಸಂಖ್ಯೆ = ಒಟ್ಟು ಎಷ್ಟು ಸಮ ಭಾಗಗಳಿವೆ.\n\n೩. **ಭಿನ್ನರಾಶಿಗಳ ಹೋಲಿಕೆ:** 2/5 ಮತ್ತು 3/5 ರಲ್ಲಿ, ಛೇದ ಸಮಾನವಾಗಿದ್ದರೆ ದೊಡ್ಡ ಅಂಶವೇ ದೊಡ್ಡ ಭಿನ್ನರಾಶಿ (3/5 > 2/5).\n\nನೀವು ಪ್ರಯತ್ನಿಸಿ: 1/2 ಮತ್ತು 1/4 ರಲ್ಲಿ ಯಾವುದು ದೊಡ್ಡದು?` :
        lang === 'hi' ?
        `आइए भिन्न (Fractions) को एक आसान उदाहरण से समझें!\n\n1. **रोटी का उदाहरण:** मान लीजिए आपके पास 1 पूरी रोटी है और आप उसे 4 बराबर टुकड़ों में बाँटते हैं।\n   - 1 टुकड़ा = **1/4** (एक चौथाई)\n   - 3 टुकड़े = **3/4** (तीन चौथाई)\n\n2. **अंश और हर (Numerator & Denominator):**\n   - **ऊपर वाली संख्या (अंश):** आपने कितने टुकड़े लिए।\n   - **नीचे वाली संख्या (हर):** कुल कितने बराबर टुकड़े किए गए।\n\n3. **तुलना कैसे करें:** यदि हर बराबर है (जैसे 2/5 और 3/5), तो जिसका अंश बड़ा वह भिन्न बड़ी (3/5 > 2/5)!\n\n💡 बताइए: 1/2 रोटी बड़ी होगी या 1/4 रोटी?` :
        `Let's understand **Fractions** using a simple chapati/roti example!\n\n1. **Sharing 1 Roti:**\n   Suppose you cut 1 full roti into **4 equal pieces**.\n   - Take 1 piece → **1/4** (one-fourth)\n   - Take 3 pieces → **3/4** (three-fourths)\n\n2. **Top vs Bottom Number:**\n   - **Numerator (Top):** How many pieces you have.\n   - **Denominator (Bottom):** Total equal pieces in 1 whole.\n\n3. **Comparing & Ordering Fractions:**\n   - Same bottom (e.g., 2/5 and 3/5): bigger top number wins → **3/5 > 2/5**.\n   - Different bottoms (e.g., 1/2 vs 1/3): fewer cuts means bigger pieces → **1/2 > 1/3**!\n\n💡 **Quick check:** Which is larger — **2/3** or **1/2**? (Hint: Make the bottom number 6 for both!)`,
      suggestedQuestions: [
        "Give me 3 practice questions",
        "How do I add 1/3 + 1/6?",
        "How to convert a fraction into percentage?"
      ],
      aiBadge: "VidyaMitra Socratic Mode"
    };
  }

  if (q.includes("practice") || q.includes("question") || q.includes("quiz") || q.includes("test me")) {
    return {
      text: lang === 'hi' ?
        `यहाँ कक्षा ${grade} के लिए 3 अभ्यास प्रश्न हैं:\n\n1. **भिन्न (Maths):** यदि एक खेत का 3/8 भाग सिंचित है और 2/8 भाग सूखा है, तो कौन-सा भाग बड़ा है?\n2. **विज्ञान (Science):** जब हम चलती बस में अचानक ब्रेक लगाते हैं तो यात्री आगे क्यों झुकते हैं?\n3. **दैनिक गणित:** 12 आमों का 1/4 भाग कितने आम होंगे?\n\nअपना उत्तर यहीं लिखें — मैं चरण-दर-चरण जाँच करूँगा!` :
        lang === 'kn' ?
        `ತರಗತಿ ${grade} ಗಾಗಿ 3 ಅಭ್ಯಾಸ ಪ್ರಶ್ನೆಗಳು ಇಲ್ಲಿವೆ:\n\n1. **ಗಣಿತ (Fractions):** 3/8 ಮತ್ತು 5/8 ರಲ್ಲಿ ಯಾವುದು ದೊಡ್ಡದು?\n2. **ವಿಜ್ಞಾನ:** ಸಸ್ಯಗಳು ಆಹಾರ ತಯಾರಿಸಲು ಯಾವ ಅನಿಲವನ್ನು ಬಳಸುತ್ತವೆ?\n3. **ದೈನಂದಿನ ಲೆಕ್ಕ:** 12 ಮಾವಿನಹಣ್ಣಿನ 1/4 ಭಾಗ ಎಷ್ಟು ಹಣ್ಣುಗಳು?\n\nನಿಮ್ಮ ಉತ್ತರವನ್ನು ಇಲ್ಲಿ ಬರೆಯಿರಿ, ನಾನು ಸರಿ ಇದೆಯೇ ಎಂದು ನೋಡುತ್ತೇನೆ!` :
        `Here are **3 quick practice questions** tailored for Class ${grade}:\n\n1. **Fractions (Maths):** Arrange these from smallest to largest: **3/4, 1/4, 2/4**.\n2. **Everyday Maths:** Your family has 12 bananas and shares **1/3** of them with a neighbour. How many bananas did the neighbour get?\n3. **Science Check:** Which gas do green leaves take in from the air during photosynthesis?\n\nReply with your answers (e.g., *"1) 1/4, 2/4, 3/4"*) and I'll check each step with you!`,
      suggestedQuestions: [
        "Show answers and explanations",
        "Explain Fractions simply",
        "Explain Ohm's Law simply"
      ],
      aiBadge: "VidyaMitra Practice Coach"
    };
  }

  if (q.includes("ohm") || q.includes("resistance") || q.includes("current") || q.includes("voltage")) {
    return {
      text: lang === 'kn' ?
        `ನಮಸ್ಕಾರ! ಓಮ್‌ನ ನಿಯಮವನ್ನು (Ohm's Law) ಸುಲಭವಾಗಿ ಅರ್ಥಮಾಡಿಕೊಳ್ಳೋಣ:\n\n೧. **ನೀರಿನ ಪೈಪ್ ಉದಾಹರಣೆ:** ನೀರು ಹರಿಯುವ ಪೈಪ್ ಅನ್ನು ಕಲ್ಪಿಸಿಕೊಳ್ಳಿ. ನೀರಿನ ಒತ್ತಡವೇ ವೋಲ್ಟೇಜ್ (V), ನೀರಿನ ಹರಿವೇ ಕರೆಂಟ್ (I), ಮತ್ತು ಪೈಪ್‌ನ ಕಿರಿದಾದ ತಡೆಗೋಡೆಯೇ ರೋಧ ಅಥವಾ ರೆಸಿಸ್ಟೆನ್ಸ್ (R).\n೨. **ಸೂತ್ರ:** V = I × R (ವೋಲ್ಟೇಜ್ = ಕರೆಂಟ್ × ರೋಧ)\n೩. **ತೀರ್ಮಾನ:** ವೋಲ್ಟೇಜ್ ಹೆಚ್ಚಾದಾಗ ಕರೆಂಟ್ ಹೆಚ್ಚುತ್ತದೆ; ರೋಧ ಹೆಚ್ಚಾದಾಗ ಕರೆಂಟ್ ಕಡಿಮೆಯಾಗುತ್ತದೆ.\n\nನಿಮ್ಮ ಮುಂದಿನ ಹಂತ: V = 12V ಮತ್ತು R = 4Ω ಇದ್ದರೆ, ಕರೆಂಟ್ (I) ಎಷ್ಟಿರುತ್ತದೆ?` :
        lang === 'hi' ?
        `नमस्ते! आइए ओम का नियम (Ohm's Law) सरल उदाहरण से समझें:\n\n1. **पानी के पाइप का उदाहरण:** पानी का दबाव = वोल्टेज (V), पानी के बहाव की गति = करंट (I), और पाइप में रुकावट = प्रतिरोध (R)।\n2. **मूल सूत्र:** V = I × R\n3. **मुख्य बात:** अगर वोल्टेज बढ़ेगा तो करंट बढ़ेगा; लेकिन प्रतिरोध बढ़ेगा तो करंट घटेगा।\n\nबताइए: यदि V = 12V और R = 4Ω है, तो करंट (I) कितना होगा?` :
        `Let's understand **Ohm's Law** using a simple water pipe analogy:\n\n1. **Water Pipe Analogy:**\n   - **Voltage (V):** Water pump pressure pushing droplets forward (Volts).\n   - **Current (I):** How fast water flows per second (Amperes).\n   - **Resistance (R):** A narrow tap slowing the water down (Ohms, Ω).\n\n2. **Formula:** V = I × R\n\n💡 **Your turn:** If a battery gives V = 12 V and a bulb has R = 4 Ω, what is the current I? (Hint: I = V ÷ R)`,
      suggestedQuestions: [
        "What is the SI unit of resistance?",
        "Give me 3 practice questions",
        "Explain Fractions simply"
      ],
      aiBadge: "VidyaMitra Socratic Mode"
    };
  }

  if (q.includes("photo") || q.includes("leaf") || q.includes("plant") || q.includes("chlorophyll")) {
    return {
      text: lang === 'hi' ?
        `प्रकाश संश्लेषण (Photosynthesis) पौधों का भोजन बनाने का तरीका है!\n\n1. **सामग्री:** सूर्य का प्रकाश + जल (H₂O) + कार्बन डाइऑक्साइड (CO₂) + क्लोरोफिल।\n2. **क्रिया:** 6CO₂ + 6H₂O + सूर्यप्रकाश → ग्लूकोज + ऑक्सीजन।\n3. **लाभ:** पौधे हमें शुद्ध ऑक्सीजन देते हैं!` :
        `Photosynthesis literally means **"making food using light"**:\n\n1. **4 Ingredients:** Sunlight + Water (from roots) + Carbon Dioxide (from air through stomata) + Chlorophyll (green pigment).\n2. **Output:** Plants make glucose for energy and release **Oxygen** for us to breathe!\n\n🌿 **Curious check:** Why do leaves look green? Because chlorophyll reflects green light!`,
      suggestedQuestions: [
        "What is the role of stomata in leaves?",
        "Give me 3 practice questions",
        "Explain Fractions simply"
      ],
      aiBadge: "VidyaMitra Socratic Mode"
    };
  }

  if (q.includes("quadratic") || q.includes("solve") || q.includes("equation")) {
    return {
      text: `Let's solve **2x² + 5x - 3 = 0** step-by-step:\n\n1. **Multiply a × c:** 2 × (-3) = -6.\n2. **Find two numbers** that multiply to -6 and add to +5 → **+6** and **-1**.\n3. **Split middle term:** 2x² + 6x - x - 3 = 0\n4. **Group:** 2x(x + 3) - 1(x + 3) = 0 → (2x - 1)(x + 3) = 0\n5. **Roots:** x = 1/2 or x = -3.`,
      suggestedQuestions: [
        "How do I use the quadratic formula?",
        "Explain Fractions simply",
        "Give me 3 practice questions"
      ],
      aiBadge: "VidyaMitra Socratic Mode"
    };
  }

  return {
    text: `I am **VidyaMitra**, your offline-friendly study helper for Class ${grade}!\n\nRegarding *"${query}"*:\n1. **Start Simple:** Think about how this connects to something you see at home or in the village.\n2. **Break into Steps:** Write down what is given in the question and what we need to find.\n3. **Ask Teacher Too:** You can also post this as a Teacher Doubt right here so your school teacher can reply when online!`,
    suggestedQuestions: [
      "Explain Fractions simply",
      "Give me 3 practice questions",
      "Explain Ohm's Law simply"
    ],
    aiBadge: "VidyaMitra Socratic Mode"
  };
}

export function generateTeacherAIResponse(query, type = "lesson_plan") {
  const q = query.toLowerCase();

  if (type === "lesson_plan" || q.includes("lesson plan")) {
    return {
      title: "Class 8 & 9 Science: Structure of the Atom (45-Minute Lesson Plan)",
      targetGrade: "Class 8 / 9",
      subject: "Science",
      duration: "45 Minutes",
      pedagogy: "5E Model (NCERT Aligned)",
      objectives: [
        "Recall Dalton's atomic postulates and why subatomic particles were discovered.",
        "Compare Thomson's Plum Pudding model and Rutherford's Gold Foil experiment.",
        "Draw Bohr's energy shells (K, L, M, N) for simple elements."
      ],
      phases: [
        { phase: "1. Engage (5 min)", activity: "Rub a plastic ruler on hair and pick up bits of paper. Ask where electric charge comes from." },
        { phase: "2. Explore (10 min)", activity: "Students inspect Rutherford's alpha particle scattering diagram in small groups." },
        { phase: "3. Explain (15 min)", activity: "Teacher draws nucleus, proton (+), electron (-), and neutron (0) on the board." },
        { phase: "4. Elaborate (10 min)", activity: "Group worksheet: Count protons, neutrons, and electrons for Carbon-12 and Sodium-23." },
        { phase: "5. Evaluate (5 min)", activity: "Quick 3-question exit check on slates or notebooks." }
      ],
      homework: "Draw Bohr's model of Sodium (Na, Z=11) in your science notebook.",
      disclaimer: "Adapt timings to match your school bell schedule."
    };
  }

  if (type === "mcq_gen" || q.includes("mcq") || q.includes("question")) {
    return {
      title: "Science: Light Reflection & Refraction (5 MCQs)",
      questions: [
        {
          id: 1,
          question: "An object is placed at the center of curvature (C) of a concave mirror. Where is the image formed?",
          options: ["At infinity", "At principal focus (F)", "At center of curvature (C)", "Between F and P"],
          answer: "At center of curvature (C)",
          explanation: "At C, a real, inverted image of the exact same size is formed at C."
        },
        {
          id: 2,
          question: "What is the SI unit of power of a lens?",
          options: ["Watt", "Diopter (D)", "Meter", "Candela"],
          answer: "Diopter (D)",
          explanation: "Power P = 1/f (f in meters), measured in Diopter (D)."
        },
        {
          id: 3,
          question: "Which mirror is used as a rear-view mirror in vehicles?",
          options: ["Plane mirror", "Concave mirror", "Convex mirror", "Parabolic mirror"],
          answer: "Convex mirror",
          explanation: "Convex mirrors give an erect, diminished image with a wider field of view."
        }
      ],
      disclaimer: "Review questions against your class syllabus before publishing."
    };
  }

  return {
    title: "Teaching Support: Rural Everyday Analogies",
    query,
    analogies: [
      {
        concept: "Electric Potential Difference (Voltage)",
        analogy: "Water Tank on a Roof: Higher water tank = stronger push through the tap. Voltage is electrical push!"
      },
      {
        concept: "Fractions & Sharing",
        analogy: "Cutting 1 roti or dividing a 1-acre field into equal plots helps every student visualize numerator and denominator."
      },
      {
        concept: "Electrical Resistance",
        analogy: "Crowded Village Market: Walking on an empty road is fast (low resistance); a crowded market slows you down (high resistance)."
      }
    ],
    teachingTips: [
      "Use chalk-and-board sketches alongside everyday village examples.",
      "Ask students to explain the concept back in their home language."
    ],
    disclaimer: "Contextualize analogies in your local regional language for best retention."
  };
}

export async function requestAITutorReply({ message, history = [], grade = 8, subject = 'General', language = 'en', simulateOffline = false }) {
  const localReply = () => ({
    ...generateStudentAIResponse(message || '', { grade, language }),
    source: 'offline',
    noticeKey: 'ai_offline_backup',
    notice: 'You are using the offline NCERT tutor.'
  });

  if (simulateOffline || (typeof navigator !== 'undefined' && !navigator.onLine)) return localReply();

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, history: Array.isArray(history) ? history.slice(-8) : [], grade, subject, language })
    });
    if (!response.ok) throw new Error(`AI request failed (${response.status})`);
    const data = await response.json();
    if (data?.reply && !data.fallback) {
      return { text: data.reply, source: 'live', notice: data.notice || null, provider: data.provider };
    }
    return { ...localReply(), source: 'fallback', noticeKey: 'ai_live_unavailable', notice: data?.notice || 'Live AI is unavailable; showing a local tutor response.' };
  } catch {
    return { ...localReply(), source: 'fallback', noticeKey: 'ai_live_unavailable', notice: 'Live AI is unavailable; showing a local tutor response.' };
  }
}
