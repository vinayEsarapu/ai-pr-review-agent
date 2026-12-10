
const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

async function reviewCode(codeChanges) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: `You are an experienced software code reviewer.

Review the following GitHub Pull Request code changes.

Identify:
1. Bugs or logical errors.
2. Security vulnerabilities.
3. Performance problems.
4. Code quality improvements.

Give clear, beginner-friendly explanations.

If you don't find any issues, say so.

Code changes:
${codeChanges}`,
    });

    return response.text;
  } catch (error) {
    console.error("Gemini API Error:", error.message);
    throw new Error("AI code review failed");
  }
}

async function reviewPullRequest(files) {
  const codeChanges = files
    .filter((file) => file.patch)
    .map((file) => {
      return `
File: ${file.filename}
Status: ${file.status}

Code Changes:
${file.patch}
`;
    })
    .join("\n");

  if (!codeChanges) {
    throw new Error("No reviewable code changes found in this pull request");
  }

  return await reviewCode(codeChanges);
}

module.exports = {
  reviewCode,
  reviewPullRequest,
};
