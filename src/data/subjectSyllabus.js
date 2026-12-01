const chapter = (id, number, title, status, duration, size, summary, keyPoints) => ({
  id, number, title, status, duration, size, summary, keyPoints,
});

const catalogEntry = (subject, teacher, headerGradient, nextTopic, linkedLabIds, classes) => ({
  subject, teacher, headerGradient, nextTopic, linkedLabIds, classes,
});

const commonKeyPoints = {
  fractions: ['Compare fractions using common denominators.', 'Represent rational numbers on a number line.', 'Use fractions in sharing and measurement problems.'],
  force: ['Forces can change motion or shape.', 'Pressure depends on force and area.', 'Friction acts opposite to motion.'],
  light: ['Light travels in straight lines.', 'Reflection follows equal angles of incidence and reflection.', 'Lenses bend light to form images.'],
  plants: ['Plants make food through photosynthesis.', 'Roots absorb water and minerals.', 'Seeds germinate when conditions are suitable.'],
};

const syllabus = (chapters) => chapters;

export const SUBJECT_SYLLABUS_CATALOG = {
  Mathematics: {
    5: catalogEntry('Mathematics', 'Sri Ramesh Bhat', 'linear-gradient(135deg, #2563eb, #7c3aed)', 'Fractions and Decimals', ['lab-optics', 'lab-pendulum'], syllabus([
      chapter('math5-ch1', 1, 'The Fish Tale', 'completed', '4 lessons', '2.4 MB', 'Use large numbers and estimation to solve everyday measurement problems.', ['Read and compare large numbers.', 'Estimate lengths and quantities.', 'Solve simple travel and distance problems.']),
      chapter('math5-ch2', 2, 'Shapes and Angles', 'in_progress', '5 lessons', '3.1 MB', 'Explore turns, angles, and familiar shapes through maps and classroom objects.', ['Identify right, acute, and obtuse angles.', 'Measure turns and compare angles.', 'Recognise properties of common shapes.']),
      chapter('math5-ch3', 3, 'Parts and Wholes', 'upcoming', '4 lessons', '2.6 MB', 'Connect equal parts, fractions, and sharing in practical situations.', commonKeyPoints.fractions),
    ])),
    8: catalogEntry('Mathematics', 'Meera Iyer', 'linear-gradient(135deg, #2563eb, #06b6d4)', 'Linear Equations in One Variable', ['lab-optics', 'lab-pendulum'], syllabus([
      chapter('math8-ch1', 1, 'Rational Numbers', 'completed', '5 lessons', '3.0 MB', 'Extend number operations to positive and negative rational numbers.', ['Represent rational numbers on a number line.', 'Find equivalent rational numbers.', 'Apply the properties of operations.']),
      chapter('math8-ch2', 2, 'Fractions: Comparing and Ordering', 'in_progress', '4 lessons', '3.2 MB', 'Compare unlike fractions with common denominators and number lines.', commonKeyPoints.fractions),
      chapter('math8-ch3', 3, 'Linear Equations in One Variable', 'upcoming', '5 lessons', '3.4 MB', 'Translate simple situations into equations and solve them step by step.', ['Form an equation from a word problem.', 'Solve using inverse operations.', 'Check a solution by substitution.']),
      chapter('math8-ch4', 4, 'Understanding Quadrilaterals', 'upcoming', '4 lessons', '2.8 MB', 'Classify polygons and investigate angle sums in quadrilaterals.', ['Classify polygons by sides.', 'Use the angle sum property.', 'Identify special quadrilaterals.']),
    ])),
  },
  Science: {
    8: catalogEntry('Science', 'Meera Iyer', 'linear-gradient(135deg, #059669, #0ea5e9)', 'Force, Pressure and Friction', ['lab-ph', 'lab-ohm', 'lab-optics', 'lab-microscope', 'lab-displacement', 'lab-pendulum', 'lab-electromagnet', 'lab-photosynthesis'], syllabus([
      chapter('sci8-ch1', 1, 'Crop Production and Management', 'completed', '4 lessons', '2.9 MB', 'Learn how crops are prepared, grown, protected, and stored.', ['Prepare soil before sowing.', 'Choose seeds and irrigation methods.', 'Harvest and store crops safely.']),
      chapter('sci8-ch2', 2, 'Microorganisms: Friend and Foe', 'completed', '5 lessons', '3.2 MB', 'Discover useful and harmful microorganisms in food, health, and farming.', ['Microbes help make curd and medicines.', 'Some microorganisms cause disease.', 'Food preservation slows microbial growth.']),
      chapter('sci8-ch3', 3, 'Force, Pressure and Friction', 'in_progress', '5 lessons', '3.5 MB', 'Investigate pushes, pulls, pressure, and friction in familiar settings.', commonKeyPoints.force),
      chapter('sci8-ch4', 4, 'Light', 'upcoming', '4 lessons', '3.0 MB', 'Study reflection, image formation, and the behaviour of light.', commonKeyPoints.light),
      chapter('sci8-ch5', 5, 'Sound', 'upcoming', '4 lessons', '2.7 MB', 'Relate vibrations to sound and explore how sound travels.', ['Sound is produced by vibrating objects.', 'Sound needs a medium to travel.', 'Pitch depends on frequency.']),
    ])),
  },
  Chemistry: {
    10: catalogEntry('Chemistry', 'Meera Iyer', 'linear-gradient(135deg, #059669, #0ea5e9)', 'Acids, Bases and Salts', ['lab-ph', 'lab-ohm'], syllabus([
      chapter('chem10-ch1', 1, 'Chemical Reactions and Equations', 'completed', '5 lessons', '3.2 MB', 'Describe chemical changes using word equations and balanced symbols.', ['Recognise signs of a chemical reaction.', 'Write and balance chemical equations.', 'Classify common reaction types.']),
      chapter('chem10-ch2', 2, 'Acids, Bases and Salts', 'in_progress', '5 lessons', '3.5 MB', 'Compare acids and bases and investigate indicators, neutralisation, and salts.', ['Use indicators to identify acids and bases.', 'Explain neutralisation.', 'Connect pH to everyday substances.']),
      chapter('chem10-ch3', 3, 'Metals and Non-metals', 'upcoming', '5 lessons', '3.4 MB', 'Compare physical and chemical properties of metals and non-metals.', ['Relate properties to uses.', 'Describe reactions with oxygen and water.', 'Understand corrosion and prevention.']),
    ])),
  },
  Physics: {
    10: catalogEntry('Physics', 'Meera Iyer', 'linear-gradient(135deg, #059669, #0ea5e9)', 'Light: Reflection and Refraction', ['lab-ohm', 'lab-optics', 'lab-displacement', 'lab-pendulum', 'lab-electromagnet'], syllabus([
      chapter('phys10-ch1', 1, 'Light: Reflection and Refraction', 'in_progress', '5 lessons', '3.5 MB', 'Trace light rays and relate image formation to mirrors and lenses.', commonKeyPoints.light),
      chapter('phys10-ch2', 2, 'Human Eye and the Colourful World', 'upcoming', '4 lessons', '3.0 MB', 'Explore vision, common defects, and the dispersion of light.', ['Describe the parts of the human eye.', 'Explain common vision defects.', 'Relate dispersion to natural phenomena.']),
      chapter('phys10-ch3', 3, 'Electricity', 'upcoming', '5 lessons', '3.6 MB', 'Connect current, potential difference, and resistance in circuits.', ['Apply Ohm’s law.', 'Calculate equivalent resistance.', 'Relate electrical power to energy use.']),
    ])),
  },
  Biology: {
    9: catalogEntry('Biology', 'Meera Iyer', 'linear-gradient(135deg, #16a34a, #84cc16)', 'The Fundamental Unit of Life', ['lab-microscope', 'lab-photosynthesis'], syllabus([
      chapter('bio9-ch1', 1, 'The Fundamental Unit of Life', 'in_progress', '5 lessons', '3.3 MB', 'Observe cells and connect their structures to essential life processes.', ['Identify cell membrane, cytoplasm, and nucleus.', 'Compare plant and animal cells.', 'Explain osmosis and diffusion.']),
      chapter('bio9-ch2', 2, 'Tissues', 'upcoming', '5 lessons', '3.4 MB', 'Learn how groups of cells form tissues with specialised functions.', ['Distinguish plant and animal tissues.', 'Relate structure to function.', 'Identify major tissue types.']),
      chapter('bio9-ch3', 3, 'Why Do We Fall Ill?', 'upcoming', '4 lessons', '2.8 MB', 'Understand health, disease, prevention, and the spread of infection.', ['Separate acute and chronic disease.', 'Describe infectious disease spread.', 'Explain prevention and public health.']),
    ])),
  },
  'EVS (Science)': {
    5: catalogEntry('EVS (Science)', 'Meera Iyer', 'linear-gradient(135deg, #16a34a, #84cc16)', 'Water and Our Lives', ['lab-photosynthesis', 'lab-microscope'], syllabus([
      chapter('evs5-ch1', 1, 'Super Senses', 'completed', '3 lessons', '1.8 MB', 'Explore how people and animals use their senses to understand surroundings.', ['Senses help us notice changes.', 'Animals use senses in different ways.', 'Careful observation supports learning.']),
      chapter('evs5-ch5', 5, 'Seeds and Seeds', 'in_progress', '4 lessons', '2.1 MB', 'Observe seed parts, germination, and the many ways seeds travel.', commonKeyPoints.plants),
      chapter('evs5-ch6', 6, 'Every Drop Counts', 'upcoming', '4 lessons', '2.5 MB', 'Understand water sources, conservation, and local water storage.', ['Water is a shared resource.', 'Rainwater can be collected and stored.', 'Small conservation habits reduce waste.']),
      chapter('evs5-ch20', 20, 'Whose Forests?', 'upcoming', '4 lessons', '2.6 MB', 'Learn how forests support communities, wildlife, and the environment.', ['Forests provide food and materials.', 'Many communities depend on forests.', 'Protecting habitats supports biodiversity.']),
    ])),
  },
  'Social Science': {
    8: catalogEntry('Social Science', 'Sri Chennappa M.', 'linear-gradient(135deg, #d97706, #dc2626)', 'The Indian Constitution', ['lab-displacement'], syllabus([
      chapter('sst8-ch1', 1, 'How, When and Where', 'completed', '3 lessons', '2.2 MB', 'Explore how historians use dates, records, and sources to study the past.', ['Different sources tell different stories.', 'Dates help organise historical events.', 'Archives preserve records.']),
      chapter('sst8-ch2', 2, 'From Trade to Territory', 'in_progress', '5 lessons', '3.1 MB', 'Trace how a trading company expanded its power across India.', ['Trade created new political influence.', 'The Company used alliances and conflict.', 'Colonial rule changed administration.']),
      chapter('sst8-ch3', 3, 'The Indian Constitution', 'upcoming', '4 lessons', '2.8 MB', 'Understand the values, rights, and institutions set out in the Constitution.', ['The Constitution sets shared rules.', 'Fundamental rights protect citizens.', 'Democracy includes representation and equality.']),
      chapter('sst8-ch4', 4, 'Agriculture', 'upcoming', '4 lessons', '2.7 MB', 'Compare farming systems, crops, and the factors that shape agriculture.', ['Climate and soil influence crops.', 'Farming varies across regions.', 'Agriculture supports livelihoods.']),
    ])),
  },
  English: {
    5: catalogEntry('English', 'Smt. Anitha Kumar', 'linear-gradient(135deg, #7c3aed, #db2777)', 'Stories and Comprehension', [], syllabus([
      chapter('eng5-ch1', 1, 'Ice-cream Man', 'completed', '3 lessons', '1.7 MB', 'Read a poem and notice how sounds and images bring a busy street to life.', ['Notice rhyme and rhythm.', 'Use descriptive words to form images.', 'Read aloud with expression.']),
      chapter('eng5-ch2', 2, 'Wonderful Waste!', 'in_progress', '4 lessons', '2.2 MB', 'Read a story about creativity, reuse, and making something useful from leftovers.', ['Identify the story setting and characters.', 'Infer meaning from context.', 'Retell events in sequence.']),
      chapter('eng5-ch3', 3, 'Flying Together', 'upcoming', '4 lessons', '2.4 MB', 'Build reading fluency and vocabulary with a story about cooperation.', ['Find the main idea.', 'Use clues to understand new words.', 'Explain how characters solve a problem.']),
    ])),
    8: catalogEntry('English', 'Smt. Anitha Kumar', 'linear-gradient(135deg, #7c3aed, #db2777)', 'Comprehension and Grammar', [], syllabus([
      chapter('eng8-ch1', 1, 'The Best Christmas Present in the World', 'completed', '4 lessons', '2.5 MB', 'Read a story about a letter, memory, and a moment of kindness during wartime.', ['Use context to infer meaning.', 'Identify narrative point of view.', 'Support an interpretation with details.']),
      chapter('eng8-ch2', 2, 'The Tsunami', 'in_progress', '4 lessons', '2.7 MB', 'Read accounts of the tsunami and examine how people responded to danger.', ['Compare details across accounts.', 'Recognise cause and effect.', 'Summarise key events accurately.']),
      chapter('eng8-ch3', 3, 'Glimpses of the Past', 'upcoming', '4 lessons', '2.8 MB', 'Connect visual storytelling with key events from India’s past.', ['Read captions and illustrations together.', 'Sequence historical events.', 'Distinguish fact from interpretation.']),
    ])),
  },
  Hindi: {
    5: catalogEntry('Hindi', 'Smt. Pushpa Devi', 'linear-gradient(135deg, #ea580c, #eab308)', 'कविता और शब्द भंडार', [], syllabus([
      chapter('hin5-ch1', 1, 'राख की रस्सी', 'completed', '3 पाठ', '1.8 MB', 'लोककथा के माध्यम से कल्पना, बुद्धिमानी और भाषा का आनंद लें।', ['कहानी के मुख्य पात्र पहचानें।', 'घटनाओं को सही क्रम में रखें।', 'नए शब्दों का वाक्यों में प्रयोग करें।']),
      chapter('hin5-ch2', 2, 'फसलों के त्योहार', 'in_progress', '4 पाठ', '2.1 MB', 'भारत के अलग-अलग क्षेत्रों के फसल त्योहारों और परंपराओं को जानें।', ['त्योहारों का खेती से संबंध समझें।', 'वर्णनात्मक शब्द पहचानें।', 'अपने क्षेत्र की परंपराएँ साझा करें।']),
      chapter('hin5-ch3', 3, 'खिलौनेवाला', 'upcoming', '3 पाठ', '1.7 MB', 'कविता पढ़ें और लय, तुक तथा भाव पर ध्यान दें।', ['कविता को सही लय में पढ़ें।', 'तुक वाले शब्द खोजें।', 'कविता का भाव अपने शब्दों में बताएँ।']),
    ])),
  },
  'Hindi / Kannada': {
    8: catalogEntry('Hindi / Kannada', 'Smt. Pushpa Devi', 'linear-gradient(135deg, #ea580c, #eab308)', 'कविता और व्याकरण', [], syllabus([
      chapter('hin8-ch1', 1, 'ध्वनि', 'completed', '3 पाठ', '1.9 MB', 'कविता में प्रकृति की ध्वनियों और लय का अनुभव करें।', ['कविता का भाव समझें।', 'ध्वनि और लय पहचानें।', 'कठिन शब्दों के अर्थ जानें।']),
      chapter('hin8-ch2', 2, 'लाख की चूड़ियाँ', 'in_progress', '4 पाठ', '2.3 MB', 'कहानी के पात्रों और उनके काम के प्रति सम्मान को समझें।', ['मुख्य घटनाओं का सार लिखें।', 'संवादों से पात्रों के स्वभाव को समझें।', 'कहानी के संदेश पर चर्चा करें।']),
      chapter('hin8-ch3', 3, 'बस की यात्रा', 'upcoming', '3 पाठ', '2.0 MB', 'हास्यपूर्ण यात्रा-वर्णन पढ़ें और भाषा की शैली पहचानें।', ['हास्य उत्पन्न करने वाले प्रसंग खोजें।', 'वर्णन के क्रम को समझें।', 'अपनी यात्रा का छोटा वर्णन लिखें।']),
    ])),
  },
};

