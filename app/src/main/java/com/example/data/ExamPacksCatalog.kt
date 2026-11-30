package com.example.data

import com.example.model.ExamPack
import com.example.model.ExamQuestion
import com.example.model.OptionKey
import com.example.model.QuestionPassage
import com.example.model.QuestionType

object ExamPacksCatalog {

    const val DEFAULT_EXAM_ID = "ix_50pg"

    private fun mcq(
        number: Int,
        chapter: String,
        prompt: String,
        a: String,
        b: String,
        c: String,
        d: String,
        correct: OptionKey,
        passageId: String? = null
    ) = ExamQuestion(
        number = number,
        prompt = prompt,
        options = mapOf(
            OptionKey.A to a,
            OptionKey.B to b,
            OptionKey.C to c,
            OptionKey.D to d
        ),
        correctAnswer = correct,
        passageId = passageId,
        type = QuestionType.MCQ,
        chapter = chapter
    )

    private fun essay(
        number: Int,
        chapter: String,
        prompt: String,
        rubric: String
    ) = ExamQuestion(
        number = number,
        prompt = prompt,
        type = QuestionType.ESSAY,
        chapter = chapter,
        rubric = rubric
    )

    private val ixSem1Passages = mapOf(
        "ix2_p1" to QuestionPassage(
            id = "ix2_p1",
            title = "The Proboscis Monkey (Bekantan)",
            instruction = "Bacalah teks berikut untuk menjawab soal nomor 1 sampai 5.",
            header = "Text for questions 1–5",
            body = "The proboscis monkey, or bekantan, is a unique animal from Borneo. It is easy to recognise because of its long, big nose. Only male monkeys have this big nose. Adult males can weigh up to 24 kg, while females are smaller. Bekantan live in mangrove forests and along rivers. They are good swimmers and eat leaves, fruits, and seeds. Unfortunately, bekantan are endangered because their forests are cut down for farms and housing."
        ),
        "ix2_p2" to QuestionPassage(
            id = "ix2_p2",
            title = "Orangutans and Gorillas",
            instruction = "Bacalah teks berikut untuk menjawab soal nomor 6 sampai 9.",
            header = "Text for questions 6–9",
            body = "Orangutans and gorillas are both great apes, but they are different. Orangutans live in Sumatra and Borneo, while gorillas live in Africa. Orangutans have long reddish-brown hair, but gorillas have short black hair. Orangutans spend most of their time in trees, but gorillas usually stay on the ground. Both eat mostly plants, and gorillas are heavier."
        ),
        "ix2_p3" to QuestionPassage(
            id = "ix2_p3",
            title = "Baluran National Park Trip",
            instruction = "Bacalah teks berikut untuk menjawab soal nomor 15 sampai 20.",
            header = "Text for questions 15–20",
            body = "Last month, my class visited Baluran National Park in East Java. We left school at 5 a.m. and arrived at 10 a.m. First, a ranger told us the park rules: we must not feed the animals, we must not make loud noises, and we must keep the park clean. Then, we walked to Bekol Savanna. We saw deer, buffalo, and peacocks. After lunch, we went to Bama Beach and took photos. We got back to school at 8 p.m. It was a tiring but unforgettable trip."
        )
    )

