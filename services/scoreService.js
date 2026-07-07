/**
 * Calculates the weighted total score based on fixed parameter weights:
 * - Greeting: 20%
 * - Empathy: 30%
 * - Compliance: 50%
 * 
 * @param {object} scores Object containing Greeting, Empathy, and Compliance score objects
 * @returns {number} Rounded integer total score
 */
function calculateWeightedScore(scores) {
  const greetingScore = scores.Greeting?.score || 0;
  const empathyScore = scores.Empathy?.score || 0;
  const complianceScore = scores.Compliance?.score || 0;

  const weightedTotal = (greetingScore * 0.20) + (empathyScore * 0.30) + (complianceScore * 0.50);
  return Math.round(weightedTotal);
}

/**
 * Assigns a status based on the weighted total score:
 * - Passed: >= 80
 * - Review: 60 - 79
 * - Failed: < 60
 * 
 * @param {number} weightedTotal The calculated total score
 * @returns {string} Status ('Passed' | 'Review' | 'Failed')
 */
function determineStatus(weightedTotal) {
  if (weightedTotal >= 80) {
    return 'Passed';
  } else if (weightedTotal >= 60) {
    return 'Review';
  } else {
    return 'Failed';
  }
}

module.exports = {
  calculateWeightedScore,
  determineStatus
};
