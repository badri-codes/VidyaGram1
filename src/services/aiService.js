// VidyaGram - AI Assistant Service (VidyaMitra for Students & GuruSahayak for Teachers)
// Created by Team AROHA

export const STUDENT_QUICK_PROMPTS = [
  { label: "💡 Explain Ohm's Law simply", prompt: "Can you explain Ohm's Law with a simple real-life analogy like water flowing in a pipe?" },
  { label: "🌱 How does photosynthesis work?", prompt: "Explain the process of photosynthesis step-by-step for Class 9 Biology." },
  { label: "📐 Solve quadratic equation step-by-step", prompt: "How do I solve 2x² + 5x - 3 = 0 step by step? Don't just give the answer, explain the logic." },
  { label: "💧 Why does water boil at 100°C?", prompt: "Why does water boil at 100 degrees Celsius and what happens to the molecules?" },
  { label: "🏛️ Mughal Empire administration summary", prompt: "Summarize the key features of Akbar's Mansabdari administrative system in simple bullet points." }
];

export const TEACHER_QUICK_PROMPTS = [
  { label: "📋 Draft 45-min Lesson Plan", type: "lesson_plan", prompt: "Draft a 45-minute lesson plan for Class 9 Science on 'Structure of the Atom' with 5E model (Engage, Explore, Explain, Elaborate, Evaluate)." },
  { label: "❓ Generate 5 Class 10 MCQs", type: "mcq_gen", prompt: "Generate 5 multiple-choice questions on Light Reflection and Refraction with 4 options, correct answer, and explanation." },
  { label: "📝 Create Fill-in-the-Blanks", type: "blanks_gen", prompt: "Create a 5-question fill-in-the-blanks worksheet with answer key for Class 8 Photosynthesis & Plant Nutrition." },
  { label: "🍎 Everyday Analogy for Electric Voltage", type: "analogy", prompt: "Provide 3 simple everyday analogies to explain electrical potential difference (voltage) to rural school students." },
  { label: "📄 1-Page Revision Notes (Class 10)", type: "revision", prompt: "Draft concise bulleted revision notes for Class 10 Periodic Classification of Elements." }
];