    private val ixSem1Questions = listOf(
        mcq(1, "Chapter 1: Fauna", "What is the text about?", "A snake in Borneo.", "A farm in Kalimantan.", "A river in Borneo.", "A unique monkey from Borneo.", OptionKey.D, "ix2_p1"),
        mcq(2, "Chapter 1: Fauna", "Which statement is TRUE according to the text?", "Only male bekantan have big noses.", "Both male and female bekantan have big noses.", "Females are bigger than males.", "Bekantan live in deserts.", OptionKey.A, "ix2_p1"),
        mcq(3, "Chapter 1: Fauna", "Where do bekantan live?", "In mountains", "In savannas", "In mangrove forests and along rivers", "In caves", OptionKey.C, "ix2_p1"),
        mcq(4, "Chapter 1: Fauna", "Why are bekantan endangered?", "They eat too much.", "Their forests are cut down.", "They cannot swim.", "They have too many predators.", OptionKey.B, "ix2_p1"),
        mcq(5, "Chapter 1: Fauna", "The word “unique” is closest in meaning to ...", "special", "common", "dangerous", "noisy", OptionKey.A, "ix2_p1"),
        mcq(6, "Chapter 1: Fauna", "Where do gorillas live?", "Borneo", "Sumatra", "Australia", "Africa", OptionKey.D, "ix2_p2"),
        mcq(7, "Chapter 1: Fauna", "Which statement describes orangutans?", "They have short black hair.", "They spend most of their time in trees.", "They are heavier than gorillas.", "They live in Africa.", OptionKey.B, "ix2_p2"),
        mcq(8, "Chapter 1: Fauna", "What do orangutans and gorillas have in common?", "Both live in Borneo.", "Both have black hair.", "Both are great apes.", "Both stay on the ground.", OptionKey.C, "ix2_p2"),
        mcq(9, "Chapter 1: Fauna", "“Orangutans live in trees, ... gorillas stay on the ground.” The best connector is ...", "but", "because", "so", "and", OptionKey.A, "ix2_p2"),
        mcq(10, "Chapter 1: Fauna", "Komodo dragons ... on small islands in East Nusa Tenggara.", "lives", "is living", "live", "lived", OptionKey.C),
        mcq(11, "Chapter 1: Fauna", "In a descriptive (report) text, the part that introduces the animal in general is the ...", "conclusion", "complication", "moral", "general statement", OptionKey.D),
        mcq(12, "Chapter 1: Fauna", "The Javan hawk-eagle is the national bird of Indonesia. It ... a sharp beak and strong claws.", "have", "has", "having", "are", OptionKey.B),
        mcq(13, "Chapter 1: Fauna", "An elephant is ... than a cat.", "big", "bigger", "biggest", "more big", OptionKey.B),
        mcq(14, "Chapter 1: Fauna", "The Sumatran tiger is ... of all tigers.", "the smallest", "smaller", "small", "smallest", OptionKey.A),
        mcq(15, "Chapter 2: Taking Trips", "Where did the class go?", "Bromo National Park", "Komodo National Park", "Ujung Kulon National Park", "Baluran National Park", OptionKey.D, "ix2_p3"),
        mcq(16, "Chapter 2: Taking Trips", "What time did they arrive at the park?", "5 a.m.", "8 p.m.", "10 a.m.", "12 p.m.", OptionKey.C, "ix2_p3"),
        mcq(17, "Chapter 2: Taking Trips", "Which is NOT a rule mentioned by the ranger?", "Do not feed the animals.", "Do not make loud noises.", "Do not take photos.", "Keep the park clean.", OptionKey.C, "ix2_p3"),
        mcq(18, "Chapter 2: Taking Trips", "“It was a tiring but unforgettable trip.” It means the writer was ...", "bored", "not having fun", "hating the trip", "tired but will always remember the trip", OptionKey.D, "ix2_p3"),
        mcq(19, "Chapter 2: Taking Trips", "Visitors ... throw rubbish in the park.", "mustn’t", "must", "can", "will", OptionKey.A, "ix2_p3"),
        mcq(20, "Chapter 2: Taking Trips", "Next month, my family ... to Ujung Kulon National Park.", "go", "are going", "went", "going", OptionKey.B, "ix2_p3"),
        essay(21, "Uraian • Chapter 1", "Describe an Indonesian animal of your choice in 5–6 sentences. Mention its appearance, habitat, and food.", "Perlu ciri fisik, habitat, dan makanan menggunakan simple present."),
        essay(22, "Uraian • Chapter 1", "Compare orangutans and gorillas. Write two differences and one similarity.", "Contoh perbedaan: tempat tinggal, warna rambut, kebiasaan di pohon atau di tanah; persamaan: sama-sama kera besar dan pemakan tumbuhan."),
        essay(23, "Uraian • Chapter 1", "Why are bekantan endangered? Write two things we can do to help protect them (3–4 sentences).", "Penyebab: hutan ditebang; solusi misalnya menjaga hutan bakau dan tidak menebang hutan sembarangan."),
        essay(24, "Uraian • Chapter 2", "Tell about a trip you took. Mention where, when, with whom, and what you did. Use the past tense (5–6 sentences).", "Perlu verba lampau (past tense) dan urutan kegiatan yang jelas."),
        essay(25, "Uraian • Chapter 2", "Write four rules for visitors to a national park. Use “must” and “mustn’t”.", "Perlu 4 aturan dengan penggunaan must dan mustn’t yang tepat.")
    )

