const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { calculatePoints } = require('./scoring');

async function updateChallengeMessage(client, challenge, storage) {
    const config = storage.getConfig();
    const channelId = config.challengeChannelId;

    if (!channelId || !challenge.messageId) {
        return; // No channel or message ID stored
    }

    try {
        const channel = await client.channels.fetch(channelId);
        if (!channel) return;

        const message = await channel.messages.fetch(challenge.messageId);
        if (!message) return;

        const currentPoints = calculatePoints(challenge);

        // Calculate solve count
        const teams = storage.getTeams();
        const solveCount = Object.values(teams).filter(team =>
            team.solves.some(solve => solve.challenge_id === challenge.id)
        ).length;

        const embed = new EmbedBuilder()
            .setColor('#0099FF')
            .setTitle(`[${challenge.category}] ${challenge.title}`)
            .setDescription(challenge.description)
            .addFields(
                { name: 'Points', value: `${currentPoints} (Initial: ${challenge.initial_points})`, inline: true },
                { name: 'ID', value: `\`${challenge.id}\``, inline: true },
                { name: 'Solves', value: `${solveCount}`, inline: true }
            )
            .setFooter({ text: `Challenge ID: ${challenge.id}` });

        // Add files field if any
        if (challenge.files && challenge.files.length > 0) {
            const fileLinks = challenge.files.map((url, index) => `[File ${index + 1}](${url})`).join('\n');
            embed.addFields({ name: '📎 Attachments', value: fileLinks });
        }

        // Keep the same button
        const row = new ActionRowBuilder()
            .addComponents(
                new ButtonBuilder()
                    .setCustomId(`submit_flag_${challenge.id}`)
                    .setLabel('Submit Flag')
                    .setStyle(ButtonStyle.Primary)
                    .setEmoji('🚩')
            );

        await message.edit({ embeds: [embed], components: [row] });
        console.log(`[ChallengePoster] Updated challenge ${challenge.id} message`);
    } catch (error) {
        console.error('[ChallengePoster] Error updating challenge message:', error);
    }
}

module.exports = { updateChallengeMessage };