const classNumber = (className) => Number(String(className || '').match(/\d+/)?.[0]);

export const getSyllabusForSubject = (subject, className, chapterStatusOverrides = {}) => {
  const entry = SUBJECT_SYLLABUS_CATALOG[subject]
    || (subject === 'EVS' ? SUBJECT_SYLLABUS_CATALOG['EVS (Science)'] : null)
    || (subject === 'Hindi' && classNumber(className) >= 8 ? SUBJECT_SYLLABUS_CATALOG['Hindi / Kannada'] : null);
  if (!entry) return null;
  const classEntry = entry[classNumber(className)] || entry[8] || entry[5];
  const chapters = classEntry?.classes || [];
  if (!classEntry || !chapters.length) return null;
  const namedOverrides = chapterStatusOverrides?.[subject];
  return {
    subject: classEntry.subject,
    teacher: classEntry.teacher,
    headerGradient: classEntry.headerGradient,
    nextTopic: classEntry.nextTopic,
    linkedLabIds: [...(classEntry.linkedLabIds || [])],
    chapters: chapters.map((item) => ({
      ...item,
      keyPoints: [...item.keyPoints],
      status: namedOverrides?.[item.id]
        || Object.values(chapterStatusOverrides || {}).find((value) => value && typeof value === 'object' && value[item.id])?.[item.id]
        || chapterStatusOverrides?.[item.id]
        || item.status,
    })),
  };
};
