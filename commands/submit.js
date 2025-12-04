const { calculatePoints } = require('../utils/scoring');

module.exports = {
    name: 'submit',
    description: 'Submit a flag for a challenge',
    async execute(message, args, storage) {
        // Usage: !submit <challenge_id> <flag>
        if (args.length < 2) {
            return message.reply('Usage: `!submit <challenge_id> <flag>`');
        }

        const challengeId = args[0];
        const submittedFlag = args.slice(1).join(' ');
        const userId = message.author.id;

        const teams = storage.getTeams();
        const challenges = storage.getChallenges();

        // 1. Find user's team
        let userTeamId = null;
        for (const teamId in teams) {
            if (teams[teamId].members.includes(userId)) {
                userTeamId = teamId;
                break;
            }
        }

        if (!userTeamId) {
            return message.reply('You must be in a team to submit flags. Use `!register` or `!join`.');
        }

        const team = teams[userTeamId];

        // 2. Find challenge
        const challenge = challenges.find(c => c.id === challengeId);
        if (!challenge) {
            return message.reply('Invalid challenge ID.');
        }

        // 3. Check if already solved
        if (team.solves.some(s => s.challenge_id === challengeId)) {
            return message.reply('Your team has already solved this challenge!');
        }

        // 4. Check flag
        if (submittedFlag !== challenge.flag) {
            return message.reply('Incorrect flag.');
        }

        // 5. Calculate points
        const points = calculatePoints(challenge);

        // 6. Award points
        team.solves.push({
            challenge_id: challengeId,
            timestamp: Date.now(),
            points_awarded: points,
            user_id: userId
        });
        team.score += points;

        storage.saveTeams(teams);

        // Update the challenge message with new solve count
        const { updateChallengeMessage } = require('../utils/challengeUpdater');
        await updateChallengeMessage(message.client, challenge, storage);

        // Update live leaderboard
        const { updateLeaderboard } = require('../utils/leaderboardUpdater');
        await updateLeaderboard(message.client, storage);

        message.reply(`Correct! **${team.name}** gained **${points}** points!`);
    },
};
