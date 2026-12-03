// Lowercase a list so "Java" and "java" count as the same skill
const normalize = (list) => list.map((s) => s.toLowerCase());

// Return skills from `source` that also appear in `target` (case-insensitive)
const intersect = (source, target) => {
  const targetSet = new Set(normalize(target));
  return source.filter((s) => targetSet.has(s.toLowerCase()));
};

// Compare current user A with another student B
const calculateMatch = (userA, userB) => {
  const canLearn = intersect(userB.skillsOffered, userA.skillsWanted);
  const canTeach = intersect(userA.skillsOffered, userB.skillsWanted);

  // Both directions must have at least one skill
  if (canLearn.length === 0 || canTeach.length === 0) return null;

  const totalWanted = userA.skillsWanted.length + userB.skillsWanted.length;
  const score = Math.round(((canLearn.length + canTeach.length) / totalWanted) * 100);

  return { canLearn, canTeach, score };
};

module.exports = { calculateMatch };