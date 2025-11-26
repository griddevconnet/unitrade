// Test file to verify chatbot improvements
import { findAnswer } from './knowledgeBase';

// Test the specific question that was failing
const testQuestions = [
  "how can i buy a product",
  "how do i buy a product", 
  "how to buy a product",
  "how can i purchase",
  "buying process",
  "shopping process",
  "how to order",
  "purchase guide"
];

// Test developer questions
const developerQuestions = [
  "who developed unitrade",
  "who made unitrade",
  "nexus coders",
  "who are the developers",
  "uenr developers",
  "university of energy and natural resources",
  "development team"
];

console.log("🤖 Testing UniTrade Chatbot Knowledge Base");
console.log("=" * 50);

testQuestions.forEach((question, index) => {
  console.log(`\n${index + 1}. Question: "${question}"`);
  const answer = findAnswer(question);
  console.log(`Answer: ${answer.substring(0, 100)}...`);
  console.log(`✅ ${answer.includes("Shopping on UniTrade is simple") ? "PASS" : "FAIL"}`);
});

// Test developer questions
console.log("\n👨‍💻 Testing Developer Knowledge");
developerQuestions.forEach((question, index) => {
  console.log(`\n${index + 1}. Question: "${question}"`);
  const answer = findAnswer(question);
  console.log(`Answer: ${answer.substring(0, 100)}...`);
  console.log(`✅ ${answer.includes("Nexus Coders") ? "PASS" : "FAIL"}`);
});

// Test learning system
console.log("\n🧠 Testing Learning System");
console.log("Testing unanswered question...");
const unknownAnswer = findAnswer("how do i teleport to mars");
console.log(`Unknown question response: ${unknownAnswer.substring(0, 100)}...`);
console.log(`✅ ${unknownAnswer.includes("still learning") ? "LEARNING SYSTEM ACTIVE" : "LEARNING SYSTEM INACTIVE"}`);

export { testQuestions, developerQuestions };
