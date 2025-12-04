const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'leave',
    description: 'Leave your current team',
    async execute(message, args, storage) {
        const teams = storage.getTeams();
        const userId = message.author.id;
        let userTeamId = null;

        // Find user's team
        for (const teamId in teams) {
            if (teams[teamId].members.includes(userId)) {
                userTeamId = teamId;
                break;
            }
        }

        if (!userTeamId) {
            return message.reply('You are not in a team.');
        }

        const team = teams[userTeamId];

        // Remove user
        team.members = team.members.filter(id => id !== userId);

        let replyMsg = `You have left team **${team.name}**.`;

        // If team is empty, delete it
        if (team.members.length === 0) {
            delete teams[userTeamId];
            replyMsg += ` Since you were the last member, the team has been disbanded.`;
        }

        storage.saveTeams(teams);
        message.reply(replyMsg);
    },
};
