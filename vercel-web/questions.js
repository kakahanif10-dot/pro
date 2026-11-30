export const GENERAL_INSTRUCTIONS = [
  "Pilih satu jawaban yang paling tepat (A, B, C, atau D) pada tiap nomor.",
  "Cakupan materi: Chapter 1 Exploring Fauna of Indonesia (1–16), Chapter 2 Taking Trips (17–33), dan Chapter 3 Journey to Fantasy Worlds (34–50).",
  "Bacalah teks bacaan dengan teliti untuk menjawab soal nomor 1–7, 17–22, dan 34–40.",
  "Alokasi waktu 90 menit; jika waktu habis, timer berwarna merah dan terus berjalan. Setiap jawaban benar bernilai 2 poin (skor maksimal 100)."
];

export const PASSAGES = {
  passage_1: {
    id: "passage_1",
    title: "The Komodo Dragon",
    instruction: "Bacalah teks berikut untuk menjawab soal nomor 1 sampai 7.",
    header: "The Komodo Dragon",
    body:
      "The Komodo dragon is the largest living lizard in the world. It lives on Komodo Island, Rinca Island, and Flores in Indonesia. An adult Komodo dragon can grow up to three meters long and weigh about seventy kilograms. It has a long tail, strong legs, and sharp claws. The Komodo dragon eats deer, birds, and eggs. It can run fast, but only for a short distance. Because their number is decreasing, the Indonesian government protects them in Komodo National Park."
  },
  passage_2: {
    id: "passage_2",
    title: "My Trip to Labuan Bajo",
    instruction: "Bacalah teks berikut untuk menjawab soal nomor 17 sampai 22.",
    header: "My Trip to Labuan Bajo",
    body:
      "Last holiday, my family and I went to Labuan Bajo in East Nusa Tenggara. We left Jakarta at 6 a.m. and arrived in the late morning. First, we checked in at a small hotel near the harbor. After that, we took a boat to Padar Island. We hiked to the top and saw a beautiful view of three bays with different colors. Then, we went to Pink Beach and swam there. Finally, we watched Komodo dragons on Komodo Island. I was so happy and proud of Indonesia. It was an unforgettable trip."
  },
  passage_3: {
    id: "passage_3",
    title: "Dina and the Talking Cat",
    instruction: "Bacalah teks berikut untuk menjawab soal nomor 34 sampai 40.",
    header: "Dina and the Talking Cat",
    body:
      "One rainy afternoon, Dina found a small cat under a tree. To her surprise, the cat could talk. \"Please help me,\" said the cat. \"A witch took my magic crown and hid it in the old tower.\" Dina was afraid, but she wanted to help. She climbed the stairs quietly while the witch was sleeping. She found the crown in a wooden box and took it. Suddenly, the witch woke up and shouted angrily. Dina ran as fast as she could and gave the crown to the cat. The cat turned into a handsome prince, and the witch disappeared forever. Dina learned that being brave and kind can solve problems."
  }
};