    private val viiiSem1Passages = mapOf(
        "viii_p1" to QuestionPassage(
            id = "viii_p1",
            title = "Panjat Pinang on Independence Day",
            instruction = "Bacalah teks berikut untuk menjawab soal nomor 5 sampai 9.",
            header = "Text for questions 5–9",
            body = "Panjat Pinang is a popular competition on Independence Day. Last August, my neighbourhood held the competition in the field near my house. First, the committee greased a tall pole and hung prizes on top, such as bikes, snacks, and T-shirts. Then, four teams of teenagers tried to climb it. They stood on each other’s shoulders, but the pole was very slippery. They fell many times. After two hours, the team from RT 05 finally reached the top. Everybody cheered and clapped. I felt excited and proud of them. After that, we ate together and shared the prizes."
        ),
        "viii_p2" to QuestionPassage(
            id = "viii_p2",
            title = "Ellie and the Small Bird",
            instruction = "Bacalah cerita berikut untuk menjawab soal nomor 14 sampai 20.",
            header = "Text for questions 14–20",
            body = "Once upon a time, there was a little elephant named Ellie. She lived in a big forest with her friends. One day, Ellie saw a small bird crying under a tree. “What is wrong?” asked Ellie. “I lost my nest in the storm,” said the bird sadly. Ellie felt sorry for the bird. She used her long trunk to lift the branches and built a new nest. The bird was very happy. “Thank you, Ellie! You are very kind,” she said. Since then, they became best friends."
        )
    )

    private val viiiSem1Questions = listOf(
        mcq(1, "Chapter 0: The Beginning", "Teacher: “Please pay attention, everyone.” It means ...", "Please talk.", "Please listen carefully.", "Please go out.", "Please sit down.", OptionKey.B),
        mcq(2, "Chapter 0: The Beginning", "Friend: “You did a great job in the presentation!” The best response is ...", "Never mind.", "I don’t think so.", "Sorry.", "Thank you. I’m glad you liked it.", OptionKey.D),
        mcq(3, "Chapter 1: Independence Day", "Which expression is used to congratulate someone?", "Well done!", "Excuse me!", "I’m sorry!", "Please wait!", OptionKey.A),
        mcq(4, "Chapter 1: Independence Day", "Choose the correct order of time connectives: “..., I woke up early. ..., I put on my uniform. ..., I went to the parade.”", "Finally, First, Then", "Then, First, Finally", "First, Then, Finally", "Finally, Then, First", OptionKey.C),
        mcq(5, "Chapter 1: Independence Day", "What is the text about?", "A cooking contest.", "A school parade.", "A bike race.", "A competition on Independence Day.", OptionKey.D, "viii_p1"),
        mcq(6, "Chapter 1: Independence Day", "Where was the competition held?", "At school.", "In the field near the writer’s house.", "In the town square.", "In a stadium.", OptionKey.B, "viii_p1"),
        mcq(7, "Chapter 1: Independence Day", "What did the committee do first?", "Greased a tall pole and hung prizes.", "Gave out the prizes.", "Cheered and clapped.", "Climbed the pole.", OptionKey.A, "viii_p1"),
        mcq(8, "Chapter 1: Independence Day", "Who reached the top of the pole?", "The team from RT 01.", "The writer.", "The team from RT 05.", "The committee.", OptionKey.C, "viii_p1"),
        mcq(9, "Chapter 1: Independence Day", "How did the writer feel?", "Angry", "Bored", "Sad", "Excited and proud", OptionKey.D, "viii_p1"),
        mcq(10, "Chapter 1: Independence Day", "Last Sunday, we ... the parade in the city.", "watched", "watch", "watches", "watching", OptionKey.A),
        mcq(11, "Chapter 1: Independence Day", "Sinta ... a gold medal yesterday.", "win", "won", "wins", "winning", OptionKey.B),
        mcq(12, "Chapter 1: Independence Day", "The past form of “catch” is ...", "catched", "catches", "caught", "catching", OptionKey.C),
        mcq(13, "Chapter 1: Independence Day", "“Dear Rafi, congratulations on winning the badminton match! We are proud of you. — Dimas.” The purpose of the card is ...", "to congratulate Rafi", "to invite Rafi", "to apologize to Rafi", "to thank Rafi", OptionKey.A),
        mcq(14, "Chapter 2: Kindness", "How did the bird feel at first?", "Proud", "Angry", "Happy", "Sad", OptionKey.D, "viii_p2"),
        mcq(15, "Chapter 2: Kindness", "Why did Ellie help the bird?", "She wanted a prize.", "She was afraid.", "She felt sorry for the bird.", "She was bored.", OptionKey.C, "viii_p2"),
        mcq(16, "Chapter 2: Kindness", "What kind of character is Ellie?", "Selfish", "Kind", "Lazy", "Rude", OptionKey.B, "viii_p2"),
        mcq(17, "Chapter 2: Kindness", "What can we learn from the story?", "Never trust strangers.", "Always sleep early.", "Practice makes perfect.", "We should help others in need.", OptionKey.D, "viii_p2"),
        mcq(18, "Chapter 2: Kindness", "What happened after Ellie built the new nest?", "The bird was very happy.", "The storm came again.", "Ellie left the forest.", "The bird flew away angrily.", OptionKey.A, "viii_p2"),
        mcq(19, "Chapter 2: Kindness", "Ellie ... a small bird crying under a tree.", "sees", "saw", "seeing", "seen", OptionKey.B, "viii_p2"),
        mcq(20, "Chapter 2: Kindness", "Arrange the events: (1) The bird thanked Ellie. (2) Ellie saw a crying bird. (3) Ellie built a new nest. (4) A storm destroyed the bird’s nest.", "2-4-3-1", "4-3-2-1", "4-2-3-1", "1-2-3-4", OptionKey.C, "viii_p2"),
        essay(21, "Uraian • Chapter 1", "Tell about your experience at an Independence Day event (or a school event) in 5–6 sentences. Use time connectives (first, then, after that, finally) and the past tense.", "Perlu urutan peristiwa dengan time connectives dan verba lampau."),
        essay(22, "Uraian • Chapter 1", "Your friend won a competition. Write a short congratulation card (3–4 sentences) to him or her.", "Perlu ucapan selamat, alasan bangga, dan penutup."),
        essay(23, "Uraian • Chapter 2", "Retell the story of Ellie and the bird in your own words (4–5 sentences). Use the past tense.", "Urutan benar: badai, burung menangis, Ellie membantu, burung berterima kasih."),
        essay(24, "Uraian • Chapter 2", "Mention two traits of Ellie and give evidence for each from the story.", "Contoh: kind (membangun sarang baru), caring (merasa kasihan dan bertanya)."),
        essay(25, "Uraian • Chapter 0", "Write a short dialogue (at least 4 lines) in which you praise your friend’s performance and your friend responds.", "Perlu pujian dan respons yang sopan.")
    )

