const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'leaderboard',
    description: 'Show the top teams',
    async execute(message, args, storage) {
        const teams = storage.getTeams();

        // Convert object to array
        const teamList = Object.values(teams);

        if (teamList.length === 0) {
            return message.reply('No teams registered yet!');
        }

        // Sort by score descending
        teamList.sort((a, b) => b.score - a.score);

        // Top 10
        const topTeams = teamList.slice(0, 10);

        const embed = new EmbedBuilder()
            .setColor('#FFD700')
            .setTitle('🏆 CTF Leaderboard')
            .setTimestamp();

        let description = '';
        topTeams.forEach((team, index) => {
            const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${index + 1}`;
            description += `**${medal} ${team.name}** - ${team.score} pts\n`;
        });

        embed.setDescription(description);

        message.reply({ embeds: [embed] });
    },
};