// Offline & Rule-based Knowledge Engine
export function generateStudentAIResponse(query, context = { grade: 9, language: 'en' }) {
  const q = query.toLowerCase().trim();
  const lang = context.language || 'en';

  if (q.includes("ohm") || q.includes("resistance") || q.includes("current") || q.includes("voltage")) {
    return {
      text: lang === 'kn' ? 
        `ನಮಸ್ಕಾರ! ಓಮ್‌ನ ನಿಯಮವನ್ನು (Ohm's Law) ಸುಲಭವಾಗಿ ಅರ್ಥಮಾಡಿಕೊಳ್ಳೋಣ:\n\n೧. **ನೀರಿನ ಪೈಪ್ ಉದಾಹರಣೆ:** ನೀರು ಹರಿಯುವ ಪೈಪ್ ಅನ್ನು ಕಲ್ಪಿಸಿಕೊಳ್ಳಿ. ನೀರಿನ ಒತ್ತಡವೇ ವೋಲ್ಟೇಜ್ (V), ನೀರಿನ ಹರಿವೇ ಕರೆಂಟ್ (I), ಮತ್ತು ಪೈಪ್‌ನ ಕಿರಿದಾದ ತಡೆಗೋಡೆಯೇ ರೋಧ ಅಥವಾ ರೆಸಿಸ್ಟೆನ್ಸ್ (R).\n೨. **ಸೂತ್ರ:** V = I × R (ವೋಲ್ಟೇಜ್ = ಕರೆಂಟ್ × ರೋಧ)\n೩. **ತೀರ್ಮಾನ:** ವೋಲ್ಟೇಜ್ ಹೆಚ್ಚಾದಾಗ ಕರೆಂಟ್ ಹೆಚ್ಚುತ್ತದೆ; ರೋಧ ಹೆಚ್ಚಾದಾಗ ಕರೆಂಟ್ ಕಡಿಮೆಯಾಗುತ್ತದೆ.\n\nನಿಮ್ಮ ಮುಂದಿನ ಹಂತ: ನಮಗೆ V = 12V ಮತ್ತು R = 4Ω ಇದ್ದರೆ, ಕರೆಂಟ್ (I) ಎಷ್ಟಿರುತ್ತದೆ? ಲೆಕ್ಕ ಹಾಕಲು ಪ್ರಯತ್ನಿಸಿ!` :
        lang === 'hi' ?
        `नमस्ते! आइए ओम का नियम (Ohm's Law) सरल उदाहरण से समझें:\n\n1. **पानी के पाइप का उदाहरण:** पानी की टंकी से पाइप में पानी बहने की कल्पना करें। पानी का दबाव = वोल्टेज (V), पानी के बहाव की गति = करंट (I), और पाइप में रुकावट = प्रतिरोध (R)।\n2. **मूल सूत्र:** V = I × R (Voltage = Current × Resistance)\n3. **महत्वपूर्ण निष्कर्ष:** अगर वोल्टेज बढ़ेगा तो करंट भी बढ़ेगा; लेकिन अगर प्रतिरोध (Resistance) बढ़ेगा तो करंट घट जाएगा।\n\nअब आप बताइए: यदि V = 12V और R = 4Ω है, तो करंट (I) कितना होना चाहिए?` :
        `Hello! Let's understand Ohm's Law step-by-step using a friendly real-life analogy:\n\n1. **Water Pipe Analogy:** Imagine water flowing through a garden pipe:\n   - **Voltage (V):** The water pump pushing the water (electrical pressure in Volts).\n   - **Current (I):** The flow rate of water droplets passing per second (in Amperes).\n   - **Resistance (R):** A narrow valve or kink in the pipe resisting the flow (in Ohms, Ω).\n\n2. **The Golden Formula:**\n   $$\\mathbf{V = I \\times R}$$\n\n3. **Step-by-step Insight:**\n   - If you double the push (Voltage), the flow (Current) doubles.\n   - If you increase the blockage (Resistance), the flow slows down.\n\n💡 **Your turn to try:** If a battery provides $V = 12\\text{ V}$ and a lamp has resistance $R = 4\\ \\Omega$, what is the current $I$ flowing through the circuit? (Hint: $I = V / R$).`,
      suggestedQuestions: [
        "What is the SI unit of resistance?",
        "How do resistors connect in series vs parallel?",
        "Can we test this in the Virtual Lab?"
      ],
      aiBadge: "VidyaMitra Socratic Mode"
    };
  }

  if (q.includes("photo") || q.includes("leaf") || q.includes("plant") || q.includes("chlorophyll")) {
    return {
      text: lang === 'hi' ?
        `प्रकाश संश्लेषण (Photosynthesis) पौधों का भोजन बनाने का जादुई तरीका है!\n\n1. **सामग्री:** सूर्य का प्रकाश + जल (H₂O) + कार्बन डाइऑक्साइड (CO₂) + क्लोरोफिल (हरा वर्णक)।\n2. **रासायनिक क्रिया:** 6CO₂ + 6H₂O + सूर्यप्रकाश → C₆H₁₂O₆ (ग्लूकोज) + 6O₂ (ऑक्सीजन)।\n3. **मुख्य बात:** पौधे हमारे लिए प्राणवायु (ऑक्सीजन) छोड़ते हैं और सौर ऊर्जा को रासायनिक ऊर्जा में बदलते हैं!` :
        `Great question! Photosynthesis is literally **"making food using light"** (Photo = Light, Synthesis = Putting together):\n\n1. **The 4 Essential Ingredients:**\n   - **Sunlight:** Trapped by the green pigment **Chlorophyll** in the chloroplasts.\n   - **Water ($H_2O$):** Absorbed from the soil by roots via xylem.\n   - **Carbon Dioxide ($CO_2$):** Taken from air through microscopic pores called **Stomata** on leaves.\n   - **Enzymes:** Biological catalysts assisting the reaction.\n\n2. **The Reaction Equation:**\n   $$6CO_2 + 6H_2O + \\text{Sunlight} \\longrightarrow C_6H_{12}O_6 \\text{ (Glucose)} + 6O_2 \\uparrow$$\n\n3. **Why it matters to us:**\n   Plants store the glucose as starch for energy, and release the oxygen gas that we breathe!\n\n🌿 **Curious Check:** What would happen to the rate of photosynthesis if we place a plant in green light? (Check our Virtual Lab to see!)`,
      suggestedQuestions: [
        "What is the role of stomata in leaves?",
        "Why are leaves green and not blue?",
        "Can photosynthesis happen at night?"
      ],
      aiBadge: "VidyaMitra Socratic Mode"
    };
  }

  if (q.includes("quadratic") || q.includes("solve") || q.includes("equation") || q.includes("math")) {
    return {
      text: `Let's solve quadratic equations methodically without skipping steps!\n\nStandard Form: $\\mathbf{ax^2 + bx + c = 0}$\n\nFor the equation: $2x^2 + 5x - 3 = 0$\n\n**Step 1: Identify coefficients**\n$a = 2$, $b = 5$, $c = -3$\n\n**Step 2: Factorization / Splitting the middle term**\nWe need two numbers that multiply to $a \\times c = 2 \\times (-3) = -6$, and add up to $b = 5$.\n- The numbers are **$+6$** and **$-1$** ($6 \\times -1 = -6$ and $6 + (-1) = 5$).\n\n**Step 3: Split the middle term**\n$2x^2 + 6x - 1x - 3 = 0$\n\n**Step 4: Factor by grouping**\n$2x(x + 3) - 1(x + 3) = 0$\n$(2x - 1)(x + 3) = 0$\n\n**Step 5: Find the roots**\nEither $2x - 1 = 0 \\implies x = 1/2$\nOr $x + 3 = 0 \\implies x = -3$\n\nRoots are: $\\{1/2, -3\\}$. Do you want to try verifying by plugging $x = -3$ back in?`,
      suggestedQuestions: [
        "How do I use the quadratic formula directly?",
        "What does the discriminant (b² - 4ac) tell us?",
        "Can a quadratic equation have no real roots?"
      ],
      aiBadge: "VidyaMitra Socratic Mode"
    };
  }

  // General fallback
  return {
    text: `I am **VidyaMitra**, your digital learning companion! I am here to guide your thinking step-by-step.\n\nRegarding your question: *"${query}"*:\n\n1. **Core Concept:** Let's break this topic down into fundamental principles first. What grade or textbook chapter is this from?\n2. **Connecting to Prior Knowledge:** Think about what you already know about this topic from your daily observations.\n3. **Guided Next Step:** Tell me which part feels confusing or what specific calculation or definition you'd like us to explore together!\n\n*(Note: I am designed to assist and explain concepts. Always review with your class teacher Smt. Savitha Sharma for syllabus-specific evaluation!)*`,
    suggestedQuestions: [
      "Can you give me an everyday example?",
      "Can you summarize this into 3 revision points?",
      "What kind of question can come in the exam from this?"
    ],
    aiBadge: "VidyaMitra Socratic Mode"
  };
}