export const QUESTIONS = [
  // Chapter 1: Exploring Fauna of Indonesia (1-16)
  {
    number: 1,
    chapter: "Chapter 1: Fauna",
    passageId: "passage_1",
    prompt: "What is the text mainly about?",
    options: {
      a: "Komodo National Park",
      b: "The Komodo dragon",
      c: "Deer in Flores",
      d: "Lizards in Java"
    },
    correct: "b"
  },
  {
    number: 2,
    chapter: "Chapter 1: Fauna",
    passageId: "passage_1",
    prompt: "Where does the Komodo dragon live?",
    options: {
      a: "In Java, Bali, and Sumatra",
      b: "In Sulawesi, Papua, and Borneo",
      c: "In Lombok, Sumba, and Timor",
      d: "On Komodo Island, Rinca Island, and Flores"
    },
    correct: "d"
  },
  {
    number: 3,
    chapter: "Chapter 1: Fauna",
    passageId: "passage_1",
    prompt: "\"An adult Komodo dragon can grow up to three meters long.\" The word \"adult\" is closest in meaning to ...",
    options: {
      a: "fully grown",
      b: "baby",
      c: "weak",
      d: "young"
    },
    correct: "a"
  },
  {
    number: 4,
    chapter: "Chapter 1: Fauna",
    passageId: "passage_1",
    prompt: "Which food is NOT eaten by the Komodo dragon according to the text?",
    options: {
      a: "Deer",
      b: "Birds",
      c: "Grass",
      d: "Eggs"
    },
    correct: "c"
  },
  {
    number: 5,
    chapter: "Chapter 1: Fauna",
    passageId: "passage_1",
    prompt: "Why does the Indonesian government protect the Komodo dragon?",
    options: {
      a: "Because they run fast",
      b: "Because their number is decreasing",
      c: "Because they live on islands",
      d: "Because they eat deer"
    },
    correct: "b"
  },
  {
    number: 6,
    chapter: "Chapter 1: Fauna",
    passageId: "passage_1",
    prompt: "\"It has a long tail, strong legs, and sharp claws.\" This sentence describes the Komodo dragon's ...",
    options: {
      a: "physical appearance",
      b: "habitat",
      c: "daily activity",
      d: "favorite food"
    },
    correct: "a"
  },
  {
    number: 7,
    chapter: "Chapter 1: Fauna",
    passageId: "passage_1",
    prompt: "\"It can run fast, but only for a short distance.\" The word \"It\" refers to ...",
    options: {
      a: "Komodo Island",
      b: "the deer",
      c: "the government",
      d: "the Komodo dragon"
    },
    correct: "d"
  },
  {
    number: 8,
    chapter: "Chapter 1: Fauna",
    prompt: "The orangutan ___ in the rainforests of Kalimantan and Sumatra.",
    options: {
      a: "live",
      b: "living",
      c: "lives",
      d: "lived"
    },
    correct: "c"
  },
  {
    number: 9,
    chapter: "Chapter 1: Fauna",
    prompt: "An elephant is ___ than a cat.",
    options: {
      a: "big",
      b: "bigger",
      c: "biggest",
      d: "more big"
    },
    correct: "b"
  },
  {
    number: 10,
    chapter: "Chapter 1: Fauna",
    prompt: "The Javan rhino is one of ___ animals in the world.",
    options: {
      a: "the rarest",
      b: "rare",
      c: "rarer",
      d: "more rare"
    },
    correct: "a"
  },
  {
    number: 11,
    chapter: "Chapter 1: Fauna",
    prompt: "Which word means \"in danger of disappearing from the earth\"?",
    options: {
      a: "Domestic",
      b: "Harmless",
      c: "Endangered",
      d: "Wild"
    },
    correct: "c"
  },
  {
    number: 12,
    chapter: "Chapter 1: Fauna",
    prompt: "A place where an animal lives naturally is called its ...",
    options: {
      a: "diet",
      b: "predator",
      c: "skin",
      d: "habitat"
    },
    correct: "d"
  },
  {
    number: 13,
    chapter: "Chapter 1: Fauna",
    prompt: "The Cenderawasih from Papua is also known as the Bird of ...",
    options: {
      a: "Paradise",
      b: "Prey",
      c: "Night",
      d: "Peace"
    },
    correct: "a"
  },
  {
    number: 14,
    chapter: "Chapter 1: Fauna",
    prompt: "In a descriptive text about an animal, the part that introduces the animal (what it is and where it lives) is called ...",
    options: {
      a: "complication",
      b: "identification",
      c: "resolution",
      d: "reorientation"
    },
    correct: "b"
  },
  {
    number: 15,
    chapter: "Chapter 1: Fauna",
    prompt: "We ___ protect endangered animals so that they will not become extinct.",
    options: {
      a: "should to",
      b: "shoulds",
      c: "should",
      d: "are should"
    },
    correct: "c"
  },
  {
    number: 16,
    chapter: "Chapter 1: Fauna",
    prompt: "Sumatran tigers are almost extinct because of illegal hunting and ___.",
    options: {
      a: "vaccination",
      b: "celebration",
      c: "decoration",
      d: "deforestation"
    },
    correct: "d"
  },

  // Chapter 2: Taking Trips (17-33)
  {
    number: 17,
    chapter: "Chapter 2: Taking Trips",
    passageId: "passage_2",
    prompt: "What is the text mainly about?",
    options: {
      a: "How to travel to Komodo Island",
      b: "The writer's personal experience on a trip to Labuan Bajo",
      c: "A hotel in Labuan Bajo",
      d: "A description of Pink Beach"
    },
    correct: "b"
  },
  {
    number: 18,
    chapter: "Chapter 2: Taking Trips",
    passageId: "passage_2",
    prompt: "When did the writer go to Labuan Bajo?",
    options: {
      a: "Last holiday",
      b: "Next holiday",
      c: "Every holiday",
      d: "Tomorrow"
    },
    correct: "a"
  },
  {
    number: 19,
    chapter: "Chapter 2: Taking Trips",
    passageId: "passage_2",
    prompt: "What did the writer do after checking in at the hotel?",
    options: {
      a: "They swam at Pink Beach",
      b: "They watched Komodo dragons",
      c: "They took a boat to Padar Island",
      d: "They went back to Jakarta"
    },
    correct: "c"
  },
  {
    number: 20,
    chapter: "Chapter 2: Taking Trips",
    passageId: "passage_2",
    prompt: "Which activity did the writer do last?",
    options: {
      a: "Hiking on Padar Island",
      b: "Swimming at Pink Beach",
      c: "Checking in at the hotel",
      d: "Watching Komodo dragons"
    },
    correct: "d"
  },
  {
    number: 21,
    chapter: "Chapter 2: Taking Trips",
    passageId: "passage_2",
    prompt: "\"Finally, we watched Komodo dragons.\" The word \"finally\" is used to show ...",
    options: {
      a: "the last event",
      b: "the first event",
      c: "a reason",
      d: "a contrast"
    },
    correct: "a"
  },
  {
    number: 22,
    chapter: "Chapter 2: Taking Trips",
    passageId: "passage_2",
    prompt: "How did the writer feel about the trip?",
    options: {
      a: "Bored and tired",
      b: "Happy and proud",
      c: "Angry and sad",
      d: "Afraid and worried"
    },
    correct: "b"
  },
  {
    number: 23,
    chapter: "Chapter 2: Taking Trips",
    prompt: "Last week, my class ___ to a national park.",
    options: {
      a: "go",
      b: "goes",
      c: "going",
      d: "went"
    },
    correct: "d"
  },
  {
    number: 24,
    chapter: "Chapter 2: Taking Trips",
    prompt: "What is the past form of the verb \"see\"?",
    options: {
      a: "seen",
      b: "seed",
      c: "saw",
      d: "sees"
    },
    correct: "c"
  },
  {
    number: 25,
    chapter: "Chapter 2: Taking Trips",
    prompt: "We ___ at the hotel at 3 p.m. yesterday.",
    options: {
      a: "arrived",
      b: "arrive",
      c: "arrives",
      d: "arriving"
    },
    correct: "a"
  },
  {
    number: 26,
    chapter: "Chapter 2: Taking Trips",
    prompt: "I ___ swim in the sea because the water was cold.",
    options: {
      a: "don't",
      b: "didn't",
      c: "wasn't",
      d: "not"
    },
    correct: "b"
  },
  {
    number: 27,
    chapter: "Chapter 2: Taking Trips",
    prompt: "___ you enjoy the trip yesterday?",
    options: {
      a: "Do",
      b: "Does",
      c: "Did",
      d: "Are"
    },
    correct: "c"
  },
  {
    number: 28,
    chapter: "Chapter 2: Taking Trips",
    prompt: "Choose the best connectors: \"___, we packed our bags. ___, we took a taxi to the airport.\"",
    options: {
      a: "Finally, First",
      b: "After that, First",
      c: "Finally, Then",
      d: "First, After that"
    },
    correct: "d"
  },
  {
    number: 29,
    chapter: "Chapter 2: Taking Trips",
    prompt: "Which time expression is used with the simple past?",
    options: {
      a: "Last month",
      b: "Next week",
      c: "Right now",
      d: "Every morning"
    },
    correct: "a"
  },
  {
    number: 30,
    chapter: "Chapter 2: Taking Trips",
    prompt: "Which sentence is correct?",
    options: {
      a: "We visit Borobudur last year.",
      b: "We visiting Borobudur last year.",
      c: "We visited Borobudur last year.",
      d: "We was visit Borobudur last year."
    },
    correct: "c"
  },
  {
    number: 31,
    chapter: "Chapter 2: Taking Trips",
    prompt: "I ___ some souvenirs for my friends at the market.",
    options: {
      a: "buy",
      b: "bought",
      c: "buyed",
      d: "buys"
    },
    correct: "b"
  },
  {
    number: 32,
    chapter: "Chapter 2: Taking Trips",
    prompt: "In a recount text, the part that tells who, where, and when is called ...",
    options: {
      a: "events",
      b: "reorientation",
      c: "complication",
      d: "orientation"
    },
    correct: "d"
  },
  {
    number: 33,
    chapter: "Chapter 2: Taking Trips",
    prompt:
      "Arrange the sentences into a good paragraph.\n1. Then we hiked to the waterfall.\n2. We arrived at the camp at noon.\n3. Last Sunday, our class went to Cibodas.\n4. Finally, we went home happily.",
    options: {
      a: "3 - 2 - 1 - 4",
      b: "2 - 3 - 1 - 4",
      c: "3 - 1 - 2 - 4",
      d: "1 - 2 - 3 - 4"
    },
    correct: "a"
  },

  // Chapter 3: Journey to Fantasy Worlds (34-50)
  {
    number: 34,
    chapter: "Chapter 3: Fantasy Worlds",
    passageId: "passage_3",
    prompt: "Who is the main character of the story?",
    options: {
      a: "The cat",
      b: "The witch",
      c: "Dina",
      d: "The prince"
    },
    correct: "c"
  },
  {
    number: 35,
    chapter: "Chapter 3: Fantasy Worlds",
    passageId: "passage_3",
    prompt: "Where did the witch hide the magic crown?",
    options: {
      a: "Under a tree",
      b: "In the old tower",
      c: "In a small house",
      d: "In the forest"
    },
    correct: "b"
  },
  {
    number: 36,
    chapter: "Chapter 3: Fantasy Worlds",
    passageId: "passage_3",
    prompt: "What was the cat's problem?",
    options: {
      a: "It was very hungry",
      b: "It lost its way home",
      c: "It was sick",
      d: "A witch took its magic crown"
    },
    correct: "d"
  },
  {
    number: 37,
    chapter: "Chapter 3: Fantasy Worlds",
    passageId: "passage_3",
    prompt: "How was the problem solved?",
    options: {
      a: "The witch gave the crown back",
      b: "The prince fought the witch",
      c: "Dina took the crown and gave it to the cat",
      d: "The cat climbed the tower"
    },
    correct: "c"
  },
  {
    number: 38,
    chapter: "Chapter 3: Fantasy Worlds",
    passageId: "passage_3",
    prompt: "What can we learn from the story?",
    options: {
      a: "We should be brave and kind to help others",
      b: "We should never trust animals",
      c: "We should stay at home when it rains",
      d: "We should be afraid of strangers"
    },
    correct: "a"
  },
  {
    number: 39,
    chapter: "Chapter 3: Fantasy Worlds",
    passageId: "passage_3",
    prompt: "\"Dina was afraid, but she wanted to help.\" The word \"but\" shows ...",
    options: {
      a: "addition",
      b: "contrast",
      c: "reason",
      d: "result"
    },
    correct: "b"
  },
  {
    number: 40,
    chapter: "Chapter 3: Fantasy Worlds",
    passageId: "passage_3",
    prompt: "Where and when does the story begin?",
    options: {
      a: "In a tower at night",
      b: "At school in the morning",
      c: "In a house on a sunny day",
      d: "Under a tree on a rainy afternoon"
    },
    correct: "d"
  },
  {
    number: 41,
    chapter: "Chapter 3: Fantasy Worlds",
    prompt: "Dina ___ the stairs quietly and found the crown.",
    options: {
      a: "climb",
      b: "climbs",
      c: "climbed",
      d: "climbing"
    },
    correct: "c"
  },
  {
    number: 42,
    chapter: "Chapter 3: Fantasy Worlds",
    prompt: "The tower ___ very old and dark.",
    options: {
      a: "was",
      b: "were",
      c: "is",
      d: "are"
    },
    correct: "a"
  },
  {
    number: 43,
    chapter: "Chapter 3: Fantasy Worlds",
    prompt: "The children ___ happy when they heard the story.",
    options: {
      a: "was",
      b: "were",
      c: "is",
      d: "be"
    },
    correct: "b"
  },
  {
    number: 44,
    chapter: "Chapter 3: Fantasy Worlds",
    prompt: "Which one is the correct generic structure of a narrative text?",
    options: {
      a: "Resolution - Orientation - Complication",
      b: "Complication - Resolution - Orientation",
      c: "Orientation - Resolution - Complication",
      d: "Orientation - Complication - Resolution"
    },
    correct: "d"
  },
  {
    number: 45,
    chapter: "Chapter 3: Fantasy Worlds",
    prompt: "\"Suddenly, the witch woke up and shouted angrily.\" The word \"suddenly\" is used to show ...",
    options: {
      a: "an unexpected event",
      b: "a habit",
      c: "a reason",
      d: "a place"
    },
    correct: "a"
  },
  {
    number: 46,
    chapter: "Chapter 3: Fantasy Worlds",
    prompt: "\"The cat turned into a handsome prince.\" The word \"handsome\" is closest in meaning to ...",
    options: {
      a: "ugly",
      b: "clever",
      c: "good-looking",
      d: "tired"
    },
    correct: "c"
  },
  {
    number: 47,
    chapter: "Chapter 3: Fantasy Worlds",
    prompt: "\"The witch disappeared forever.\" The opposite of \"disappeared\" is ...",
    options: {
      a: "vanished",
      b: "left",
      c: "hid",
      d: "appeared"
    },
    correct: "d"
  },
  {
    number: 48,
    chapter: "Chapter 3: Fantasy Worlds",
    prompt: "In the folktale of Timun Mas, who chased the girl?",
    options: {
      a: "Malin Kundang",
      b: "Buto Ijo",
      c: "Sangkuriang",
      d: "Si Pitung"
    },
    correct: "b"
  },
  {
    number: 49,
    chapter: "Chapter 3: Fantasy Worlds",
    prompt: "In the folktale of Timun Mas, the salt that she threw turned into a ...",
    options: {
      a: "sea",
      b: "bamboo forest",
      c: "cucumber field",
      d: "volcano"
    },
    correct: "a"
  },
  {
    number: 50,
    chapter: "Chapter 3: Fantasy Worlds",
    prompt: "Which phrase is commonly used to begin a fantasy story or folktale?",
    options: {
      a: "In conclusion",
      b: "First of all",
      c: "Once upon a time",
      d: "As a result"
    },
    correct: "c"
  }
];
