/**
 * Age-appropriate character dialogues per-page, per-grade (1–5).
 *
 * Grade groups:
 *  Grade 1 – Very simple words, short sentences, playful.
 *  Grade 2 – Simple sentences, warm encouragement.
 *  Grade 3 – Medium complexity, curious tone.
 *  Grade 4 – More detail, motivational.
 *  Grade 5 – Near-adult vocabulary, design-thinking terms introduced.
 */

const DIALOGUES = {
  login_left: {
    1: "Hi friend! Let's play and learn!",
    2: "Hello hero! Ready to have fun?",
    3: "Welcome, thinker! Let's explore!",
    4: "Hey there, problem solver! Let's go!",
    5: "Ready to think like a designer?",
  },
  login_right: {
    1: "Let's go on a fun adventure!",
    2: "Your adventure starts NOW!",
    3: "Great ideas are waiting for you!",
    4: "Amazing challenges await you!",
    5: "Innovation begins with one brave step!",
  },
  dashboard: {
    1: "Pick a card to play!",
    2: "Choose your next fun step!",
    3: "Pick your next adventure step!",
    4: "Choose your next challenge!",
    5: "Select your next design thinking step!",
  },
  challenge: {
    1: "What do you want to fix? Tell us!",
    2: "What big problem did you spot?",
    3: "What challenge do you want to solve?",
    4: "Identify the problem you really care about!",
    5: "Define your design challenge clearly!",
  },
  empathize: {
    1: "Let's find out how people feel!",
    2: "Think about what people around you need!",
    3: "Listen and try to understand others!",
    4: "Put yourself in someone else's shoes!",
    5: "Deep empathy means truly understanding others!",
  },
  findUser: {
    1: "Who needs your help? Find them!",
    2: "Who is the friend you want to help?",
    3: "Who is the person with this problem?",
    4: "Who is your target user? Think carefully!",
    5: "Define your user — who is experiencing this?",
  },
  feelings: {
    1: "How do they feel? Sad or happy?",
    2: "Show their happy and sad feelings!",
    3: "Think about all the feelings they might have!",
    4: "Explore the different emotions of your user!",
    5: "Map the full emotional journey of your user!",
  },
  ideate: {
    1: "Think of LOTS of fun ideas!",
    2: "Any idea is a GREAT idea! Go wild!",
    3: "Brainstorm — the more ideas, the better!",
    4: "Think big! No idea is too wild here!",
    5: "Divergent thinking: go for quantity first!",
  },
  validate: {
    1: "Which idea do you like the best?",
    2: "Pick the idea that helps the most!",
    3: "Test your ideas — which one works best?",
    4: "Score your ideas fairly and honestly!",
    5: "Validate using evidence and user feedback!",
  },
  bestIdea: {
    1: "You found your BEST idea! YAY!",
    2: "Your winning idea is SO amazing!",
    3: "Great work! Present your best solution!",
    4: "You've chosen your strongest solution!",
    5: "Prototype and pitch your winning idea!",
  },
};

/**
 * Returns a grade-appropriate dialogue for a given page.
 * @param {string} page  - key from DIALOGUES (e.g. 'challenge')
 * @param {number|string} grade - 1..5
 * @returns {string}
 */
export const getDialogue = (page, grade) => {
  const g = Math.min(Math.max(parseInt(grade) || 3, 1), 5);
  return DIALOGUES[page]?.[g] ?? DIALOGUES[page]?.[3] ?? '';
};
