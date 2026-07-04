/**
 * Seed script — inserts all questions from questions.json into MongoDB.
 *
 * Usage (from project root):
 *   node server/seed/seedQuestions.js
 *
 * Options:
 *   --clear   Wipe the Quiz collection before inserting (fresh seed)
 *
 * Example:
 *   node server/seed/seedQuestions.js --clear
 */

require("dotenv").config({ path: require("path").resolve(__dirname, "../.env") });

const mongoose  = require("mongoose");
const path      = require("path");
const fs        = require("fs");
const Quiz      = require("../models/Quiz");

const CLEAR = process.argv.includes("--clear");

async function seed() {
  try {
    // ── Connect ──────────────────────────────────────────────────────────────
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Connected to MongoDB:", process.env.MONGO_URI);

    // ── Optionally clear existing questions ──────────────────────────────────
    if (CLEAR) {
      await Quiz.deleteMany({});
      console.log("🗑️  Cleared existing questions.");
    }

    // ── Load JSON ────────────────────────────────────────────────────────────
    const filePath  = path.join(__dirname, "questions.json");
    const raw       = fs.readFileSync(filePath, "utf-8");
    const questions = JSON.parse(raw);

    if (!Array.isArray(questions) || questions.length === 0) {
      console.error("❌ questions.json is empty or not an array.");
      process.exit(1);
    }

    // ── Validate each question ───────────────────────────────────────────────
    const valid   = [];
    const invalid = [];

    questions.forEach((q, i) => {
      const idx = i + 1;
      if (!q.question || q.question.trim().length < 5)     { invalid.push(`#${idx}: question too short`); return; }
      if (!Array.isArray(q.options) || q.options.length < 2) { invalid.push(`#${idx}: options must have ≥2 items`); return; }
      if (!q.correctAnswer || !q.options.includes(q.correctAnswer)) { invalid.push(`#${idx}: correctAnswer not in options`); return; }
      const allowed = ["Easy", "Medium", "Hard"];
      if (q.difficulty && !allowed.includes(q.difficulty)) { invalid.push(`#${idx}: invalid difficulty '${q.difficulty}'`); return; }
      valid.push({
        question:      q.question.trim(),
        options:       q.options.map(String),
        correctAnswer: q.correctAnswer,
        category:      q.category   || "General",
        difficulty:    q.difficulty || "Medium",
        subject:       q.subject    || "",
      });
    });

    if (invalid.length > 0) {
      console.warn("⚠️  Skipped invalid entries:");
      invalid.forEach(e => console.warn("   ", e));
    }

    if (valid.length === 0) {
      console.error("❌ No valid questions to insert.");
      process.exit(1);
    }

    // ── Insert ───────────────────────────────────────────────────────────────
    const inserted = await Quiz.insertMany(valid);
    console.log(`\n🎉 Successfully inserted ${inserted.length} questions!\n`);

    // ── Summary by category ──────────────────────────────────────────────────
    const summary = {};
    inserted.forEach(q => {
      summary[q.category] = (summary[q.category] || 0) + 1;
    });
    console.log("📊 Questions by category:");
    Object.entries(summary).sort((a,b) => b[1]-a[1]).forEach(([cat, cnt]) => {
      console.log(`   ${cat.padEnd(22)} ${cnt}`);
    });

    const diffSummary = { Easy: 0, Medium: 0, Hard: 0 };
    inserted.forEach(q => { diffSummary[q.difficulty] = (diffSummary[q.difficulty] || 0) + 1; });
    console.log("\n📊 Questions by difficulty:");
    Object.entries(diffSummary).forEach(([d, cnt]) => console.log(`   ${d.padEnd(10)} ${cnt}`));

  } catch (err) {
    console.error("❌ Seed failed:", err.message);
  } finally {
    await mongoose.disconnect();
    console.log("\n🔌 Disconnected from MongoDB.");
  }
}

seed();
