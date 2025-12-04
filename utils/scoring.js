const storage = require('./storage');

function calculatePoints(challenge) {
    const config = storage.getConfig();
    const now = Date.now();
    // If release_time is missing, assume it was just released or don't decay
    const releaseTime = challenge.release_time || now;

    // Calculate hours passed
    const hoursPassed = (now - releaseTime) / (1000 * 60 * 60);

    const decayRate = challenge.decay_rate || config.decayRate || 10;
    const minPoints = challenge.min_points || config.minPoints || 100;
    const initialPoints = challenge.initial_points;

    let currentPoints = initialPoints - (decayRate * hoursPassed);

    // Return integer, ensuring it doesn't go below minPoints
    return Math.max(Math.floor(currentPoints), minPoints);
}

module.exports = { calculatePoints };
