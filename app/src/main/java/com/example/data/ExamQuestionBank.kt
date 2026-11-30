package com.example.data

import com.example.model.ExamQuestion
import com.example.model.OptionKey
import com.example.model.QuestionPassage

object ExamQuestionBank {

    val generalInstructions: List<String> = listOf(
        "Pilih satu jawaban yang paling tepat (A, B, C, atau D) pada tiap nomor.",
        "Cakupan materi: Chapter 1 Exploring Fauna of Indonesia (1–16), Chapter 2 Taking Trips (17–33), dan Chapter 3 Journey to Fantasy Worlds (34–50).",
        "Bacalah teks bacaan dengan teliti untuk menjawab soal nomor 1–7, 17–22, dan 34–40.",
        "Alokasi waktu 90 menit; jika waktu habis, timer berwarna merah dan terus berjalan. Setiap jawaban benar bernilai 2 poin (skor maksimal 100)."
    )

    val passages: Map<String, QuestionPassage> = mapOf(
        "passage_1" to QuestionPassage(
            id = "passage_1",
            title = "The Komodo Dragon",
            instruction = "Bacalah teks berikut untuk menjawab soal nomor 1 sampai 7.",
            header = "The Komodo Dragon",
            body = "The Komodo dragon is the largest living lizard in the world. It lives on Komodo Island, Rinca Island, and Flores in Indonesia. An adult Komodo dragon can grow up to three meters long and weigh about seventy kilograms. It has a long tail, strong legs, and sharp claws. The Komodo dragon eats deer, birds, and eggs. It can run fast, but only for a short distance. Because their number is decreasing, the Indonesian government protects them in Komodo National Park."
        ),
        "passage_2" to QuestionPassage(
            id = "passage_2",
            title = "My Trip to Labuan Bajo",
            instruction = "Bacalah teks berikut untuk menjawab soal nomor 17 sampai 22.",
            header = "My Trip to Labuan Bajo",
            body = "Last holiday, my family and I went to Labuan Bajo in East Nusa Tenggara. We left Jakarta at 6 a.m. and arrived in the late morning. First, we checked in at a small hotel near the harbor. After that, we took a boat to Padar Island. We hiked to the top and saw a beautiful view of three bays with different colors. Then, we went to Pink Beach and swam there. Finally, we watched Komodo dragons on Komodo Island. I was so happy and proud of Indonesia. It was an unforgettable trip."
        ),
        "passage_3" to QuestionPassage(
            id = "passage_3",
            title = "Dina and the Talking Cat",
            instruction = "Bacalah teks berikut untuk menjawab soal nomor 34 sampai 40.",
            header = "Dina and the Talking Cat",
            body = "One rainy afternoon, Dina found a small cat under a tree. To her surprise, the cat could talk. \"Please help me,\" said the cat. \"A witch took my magic crown and hid it in the old tower.\" Dina was afraid, but she wanted to help. She climbed the stairs quietly while the witch was sleeping. She found the crown in a wooden box and took it. Suddenly, the witch woke up and shouted angrily. Dina ran as fast as she could and gave the crown to the cat. The cat turned into a handsome prince, and the witch disappeared forever. Dina learned that being brave and kind can solve problems."
        )
    )