    private val viiSem1Passages = mapOf(
        "vii_p1" to QuestionPassage(
            id = "vii_p1",
            title = "About Galang",
            instruction = "Bacalah teks berikut untuk menjawab soal nomor 9 sampai 12.",
            header = "Text for questions 9–12",
            body = "Hello, my name is Galang. I am thirteen years old. I live in Pontianak, Kalimantan. I am tall and slim. I have short straight black hair and brown eyes. I am friendly and diligent. My hobby is playing badminton. I play it with my friends every Saturday afternoon. On school days, I get up at 5 o’clock, take a bath, and have breakfast. Then I go to school by bicycle."
        )
    )

    private val viiSem1Questions = listOf(
        mcq(1, "Chapter 0: The Beginning", "It is 03.45. We say, “It is ...”", "half past three", "a quarter past three", "a quarter to four", "ten to four", OptionKey.C),
        mcq(2, "Chapter 0: The Beginning", "Today is 22 March. We say, “Today is March the ...”", "twenty-two", "twenty-second", "twenty-twice", "two twenty", OptionKey.B),
        mcq(3, "Chapter 0: The Beginning", "My father’s sister is my ...", "aunt", "uncle", "cousin", "grandmother", OptionKey.A),
        mcq(4, "Chapter 0: The Beginning", "The month after August is ...", "July", "June", "October", "September", OptionKey.D),
        mcq(5, "Chapter 1: About Me", "“Hello, my name is Rina. I ... from Bandung.”", "is", "am", "are", "be", OptionKey.B),
        mcq(6, "Chapter 1: About Me", "“This is my friend, Dimas. He ... thirteen years old.”", "am", "are", "is", "be", OptionKey.C),
        mcq(7, "Chapter 1: About Me", "Ayu: “Hello, I’m Ayu. Nice to meet you.”\nBima: “...”", "Nice to meet you too.", "Goodbye.", "I’m fine, thanks.", "See you tomorrow.", OptionKey.A),
        mcq(8, "Chapter 1: About Me", "Budi ... football every Sunday. It is his hobby.", "play", "played", "playing", "plays", OptionKey.D),
        mcq(9, "Chapter 1: About Me", "Where does Galang live?", "Jakarta", "Pontianak", "Bandung", "Bali", OptionKey.B, "vii_p1"),
        mcq(10, "Chapter 1: About Me", "What does Galang look like?", "Short and fat with curly hair.", "Tall with long wavy hair.", "Tall and slim with short straight hair.", "Short and slim with long hair.", OptionKey.C, "vii_p1"),
        mcq(11, "Chapter 1: About Me", "The word “diligent” describes Galang’s ...", "personality", "physical appearance", "hobby", "daily activity", OptionKey.A, "vii_p1"),
        mcq(12, "Chapter 1: About Me", "When does Galang play badminton?", "Every school morning.", "Every Sunday.", "Every night.", "Every Saturday afternoon.", OptionKey.D, "vii_p1"),
        mcq(13, "Chapter 1: About Me", "Rani ... to school at 6.30 every day.", "go", "going", "goes", "is go", OptionKey.C),
        mcq(14, "Chapter 2: Culinary & Me", "Which one is a snack?", "Rice", "Fried banana", "Chicken curry", "Vegetable soup", OptionKey.B),
        mcq(15, "Chapter 2: Culinary & Me", "Lemon tastes ...", "sour", "sweet", "salty", "bitter", OptionKey.A),
        mcq(16, "Chapter 2: Culinary & Me", "“I don’t like spicy food, so I ... eat sambal.”", "always", "often", "usually", "never", OptionKey.D),
        mcq(17, "Chapter 2: Culinary & Me", "Dewi: “What is your favorite food?”\nEka: “...”", "I like singing.", "I’m twelve.", "My favorite food is gado-gado.", "It is on the table.", OptionKey.C),
        mcq(18, "Chapter 2: Culinary & Me", "Dina: “Do you like fried bananas?”\nEko: “Yes, ...”", "I am", "I do", "I does", "I like", OptionKey.B),
        mcq(19, "Chapter 2: Culinary & Me", "“Gado-gado is made of vegetables, boiled eggs, and peanut sauce.” This sentence tells us about the ... of gado-gado.", "ingredients", "history", "price", "place", OptionKey.A),
        mcq(20, "Chapter 0: The Beginning", "Teacher: “Open your book to page 10.” What should the students do?", "Close the door.", "Write on the board.", "Stand up.", "Look at page 10 in their book.", OptionKey.D),
        essay(21, "Uraian • Chapter 1", "Introduce yourself in 4–5 sentences. Mention your name, age, address, and hobby.", "Perlu nama, usia, alamat, dan hobi."),
        essay(22, "Uraian • Chapter 1", "Describe your best friend in 4–5 sentences. Mention his or her physical appearance and personality.", "Perlu ciri fisik dan sifat."),
        essay(23, "Uraian • Chapter 1", "Write 5 sentences about your daily activities on a school day. Include the time.", "Perlu jam dan verba berakhiran -s/-es bila subjek orang ketiga."),
        essay(24, "Uraian • Chapter 2", "Write a short dialogue (at least 4 lines) between two friends who ask and answer about their favorite food or snack.", "Perlu pasangan tanya-jawab yang sesuai."),
        essay(25, "Uraian • Chapter 2", "Describe your favorite food in 4–5 sentences. Mention its name, taste, and ingredients.", "Perlu nama, rasa, dan bahan.")
    )

