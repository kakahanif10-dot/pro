package com.example

import com.example.data.ExamQuestionBank
import com.example.model.OptionKey
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertTrue
import org.junit.Test

class ExamQuestionBankTest {

    @Test
    fun bankContainsExactly50QuestionsAndAllPassages() {
        assertEquals(50, ExamQuestionBank.questions.size)
        assertEquals((1..50).toList(), ExamQuestionBank.questions.map { it.number })
        assertEquals(3, ExamQuestionBank.passages.size)
        val passageQuestionNumbers = (1..7) + (17..22) + (34..40)
        ExamQuestionBank.questions.forEach { q ->
            assertEquals(4, q.options.size)
            assertTrue(q.prompt.isNotBlank())
            assertTrue(q.explanation.isNotBlank())
            if (q.number in passageQuestionNumbers) {
                assertNotNull("Question ${q.number} must reference a passage", q.passageId)
                assertNotNull(ExamQuestionBank.passages[q.passageId])
            }
        }
    }

    @Test
    fun answerKeyMatchesPdfExactly() {
        val expectedPdfKeys = listOf(
            "b", "d", "a", "c", "b", "a", "d", "c", "b", "a",
            "c", "d", "a", "b", "c", "d", "b", "a", "c", "d",
            "a", "b", "d", "c", "a", "b", "c", "d", "a", "c",
            "b", "d", "a", "c", "b", "d", "c", "a", "b", "d",
            "c", "a", "b", "d", "a", "c", "d", "b", "a", "c"
        )
        assertEquals(50, expectedPdfKeys.size)
        ExamQuestionBank.questions.forEachIndexed { index, question ->
            assertEquals(
                "Mismatch at question ${index + 1}",
                OptionKey.fromCode(expectedPdfKeys[index]),
                question.correctAnswer
            )
        }
    }

    @Test
    fun scoreCalculationIsCorrectCountTimesTwo() {
        val allCorrect = ExamQuestionBank.questions.map { it.correctAnswer.code }
        assertEquals(50, ExamQuestionBank.calculateCorrectCount(allCorrect))
        assertEquals(100, ExamQuestionBank.calculateScore(50))

        val halfCorrect = allCorrect.mapIndexed { idx, code -> if (idx < 25) code else "" }
        assertEquals(25, ExamQuestionBank.calculateCorrectCount(halfCorrect))
        assertEquals(50, ExamQuestionBank.calculateScore(25))
    }
}
