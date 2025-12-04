const { PermissionsBitField } = require('discord.js');

module.exports = {
    name: 'resetleaderboard',
    description: 'Reset all team scores and solves (Admin only)',
    async execute(message, args, storage) {
        const config = storage.getConfig();
        const adminRole = config.adminRole;

        const hasRole = message.member.roles.cache.some(r => r.name === adminRole);
        const isAdmin = message.member.permissions.has(PermissionsBitField.Flags.Administrator);

        if (!hasRole && !isAdmin) {
            return message.reply('You do not have permission to use this command.');
        }

        const teams = storage.getTeams();
        const teamCount = Object.keys(teams).length;

        if (teamCount === 0) {
            return message.reply('There are no teams to reset.');
        }

        // Reset all teams' scores and solves
        for (const teamId in teams) {
            teams[teamId].score = 0;
            teams[teamId].solves = [];
        }

        storage.saveTeams(teams);

        // Update the live leaderboard
        const { updateLeaderboard } = require('../utils/leaderboardUpdater');
        await updateLeaderboard(message.client, storage);

        message.reply(`✅ **Leaderboard Reset!**\n\nAll **${teamCount}** team(s) have been reset to 0 points.\n\n⚠️ **Note**: Teams still exist. Only scores and solves were cleared.`);
    },
};
