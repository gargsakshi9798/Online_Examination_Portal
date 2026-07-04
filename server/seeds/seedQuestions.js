/**
 * Seed Script — 50 Demo Questions
 * Run: node seeds/seedQuestions.js
 *
 * Topics: Computer Science, General Knowledge, Math, Science, English
 */

require("dotenv").config({ path: require("path").join(__dirname, "../.env") });
const mongoose = require("mongoose");
const Quiz     = require("../models/Quiz");

const QUESTIONS = [
  /* ── Computer Science (15) ────────────────────────── */
  {
    question: "Which data structure uses LIFO (Last In First Out) principle?",
    options: ["Queue", "Stack", "Linked List", "Tree"],
    correctAnswer: "Stack",
  },
  {
    question: "What does CPU stand for?",
    options: ["Central Processing Unit", "Computer Personal Unit", "Central Program Utility", "Core Processing Unit"],
    correctAnswer: "Central Processing Unit",
  },
  {
    question: "Which language is primarily used for web styling?",
    options: ["HTML", "JavaScript", "CSS", "PHP"],
    correctAnswer: "CSS",
  },
  {
    question: "What does 'RAM' stand for?",
    options: ["Read Access Memory", "Random Access Memory", "Rapid Access Module", "Runtime Allocated Memory"],
    correctAnswer: "Random Access Memory",
  },
  {
    question: "Which of the following is NOT an object-oriented programming language?",
    options: ["Java", "Python", "C", "C++"],
    correctAnswer: "C",
  },
  {
    question: "What is the time complexity of binary search?",
    options: ["O(n)", "O(n²)", "O(log n)", "O(n log n)"],
    correctAnswer: "O(log n)",
  },
  {
    question: "Which protocol is used to send emails?",
    options: ["HTTP", "FTP", "SMTP", "TCP"],
    correctAnswer: "SMTP",
  },
  {
    question: "What does HTML stand for?",
    options: ["HyperText Markup Language", "High Transfer Markup Language", "HyperText Machine Language", "HyperTransfer Method Language"],
    correctAnswer: "HyperText Markup Language",
  },
  {
    question: "Which sorting algorithm has the best average-case time complexity?",
    options: ["Bubble Sort", "Selection Sort", "Quick Sort", "Insertion Sort"],
    correctAnswer: "Quick Sort",
  },
  {
    question: "What is the full form of SQL?",
    options: ["Structured Query Language", "Simple Query Language", "Standard Query Logic", "System Query Language"],
    correctAnswer: "Structured Query Language",
  },
  {
    question: "Which company developed the Java programming language?",
    options: ["Microsoft", "Apple", "Sun Microsystems", "IBM"],
    correctAnswer: "Sun Microsystems",
  },
  {
    question: "In a computer network, what does IP stand for?",
    options: ["Internet Provider", "Internal Protocol", "Internet Protocol", "Intranet Process"],
    correctAnswer: "Internet Protocol",
  },
  {
    question: "Which of the following is a NoSQL database?",
    options: ["MySQL", "PostgreSQL", "MongoDB", "Oracle"],
    correctAnswer: "MongoDB",
  },
  {
    question: "What is the binary representation of decimal number 10?",
    options: ["1001", "1010", "1100", "0110"],
    correctAnswer: "1010",
  },
  {
    question: "Which HTTP method is used to retrieve data from a server?",
    options: ["POST", "PUT", "DELETE", "GET"],
    correctAnswer: "GET",
  },

  /* ── Mathematics (10) ─────────────────────────────── */
  {
    question: "What is the value of π (pi) approximately?",
    options: ["3.14", "2.71", "1.61", "3.41"],
    correctAnswer: "3.14",
  },
  {
    question: "What is the square root of 144?",
    options: ["11", "12", "13", "14"],
    correctAnswer: "12",
  },
  {
    question: "If a triangle has angles 60°, 60°, and 60°, it is called?",
    options: ["Isosceles", "Scalene", "Equilateral", "Right-angled"],
    correctAnswer: "Equilateral",
  },
  {
    question: "What is 15% of 200?",
    options: ["25", "30", "35", "40"],
    correctAnswer: "30",
  },
  {
    question: "The sum of angles in a quadrilateral is?",
    options: ["180°", "270°", "360°", "720°"],
    correctAnswer: "360°",
  },
  {
    question: "What is the LCM of 4 and 6?",
    options: ["8", "10", "12", "24"],
    correctAnswer: "12",
  },
  {
    question: "Solve: 2x + 5 = 15. What is x?",
    options: ["3", "4", "5", "6"],
    correctAnswer: "5",
  },
  {
    question: "What is the area of a circle with radius 7 cm? (Use π = 22/7)",
    options: ["154 cm²", "144 cm²", "164 cm²", "174 cm²"],
    correctAnswer: "154 cm²",
  },
  {
    question: "Which number is both even and prime?",
    options: ["1", "2", "4", "6"],
    correctAnswer: "2",
  },
  {
    question: "What is the value of 5! (5 factorial)?",
    options: ["60", "100", "120", "150"],
    correctAnswer: "120",
  },

  /* ── Science (10) ─────────────────────────────────── */
  {
    question: "What is the chemical formula for water?",
    options: ["H2O2", "HO", "H2O", "H3O"],
    correctAnswer: "H2O",
  },
  {
    question: "Which planet is known as the Red Planet?",
    options: ["Jupiter", "Venus", "Saturn", "Mars"],
    correctAnswer: "Mars",
  },
  {
    question: "What is the speed of light in vacuum?",
    options: ["3 × 10⁶ m/s", "3 × 10⁷ m/s", "3 × 10⁸ m/s", "3 × 10⁹ m/s"],
    correctAnswer: "3 × 10⁸ m/s",
  },
  {
    question: "Which gas do plants absorb during photosynthesis?",
    options: ["Oxygen", "Nitrogen", "Carbon Dioxide", "Hydrogen"],
    correctAnswer: "Carbon Dioxide",
  },
  {
    question: "The unit of electric resistance is?",
    options: ["Volt", "Ampere", "Watt", "Ohm"],
    correctAnswer: "Ohm",
  },
  {
    question: "What is the atomic number of Carbon?",
    options: ["4", "6", "8", "12"],
    correctAnswer: "6",
  },
  {
    question: "Which organ in the human body produces insulin?",
    options: ["Liver", "Kidney", "Pancreas", "Lungs"],
    correctAnswer: "Pancreas",
  },
  {
    question: "Newton's First Law of Motion is also known as?",
    options: ["Law of Acceleration", "Law of Gravitation", "Law of Inertia", "Law of Action-Reaction"],
    correctAnswer: "Law of Inertia",
  },
  {
    question: "Which element is the most abundant in the Earth's atmosphere?",
    options: ["Oxygen", "Carbon Dioxide", "Hydrogen", "Nitrogen"],
    correctAnswer: "Nitrogen",
  },
  {
    question: "What is the powerhouse of the cell?",
    options: ["Nucleus", "Ribosome", "Mitochondria", "Golgi Apparatus"],
    correctAnswer: "Mitochondria",
  },

  /* ── General Knowledge (10) ───────────────────────── */
  {
    question: "Who is known as the Father of the Nation in India?",
    options: ["Jawaharlal Nehru", "Sardar Patel", "Mahatma Gandhi", "Subhash Chandra Bose"],
    correctAnswer: "Mahatma Gandhi",
  },
  {
    question: "Which is the largest ocean in the world?",
    options: ["Atlantic Ocean", "Indian Ocean", "Arctic Ocean", "Pacific Ocean"],
    correctAnswer: "Pacific Ocean",
  },
  {
    question: "The capital of Japan is?",
    options: ["Beijing", "Seoul", "Tokyo", "Bangkok"],
    correctAnswer: "Tokyo",
  },
  {
    question: "Which country hosted the 2020 Summer Olympics?",
    options: ["China", "Brazil", "Japan", "UK"],
    correctAnswer: "Japan",
  },
  {
    question: "What is the currency of the United Kingdom?",
    options: ["Dollar", "Euro", "Franc", "Pound Sterling"],
    correctAnswer: "Pound Sterling",
  },
  {
    question: "Who wrote the play 'Romeo and Juliet'?",
    options: ["Charles Dickens", "William Shakespeare", "Mark Twain", "Leo Tolstoy"],
    correctAnswer: "William Shakespeare",
  },
  {
    question: "The Great Wall of China was primarily built during which dynasty?",
    options: ["Tang Dynasty", "Ming Dynasty", "Qin Dynasty", "Han Dynasty"],
    correctAnswer: "Ming Dynasty",
  },
  {
    question: "How many bones are in the adult human body?",
    options: ["196", "206", "216", "226"],
    correctAnswer: "206",
  },
  {
    question: "Which is the smallest continent by area?",
    options: ["Europe", "Antarctica", "Australia", "South America"],
    correctAnswer: "Australia",
  },
  {
    question: "What does UNESCO stand for?",
    options: [
      "United Nations Educational, Scientific and Cultural Organization",
      "United Nations Economic and Social Council Organization",
      "Universal Nations Education and Science Committee Office",
      "United Nations Emergency Social Care Organization",
    ],
    correctAnswer: "United Nations Educational, Scientific and Cultural Organization",
  },

  /* ── English Language (5) ─────────────────────────── */
  {
    question: "What is the synonym of 'Abundant'?",
    options: ["Scarce", "Plentiful", "Rare", "Limited"],
    correctAnswer: "Plentiful",
  },
  {
    question: "Choose the correct sentence:",
    options: [
      "She don't like apples.",
      "She doesn't likes apples.",
      "She doesn't like apples.",
      "She not like apples.",
    ],
    correctAnswer: "She doesn't like apples.",
  },
  {
    question: "What is the antonym of 'Optimistic'?",
    options: ["Hopeful", "Confident", "Pessimistic", "Cheerful"],
    correctAnswer: "Pessimistic",
  },
  {
    question: "Which of the following is a conjunction?",
    options: ["Quickly", "Beautiful", "Although", "Slowly"],
    correctAnswer: "Although",
  },
  {
    question: "The plural of 'Criterion' is?",
    options: ["Criterions", "Criterias", "Criteria", "Criterions"],
    correctAnswer: "Criteria",
  },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB connected");

    const existing = await Quiz.countDocuments();

    if (existing >= 50) {
      console.log(`ℹ️  Database already has ${existing} questions. Skipping seed.`);
      console.log("   To re-seed, delete existing questions first.");
      await mongoose.disconnect();
      return;
    }

    const inserted = await Quiz.insertMany(QUESTIONS);
    console.log(`🎉 Successfully inserted ${inserted.length} questions into the database!`);
    console.log("\n📊 Breakdown:");
    console.log("   • Computer Science : 15 questions");
    console.log("   • Mathematics      : 10 questions");
    console.log("   • Science          :  10 questions");
    console.log("   • General Knowledge: 10 questions");
    console.log("   • English Language :  5 questions");
    console.log("\n✅ Done! You can now run exams.");

  } catch (err) {
    console.error("❌ Seed failed:", err.message);
  } finally {
    await mongoose.disconnect();
    console.log("🔌 MongoDB disconnected");
  }
}

seed();
