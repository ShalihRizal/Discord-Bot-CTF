const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { calculatePoints } = require('./scoring');

async function postChallengeToChannel(client, challenge, storage) {
    const config = storage.getConfig();
    const channelId = config.challengeChannelId;

    if (!channelId) {
        console.log('[ChallengePoster] No challenge channel configured. Skipping auto-post.');
        return;
    }

    try {
        const channel = await client.channels.fetch(channelId);
        if (!channel) {
            console.log('[ChallengePoster] Challenge channel not found.');
            return;
        }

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

        // Add Submit Flag button
        const row = new ActionRowBuilder()
            .addComponents(
                new ButtonBuilder()
                    .setCustomId(`submit_flag_${challenge.id}`)
                    .setLabel('Submit Flag')
                    .setStyle(ButtonStyle.Primary)
                    .setEmoji('🚩')
            );

        const sentMessage = await channel.send({ embeds: [embed], components: [row] });
        console.log(`[ChallengePoster] Message sent successfully, ID: ${sentMessage.id}`);

        // Store message ID for live updates
        const challenges = storage.getChallenges();
        const index = challenges.findIndex(c => c.id === challenge.id);
        if (index !== -1) {
            challenges[index].messageId = sentMessage.id;
            storage.saveChallenges(challenges);
            console.log(`[ChallengePoster] Saved message ID for challenge ${challenge.id}`);
        } else {
            console.log(`[ChallengePoster] WARNING: Could not find challenge ${challenge.id} in database`);
        }

        console.log(`[ChallengePoster] Posted challenge ${challenge.id} to channel ${channelId}`);
    } catch (error) {
        if (error.code === 10003) {
            console.error('[ChallengePoster] Error: Unknown Channel. The challenge channel may have been deleted.');
            console.error('Please run `!setup` again to recreate the channels or update config.json with a valid ID.');
        } else {
            console.error('[ChallengePoster] Error posting challenge:', error);
        }
    }
}

module.exports = { postChallengeToChannel };
