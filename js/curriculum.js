/*
  StillBekoming starter curriculum.
  This is only the seed. Everything here is copied into your own data the first
  time the app runs, and from then on you can edit, add or retire anything from
  inside the app. Sources are named at the framework / organization level so
  they can be looked up and re-checked as guidance changes.
*/
window.SB_SEED = {
  // Bump this when starter content changes. Devices update starter records
  // that haven't been edited, and never touch anything you changed.
  version: 4,
  topics: [
    { id: "literacy", name: "Word Garden", label: "Reading, writing & spelling", icon: "🌱", color: "#6FA35B" },
    { id: "math", name: "Number Lab", label: "Math & numbers", icon: "🔢", color: "#E8913A" },
    { id: "languages", name: "World Words", label: "Languages", icon: "🌍", color: "#3F8F7A" },
    { id: "science", name: "Tinker & Wonder", label: "Science & engineering", icon: "🔬", color: "#3D7DB8" },
    { id: "tech", name: "Code Club", label: "Technology & coding", icon: "💻", color: "#6C63FF" },
    { id: "social", name: "Our People & Places", label: "Culture, history & community", icon: "🗺️", color: "#C2553D" },
    { id: "money", name: "Money Tree", label: "Money & finances", icon: "🪙", color: "#C9971C" },
    { id: "feelings", name: "Big Feelings", label: "Emotions & psychological flexibility", icon: "💛", color: "#D9A21B" },
    { id: "body", name: "Strong Bodies", label: "Movement, food, sleep & health", icon: "💪", color: "#2A9D8F" },
    { id: "mybody", name: "My Body", label: "Body safety & sex education", icon: "🛡️", color: "#B56576" },
    { id: "home", name: "Home Crew", label: "Cleaning, cooking & life skills", icon: "🏠", color: "#E76F51" },
    { id: "us", name: "Us", label: "Family, siblings & friendships", icon: "🤝", color: "#E0607E" },
    { id: "make", name: "Make Studio", label: "Art, music, stories & making", icon: "🎨", color: "#9D4EDD" },
    { id: "values", name: "Who We Are", label: "Values & character", icon: "🌟", color: "#457B9D" }
  ],

  ageBands: [
    { id: "2-3", label: "Ages 2–3", min: 2, max: 3.99 },
    { id: "4-5", label: "Ages 4–5", min: 4, max: 5.99 },
    { id: "6-8", label: "Ages 6–8", min: 6, max: 8.99 },
    { id: "9-12", label: "Ages 9–12", min: 9, max: 12.99 },
    { id: "13-18", label: "Teens", min: 13, max: 18.99 }
  ],

  formats: ["Game", "Hands-on", "Book", "Book we made", "Song", "Video", "Show we made", "Coloring", "Outing", "Conversation", "Routine", "Chore", "Binder page", "Screen play"],

  waysIn: ["Seeing", "Hearing", "Moving", "Building", "Talking", "Pretend play", "Music", "Drawing"],

  milestones: [
    // Word Garden
    { id: "m-lit-1", topicId: "literacy", band: "2-3", text: "Points to pictures in a book when you name them", source: "CDC Learn the Signs. Act Early. (2022)" },
    { id: "m-lit-2", topicId: "literacy", band: "2-3", text: "Says two-word phrases, then short sentences", source: "CDC Learn the Signs. Act Early. (2022)" },
    { id: "m-lit-3", topicId: "literacy", band: "2-3", text: "Turns book pages and pretends to read", source: "Head Start ELOF" },
    { id: "m-lit-4", topicId: "literacy", band: "4-5", text: "Names most letters and knows many letter sounds", source: "National Reading Panel; Head Start ELOF" },
    { id: "m-lit-5", topicId: "literacy", band: "4-5", text: "Hears rhymes and the first sound in a word", source: "National Reading Panel (phonological awareness)" },
    { id: "m-lit-6", topicId: "literacy", band: "4-5", text: "Writes some letters, including their own name", source: "CDC Learn the Signs. Act Early. (2022)" },
    { id: "m-lit-7", topicId: "literacy", band: "4-5", text: "Retells a short story in order", source: "Head Start ELOF" },
    { id: "m-lit-8", topicId: "literacy", band: "6-8", text: "Blends sounds to read simple words, then short books", source: "National Reading Panel (phonics)" },

    // Number Lab
    { id: "m-math-1", topicId: "math", band: "2-3", text: "Understands 'one' and 'more'", source: "Head Start ELOF" },
    { id: "m-math-2", topicId: "math", band: "2-3", text: "Sorts objects by shape or color", source: "Head Start ELOF" },
    { id: "m-math-3", topicId: "math", band: "2-3", text: "Completes a simple 3–4 piece puzzle", source: "CDC Learn the Signs. Act Early. (2022)" },
    { id: "m-math-4", topicId: "math", band: "4-5", text: "Counts 10+ objects, one number per object", source: "Head Start ELOF; NAEYC/NCTM" },
    { id: "m-math-5", topicId: "math", band: "4-5", text: "Knows the last number counted tells 'how many'", source: "NAEYC/NCTM early math position" },
    { id: "m-math-6", topicId: "math", band: "4-5", text: "Compares groups: more, fewer, same", source: "Head Start ELOF" },
    { id: "m-math-7", topicId: "math", band: "4-5", text: "Names basic shapes and simple patterns (AB, ABB)", source: "Head Start ELOF" },
    { id: "m-math-8", topicId: "math", band: "4-5", text: "Shares a group fairly by dealing out one at a time", source: "Frydman & Bryant (1988)" },
    { id: "m-math-9", topicId: "math", band: "4-5", text: "Finds how many more make 10 (using fingers or a ten frame)", source: "Common Core K.OA.4" },
    { id: "m-math-10", topicId: "math", band: "6-8", text: "Solves simple sharing and grouping problems with objects or drawings", source: "Cognitively Guided Instruction (Carpenter et al., 1993); Common Core 3.OA.2" },

    // World Words
    { id: "m-lang-1", topicId: "languages", band: "2-3", text: "Recognizes greetings and songs in a second language", source: "Early bilingual exposure research (Kuhl et al.)" },
    { id: "m-lang-2", topicId: "languages", band: "4-5", text: "Uses 20+ words or phrases in a second language", source: "ACTFL early learner guidance" },
    { id: "m-lang-3", topicId: "languages", band: "4-5", text: "Knows that people speak different languages", source: "Head Start ELOF (language & culture)" },

    // Tinker & Wonder
    { id: "m-sci-1", topicId: "science", band: "2-3", text: "Explores with all senses and asks 'what's that?'", source: "Head Start ELOF (scientific reasoning)" },
    { id: "m-sci-2", topicId: "science", band: "2-3", text: "Stacks 6+ blocks", source: "CDC Learn the Signs. Act Early. (2022)" },
    { id: "m-sci-3", topicId: "science", band: "4-5", text: "Makes a guess and checks it ('Will it float?')", source: "Head Start ELOF; NGSS early practices" },
    { id: "m-sci-4", topicId: "science", band: "4-5", text: "Builds something on purpose and fixes it when it falls", source: "Block play & spatial skills research" },
    { id: "m-sci-5", topicId: "science", band: "4-5", text: "Notices weather, seasons, plants and animals changing", source: "Head Start ELOF" },

    // Code Club
    { id: "m-tech-1", topicId: "tech", band: "2-3", text: "Follows a two-step direction", source: "CDC Learn the Signs. Act Early. (2022)" },
    { id: "m-tech-2", topicId: "tech", band: "4-5", text: "Puts 3–4 steps in order (a 'program')", source: "CS Unplugged; ScratchJr research (Tufts DevTech)" },
    { id: "m-tech-3", topicId: "tech", band: "4-5", text: "Knows screens are tools we choose to use together", source: "AAP Family Media Plan" },
    { id: "m-tech-4", topicId: "tech", band: "6-8", text: "Builds a simple ScratchJr or Scratch project", source: "Tufts DevTech Research Group" },

    // Our People & Places
    { id: "m-soc-1", topicId: "social", band: "2-3", text: "Knows family members' names and roles", source: "Head Start ELOF" },
    { id: "m-soc-2", topicId: "social", band: "4-5", text: "Talks about where family comes from and its traditions", source: "Head Start ELOF (family & community)" },
    { id: "m-soc-3", topicId: "social", band: "4-5", text: "Understands yesterday, today, tomorrow", source: "Head Start ELOF" },
    { id: "m-soc-4", topicId: "social", band: "4-5", text: "Names community helpers and what they do", source: "Head Start ELOF" },

    // Money Tree
    { id: "m-money-1", topicId: "money", band: "2-3", text: "Knows money is used to buy things", source: "CFPB Building Blocks of Financial Capability" },
    { id: "m-money-2", topicId: "money", band: "4-5", text: "Understands waiting for something you want", source: "CFPB; Whitebread & Bingham (2013)" },
    { id: "m-money-3", topicId: "money", band: "4-5", text: "Sorts and names coins", source: "CFPB Building Blocks" },
    { id: "m-money-4", topicId: "money", band: "6-8", text: "Uses save / spend / share jars", source: "CFPB Building Blocks" },

    // Big Feelings
    { id: "m-feel-1", topicId: "feelings", band: "2-3", text: "Shows a range of feelings and looks to you for comfort", source: "CDC; Zero to Three" },
    { id: "m-feel-2", topicId: "feelings", band: "2-3", text: "Names happy, sad and mad with help", source: "CASEL; Zero to Three" },
    { id: "m-feel-3", topicId: "feelings", band: "4-5", text: "Names many feelings in self and others", source: "CASEL SEL framework" },
    { id: "m-feel-4", topicId: "feelings", band: "4-5", text: "Uses a calm-down strategy with a reminder", source: "CASEL; emotion coaching (Gottman)" },
    { id: "m-feel-5", topicId: "feelings", band: "4-5", text: "Can try again after a mistake or 'no'", source: "Harvard Center on the Developing Child (executive function)" },
    { id: "m-feel-6", topicId: "feelings", band: "6-8", text: "Notices a thought is 'just a thought' and chooses what to do", source: "ACT for children (psychological flexibility), evidence-informed" },

    // Strong Bodies
    { id: "m-body-1", topicId: "body", band: "2-3", text: "Runs, kicks a ball, climbs", source: "CDC Learn the Signs. Act Early. (2022)" },
    { id: "m-body-2", topicId: "body", band: "2-3", text: "Sleeps 11–14 hours a day including naps", source: "AASM / AAP sleep guidance" },
    { id: "m-body-3", topicId: "body", band: "4-5", text: "Hops on one foot, catches a large ball", source: "CDC Learn the Signs. Act Early. (2022)" },
    { id: "m-body-4", topicId: "body", band: "4-5", text: "Active about 3 hours a day, sleeps 10–13 hours", source: "WHO 24-hour guidelines for under-5s; AASM" },
    { id: "m-body-5", topicId: "body", band: "4-5", text: "Washes hands and brushes teeth with little help", source: "AAP HealthyChildren.org" },

    // My Body
    { id: "m-mybody-1", topicId: "mybody", band: "2-3", text: "Uses correct names for body parts, including private parts", source: "AAP; National Sex Education Standards (FoSE)" },
    { id: "m-mybody-2", topicId: "mybody", band: "4-5", text: "Knows private parts are private and who may help with them", source: "Darkness to Light; NSVRC" },
    { id: "m-mybody-3", topicId: "mybody", band: "4-5", text: "Knows 'no secrets, only surprises' and safe grown-ups to tell", source: "Darkness to Light; NSVRC" },
    { id: "m-mybody-4", topicId: "mybody", band: "4-5", text: "Asks before touching others and accepts 'no'", source: "National Sex Education Standards (FoSE)" },
    { id: "m-mybody-5", topicId: "mybody", band: "6-8", text: "Has simple, true answers about where babies come from", source: "AAP; FoSE" },

    // Home Crew
    { id: "m-home-1", topicId: "home", band: "2-3", text: "Puts toys away and helps with simple tasks", source: "Montessori practical life; AAP chore guidance" },
    { id: "m-home-2", topicId: "home", band: "2-3", text: "Feeds self with a spoon, drinks from an open cup", source: "CDC Learn the Signs. Act Early. (2022)" },
    { id: "m-home-3", topicId: "home", band: "4-5", text: "Dresses mostly alone, sets the table, sorts laundry", source: "AAP; Montessori practical life" },
    { id: "m-home-4", topicId: "home", band: "4-5", text: "Helps with simple cooking: washing, stirring, pouring", source: "AAP HealthyChildren.org" },

    // Us
    { id: "m-us-1", topicId: "us", band: "2-3", text: "Plays alongside other children and copies them", source: "CDC Learn the Signs. Act Early. (2022)" },
    { id: "m-us-2", topicId: "us", band: "4-5", text: "Takes turns and plays cooperative games", source: "CDC; CASEL" },
    { id: "m-us-3", topicId: "us", band: "4-5", text: "Comforts a sibling or friend who is upset", source: "CASEL (relationship skills)" },
    { id: "m-us-4", topicId: "us", band: "4-5", text: "Has daily one-on-one time with a parent", source: "Harvard Center on the Developing Child (serve and return)" },

    // Make Studio
    { id: "m-make-1", topicId: "make", band: "2-3", text: "Scribbles, copies a line, enjoys songs with actions", source: "CDC Learn the Signs. Act Early. (2022)" },
    { id: "m-make-2", topicId: "make", band: "2-3", text: "Plays pretend (feeding a doll, cooking)", source: "CDC Learn the Signs. Act Early. (2022)" },
    { id: "m-make-3", topicId: "make", band: "4-5", text: "Draws a person with several body parts", source: "CDC Learn the Signs. Act Early. (2022)" },
    { id: "m-make-4", topicId: "make", band: "4-5", text: "Makes up stories and acts them out", source: "Head Start ELOF (creative arts)" },

    // Who We Are
    { id: "m-val-1", topicId: "values", band: "2-3", text: "Helps when asked and is praised for effort", source: "Zero to Three; growth mindset research (Dweck)" },
    { id: "m-val-2", topicId: "values", band: "4-5", text: "Understands fair and unfair, and says sorry with help", source: "CASEL (responsible decision-making)" },
    { id: "m-val-3", topicId: "values", band: "4-5", text: "Can name a family value in their own words", source: "Evidence-informed family practice" }
  ],

  activities: [
    // ---------- Word Garden ----------
    { id: "a-lit-1", topicId: "literacy", title: "Letter Sound Safari", ages: [3.5, 6.5], format: "Screen play", waysIn: ["Seeing", "Hearing"], play: "letters",
      description: "A big letter appears, the app says its sound, and your child taps the picture that starts with it.",
      why: "Linking letters to sounds (phonics) is one of the strongest predictors of early reading.", source: "National Reading Panel (2000)" },
    { id: "a-lit-2", topicId: "literacy", title: "Dialogic reading", ages: [2, 6], format: "Book", waysIn: ["Talking", "Hearing"],
      description: "Read a picture book and ask open questions: What's happening? What do you think comes next? Repeat and expand their answers.",
      why: "Back-and-forth reading builds vocabulary more than reading straight through.", source: "Whitehurst et al. dialogic reading; What Works Clearinghouse" },
    { id: "a-lit-3", topicId: "literacy", title: "Rhyme time in the car", ages: [3.5, 6.5], format: "Game", waysIn: ["Hearing", "Talking"],
      description: "Say a word and take turns finding rhymes, real or silly: cat, hat, zat.",
      why: "Hearing rhymes and sounds (phonological awareness) prepares kids to decode words.", source: "National Reading Panel (2000)" },
    { id: "a-lit-4", topicId: "literacy", title: "Our name book", ages: [4, 6.5], format: "Book we made", waysIn: ["Drawing", "Building"], binder: true,
      description: "Make a page for each family member: write the name together, draw them, and list words that start with the same letter.",
      why: "Children's own names are the most motivating first words to read and write.", source: "Head Start ELOF; emergent writing research" },

    // ---------- Number Lab ----------
    { id: "a-math-1", topicId: "math", title: "Count & Tap", ages: [2, 5.5], format: "Screen play", waysIn: ["Seeing", "Hearing"], play: "count",
      description: "Count the pictures and tap the right number. Little ones can just tap each picture to hear it counted.",
      why: "One-to-one counting and knowing the last number means 'how many' are core early math skills.", source: "NAEYC/NCTM; Head Start ELOF" },
    { id: "a-math-2", topicId: "math", title: "Snack math", ages: [2, 6], format: "Routine", waysIn: ["Moving", "Talking"],
      description: "Count crackers out loud, make two plates fair, ask who has more.",
      why: "Everyday math talk at home predicts later math skills.", source: "Research on parent number talk (Levine et al.)" },
    { id: "a-math-3", topicId: "math", title: "Pattern necklaces", ages: [3.5, 6], format: "Hands-on", waysIn: ["Building", "Seeing"],
      description: "String pasta or beads in a pattern: red-blue-red-blue. Then try red-red-blue.",
      why: "Pattern skills in preschool predict later math achievement.", source: "Rittle-Johnson et al. pattern research" },

    // ---------- World Words ----------
    { id: "a-lang-1", topicId: "languages", title: "Hello around the world", ages: [2, 8], format: "Song", waysIn: ["Hearing", "Music"],
      description: "Learn hello, thank you and goodbye in a new language each month. Sing them at breakfast.",
      why: "Young children pick up sounds of new languages easily, especially through live interaction.", source: "Kuhl et al. (social interaction in language learning)" },
    { id: "a-lang-2", topicId: "languages", title: "Family language words", ages: [2, 12], format: "Conversation", waysIn: ["Talking", "Hearing"],
      description: "Use words from your family's heritage language for food, greetings and endearments every day.",
      why: "Heritage language supports identity, family bonds and thinking skills.", source: "Bilingualism research; Head Start ELOF" },

    // ---------- Tinker & Wonder ----------
    { id: "a-sci-1", topicId: "science", title: "Sink or float", ages: [2.5, 6], format: "Hands-on", waysIn: ["Building", "Seeing"],
      description: "Fill a tub with water. Guess first, then test: spoon, leaf, toy car, orange.",
      why: "Guess-then-test is the basic scientific method at child size.", source: "Head Start ELOF; NGSS early practices" },
    { id: "a-sci-2", topicId: "science", title: "Build the tallest tower", ages: [2, 7], format: "Hands-on", waysIn: ["Building"],
      description: "Blocks, cups or boxes. How tall before it falls? What makes it stronger?",
      why: "Block play builds spatial skills linked to later math and engineering.", source: "Verdine et al. (2014) spatial skills" },
    { id: "a-sci-3", topicId: "science", title: "Nature walk scavenger hunt", ages: [2, 8], format: "Outing", waysIn: ["Moving", "Seeing"],
      description: "Find something smooth, something rough, a leaf, a bug, something red.",
      why: "Time in nature supports attention, curiosity and science vocabulary.", source: "AAP; Head Start ELOF" },

    // ---------- Code Club ----------
    { id: "a-tech-1", topicId: "tech", title: "Robot Mom", ages: [3.5, 7], format: "Game", waysIn: ["Moving", "Talking"],
      description: "Your child gives you step-by-step commands (forward 2, turn, pick up) to reach a toy. Bugs are funny, not failures.",
      why: "Unplugged coding teaches sequencing and debugging without screens.", source: "CS Unplugged" },
    { id: "a-tech-2", topicId: "tech", title: "ScratchJr together", ages: [5, 8], format: "Screen play", waysIn: ["Building", "Seeing"],
      description: "Make a character move and talk on a tablet in the free ScratchJr app. Sit together.",
      why: "Designed and studied for 5–7 year olds; builds sequencing and storytelling.", source: "Tufts DevTech Research Group" },
    { id: "a-tech-3", topicId: "tech", title: "Picture-step recipes", ages: [2.5, 5], format: "Binder page", waysIn: ["Seeing"], binder: true,
      description: "Draw the steps of a routine (wash hands → soap → rinse → dry) and let them put cards in order.",
      why: "Ordering steps is the root of algorithmic thinking.", source: "CS Unplugged; Head Start ELOF" },

    // ---------- Our People & Places ----------
    { id: "a-soc-1", topicId: "social", title: "Family tree wall", ages: [3, 8], format: "Hands-on", waysIn: ["Drawing", "Talking"], binder: true,
      description: "Photos or drawings of grandparents, aunts, uncles. Where were they born? What foods do they love?",
      why: "Knowing family stories is linked to resilience and a strong sense of self.", source: "Duke & Fivush family narratives research" },
    { id: "a-soc-2", topicId: "social", title: "Holiday & tradition calendar", ages: [3, 12], format: "Binder page", waysIn: ["Seeing", "Talking"], binder: true,
      description: "Mark family, cultural and world holidays. Read a book or cook something for each.",
      why: "Learning about one's own and other cultures builds identity and respect.", source: "Head Start ELOF; NAEYC anti-bias education" },
    { id: "a-soc-3", topicId: "social", title: "Community helper visits", ages: [2.5, 6], format: "Outing", waysIn: ["Moving", "Talking"],
      description: "Library, fire station, farmers market. Talk about what each person does.",
      why: "Real-world visits make community roles concrete.", source: "Head Start ELOF" },

    // ---------- Money Tree ----------
    { id: "a-money-1", topicId: "money", title: "Play store", ages: [3, 7], format: "Pretend play", waysIn: ["Pretend play", "Talking"],
      description: "Price toys or pantry items with stickers. Take turns being shopkeeper and shopper with play coins.",
      why: "Money habits and attitudes begin forming by age 7.", source: "Whitebread & Bingham (2013); CFPB" },
    { id: "a-money-2", topicId: "money", title: "Save, spend, share jars", ages: [4.5, 10], format: "Routine", waysIn: ["Seeing", "Building"],
      description: "Three clear jars. Any money earned or gifted gets split. Watch the save jar grow.",
      why: "Concrete saving practice builds delayed gratification and planning.", source: "CFPB Building Blocks" },

    // ---------- Big Feelings ----------
    { id: "a-feel-1", topicId: "feelings", title: "Feelings faces", ages: [2, 6], format: "Screen play", waysIn: ["Seeing", "Talking"], play: "feelings",
      description: "A face appears and the app names the feeling. Talk about a time you felt that way.",
      why: "Naming feelings helps children calm down and understand others.", source: "CASEL; affect labeling research" },
    { id: "a-feel-2", topicId: "feelings", title: "Smell the flower, blow the candle", ages: [2, 8], format: "Screen play", waysIn: ["Moving", "Seeing"], play: "breathe",
      description: "A circle grows and shrinks. Breathe in as it grows, out as it shrinks.",
      why: "Slow breathing is a simple, teachable calming skill.", source: "Mindfulness in early childhood research; CASEL" },
    { id: "a-feel-3", topicId: "feelings", title: "Emotion coaching moments", ages: [2, 18], format: "Conversation", waysIn: ["Talking"],
      description: "When a big feeling hits: notice it, name it, accept it, then problem-solve together once calm.",
      why: "Emotion coaching is linked to better regulation and fewer behavior problems.", source: "Gottman emotion coaching; Havighurst Tuning in to Kids" },
    { id: "a-feel-4", topicId: "feelings", title: "Thoughts are like clouds", ages: [5, 10], format: "Hands-on", waysIn: ["Drawing", "Talking"],
      description: "Draw a worry on a paper cloud and let it float across the sky (wall). Then pick something kind to do anyway.",
      why: "Early version of the ACT skill of stepping back from thoughts.", source: "ACT for children (psychological flexibility), evidence-informed" },

    // ---------- Strong Bodies ----------
    { id: "a-body-1", topicId: "body", title: "Animal moves", ages: [2, 6], format: "Game", waysIn: ["Moving"],
      description: "Hop like a frog, crawl like a bear, balance like a flamingo. Take turns choosing.",
      why: "Under-5s need about 3 hours of varied activity a day.", source: "WHO 24-hour movement guidelines" },
    { id: "a-body-2", topicId: "body", title: "Rainbow plate", ages: [2, 10], format: "Routine", waysIn: ["Seeing", "Talking"],
      description: "Try to eat a food of every color this week. Mark them on a chart.",
      why: "Repeated low-pressure exposure helps children accept new foods.", source: "AAP; food exposure research" },
    { id: "a-body-3", topicId: "body", title: "Bedtime routine chart", ages: [2, 7], format: "Binder page", waysIn: ["Seeing"], binder: true,
      description: "Picture chart: bath, pajamas, teeth, book, song, sleep. Same order every night.",
      why: "Consistent bedtime routines improve sleep and behavior.", source: "Mindell et al. bedtime routine research; AASM" },

    // ---------- My Body ----------
    { id: "a-mybody-1", topicId: "mybody", title: "Body parts in the bath", ages: [2, 5], format: "Conversation", waysIn: ["Talking"],
      description: "Name body parts while washing, including private parts, using correct words in a calm voice.",
      why: "Correct names help children report problems and feel no shame about their bodies.", source: "AAP; National Sex Education Standards" },
    { id: "a-mybody-2", topicId: "mybody", title: "Surprises vs. secrets", ages: [3.5, 8], format: "Conversation", waysIn: ["Talking"],
      description: "Surprises are fun and get told soon (a birthday gift). Secrets that feel bad always get told to a safe grown-up.",
      why: "A core body safety lesson recommended by child protection groups.", source: "Darkness to Light; NSVRC" },
    { id: "a-mybody-3", topicId: "mybody", title: "Ask first game", ages: [2.5, 6], format: "Game", waysIn: ["Moving", "Talking"],
      description: "Practice asking 'Can I have a hug?' and answering yes, no or high-five instead. Both answers are OK.",
      why: "Early consent practice teaches respect for self and others.", source: "National Sex Education Standards (FoSE)" },

    // ---------- Home Crew ----------
    { id: "a-home-1", topicId: "home", title: "Cleanup missions", ages: [2, 8], format: "Screen play", waysIn: ["Moving", "Music"], play: "cleanup",
      description: "Six ways to tidy: beat the clock, color hunt, count ten things, silly animal moves, freeze cleanup, or let Sprout surprise you. Rotate them so it stays fresh, and clean alongside them.",
      why: "Little kids want to help; they keep at it when they can choose, when it is short, when a grown-up works beside them, and when they are called helpers. Stickers stay small so the fun of helping is the main reward.", source: "Warneken & Tomasello 2006; Bryan et al. 2014; Deci, Koestner & Ryan 1999; AAP chore guidance" },
    { id: "a-home-2", topicId: "home", title: "Little chef", ages: [2, 10], format: "Hands-on", waysIn: ["Building", "Moving"],
      description: "Wash veggies, stir, pour, tear lettuce. Five-year-olds can spread, measure and crack eggs.",
      why: "Cooking builds fine motor, math and willingness to try foods.", source: "AAP HealthyChildren.org" },
    { id: "a-home-3", topicId: "home", title: "Sock matching", ages: [2, 5], format: "Chore", waysIn: ["Seeing", "Building"],
      description: "Dump clean socks on the bed and find the pairs.",
      why: "Real chores double as sorting and matching practice.", source: "Montessori practical life" },

    // ---------- Us ----------
    { id: "a-us-1", topicId: "us", title: "Special time", ages: [2, 12], format: "Routine", waysIn: ["Pretend play", "Talking"],
      description: "10–15 minutes a day with each child alone. They lead the play, you follow and describe.",
      why: "Child-led one-on-one time strengthens attachment and reduces behavior problems.", source: "PCIT 'special time'; Harvard Center on the Developing Child" },
    { id: "a-us-2", topicId: "us", title: "Sibling team missions", ages: [2, 10], format: "Game", waysIn: ["Moving", "Building"],
      description: "Give both kids one shared goal: build a fort together, carry the basket together.",
      why: "Cooperative goals build sibling warmth and reduce rivalry.", source: "Kramer sibling relationship research" },
    { id: "a-us-3", topicId: "us", title: "Rose, thorn, bud at dinner", ages: [3, 18], format: "Conversation", waysIn: ["Talking"],
      description: "Everyone shares a good part, a hard part and something they're looking forward to.",
      why: "Regular family conversation supports language and emotional connection.", source: "Family meals research; CASEL" },

    // ---------- Make Studio ----------
    { id: "a-make-1", topicId: "make", title: "Our own TV show", ages: [3.5, 12], format: "Show we made", waysIn: ["Pretend play", "Talking"],
      description: "Film a two-minute episode on your phone: a cooking show, a weather report, a puppet story. Add the link here to watch on the TV.",
      why: "Storytelling and pretend play build language, planning and confidence.", source: "Head Start ELOF (creative arts)" },
    { id: "a-make-2", topicId: "make", title: "Make-our-own coloring pages", ages: [2, 7], format: "Coloring", waysIn: ["Drawing"], binder: true,
      description: "Trace simple outlines of their toys or family, then color them. Save favorites in the binder.",
      why: "Drawing builds fine motor skills needed for writing.", source: "Head Start ELOF" },
    { id: "a-make-3", topicId: "make", title: "Kitchen band", ages: [2, 6], format: "Song", waysIn: ["Music", "Moving"],
      description: "Pots, spoons, rice shakers. Play fast, slow, loud, soft.",
      why: "Music and rhythm support language and self-control.", source: "Early music education research" },

    // ---------- Who We Are ----------
    { id: "a-val-1", topicId: "values", title: "Family values poster", ages: [4, 18], format: "Binder page", waysIn: ["Drawing", "Talking"], binder: true,
      description: "Pick 3–5 words that describe your family (kind, brave, curious). Draw what each looks like.",
      why: "Clear, shared values help children make choices on their own.", source: "Evidence-informed family practice" },
    { id: "a-val-2", topicId: "values", title: "Kindness spotting", ages: [2, 10], format: "Routine", waysIn: ["Talking", "Seeing"],
      description: "Notice out loud when someone is kind. Add a sticker to the kindness jar.",
      why: "Specific praise for effort and kindness builds lasting habits.", source: "Dweck growth mindset; positive parenting research" },

    // ---------- added in version 2 ----------
    { id: "a-lang-3", topicId: "languages", title: "World Words game", ages: [2.5, 12], format: "Screen play", waysIn: ["Hearing", "Seeing", "Talking"], play: "words",
      description: "Pick a language and learn five everyday words with pictures. Hear each word, say it together, then play a quick listening game. Record your own voice in Settings so the kids hear you.",
      why: "Children learn new language sounds best from repeated listening with a real person nearby, and a parent's voice carries the right tones.", source: "Kuhl et al. (social interaction in language learning)" },
    { id: "a-soc-4", topicId: "social", title: "All about me page", ages: [3, 8], format: "Binder page", waysIn: ["Drawing", "Talking"], binder: true,
      description: "Fill in favorites and draw a self-portrait. Do one every birthday and keep them in the binder to see how they grow.",
      why: "Talking about themselves builds self-concept and language, and yearly pages make a lovely record.", source: "Head Start ELOF (sense of identity)" },
    { id: "a-make-4", topicId: "make", title: "Mazes, dot-to-dots and mandalas", ages: [3, 12], format: "Coloring", waysIn: ["Drawing", "Seeing"],
      description: "Print a fresh maze, a connect-the-dots or a mandala any time. Mazes get harder as they grow.",
      why: "Pencil puzzles build fine motor control, planning and patience.", source: "Fine motor & visual-motor research (e.g., Cameron et al.)" },
    { id: "a-feel-5", topicId: "feelings", title: "Daily feelings check-in", ages: [3, 12], format: "Binder page", waysIn: ["Seeing", "Talking"], binder: true,
      description: "Circle how you feel, what your body feels like, and what could help. Great after school or at bedtime.",
      why: "Regularly naming feelings and body signals builds emotional awareness and self-regulation.", source: "CASEL; interoception research in children" },

    // ---------- shared play extras ----------
    { id: "a-math-4", topicId: "math", title: "Fair Share", ages: [4, 8], format: "Screen play", waysIn: ["Seeing", "Building"], play: "share",
      description: "Deal treats out to animal friends one at a time, check that it's fair, then say how many each friend got. Gets harder as she goes, up to sharing with one left over.",
      why: "Children understand division first as fair sharing, by dealing out one at a time, years before they meet the ÷ sign. Seeing 'shared by' next to '÷' links the idea to the symbol.", source: "Frydman & Bryant (1988); Squire & Bryant (2002); Cognitively Guided Instruction (Carpenter et al., 1993)" },
    { id: "a-math-5", topicId: "math", title: "Pack the Boxes", ages: [4.5, 8], format: "Screen play", waysIn: ["Seeing", "Building"], play: "groups",
      description: "Each box holds the same number. Pack them all, then count the boxes. This is the other half of division: how many groups?",
      why: "Kids need both kinds of division, sharing out (how many each?) and grouping (how many groups?). Acting them out builds the idea before any written sums.", source: "Cognitively Guided Instruction (Carpenter et al., 1993); Common Core 3.OA.2 readiness" },
    { id: "a-math-6", topicId: "math", title: "Make Ten", ages: [4, 7], format: "Screen play", waysIn: ["Seeing", "Hearing"], play: "maketen",
      description: "A ten frame with some dots. How many more make ten? Starts with five for younger kids.",
      why: "Knowing the pairs that make 10 is the base for adding, subtracting and later mental math. Ten frames help kids see numbers at a glance.", source: "Common Core K.OA.4; NCTM" },
    { id: "a-math-7", topicId: "math", title: "Snack sharing for real", ages: [3.5, 8], format: "Hands-on", waysIn: ["Building", "Talking"],
      description: "Give her a bowl of crackers and two or three plates (or stuffed animals). She deals them out. Ask: Is it fair? How many each? What if one more friend comes? What do we do with the one left over?",
      why: "Real objects first, then pictures, then numbers. Sharing real snacks makes division concrete, and 'what if another friend comes?' starts her thinking about why more friends means fewer each.", source: "Concrete-pictorial-abstract approach; Frydman & Bryant (1988)" },
    { id: "a-color-1", topicId: "math", title: "Find the color", ages: [2, 4], format: "Screen play", waysIn: ["Seeing", "Hearing"], play: "colors",
      description: "The app asks for a color and your child taps it.",
      why: "Sorting and naming colors is early classification, a building block of math.", source: "Head Start ELOF" }
  ]
};
