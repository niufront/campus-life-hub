// 百分制 → 4.0 绩点
export function scoreToGpa(score) {
  const s = parseFloat(score);
  if (s >= 90) return 4.0;
  if (s >= 85) return 3.7;
  if (s >= 82) return 3.3;
  if (s >= 78) return 3.0;
  if (s >= 75) return 2.7;
  if (s >= 72) return 2.3;
  if (s >= 68) return 2.0;
  if (s >= 64) return 1.5;
  if (s >= 60) return 1.0;
  return 0;
}

// 计算加权 GPA
export function calcGpa(records) {
  // records: [{ score, credit }]
  let totalPoints = 0;
  let totalCredits = 0;
  records.forEach(({ score, credit }) => {
    const gp = scoreToGpa(score);
    const cr = parseFloat(credit) || 0;
    totalPoints += gp * cr;
    totalCredits += cr;
  });
  return totalCredits ? (totalPoints / totalCredits).toFixed(2) : '0.00';
}