    val questions: List<ExamQuestion> = listOf(
        ExamQuestion(
            number = 1,
            prompt = "What is the text mainly about?",
            options = mapOf(
                OptionKey.A to "Komodo National Park",
                OptionKey.B to "The Komodo dragon",
                OptionKey.C to "Deer in Flores",
                OptionKey.D to "Lizards in Java"
            ),
            correctAnswer = OptionKey.B,
            explanation = "Dari kalimat pertama sampai terakhir, teks membahas Komodo dragon: ukuran, tempat tinggal, makanan, dan perlindungannya.",
            passageId = "passage_1"
        ),
        ExamQuestion(
            number = 2,
            prompt = "Where does the Komodo dragon live?",
            options = mapOf(
                OptionKey.A to "In Java, Bali, and Sumatra",
                OptionKey.B to "In Sulawesi, Papua, and Borneo",
                OptionKey.C to "In Lombok, Sumba, and Timor",
                OptionKey.D to "On Komodo Island, Rinca Island, and Flores"
            ),
            correctAnswer = OptionKey.D,
            explanation = "Lihat kalimat kedua: It lives on Komodo Island, Rinca Island, and Flores.",
            passageId = "passage_1"
        ),
        ExamQuestion(
            number = 3,
            prompt = "\"An adult Komodo dragon can grow up to three meters long.\" The word \"adult\" is closest in meaning to ...",
            options = mapOf(
                OptionKey.A to "fully grown",
                OptionKey.B to "baby",
                OptionKey.C to "weak",
                OptionKey.D to "young"
            ),
            correctAnswer = OptionKey.A,
            explanation = "Adult artinya dewasa, yaitu sudah tumbuh penuh (fully grown).",
            passageId = "passage_1"
        ),
        ExamQuestion(
            number = 4,
            prompt = "Which food is NOT eaten by the Komodo dragon according to the text?",
            options = mapOf(
                OptionKey.A to "Deer",
                OptionKey.B to "Birds",
                OptionKey.C to "Grass",
                OptionKey.D to "Eggs"
            ),
            correctAnswer = OptionKey.C,
            explanation = "Teks menyebut deer, birds, and eggs. Rumput (grass) tidak disebut.",
            passageId = "passage_1"
        ),
        ExamQuestion(
            number = 5,
            prompt = "Why does the Indonesian government protect the Komodo dragon?",
            options = mapOf(
                OptionKey.A to "Because they run fast",
                OptionKey.B to "Because their number is decreasing",
                OptionKey.C to "Because they live on islands",
                OptionKey.D to "Because they eat deer"
            ),
            correctAnswer = OptionKey.B,
            explanation = "Kalimat terakhir: Because their number is decreasing, the Indonesian government protects them.",
            passageId = "passage_1"
        ),
        ExamQuestion(
            number = 6,
            prompt = "\"It has a long tail, strong legs, and sharp claws.\" This sentence describes the Komodo dragon's ...",
            options = mapOf(
                OptionKey.A to "physical appearance",
                OptionKey.B to "habitat",
                OptionKey.C to "daily activity",
                OptionKey.D to "favorite food"
            ),
            correctAnswer = OptionKey.A,
            explanation = "Ekor, kaki, dan cakar adalah bagian tubuh yang menjelaskan ciri fisik (physical appearance).",
            passageId = "passage_1"
        ),
        ExamQuestion(
            number = 7,
            prompt = "\"It can run fast, but only for a short distance.\" The word \"It\" refers to ...",
            options = mapOf(
                OptionKey.A to "Komodo Island",
                OptionKey.B to "the deer",
                OptionKey.C to "the government",
                OptionKey.D to "the Komodo dragon"
            ),
            correctAnswer = OptionKey.D,
            explanation = "Kata ganti it mengacu pada hewan yang dibahas di kalimat sebelumnya: the Komodo dragon.",
            passageId = "passage_1"
        ),
        ExamQuestion(
            number = 8,
            prompt = "The orangutan ___ in the rainforests of Kalimantan and Sumatra.",
            options = mapOf(
                OptionKey.A to "live",
                OptionKey.B to "living",
                OptionKey.C to "lives",
                OptionKey.D to "lived"
            ),
            correctAnswer = OptionKey.C,
            explanation = "Fakta umum memakai simple present. Subjek tunggal the orangutan memakai verb + s: lives."
        ),
        ExamQuestion(
            number = 9,
            prompt = "An elephant is ___ than a cat.",
            options = mapOf(
                OptionKey.A to "big",
                OptionKey.B to "bigger",
                OptionKey.C to "biggest",
                OptionKey.D to "more big"
            ),
            correctAnswer = OptionKey.B,
            explanation = "Ada kata than untuk perbandingan 2 hal (comparative). Big menjadi bigger."
        ),
        ExamQuestion(
            number = 10,
            prompt = "The Javan rhino is one of ___ animals in the world.",
            options = mapOf(
                OptionKey.A to "the rarest",
                OptionKey.B to "rare",
                OptionKey.C to "rarer",
                OptionKey.D to "more rare"
            ),
            correctAnswer = OptionKey.A,
            explanation = "Pola one of the + superlative. Rare menjadi the rarest."
        ),
        ExamQuestion(
            number = 11,
            prompt = "Which word means \"in danger of disappearing from the earth\"?",
            options = mapOf(
                OptionKey.A to "Domestic",
                OptionKey.B to "Harmless",
                OptionKey.C to "Endangered",
                OptionKey.D to "Wild"
            ),
            correctAnswer = OptionKey.C,
            explanation = "Endangered berarti terancam punah."
        ),
        ExamQuestion(
            number = 12,
            prompt = "A place where an animal lives naturally is called its ...",
            options = mapOf(
                OptionKey.A to "diet",
                OptionKey.B to "predator",
                OptionKey.C to "skin",
                OptionKey.D to "habitat"
            ),
            correctAnswer = OptionKey.D,
            explanation = "Habitat adalah tempat hidup alami hewan."
        ),
        ExamQuestion(
            number = 13,
            prompt = "The Cenderawasih from Papua is also known as the Bird of ...",
            options = mapOf(
                OptionKey.A to "Paradise",
                OptionKey.B to "Prey",
                OptionKey.C to "Night",
                OptionKey.D to "Peace"
            ),
            correctAnswer = OptionKey.A,
            explanation = "Cenderawasih dikenal sebagai Bird of Paradise."
        ),
        ExamQuestion(
            number = 14,
            prompt = "In a descriptive text about an animal, the part that introduces the animal (what it is and where it lives) is called ...",
            options = mapOf(
                OptionKey.A to "complication",
                OptionKey.B to "identification",
                OptionKey.C to "resolution",
                OptionKey.D to "reorientation"
            ),
            correctAnswer = OptionKey.B,
            explanation = "Struktur teks deskriptif terdiri dari identification dan description."
        ),
        ExamQuestion(
            number = 15,
            prompt = "We ___ protect endangered animals so that they will not become extinct.",
            options = mapOf(
                OptionKey.A to "should to",
                OptionKey.B to "shoulds",
                OptionKey.C to "should",
                OptionKey.D to "are should"
            ),
            correctAnswer = OptionKey.C,
            explanation = "Setelah modal should langsung diikuti kata kerja dasar (protect)."
        ),
        ExamQuestion(
            number = 16,
            prompt = "Sumatran tigers are almost extinct because of illegal hunting and ___.",
            options = mapOf(
                OptionKey.A to "vaccination",
                OptionKey.B to "celebration",
                OptionKey.C to "decoration",
                OptionKey.D to "deforestation"
            ),
            correctAnswer = OptionKey.D,
            explanation = "Deforestation berarti penebangan hutan yang mengancam habitat harimau."
        ),
        ExamQuestion(
            number = 17,
            prompt = "What is the text mainly about?",
            options = mapOf(
                OptionKey.A to "How to travel to Komodo Island",
                OptionKey.B to "The writer's personal experience on a trip to Labuan Bajo",
                OptionKey.C to "A hotel in Labuan Bajo",
                OptionKey.D to "A description of Pink Beach"
            ),
            correctAnswer = OptionKey.B,
            explanation = "Teks recount ini menceritakan pengalaman pribadi penulis berlibur ke Labuan Bajo.",
            passageId = "passage_2"
        ),
        ExamQuestion(
            number = 18,
            prompt = "When did the writer go to Labuan Bajo?",
            options = mapOf(
                OptionKey.A to "Last holiday",
                OptionKey.B to "Next holiday",
                OptionKey.C to "Every holiday",
                OptionKey.D to "Tomorrow"
            ),
            correctAnswer = OptionKey.A,
            explanation = "Kalimat pertama: Last holiday, my family and I went to Labuan Bajo.",
            passageId = "passage_2"
        ),
        ExamQuestion(
            number = 19,
            prompt = "What did the writer do after checking in at the hotel?",
            options = mapOf(
                OptionKey.A to "They swam at Pink Beach",
                OptionKey.B to "They watched Komodo dragons",
                OptionKey.C to "They took a boat to Padar Island",
                OptionKey.D to "They went back to Jakarta"
            ),
            correctAnswer = OptionKey.C,
            explanation = "First, we checked in at a small hotel. After that, we took a boat to Padar Island.",
            passageId = "passage_2"
        ),
        ExamQuestion(
            number = 20,
            prompt = "Which activity did the writer do last?",
            options = mapOf(
                OptionKey.A to "Hiking on Padar Island",
                OptionKey.B to "Swimming at Pink Beach",
                OptionKey.C to "Checking in at the hotel",
                OptionKey.D to "Watching Komodo dragons"
            ),
            correctAnswer = OptionKey.D,
            explanation = "Kata Finally menandai kegiatan terakhir: Finally, we watched Komodo dragons on Komodo Island.",
            passageId = "passage_2"
        ),
        ExamQuestion(
            number = 21,
            prompt = "\"Finally, we watched Komodo dragons.\" The word \"finally\" is used to show ...",
            options = mapOf(
                OptionKey.A to "the last event",
                OptionKey.B to "the first event",
                OptionKey.C to "a reason",
                OptionKey.D to "a contrast"
            ),
            correctAnswer = OptionKey.A,
            explanation = "Finally dipakai untuk menunjukkan kejadian paling akhir.",
            passageId = "passage_2"
        ),
        ExamQuestion(
            number = 22,
            prompt = "How did the writer feel about the trip?",
            options = mapOf(
                OptionKey.A to "Bored and tired",
                OptionKey.B to "Happy and proud",
                OptionKey.C to "Angry and sad",
                OptionKey.D to "Afraid and worried"
            ),
            correctAnswer = OptionKey.B,
            explanation = "Penulis menulis: I was so happy and proud of Indonesia.",
            passageId = "passage_2"
        ),
        ExamQuestion(
            number = 23,
            prompt = "Last week, my class ___ to a national park.",
            options = mapOf(
                OptionKey.A to "go",
                OptionKey.B to "goes",
                OptionKey.C to "going",
                OptionKey.D to "went"
            ),
            correctAnswer = OptionKey.D,
            explanation = "Last week menandakan lampau (simple past). Bentuk V2 dari go adalah went."
        ),
        ExamQuestion(
            number = 24,
            prompt = "What is the past form of the verb \"see\"?",
            options = mapOf(
                OptionKey.A to "seen",
                OptionKey.B to "seed",
                OptionKey.C to "saw",
                OptionKey.D to "sees"
            ),
            correctAnswer = OptionKey.C,
            explanation = "Bentuk lampau (V2) dari see adalah saw."
        ),
        ExamQuestion(
            number = 25,
            prompt = "We ___ at the hotel at 3 p.m. yesterday.",
            options = mapOf(
                OptionKey.A to "arrived",
                OptionKey.B to "arrive",
                OptionKey.C to "arrives",
                OptionKey.D to "arriving"
            ),
            correctAnswer = OptionKey.A,
            explanation = "Yesterday menandakan simple past. Arrive adalah regular verb -> arrived."
        ),
        ExamQuestion(
            number = 26,
            prompt = "I ___ swim in the sea because the water was cold.",
            options = mapOf(
                OptionKey.A to "don't",
                OptionKey.B to "didn't",
                OptionKey.C to "wasn't",
                OptionKey.D to "not"
            ),
            correctAnswer = OptionKey.B,
            explanation = "Kalimat negatif simple past dengan kata kerja dasar swim menggunakan didn't."
        ),
        ExamQuestion(
            number = 27,
            prompt = "___ you enjoy the trip yesterday?",
            options = mapOf(
                OptionKey.A to "Do",
                OptionKey.B to "Does",
                OptionKey.C to "Did",
                OptionKey.D to "Are"
            ),
            correctAnswer = OptionKey.C,
            explanation = "Kalimat tanya simple past diawali Did + S + V1."
        ),
        ExamQuestion(
            number = 28,
            prompt = "Choose the best connectors: \"___, we packed our bags. ___, we took a taxi to the airport.\"",
            options = mapOf(
                OptionKey.A to "Finally, First",
                OptionKey.B to "After that, First",
                OptionKey.C to "Finally, Then",
                OptionKey.D to "First, After that"
            ),
            correctAnswer = OptionKey.D,
            explanation = "Urutan awal memakai First, lalu dilanjutkan After that."
        ),
        ExamQuestion(
            number = 29,
            prompt = "Which time expression is used with the simple past?",
            options = mapOf(
                OptionKey.A to "Last month",
                OptionKey.B to "Next week",
                OptionKey.C to "Right now",
                OptionKey.D to "Every morning"
            ),
            correctAnswer = OptionKey.A,
            explanation = "Last month adalah penanda waktu lampau."
        ),
        ExamQuestion(
            number = 30,
            prompt = "Which sentence is correct?",
            options = mapOf(
                OptionKey.A to "We visit Borobudur last year.",
                OptionKey.B to "We visiting Borobudur last year.",
                OptionKey.C to "We visited Borobudur last year.",
                OptionKey.D to "We was visit Borobudur last year."
            ),
            correctAnswer = OptionKey.C,
            explanation = "Last year membutuhkan kata kerja lampau V2: visited."
        ),
        ExamQuestion(
            number = 31,
            prompt = "I ___ some souvenirs for my friends at the market.",
            options = mapOf(
                OptionKey.A to "buy",
                OptionKey.B to "bought",
                OptionKey.C to "buyed",
                OptionKey.D to "buys"
            ),
            correctAnswer = OptionKey.B,
            explanation = "Bentuk lampau dari buy adalah bought."
        ),
        ExamQuestion(
            number = 32,
            prompt = "In a recount text, the part that tells who, where, and when is called ...",
            options = mapOf(
                OptionKey.A to "events",
                OptionKey.B to "reorientation",
                OptionKey.C to "complication",
                OptionKey.D to "orientation"
            ),
            correctAnswer = OptionKey.D,
            explanation = "Orientation memperkenalkan tokoh, tempat, dan waktu pada teks recount."
        ),
        ExamQuestion(
            number = 33,
            prompt = "Arrange the sentences into a good paragraph.\n1. Then we hiked to the waterfall.\n2. We arrived at the camp at noon.\n3. Last Sunday, our class went to Cibodas.\n4. Finally, we went home happily.",
            options = mapOf(
                OptionKey.A to "3 - 2 - 1 - 4",
                OptionKey.B to "2 - 3 - 1 - 4",
                OptionKey.C to "3 - 1 - 2 - 4",
                OptionKey.D to "1 - 2 - 3 - 4"
            ),
            correctAnswer = OptionKey.A,
            explanation = "Urutan kronologis: pergi ke Cibodas (3), tiba di perkemahan (2), hiking ke air terjun (1), pulang (4)."
        ),
        ExamQuestion(
            number = 34,
            prompt = "Who is the main character of the story?",
            options = mapOf(
                OptionKey.A to "The cat",
                OptionKey.B to "The witch",
                OptionKey.C to "Dina",
                OptionKey.D to "The prince"
            ),
            correctAnswer = OptionKey.C,
            explanation = "Dina adalah tokoh utama yang paling banyak diceritakan dan menolong kucing.",
            passageId = "passage_3"
        ),
        ExamQuestion(
            number = 35,
            prompt = "Where did the witch hide the magic crown?",
            options = mapOf(
                OptionKey.A to "Under a tree",
                OptionKey.B to "In the old tower",
                OptionKey.C to "In a small house",
                OptionKey.D to "In the forest"
            ),
            correctAnswer = OptionKey.B,
            explanation = "A witch took my magic crown and hid it in the old tower.",
            passageId = "passage_3"
        ),
        ExamQuestion(
            number = 36,
            prompt = "What was the cat's problem?",
            options = mapOf(
                OptionKey.A to "It was very hungry",
                OptionKey.B to "It lost its way home",
                OptionKey.C to "It was sick",
                OptionKey.D to "A witch took its magic crown"
            ),
            correctAnswer = OptionKey.D,
            explanation = "Masalahnya adalah penyihir mencuri mahkota sihir milik kucing.",
            passageId = "passage_3"
        ),
        ExamQuestion(
            number = 37,
            prompt = "How was the problem solved?",
            options = mapOf(
                OptionKey.A to "The witch gave the crown back",
                OptionKey.B to "The prince fought the witch",
                OptionKey.C to "Dina took the crown and gave it to the cat",
                OptionKey.D to "The cat climbed the tower"
            ),
            correctAnswer = OptionKey.C,
            explanation = "Dina mengambil mahkota dari kotak kayu dan memberikannya kepada kucing.",
            passageId = "passage_3"
        ),
        ExamQuestion(
            number = 38,
            prompt = "What can we learn from the story?",
            options = mapOf(
                OptionKey.A to "We should be brave and kind to help others",
                OptionKey.B to "We should never trust animals",
                OptionKey.C to "We should stay at home when it rains",
                OptionKey.D to "We should be afraid of strangers"
            ),
            correctAnswer = OptionKey.A,
            explanation = "Pesan moral: Dina learned that being brave and kind can solve problems.",
            passageId = "passage_3"
        ),
        ExamQuestion(
            number = 39,
            prompt = "\"Dina was afraid, but she wanted to help.\" The word \"but\" shows ...",
            options = mapOf(
                OptionKey.A to "addition",
                OptionKey.B to "contrast",
                OptionKey.C to "reason",
                OptionKey.D to "result"
            ),
            correctAnswer = OptionKey.B,
            explanation = "Kata but (tetapi) menunjukkan hubungan kontras/pertentangan.",
            passageId = "passage_3"
        ),
        ExamQuestion(
            number = 40,
            prompt = "Where and when does the story begin?",
            options = mapOf(
                OptionKey.A to "In a tower at night",
                OptionKey.B to "At school in the morning",
                OptionKey.C to "In a house on a sunny day",
                OptionKey.D to "Under a tree on a rainy afternoon"
            ),
            correctAnswer = OptionKey.D,
            explanation = "One rainy afternoon, Dina found a small cat under a tree.",
            passageId = "passage_3"
        ),
        ExamQuestion(
            number = 41,
            prompt = "Dina ___ the stairs quietly and found the crown.",
            options = mapOf(
                OptionKey.A to "climb",
                OptionKey.B to "climbs",
                OptionKey.C to "climbed",
                OptionKey.D to "climbing"
            ),
            correctAnswer = OptionKey.C,
            explanation = "Cerita memakai simple past. Climb adalah regular verb -> climbed."
        ),
        ExamQuestion(
            number = 42,
            prompt = "The tower ___ very old and dark.",
            options = mapOf(
                OptionKey.A to "was",
                OptionKey.B to "were",
                OptionKey.C to "is",
                OptionKey.D to "are"
            ),
            correctAnswer = OptionKey.A,
            explanation = "Subjek tunggal the tower di masa lampau memakai was."
        ),
        ExamQuestion(
            number = 43,
            prompt = "The children ___ happy when they heard the story.",
            options = mapOf(
                OptionKey.A to "was",
                OptionKey.B to "were",
                OptionKey.C to "is",
                OptionKey.D to "be"
            ),
            correctAnswer = OptionKey.B,
            explanation = "The children adalah subjek jamak di masa lampau sehingga memakai were."
        ),
        ExamQuestion(
            number = 44,
            prompt = "Which one is the correct generic structure of a narrative text?",
            options = mapOf(
                OptionKey.A to "Resolution - Orientation - Complication",
                OptionKey.B to "Complication - Resolution - Orientation",
                OptionKey.C to "Orientation - Resolution - Complication",
                OptionKey.D to "Orientation - Complication - Resolution"
            ),
            correctAnswer = OptionKey.D,
            explanation = "Urutan struktur narrative text adalah Orientation - Complication - Resolution."
        ),
        ExamQuestion(
            number = 45,
            prompt = "\"Suddenly, the witch woke up and shouted angrily.\" The word \"suddenly\" is used to show ...",
            options = mapOf(
                OptionKey.A to "an unexpected event",
                OptionKey.B to "a habit",
                OptionKey.C to "a reason",
                OptionKey.D to "a place"
            ),
            correctAnswer = OptionKey.A,
            explanation = "Suddenly berarti tiba-tiba, menandakan kejadian tak terduga."
        ),
        ExamQuestion(
            number = 46,
            prompt = "\"The cat turned into a handsome prince.\" The word \"handsome\" is closest in meaning to ...",
            options = mapOf(
                OptionKey.A to "ugly",
                OptionKey.B to "clever",
                OptionKey.C to "good-looking",
                OptionKey.D to "tired"
            ),
            correctAnswer = OptionKey.C,
            explanation = "Handsome (tampan) bersinonim dengan good-looking."
        ),
        ExamQuestion(
            number = 47,
            prompt = "\"The witch disappeared forever.\" The opposite of \"disappeared\" is ...",
            options = mapOf(
                OptionKey.A to "vanished",
                OptionKey.B to "left",
                OptionKey.C to "hid",
                OptionKey.D to "appeared"
            ),
            correctAnswer = OptionKey.D,
            explanation = "Lawan kata disappeared (menghilang) adalah appeared (muncul)."
        ),
        ExamQuestion(
            number = 48,
            prompt = "In the folktale of Timun Mas, who chased the girl?",
            options = mapOf(
                OptionKey.A to "Malin Kundang",
                OptionKey.B to "Buto Ijo",
                OptionKey.C to "Sangkuriang",
                OptionKey.D to "Si Pitung"
            ),
            correctAnswer = OptionKey.B,
            explanation = "Timun Mas dikejar oleh raksasa bernama Buto Ijo."
        ),
        ExamQuestion(
            number = 49,
            prompt = "In the folktale of Timun Mas, the salt that she threw turned into a ...",
            options = mapOf(
                OptionKey.A to "sea",
                OptionKey.B to "bamboo forest",
                OptionKey.C to "cucumber field",
                OptionKey.D to "volcano"
            ),
            correctAnswer = OptionKey.A,
            explanation = "Garam yang dilempar Timun Mas berubah menjadi lautan (sea)."
        ),
        ExamQuestion(
            number = 50,
            prompt = "Which phrase is commonly used to begin a fantasy story or folktale?",
            options = mapOf(
                OptionKey.A to "In conclusion",
                OptionKey.B to "First of all",
                OptionKey.C to "Once upon a time",
                OptionKey.D to "As a result"
            ),
            correctAnswer = OptionKey.C,
            explanation = "Once upon a time adalah ungkapan pembuka khas cerita fantasi atau dongeng."
        )
    )

    fun calculateCorrectCount(answers: List<String>): Int {
        var count = 0
        questions.forEachIndexed { idx, question ->
            val chosen = OptionKey.fromCode(answers.getOrNull(idx))
            if (chosen == question.correctAnswer) {
                count++
            }
        }
        return count
    }

    fun calculateScore(correctCount: Int): Int = (correctCount * 2).coerceIn(0, 100)
}
