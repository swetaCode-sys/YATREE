/**
 * Client-side full-word text normalizer.
 * Enforces STRICT FULL-WORD / NO-CONTRACTIONS RULE for English outputs.
 */

const CONTRACTIONS = {
  "i'm": "I am",
  "i've": "I have",
  "i'd": "I would",
  "i'll": "I will",
  "you're": "you are",
  "you've": "you have",
  "you'd": "you would",
  "you'll": "you will",
  "he's": "he is",
  "he'd": "he would",
  "he'll": "he will",
  "she's": "she is",
  "she'd": "she would",
  "she'll": "she will",
  "it's": "it is",
  "it'd": "it would",
  "it'll": "it will",
  "we're": "we are",
  "we've": "we have",
  "we'd": "we would",
  "we'll": "we will",
  "they're": "they are",
  "they've": "they have",
  "they'd": "they would",
  "they'll": "they will",
  "that's": "that is",
  "that'll": "that will",
  "there's": "there is",
  "there'll": "there will",
  "here's": "here is",
  "who's": "who is",
  "who'll": "who will",
  "what's": "what is",
  "what'll": "what will",
  "where's": "where is",
  "when's": "when is",
  "why's": "why is",
  "how's": "how is",
  "let's": "let us",
  "can't": "cannot",
  "won't": "will not",
  "shan't": "shall not",
  "don't": "do not",
  "doesn't": "does not",
  "didn't": "did not",
  "isn't": "is not",
  "aren't": "are not",
  "wasn't": "was not",
  "weren't": "were not",
  "haven't": "have not",
  "hasn't": "has not",
  "hadn't": "had not",
  "wouldn't": "would not",
  "shouldn't": "should not",
  "couldn't": "could not",
  "mustn't": "must not",
};

const CONTRACTION_KEYS = Object.keys(CONTRACTIONS).sort((a, b) => b.length - a.length);
const CONTRACTION_REGEX = new RegExp(
  `\\b(${CONTRACTION_KEYS.map((k) => k.replace("'", "\\'")).join("|")})\\b`,
  "gi"
);

export function normalizeEnglishText(text) {
  if (!text) return "";

  const cleanText = text.replace(/’/g, "'").replace(/`/g, "'");

  let normalized = cleanText.replace(CONTRACTION_REGEX, (match) => {
    const lower = match.toLowerCase();
    const replacement = CONTRACTIONS[lower] || match;
    if (match[0] === match[0].toUpperCase()) {
      return replacement.charAt(0).toUpperCase() + replacement.slice(1);
    }
    return replacement;
  });

  return normalized.replace(/\s+/g, " ").trim();
}
