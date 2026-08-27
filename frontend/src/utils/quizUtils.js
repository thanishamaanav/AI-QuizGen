// Format seconds into MM:SS
export const formatTime = (seconds) => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
};

// Calculate quiz score percentage
export const calculateScore = (correct, total) => {
  if (total === 0) return 0;
  return Math.round((correct / total) * 100);
};

// Get a performance message based on percentage
export const getPerformanceMessage = (percentage) => {
  if (percentage >= 90) return "Excellent job! You mastered this topic.";
  if (percentage >= 70) return "Good work! You have a solid understanding.";
  if (percentage >= 50) return "Not bad, but there is room for improvement.";
  return "Keep practicing! You'll get it next time.";
};
