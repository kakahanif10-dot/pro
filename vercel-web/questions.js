export const DEFAULT_EXAM_ID = "ix_50pg";

const IX_50_INSTRUCTIONS = [
  "Pilih satu jawaban yang paling tepat (A, B, C, atau D) pada tiap nomor.",
  "Cakupan materi: Chapter 1 Exploring Fauna of Indonesia (1–16), Chapter 2 Taking Trips (17–33), dan Chapter 3 Journey to Fantasy Worlds (34–50).",
  "Bacalah teks bacaan dengan teliti untuk menjawab soal nomor 1–7, 17–22, dan 34–40.",
  "Alokasi waktu 90 menit; jika waktu habis, timer berwarna merah dan terus berjalan. Setiap jawaban benar bernilai 2 poin (skor maksimal 100)."
];

const IX_50_PASSAGES = {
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

const IX_50_QUESTIONS = [
  {
    number: 1,
    type: "mcq",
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
    type: "mcq",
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
    type: "mcq",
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
    type: "mcq",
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
    type: "mcq",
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
    type: "mcq",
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
    type: "mcq",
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
    type: "mcq",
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
    type: "mcq",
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
    type: "mcq",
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
    type: "mcq",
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
    type: "mcq",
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
    type: "mcq",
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
    type: "mcq",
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
    type: "mcq",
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
    type: "mcq",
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
  {
    number: 17,
    type: "mcq",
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
    type: "mcq",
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
    type: "mcq",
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
    type: "mcq",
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
    type: "mcq",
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
    type: "mcq",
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
    type: "mcq",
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
    type: "mcq",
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
    type: "mcq",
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
    type: "mcq",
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
    type: "mcq",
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
    type: "mcq",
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
    type: "mcq",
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
    type: "mcq",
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
    type: "mcq",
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
    type: "mcq",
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
    type: "mcq",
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
  {
    number: 34,
    type: "mcq",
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
    type: "mcq",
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
    type: "mcq",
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
    type: "mcq",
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
    type: "mcq",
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
    type: "mcq",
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
    type: "mcq",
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
    type: "mcq",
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
    type: "mcq",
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
    type: "mcq",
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
    type: "mcq",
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
    type: "mcq",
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
    type: "mcq",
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
    type: "mcq",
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
    type: "mcq",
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
    type: "mcq",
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
    type: "mcq",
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

const IX_SEM1_PASSAGES = {
  ix2_p1: {
    id: "ix2_p1",
    title: "The Proboscis Monkey (Bekantan)",
    instruction: "Bacalah teks berikut untuk menjawab soal nomor 1 sampai 5.",
    header: "Text for questions 1–5",
    body:
      "The proboscis monkey, or bekantan, is a unique animal from Borneo. It is easy to recognise because of its long, big nose. Only male monkeys have this big nose. Adult males can weigh up to 24 kg, while females are smaller. Bekantan live in mangrove forests and along rivers. They are good swimmers and eat leaves, fruits, and seeds. Unfortunately, bekantan are endangered because their forests are cut down for farms and housing."
  },
  ix2_p2: {
    id: "ix2_p2",
    title: "Orangutans and Gorillas",
    instruction: "Bacalah teks berikut untuk menjawab soal nomor 6 sampai 9.",
    header: "Text for questions 6–9",
    body:
      "Orangutans and gorillas are both great apes, but they are different. Orangutans live in Sumatra and Borneo, while gorillas live in Africa. Orangutans have long reddish-brown hair, but gorillas have short black hair. Orangutans spend most of their time in trees, but gorillas usually stay on the ground. Both eat mostly plants, and gorillas are heavier."
  },
  ix2_p3: {
    id: "ix2_p3",
    title: "Baluran National Park Trip",
    instruction: "Bacalah teks berikut untuk menjawab soal nomor 15 sampai 20.",
    header: "Text for questions 15–20",
    body:
      "Last month, my class visited Baluran National Park in East Java. We left school at 5 a.m. and arrived at 10 a.m. First, a ranger told us the park rules: we must not feed the animals, we must not make loud noises, and we must keep the park clean. Then, we walked to Bekol Savanna. We saw deer, buffalo, and peacocks. After lunch, we went to Bama Beach and took photos. We got back to school at 8 p.m. It was a tiring but unforgettable trip."
  }
};

const IX_SEM1_QUESTIONS = [
  {
    number: 1,
    type: "mcq",
    chapter: "Chapter 1: Fauna",
    passageId: "ix2_p1",
    prompt: "What is the text about?",
    options: {
      a: "A snake in Borneo.",
      b: "A farm in Kalimantan.",
      c: "A river in Borneo.",
      d: "A unique monkey from Borneo."
    },
    correct: "d"
  },
  {
    number: 2,
    type: "mcq",
    chapter: "Chapter 1: Fauna",
    passageId: "ix2_p1",
    prompt: "Which statement is TRUE according to the text?",
    options: {
      a: "Only male bekantan have big noses.",
      b: "Both male and female bekantan have big noses.",
      c: "Females are bigger than males.",
      d: "Bekantan live in deserts."
    },
    correct: "a"
  },
  {
    number: 3,
    type: "mcq",
    chapter: "Chapter 1: Fauna",
    passageId: "ix2_p1",
    prompt: "Where do bekantan live?",
    options: {
      a: "In mountains",
      b: "In savannas",
      c: "In mangrove forests and along rivers",
      d: "In caves"
    },
    correct: "c"
  },
  {
    number: 4,
    type: "mcq",
    chapter: "Chapter 1: Fauna",
    passageId: "ix2_p1",
    prompt: "Why are bekantan endangered?",
    options: {
      a: "They eat too much.",
      b: "Their forests are cut down.",
      c: "They cannot swim.",
      d: "They have too many predators."
    },
    correct: "b"
  },
  {
    number: 5,
    type: "mcq",
    chapter: "Chapter 1: Fauna",
    passageId: "ix2_p1",
    prompt: "The word “unique” is closest in meaning to ...",
    options: {
      a: "special",
      b: "common",
      c: "dangerous",
      d: "noisy"
    },
    correct: "a"
  },
  {
    number: 6,
    type: "mcq",
    chapter: "Chapter 1: Fauna",
    passageId: "ix2_p2",
    prompt: "Where do gorillas live?",
    options: {
      a: "Borneo",
      b: "Sumatra",
      c: "Australia",
      d: "Africa"
    },
    correct: "d"
  },
  {
    number: 7,
    type: "mcq",
    chapter: "Chapter 1: Fauna",
    passageId: "ix2_p2",
    prompt: "Which statement describes orangutans?",
    options: {
      a: "They have short black hair.",
      b: "They spend most of their time in trees.",
      c: "They are heavier than gorillas.",
      d: "They live in Africa."
    },
    correct: "b"
  },
  {
    number: 8,
    type: "mcq",
    chapter: "Chapter 1: Fauna",
    passageId: "ix2_p2",
    prompt: "What do orangutans and gorillas have in common?",
    options: {
      a: "Both live in Borneo.",
      b: "Both have black hair.",
      c: "Both are great apes.",
      d: "Both stay on the ground."
    },
    correct: "c"
  },
  {
    number: 9,
    type: "mcq",
    chapter: "Chapter 1: Fauna",
    passageId: "ix2_p2",
    prompt: "“Orangutans live in trees, ... gorillas stay on the ground.” The best connector is ...",
    options: {
      a: "but",
      b: "because",
      c: "so",
      d: "and"
    },
    correct: "a"
  },
  {
    number: 10,
    type: "mcq",
    chapter: "Chapter 1: Fauna",
    prompt: "Komodo dragons ... on small islands in East Nusa Tenggara.",
    options: {
      a: "lives",
      b: "is living",
      c: "live",
      d: "lived"
    },
    correct: "c"
  },
  {
    number: 11,
    type: "mcq",
    chapter: "Chapter 1: Fauna",
    prompt: "In a descriptive (report) text, the part that introduces the animal in general is the ...",
    options: {
      a: "conclusion",
      b: "complication",
      c: "moral",
      d: "general statement"
    },
    correct: "d"
  },
  {
    number: 12,
    type: "mcq",
    chapter: "Chapter 1: Fauna",
    prompt: "The Javan hawk-eagle is the national bird of Indonesia. It ... a sharp beak and strong claws.",
    options: {
      a: "have",
      b: "has",
      c: "having",
      d: "are"
    },
    correct: "b"
  },
  {
    number: 13,
    type: "mcq",
    chapter: "Chapter 1: Fauna",
    prompt: "An elephant is ... than a cat.",
    options: {
      a: "big",
      b: "bigger",
      c: "biggest",
      d: "more big"
    },
    correct: "b"
  },
  {
    number: 14,
    type: "mcq",
    chapter: "Chapter 1: Fauna",
    prompt: "The Sumatran tiger is ... of all tigers.",
    options: {
      a: "the smallest",
      b: "smaller",
      c: "small",
      d: "smallest"
    },
    correct: "a"
  },
  {
    number: 15,
    type: "mcq",
    chapter: "Chapter 2: Taking Trips",
    passageId: "ix2_p3",
    prompt: "Where did the class go?",
    options: {
      a: "Bromo National Park",
      b: "Komodo National Park",
      c: "Ujung Kulon National Park",
      d: "Baluran National Park"
    },
    correct: "d"
  },
  {
    number: 16,
    type: "mcq",
    chapter: "Chapter 2: Taking Trips",
    passageId: "ix2_p3",
    prompt: "What time did they arrive at the park?",
    options: {
      a: "5 a.m.",
      b: "8 p.m.",
      c: "10 a.m.",
      d: "12 p.m."
    },
    correct: "c"
  },
  {
    number: 17,
    type: "mcq",
    chapter: "Chapter 2: Taking Trips",
    passageId: "ix2_p3",
    prompt: "Which is NOT a rule mentioned by the ranger?",
    options: {
      a: "Do not feed the animals.",
      b: "Do not make loud noises.",
      c: "Do not take photos.",
      d: "Keep the park clean."
    },
    correct: "c"
  },
  {
    number: 18,
    type: "mcq",
    chapter: "Chapter 2: Taking Trips",
    passageId: "ix2_p3",
    prompt: "“It was a tiring but unforgettable trip.” It means the writer was ...",
    options: {
      a: "bored",
      b: "not having fun",
      c: "hating the trip",
      d: "tired but will always remember the trip"
    },
    correct: "d"
  },
  {
    number: 19,
    type: "mcq",
    chapter: "Chapter 2: Taking Trips",
    passageId: "ix2_p3",
    prompt: "Visitors ... throw rubbish in the park.",
    options: {
      a: "mustn’t",
      b: "must",
      c: "can",
      d: "will"
    },
    correct: "a"
  },
  {
    number: 20,
    type: "mcq",
    chapter: "Chapter 2: Taking Trips",
    passageId: "ix2_p3",
    prompt: "Next month, my family ... to Ujung Kulon National Park.",
    options: {
      a: "go",
      b: "are going",
      c: "went",
      d: "going"
    },
    correct: "b"
  },
  {
    number: 21,
    type: "essay",
    chapter: "Uraian • Chapter 1",
    prompt: "Describe an Indonesian animal of your choice in 5–6 sentences. Mention its appearance, habitat, and food.",
    rubric: "Perlu ciri fisik, habitat, dan makanan menggunakan simple present."
  },
  {
    number: 22,
    type: "essay",
    chapter: "Uraian • Chapter 1",
    prompt: "Compare orangutans and gorillas. Write two differences and one similarity.",
    rubric: "Contoh perbedaan: tempat tinggal, warna rambut, kebiasaan di pohon atau di tanah; persamaan: sama-sama kera besar dan pemakan tumbuhan."
  },
  {
    number: 23,
    type: "essay",
    chapter: "Uraian • Chapter 1",
    prompt: "Why are bekantan endangered? Write two things we can do to help protect them (3–4 sentences).",
    rubric: "Penyebab: hutan ditebang; solusi misalnya menjaga hutan bakau dan tidak menebang hutan sembarangan."
  },
  {
    number: 24,
    type: "essay",
    chapter: "Uraian • Chapter 2",
    prompt: "Tell about a trip you took. Mention where, when, with whom, and what you did. Use the past tense (5–6 sentences).",
    rubric: "Perlu verba lampau (past tense) dan urutan kegiatan yang jelas."
  },
  {
    number: 25,
    type: "essay",
    chapter: "Uraian • Chapter 2",
    prompt: "Write four rules for visitors to a national park. Use “must” and “mustn’t”.",
    rubric: "Perlu 4 aturan dengan penggunaan must dan mustn’t yang tepat."
  }
];

const VIII_SEM1_PASSAGES = {
  viii_p1: {
    id: "viii_p1",
    title: "Panjat Pinang on Independence Day",
    instruction: "Bacalah teks berikut untuk menjawab soal nomor 5 sampai 9.",
    header: "Text for questions 5–9",
    body:
      "Panjat Pinang is a popular competition on Independence Day. Last August, my neighbourhood held the competition in the field near my house. First, the committee greased a tall pole and hung prizes on top, such as bikes, snacks, and T-shirts. Then, four teams of teenagers tried to climb it. They stood on each other’s shoulders, but the pole was very slippery. They fell many times. After two hours, the team from RT 05 finally reached the top. Everybody cheered and clapped. I felt excited and proud of them. After that, we ate together and shared the prizes."
  },
  viii_p2: {
    id: "viii_p2",
    title: "Ellie and the Small Bird",
    instruction: "Bacalah cerita berikut untuk menjawab soal nomor 14 sampai 20.",
    header: "Text for questions 14–20",
    body:
      "Once upon a time, there was a little elephant named Ellie. She lived in a big forest with her friends. One day, Ellie saw a small bird crying under a tree. “What is wrong?” asked Ellie. “I lost my nest in the storm,” said the bird sadly. Ellie felt sorry for the bird. She used her long trunk to lift the branches and built a new nest. The bird was very happy. “Thank you, Ellie! You are very kind,” she said. Since then, they became best friends."
  }
};

const VIII_SEM1_QUESTIONS = [
  {
    number: 1,
    type: "mcq",
    chapter: "Chapter 0: The Beginning",
    prompt: "Teacher: “Please pay attention, everyone.” It means ...",
    options: {
      a: "Please talk.",
      b: "Please listen carefully.",
      c: "Please go out.",
      d: "Please sit down."
    },
    correct: "b"
  },
  {
    number: 2,
    type: "mcq",
    chapter: "Chapter 0: The Beginning",
    prompt: "Friend: “You did a great job in the presentation!” The best response is ...",
    options: {
      a: "Never mind.",
      b: "I don’t think so.",
      c: "Sorry.",
      d: "Thank you. I’m glad you liked it."
    },
    correct: "d"
  },
  {
    number: 3,
    type: "mcq",
    chapter: "Chapter 1: Independence Day",
    prompt: "Which expression is used to congratulate someone?",
    options: {
      a: "Well done!",
      b: "Excuse me!",
      c: "I’m sorry!",
      d: "Please wait!"
    },
    correct: "a"
  },
  {
    number: 4,
    type: "mcq",
    chapter: "Chapter 1: Independence Day",
    prompt: "Choose the correct order of time connectives: “..., I woke up early. ..., I put on my uniform. ..., I went to the parade.”",
    options: {
      a: "Finally, First, Then",
      b: "Then, First, Finally",
      c: "First, Then, Finally",
      d: "Finally, Then, First"
    },
    correct: "c"
  },
  {
    number: 5,
    type: "mcq",
    chapter: "Chapter 1: Independence Day",
    passageId: "viii_p1",
    prompt: "What is the text about?",
    options: {
      a: "A cooking contest.",
      b: "A school parade.",
      c: "A bike race.",
      d: "A competition on Independence Day."
    },
    correct: "d"
  },
  {
    number: 6,
    type: "mcq",
    chapter: "Chapter 1: Independence Day",
    passageId: "viii_p1",
    prompt: "Where was the competition held?",
    options: {
      a: "At school.",
      b: "In the field near the writer’s house.",
      c: "In the town square.",
      d: "In a stadium."
    },
    correct: "b"
  },
  {
    number: 7,
    type: "mcq",
    chapter: "Chapter 1: Independence Day",
    passageId: "viii_p1",
    prompt: "What did the committee do first?",
    options: {
      a: "Greased a tall pole and hung prizes.",
      b: "Gave out the prizes.",
      c: "Cheered and clapped.",
      d: "Climbed the pole."
    },
    correct: "a"
  },
  {
    number: 8,
    type: "mcq",
    chapter: "Chapter 1: Independence Day",
    passageId: "viii_p1",
    prompt: "Who reached the top of the pole?",
    options: {
      a: "The team from RT 01.",
      b: "The writer.",
      c: "The team from RT 05.",
      d: "The committee."
    },
    correct: "c"
  },
  {
    number: 9,
    type: "mcq",
    chapter: "Chapter 1: Independence Day",
    passageId: "viii_p1",
    prompt: "How did the writer feel?",
    options: {
      a: "Angry",
      b: "Bored",
      c: "Sad",
      d: "Excited and proud"
    },
    correct: "d"
  },
  {
    number: 10,
    type: "mcq",
    chapter: "Chapter 1: Independence Day",
    prompt: "Last Sunday, we ... the parade in the city.",
    options: {
      a: "watched",
      b: "watch",
      c: "watches",
      d: "watching"
    },
    correct: "a"
  },
  {
    number: 11,
    type: "mcq",
    chapter: "Chapter 1: Independence Day",
    prompt: "Sinta ... a gold medal yesterday.",
    options: {
      a: "win",
      b: "won",
      c: "wins",
      d: "winning"
    },
    correct: "b"
  },
  {
    number: 12,
    type: "mcq",
    chapter: "Chapter 1: Independence Day",
    prompt: "The past form of “catch” is ...",
    options: {
      a: "catched",
      b: "catches",
      c: "caught",
      d: "catching"
    },
    correct: "c"
  },
  {
    number: 13,
    type: "mcq",
    chapter: "Chapter 1: Independence Day",
    prompt: "“Dear Rafi, congratulations on winning the badminton match! We are proud of you. — Dimas.” The purpose of the card is ...",
    options: {
      a: "to congratulate Rafi",
      b: "to invite Rafi",
      c: "to apologize to Rafi",
      d: "to thank Rafi"
    },
    correct: "a"
  },
  {
    number: 14,
    type: "mcq",
    chapter: "Chapter 2: Kindness",
    passageId: "viii_p2",
    prompt: "How did the bird feel at first?",
    options: {
      a: "Proud",
      b: "Angry",
      c: "Happy",
      d: "Sad"
    },
    correct: "d"
  },
  {
    number: 15,
    type: "mcq",
    chapter: "Chapter 2: Kindness",
    passageId: "viii_p2",
    prompt: "Why did Ellie help the bird?",
    options: {
      a: "She wanted a prize.",
      b: "She was afraid.",
      c: "She felt sorry for the bird.",
      d: "She was bored."
    },
    correct: "c"
  },
  {
    number: 16,
    type: "mcq",
    chapter: "Chapter 2: Kindness",
    passageId: "viii_p2",
    prompt: "What kind of character is Ellie?",
    options: {
      a: "Selfish",
      b: "Kind",
      c: "Lazy",
      d: "Rude"
    },
    correct: "b"
  },
  {
    number: 17,
    type: "mcq",
    chapter: "Chapter 2: Kindness",
    passageId: "viii_p2",
    prompt: "What can we learn from the story?",
    options: {
      a: "Never trust strangers.",
      b: "Always sleep early.",
      c: "Practice makes perfect.",
      d: "We should help others in need."
    },
    correct: "d"
  },
  {
    number: 18,
    type: "mcq",
    chapter: "Chapter 2: Kindness",
    passageId: "viii_p2",
    prompt: "What happened after Ellie built the new nest?",
    options: {
      a: "The bird was very happy.",
      b: "The storm came again.",
      c: "Ellie left the forest.",
      d: "The bird flew away angrily."
    },
    correct: "a"
  },
  {
    number: 19,
    type: "mcq",
    chapter: "Chapter 2: Kindness",
    passageId: "viii_p2",
    prompt: "Ellie ... a small bird crying under a tree.",
    options: {
      a: "sees",
      b: "saw",
      c: "seeing",
      d: "seen"
    },
    correct: "b"
  },
  {
    number: 20,
    type: "mcq",
    chapter: "Chapter 2: Kindness",
    passageId: "viii_p2",
    prompt: "Arrange the events: (1) The bird thanked Ellie. (2) Ellie saw a crying bird. (3) Ellie built a new nest. (4) A storm destroyed the bird’s nest.",
    options: {
      a: "2-4-3-1",
      b: "4-3-2-1",
      c: "4-2-3-1",
      d: "1-2-3-4"
    },
    correct: "c"
  },
  {
    number: 21,
    type: "essay",
    chapter: "Uraian • Chapter 1",
    prompt: "Tell about your experience at an Independence Day event (or a school event) in 5–6 sentences. Use time connectives (first, then, after that, finally) and the past tense.",
    rubric: "Perlu urutan peristiwa dengan time connectives dan verba lampau."
  },
  {
    number: 22,
    type: "essay",
    chapter: "Uraian • Chapter 1",
    prompt: "Your friend won a competition. Write a short congratulation card (3–4 sentences) to him or her.",
    rubric: "Perlu ucapan selamat, alasan bangga, dan penutup."
  },
  {
    number: 23,
    type: "essay",
    chapter: "Uraian • Chapter 2",
    prompt: "Retell the story of Ellie and the bird in your own words (4–5 sentences). Use the past tense.",
    rubric: "Urutan benar: badai, burung menangis, Ellie membantu, burung berterima kasih."
  },
  {
    number: 24,
    type: "essay",
    chapter: "Uraian • Chapter 2",
    prompt: "Mention two traits of Ellie and give evidence for each from the story.",
    rubric: "Contoh: kind (membangun sarang baru), caring (merasa kasihan dan bertanya)."
  },
  {
    number: 25,
    type: "essay",
    chapter: "Uraian • Chapter 0",
    prompt: "Write a short dialogue (at least 4 lines) in which you praise your friend’s performance and your friend responds.",
    rubric: "Perlu pujian dan respons yang sopan."
  }
];

const VII_SEM1_PASSAGES = {
  vii_p1: {
    id: "vii_p1",
    title: "About Galang",
    instruction: "Bacalah teks berikut untuk menjawab soal nomor 9 sampai 12.",
    header: "Text for questions 9–12",
    body:
      "Hello, my name is Galang. I am thirteen years old. I live in Pontianak, Kalimantan. I am tall and slim. I have short straight black hair and brown eyes. I am friendly and diligent. My hobby is playing badminton. I play it with my friends every Saturday afternoon. On school days, I get up at 5 o’clock, take a bath, and have breakfast. Then I go to school by bicycle."
  }
};

const VII_SEM1_QUESTIONS = [
  {
    number: 1,
    type: "mcq",
    chapter: "Chapter 0: The Beginning",
    prompt: "It is 03.45. We say, “It is ...”",
    options: {
      a: "half past three",
      b: "a quarter past three",
      c: "a quarter to four",
      d: "ten to four"
    },
    correct: "c"
  },
  {
    number: 2,
    type: "mcq",
    chapter: "Chapter 0: The Beginning",
    prompt: "Today is 22 March. We say, “Today is March the ...”",
    options: {
      a: "twenty-two",
      b: "twenty-second",
      c: "twenty-twice",
      d: "two twenty"
    },
    correct: "b"
  },
  {
    number: 3,
    type: "mcq",
    chapter: "Chapter 0: The Beginning",
    prompt: "My father’s sister is my ...",
    options: {
      a: "aunt",
      b: "uncle",
      c: "cousin",
      d: "grandmother"
    },
    correct: "a"
  },
  {
    number: 4,
    type: "mcq",
    chapter: "Chapter 0: The Beginning",
    prompt: "The month after August is ...",
    options: {
      a: "July",
      b: "June",
      c: "October",
      d: "September"
    },
    correct: "d"
  },
  {
    number: 5,
    type: "mcq",
    chapter: "Chapter 1: About Me",
    prompt: "“Hello, my name is Rina. I ... from Bandung.”",
    options: {
      a: "is",
      b: "am",
      c: "are",
      d: "be"
    },
    correct: "b"
  },
  {
    number: 6,
    type: "mcq",
    chapter: "Chapter 1: About Me",
    prompt: "“This is my friend, Dimas. He ... thirteen years old.”",
    options: {
      a: "am",
      b: "are",
      c: "is",
      d: "be"
    },
    correct: "c"
  },
  {
    number: 7,
    type: "mcq",
    chapter: "Chapter 1: About Me",
    prompt: "Ayu: “Hello, I’m Ayu. Nice to meet you.”\nBima: “...”",
    options: {
      a: "Nice to meet you too.",
      b: "Goodbye.",
      c: "I’m fine, thanks.",
      d: "See you tomorrow."
    },
    correct: "a"
  },
  {
    number: 8,
    type: "mcq",
    chapter: "Chapter 1: About Me",
    prompt: "Budi ... football every Sunday. It is his hobby.",
    options: {
      a: "play",
      b: "played",
      c: "playing",
      d: "plays"
    },
    correct: "d"
  },
  {
    number: 9,
    type: "mcq",
    chapter: "Chapter 1: About Me",
    passageId: "vii_p1",
    prompt: "Where does Galang live?",
    options: {
      a: "Jakarta",
      b: "Pontianak",
      c: "Bandung",
      d: "Bali"
    },
    correct: "b"
  },
  {
    number: 10,
    type: "mcq",
    chapter: "Chapter 1: About Me",
    passageId: "vii_p1",
    prompt: "What does Galang look like?",
    options: {
      a: "Short and fat with curly hair.",
      b: "Tall with long wavy hair.",
      c: "Tall and slim with short straight hair.",
      d: "Short and slim with long hair."
    },
    correct: "c"
  },
  {
    number: 11,
    type: "mcq",
    chapter: "Chapter 1: About Me",
    passageId: "vii_p1",
    prompt: "The word “diligent” describes Galang’s ...",
    options: {
      a: "personality",
      b: "physical appearance",
      c: "hobby",
      d: "daily activity"
    },
    correct: "a"
  },
  {
    number: 12,
    type: "mcq",
    chapter: "Chapter 1: About Me",
    passageId: "vii_p1",
    prompt: "When does Galang play badminton?",
    options: {
      a: "Every school morning.",
      b: "Every Sunday.",
      c: "Every night.",
      d: "Every Saturday afternoon."
    },
    correct: "d"
  },
  {
    number: 13,
    type: "mcq",
    chapter: "Chapter 1: About Me",
    prompt: "Rani ... to school at 6.30 every day.",
    options: {
      a: "go",
      b: "going",
      c: "goes",
      d: "is go"
    },
    correct: "c"
  },
  {
    number: 14,
    type: "mcq",
    chapter: "Chapter 2: Culinary & Me",
    prompt: "Which one is a snack?",
    options: {
      a: "Rice",
      b: "Fried banana",
      c: "Chicken curry",
      d: "Vegetable soup"
    },
    correct: "b"
  },
  {
    number: 15,
    type: "mcq",
    chapter: "Chapter 2: Culinary & Me",
    prompt: "Lemon tastes ...",
    options: {
      a: "sour",
      b: "sweet",
      c: "salty",
      d: "bitter"
    },
    correct: "a"
  },
  {
    number: 16,
    type: "mcq",
    chapter: "Chapter 2: Culinary & Me",
    prompt: "“I don’t like spicy food, so I ... eat sambal.”",
    options: {
      a: "always",
      b: "often",
      c: "usually",
      d: "never"
    },
    correct: "d"
  },
  {
    number: 17,
    type: "mcq",
    chapter: "Chapter 2: Culinary & Me",
    prompt: "Dewi: “What is your favorite food?”\nEka: “...”",
    options: {
      a: "I like singing.",
      b: "I’m twelve.",
      c: "My favorite food is gado-gado.",
      d: "It is on the table."
    },
    correct: "c"
  },
  {
    number: 18,
    type: "mcq",
    chapter: "Chapter 2: Culinary & Me",
    prompt: "Dina: “Do you like fried bananas?”\nEko: “Yes, ...”",
    options: {
      a: "I am",
      b: "I do",
      c: "I does",
      d: "I like"
    },
    correct: "b"
  },
  {
    number: 19,
    type: "mcq",
    chapter: "Chapter 2: Culinary & Me",
    prompt: "“Gado-gado is made of vegetables, boiled eggs, and peanut sauce.” This sentence tells us about the ... of gado-gado.",
    options: {
      a: "ingredients",
      b: "history",
      c: "price",
      d: "place"
    },
    correct: "a"
  },
  {
    number: 20,
    type: "mcq",
    chapter: "Chapter 0: The Beginning",
    prompt: "Teacher: “Open your book to page 10.” What should the students do?",
    options: {
      a: "Close the door.",
      b: "Write on the board.",
      c: "Stand up.",
      d: "Look at page 10 in their book."
    },
    correct: "d"
  },
  {
    number: 21,
    type: "essay",
    chapter: "Uraian • Chapter 1",
    prompt: "Introduce yourself in 4–5 sentences. Mention your name, age, address, and hobby.",
    rubric: "Perlu nama, usia, alamat, dan hobi."
  },
  {
    number: 22,
    type: "essay",
    chapter: "Uraian • Chapter 1",
    prompt: "Describe your best friend in 4–5 sentences. Mention his or her physical appearance and personality.",
    rubric: "Perlu ciri fisik dan sifat."
  },
  {
    number: 23,
    type: "essay",
    chapter: "Uraian • Chapter 1",
    prompt: "Write 5 sentences about your daily activities on a school day. Include the time.",
    rubric: "Perlu jam dan verba berakhiran -s/-es bila subjek orang ketiga."
  },
  {
    number: 24,
    type: "essay",
    chapter: "Uraian • Chapter 2",
    prompt: "Write a short dialogue (at least 4 lines) between two friends who ask and answer about their favorite food or snack.",
    rubric: "Perlu pasangan tanya-jawab yang sesuai."
  },
  {
    number: 25,
    type: "essay",
    chapter: "Uraian • Chapter 2",
    prompt: "Describe your favorite food in 4–5 sentences. Mention its name, taste, and ingredients.",
    rubric: "Perlu nama, rasa, dan bahan."
  }
];

export const EXAM_PACKS = [
  {
    id: "ix_50pg",
    order: 1,
    shortLabel: "Kelas IX (50 PG)",
    badge: "KELAS IX • 50 PG",
    title: "Kelas IX — Paket Lengkap",
    subtitle: "50 Pilihan Ganda • Ch. 1–3",
    gradeTag: "KELAS IX / FASE D",
    accent: "sky",
    durationSeconds: 5400,
    mcqCount: 50,
    essayCount: 0,
    totalQuestions: 50,
    pointsPerMcq: 2,
    maxPgScore: 100,
    maxEssayScore: 0,
    generalInstructions: IX_50_INSTRUCTIONS,
    passages: IX_50_PASSAGES,
    questions: IX_50_QUESTIONS
  },
  {
    id: "ix_sem1_25",
    order: 2,
    shortLabel: "Kelas IX (20+5)",
    badge: "KELAS IX • 20 PG + 5 URAIAN",
    title: "Kelas IX — Semester 1",
    subtitle: "20 PG + 5 Uraian • Ch. 1–2",
    gradeTag: "KELAS IX • SEMESTER 1",
    accent: "indigo",
    durationSeconds: 5400,
    mcqCount: 20,
    essayCount: 5,
    totalQuestions: 25,
    pointsPerMcq: 2,
    maxPgScore: 40,
    maxEssayScore: 60,
    generalInstructions: [
      "Pilih satu jawaban yang paling tepat (A, B, C, atau D) untuk nomor 1–20, lalu tulis jawaban uraian Bahasa Inggris untuk nomor 21–25.",
      "Cakupan materi: Chapter 1 Exploring Fauna of Indonesia & Chapter 2 Taking Trips.",
      "Bacalah teks bacaan dengan teliti untuk menjawab soal nomor 1–5, 6–9, dan 15–20.",
      "Alokasi waktu 90 menit; skor PG otomatis maks 40 (20 × 2) dan 5 soal uraian bernilai maks 60 (5 × 12) diperiksa guru."
    ],
    passages: IX_SEM1_PASSAGES,
    questions: IX_SEM1_QUESTIONS
  },
  {
    id: "viii_sem1_25",
    order: 3,
    shortLabel: "Kelas VIII (20+5)",
    badge: "KELAS VIII • 20 PG + 5 URAIAN",
    title: "Kelas VIII — Semester 1",
    subtitle: "20 PG + 5 Uraian • Ch. 0–2",
    gradeTag: "KELAS VIII • SEMESTER 1",
    accent: "mint",
    durationSeconds: 5400,
    mcqCount: 20,
    essayCount: 5,
    totalQuestions: 25,
    pointsPerMcq: 2,
    maxPgScore: 40,
    maxEssayScore: 60,
    generalInstructions: [
      "Pilih satu jawaban yang paling tepat (A, B, C, atau D) untuk nomor 1–20, lalu tulis jawaban uraian Bahasa Inggris untuk nomor 21–25.",
      "Cakupan materi: Chapter 0 The Beginning, Chapter 1 Celebrating Independence Day, dan Chapter 2 Kindness Begins with Me.",
      "Bacalah teks bacaan dengan teliti untuk menjawab soal nomor 5–9 dan 14–20.",
      "Alokasi waktu 90 menit; skor PG otomatis maks 40 (20 × 2) dan 5 soal uraian bernilai maks 60 (5 × 12) diperiksa guru."
    ],
    passages: VIII_SEM1_PASSAGES,
    questions: VIII_SEM1_QUESTIONS
  },
  {
    id: "vii_sem1_25",
    order: 4,
    shortLabel: "Kelas VII (20+5)",
    badge: "KELAS VII • 20 PG + 5 URAIAN",
    title: "Kelas VII — Semester 1",
    subtitle: "20 PG + 5 Uraian • Ch. 0–2",
    gradeTag: "KELAS VII • SEMESTER 1",
    accent: "amber",
    durationSeconds: 5400,
    mcqCount: 20,
    essayCount: 5,
    totalQuestions: 25,
    pointsPerMcq: 2,
    maxPgScore: 40,
    maxEssayScore: 60,
    generalInstructions: [
      "Pilih satu jawaban yang paling tepat (A, B, C, atau D) untuk nomor 1–20, lalu tulis jawaban uraian Bahasa Inggris untuk nomor 21–25.",
      "Cakupan materi: Chapter 0 The Beginning, Chapter 1 About Me, dan Chapter 2 Culinary and Me.",
      "Bacalah teks tentang Galang dengan teliti untuk menjawab soal nomor 9–12.",
      "Alokasi waktu 90 menit; skor PG otomatis maks 40 (20 × 2) dan 5 soal uraian bernilai maks 60 (5 × 12) diperiksa guru."
    ],
    passages: VII_SEM1_PASSAGES,
    questions: VII_SEM1_QUESTIONS
  }
];

export const EXAM_PACKS_BY_ID = Object.fromEntries(EXAM_PACKS.map((p) => [p.id, p]));

export function getExamPack(examId) {
  return EXAM_PACKS_BY_ID[examId] || EXAM_PACKS_BY_ID[DEFAULT_EXAM_ID];
}

// Backward-compatible exports for default package
export const GENERAL_INSTRUCTIONS = IX_50_INSTRUCTIONS;
export const PASSAGES = IX_50_PASSAGES;
export const QUESTIONS = IX_50_QUESTIONS;
