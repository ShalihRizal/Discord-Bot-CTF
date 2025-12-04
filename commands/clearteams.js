const { PermissionsBitField } = require('discord.js');

module.exports = {
    name: 'clearteams',
    description: 'Delete all teams from the database (Admin only)',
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
            return message.reply('There are no teams to delete.');
        }

        // Clear all teams
        storage.saveTeams({});

        // Update the live leaderboard
        const { updateLeaderboard } = require('../utils/leaderboardUpdater');
        await updateLeaderboard(message.client, storage);

        message.reply(`✅ **All Teams Deleted!**\n\n**${teamCount}** team(s) have been removed from the database.\n\n⚠️ **Note**: Players will need to register again.`);
    },
};