    val allPacks: List<ExamPack> = listOf(
        ExamPack(
            id = "ix_50pg",
            order = 1,
            shortLabel = "Kelas IX (50 PG)",
            badge = "KELAS IX • 50 PG",
            title = "Kelas IX — Paket Lengkap",
            subtitle = "50 Pilihan Ganda • Ch. 1–3",
            gradeTag = "KELAS IX / FASE D",
            durationSeconds = 5400L,
            mcqCount = 50,
            essayCount = 0,
            totalQuestions = 50,
            pointsPerMcq = 2,
            maxPgScore = 100,
            maxEssayScore = 0,
            generalInstructions = ExamQuestionBank.generalInstructions,
            passages = ExamQuestionBank.passages,
            questions = ExamQuestionBank.questions
        ),
        ExamPack(
            id = "ix_sem1_25",
            order = 2,
            shortLabel = "Kelas IX (20+5)",
            badge = "KELAS IX • 20 PG + 5 URAIAN",
            title = "Kelas IX — Semester 1",
            subtitle = "20 PG + 5 Uraian • Ch. 1–2",
            gradeTag = "KELAS IX • SEMESTER 1",
            durationSeconds = 5400L,
            mcqCount = 20,
            essayCount = 5,
            totalQuestions = 25,
            pointsPerMcq = 2,
            maxPgScore = 40,
            maxEssayScore = 60,
            generalInstructions = listOf(
                "Pilih satu jawaban yang paling tepat (A, B, C, atau D) untuk nomor 1–20, lalu tulis jawaban uraian Bahasa Inggris untuk nomor 21–25.",
                "Cakupan materi: Chapter 1 Exploring Fauna of Indonesia & Chapter 2 Taking Trips.",
                "Bacalah teks bacaan dengan teliti untuk menjawab soal nomor 1–5, 6–9, dan 15–20.",
                "Alokasi waktu 90 menit; skor PG otomatis maks 40 (20 × 2) dan 5 soal uraian bernilai maks 60 (5 × 12) diperiksa guru."
            ),
            passages = ixSem1Passages,
            questions = ixSem1Questions
        ),
        ExamPack(
            id = "viii_sem1_25",
            order = 3,
            shortLabel = "Kelas VIII (20+5)",
            badge = "KELAS VIII • 20 PG + 5 URAIAN",
            title = "Kelas VIII — Semester 1",
            subtitle = "20 PG + 5 Uraian • Ch. 0–2",
            gradeTag = "KELAS VIII • SEMESTER 1",
            durationSeconds = 5400L,
            mcqCount = 20,
            essayCount = 5,
            totalQuestions = 25,
            pointsPerMcq = 2,
            maxPgScore = 40,
            maxEssayScore = 60,
            generalInstructions = listOf(
                "Pilih satu jawaban yang paling tepat (A, B, C, atau D) untuk nomor 1–20, lalu tulis jawaban uraian Bahasa Inggris untuk nomor 21–25.",
                "Cakupan materi: Chapter 0 The Beginning, Chapter 1 Celebrating Independence Day, dan Chapter 2 Kindness Begins with Me.",
                "Bacalah teks bacaan dengan teliti untuk menjawab soal nomor 5–9 dan 14–20.",
                "Alokasi waktu 90 menit; skor PG otomatis maks 40 (20 × 2) dan 5 soal uraian bernilai maks 60 (5 × 12) diperiksa guru."
            ),
            passages = viiiSem1Passages,
            questions = viiiSem1Questions
        ),
        ExamPack(
            id = "vii_sem1_25",
            order = 4,
            shortLabel = "Kelas VII (20+5)",
            badge = "KELAS VII • 20 PG + 5 URAIAN",
            title = "Kelas VII — Semester 1",
            subtitle = "20 PG + 5 Uraian • Ch. 0–2",
            gradeTag = "KELAS VII • SEMESTER 1",
            durationSeconds = 5400L,
            mcqCount = 20,
            essayCount = 5,
            totalQuestions = 25,
            pointsPerMcq = 2,
            maxPgScore = 40,
            maxEssayScore = 60,
            generalInstructions = listOf(
                "Pilih satu jawaban yang paling tepat (A, B, C, atau D) untuk nomor 1–20, lalu tulis jawaban uraian Bahasa Inggris untuk nomor 21–25.",
                "Cakupan materi: Chapter 0 The Beginning, Chapter 1 About Me, dan Chapter 2 Culinary and Me.",
                "Bacalah teks tentang Galang dengan teliti untuk menjawab soal nomor 9–12.",
                "Alokasi waktu 90 menit; skor PG otomatis maks 40 (20 × 2) dan 5 soal uraian bernilai maks 60 (5 × 12) diperiksa guru."
            ),
            passages = viiSem1Passages,
            questions = viiSem1Questions
        )
    )

    private val byId = allPacks.associateBy { it.id }

    fun getPack(examId: String?): ExamPack =
        byId[examId] ?: byId[DEFAULT_EXAM_ID]!!
}
