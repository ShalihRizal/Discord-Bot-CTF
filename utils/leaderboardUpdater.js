const { EmbedBuilder } = require('discord.js');

async function updateLeaderboard(client, storage) {
    const config = storage.getConfig();
    const leaderboardChannelId = config.leaderboardChannelId;
    const leaderboardMessageId = config.leaderboardMessageId;

    if (!leaderboardChannelId) {
        console.log('[Leaderboard] No leaderboard channel configured.');
        return;
    }

    try {
        const channel = await client.channels.fetch(leaderboardChannelId);
        if (!channel) {
            console.log('[Leaderboard] Channel not found.');
            return;
        }

        const teams = storage.getTeams();
        const teamList = Object.values(teams);

        // Sort by score
        teamList.sort((a, b) => b.score - a.score);
        const topTeams = teamList.slice(0, 10);

        const embed = new EmbedBuilder()
            .setColor('#FFD700')
            .setTitle('🏆 CTF Leaderboard')
            .setTimestamp();

        let description = '';
        if (topTeams.length === 0) {
            description = '🎯 No teams have registered yet!\n\nUse `!register <team_name>` in <#bot-commands> to create your team and start competing!';
        } else {
            topTeams.forEach((team, index) => {
                const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${index + 1}`;
                description += `**${medal} ${team.name}** - ${team.score} pts (${team.solves.length} solves)\n`;
            });
        }

        embed.setDescription(description);

        // Try to edit existing message, or create new one
        if (leaderboardMessageId) {
            try {
                const message = await channel.messages.fetch(leaderboardMessageId);
                await message.edit({ embeds: [embed] });
                console.log('[Leaderboard] Updated existing leaderboard message');
                return;
            } catch (error) {
                console.log('[Leaderboard] Could not find existing message, creating new one');
            }
        }

        // Create new message
        const newMessage = await channel.send({ embeds: [embed] });

        // Save message ID
        config.leaderboardMessageId = newMessage.id;
        const fs = require('fs');
        const path = require('path');
        fs.writeFileSync(
            path.join(__dirname, '../data/config.json'),
            JSON.stringify(config, null, 2)
        );

        console.log('[Leaderboard] Created new leaderboard message');
    } catch (error) {
        console.error('[Leaderboard] Error updating leaderboard:', error);
    }
}

module.exports = { updateLeaderboard };