export function generateTeacherAIResponse(query, type = "lesson_plan") {
  const q = query.toLowerCase();

  if (type === "lesson_plan" || q.includes("lesson plan")) {
    return {
      title: "Class 9 Science: Structure of the Atom (45-Minute Lesson Plan)",
      targetGrade: "Class 9",
      subject: "Science / Physics",
      duration: "45 Minutes",
      pedagogy: "5E Model (NCERT Aligned)",
      objectives: [
        "Recall Dalton's atomic postulates and explain why subatomic particles were discovered.",
        "Differentiate between Thomson's Plum Pudding model and Rutherford's Gold Foil experiment.",
        "Diagram Bohr's planetary model showing energy shells (K, L, M, N)."
      ],
      phases: [
        { phase: "1. Engage (5 min)", activity: "Rub a plastic ruler on hair and pick up bits of paper. Ask: 'Where does electric charge come from if atoms are indivisible?'" },
        { phase: "2. Explore (10 min)", activity: "Students interact with the VidyaGram Virtual Lab or textbook diagrams of Rutherford's alpha particle scattering." },
        { phase: "3. Explain (15 min)", activity: "Teacher explains the nucleus, proton (+), electron (-), and neutron (0). Draw Bohr's shell representation." },
        { phase: "4. Elaborate (10 min)", activity: "Group worksheet: Calculate protons, neutrons, and electrons for Carbon-12 and Sodium-23." },
        { phase: "5. Evaluate (5 min)", activity: "Quick 3-question formative exit ticket on blackboard." }
      ],
      homework: "Draw Bohr's model of Sodium ($Na, Z=11$) and Magnesium ($Mg, Z=12$) in science notebook.",
      disclaimer: "Review and adapt timings to match your school bell schedule and classroom size."
    };
  }

  if (type === "mcq_gen" || q.includes("mcq") || q.includes("question")) {
    return {
      title: "Class 10 Science: Light Reflection & Refraction (5 MCQs)",
      questions: [
        {
          id: 1,
          question: "An object is placed at the center of curvature (C) of a concave mirror. Where is the image formed?",
          options: ["At infinity", "At principal focus (F)", "At center of curvature (C)", "Between F and P"],
          answer: "At center of curvature (C)",
          explanation: "When an object is placed at C of a concave mirror, a real, inverted image of the exact same size is formed at C."
        },
        {
          id: 2,
          question: "What is the SI unit of power of a lens?",
          options: ["Watt", "Diopter (D)", "Meter", "Candela"],
          answer: "Diopter (D)",
          explanation: "Power of lens $P = 1/f$ (where focal length $f$ is in meters). The SI unit is Diopter ($m^{-1}$)."
        },
        {
          id: 3,
          question: "The refractive index of water is 1.33. What does this indicate about the speed of light in water?",
          options: [
            "Speed of light in water is greater than in vacuum",
            "Speed of light in water is 1.33 times slower than in vacuum",
            "Speed of light is zero in water",
            "Light changes frequency in water"
          ],
          answer: "Speed of light in water is 1.33 times slower than in vacuum",
          explanation: "$n = c / v$, so velocity $v = c / 1.33$."
        },
        {
          id: 4,
          question: "Which mirror is used as a rear-view mirror in automobiles?",
          options: ["Plane mirror", "Concave mirror", "Convex mirror", "Parabolic mirror"],
          answer: "Convex mirror",
          explanation: "Convex mirrors always provide an erect, diminished image and have a wider field of view."
        },
        {
          id: 5,
          question: "If the focal length of a spherical mirror is +20 cm, the mirror is:",
          options: ["Concave", "Convex", "Plane", "Cylindrical"],
          answer: "Convex",
          explanation: "According to the Cartesian sign convention, convex mirrors have positive focal lengths."
        }
      ],
      disclaimer: "You can copy or directly push these questions into the VidyaGram Quiz Builder."
    };
  }

  // Analogy or explanation
  return {
    title: "Teaching Support: Simplified Analogies & Concept Breakdown",
    query: query,
    analogies: [
      {
        concept: "Electric Potential Difference (Voltage)",
        analogy: "Water Tank on a Roof: The higher the water tank sits on the rooftop, the greater the gravitational pressure pushing water through the ground-floor tap. Similarly, voltage is electrical push!"
      },
      {
        concept: "Electrical Resistance",
        analogy: "Crowded Village Market: Walking down an empty road is fast (low resistance). Walking through a crowded village festival market requires squeezing and maneuvering, slowing you down (high resistance) and generating warmth/friction!"
      },
      {
        concept: "Electric Current",
        analogy: "A Moving Train of Marbles: A copper wire is completely packed with loose marbles (free electrons). The moment you push one marble at one end, a marble instantly pops out at the other end!"
      }
    ],
    teachingTips: [
      "Use chalk-and-board sketches alongside these analogies.",
      "Ask two students to model the electrons and resistance in a fun kinesthetic walk."
    ],
    disclaimer: "Always contextualize analogies with your regional local dialect for maximum student retention."
  };
}
