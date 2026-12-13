/**
 * Script to validate the generated questions database.
 * Verifies count, uniqueness, distractor integrity, schema validity,
 * difficulty spreads, and preservation of pre-existing mock questions.
 */

const fs = require('fs');
const path = require('path');

const jsonPath = path.join(__dirname, '..', 'src', 'lib', 'questionsData.json');

if (!fs.existsSync(jsonPath)) {
  console.error(`Error: File not found at ${jsonPath}`);
  process.exit(1);
}

const questions = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));
console.log(`Loaded ${questions.length} questions for validation.`);

let errors = [];

// 1. Total count check
if (questions.length !== 13095) {
  errors.push(`Expected exactly 13095 questions, but got ${questions.length}.`);
}

// Group by chapter
const chaptersMap = new Map();
for (const q of questions) {
  if (!chaptersMap.has(q.chapter_id)) {
    chaptersMap.set(q.chapter_id, []);
  }
  chaptersMap.get(q.chapter_id).push(q);
}

// 2. Verify all 97 chapters are represented
if (chaptersMap.size !== 97) {
  errors.push(`Expected exactly 97 chapters, but found ${chaptersMap.size}.`);
}

// Analyze each chapter
for (const [chapterId, list] of chaptersMap.entries()) {
  // Count check
  if (list.length !== 135) {
    errors.push(`Chapter ${chapterId} has ${list.length} questions. Expected exactly 135.`);
  }

  // Duplicate checks & schema checks
  const seenTexts = new Set();
  const seenIds = new Set();
  let easyCount = 0;
  let mediumCount = 0;
  let hardCount = 0;

  list.forEach((q, idx) => {
    // Unique ID check
    if (seenIds.has(q.id)) {
      errors.push(`Duplicate question ID ${q.id} in Chapter ${chapterId}.`);
    }
    seenIds.add(q.id);

    // Unique Text check
    if (seenTexts.has(q.question_text)) {
      errors.push(`Duplicate question text in Chapter ${chapterId} for ID ${q.id}.`);
    }
    seenTexts.add(q.question_text);

    // Correct Option check
    if (q.correct_option < 0 || q.correct_option > 3) {
      errors.push(`Invalid correct_option ${q.correct_option} for question ID ${q.id}.`);
    }

    // Unique Distractors check
    const opts = [q.option_a, q.option_b, q.option_c, q.option_d];
    const uniqueOpts = new Set(opts);
    if (uniqueOpts.size !== 4) {
      errors.push(`Duplicate options in question ID ${q.id}: A="${q.option_a}", B="${q.option_b}", C="${q.option_c}", D="${q.option_d}".`);
    }

    // Difficulty tracking
    if (q.difficulty === 'Easy') easyCount++;
    else if (q.difficulty === 'Medium') mediumCount++;
    else if (q.difficulty === 'Hard') hardCount++;
    else {
      errors.push(`Invalid difficulty value "${q.difficulty}" for question ID ${q.id}.`);
    }

    // Explanation check
    if (!q.explanation || q.explanation.trim().length < 10) {
      errors.push(`Missing or too short explanation for question ID ${q.id}.`);
    }

    // Chapter 2 specific checks (original questions)
    if (chapterId === 2 && idx < 5) {
      if (idx === 0 && !q.question_text.includes('unit of time')) {
        errors.push(`Chapter 2 question 1 is not the preserved original question.`);
      }
    }

    // Chapter 67 specific checks (original questions)
    if (chapterId === 67 && idx < 5) {
      if (idx === 0 && !q.question_text.includes('responsible for extracting energy')) {
        errors.push(`Chapter 67 question 1 is not the preserved original question.`);
      }
    }
  });

  // Difficulty spread verification: 30% Easy (42), 50% Medium (66), 20% Hard (27)
  if (easyCount !== 42 || mediumCount !== 66 || hardCount !== 27) {
    errors.push(`Chapter ${chapterId} difficulty spread incorrect: Easy=${easyCount}/42, Medium=${mediumCount}/66, Hard=${hardCount}/27.`);
  }
}

if (errors.length > 0) {
  console.error('\n❌ Validation FAILED! Errors found:');
  errors.forEach(e => console.error(` - ${e}`));
  process.exit(1);
} else {
  console.log('\n✅ Validation SUCCESSFUL! All 13,095 questions passed all criteria.');
}
