const { EmbedBuilder, PermissionsBitField, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { calculatePoints } = require('../utils/scoring');

module.exports = {
    name: 'postchallenges',
    description: 'Post all challenges as embeds (Admin only)',
    async execute(message, args, storage) {
        const config = storage.getConfig();
        const adminRole = config.adminRole;

        const hasRole = message.member.roles.cache.some(r => r.name === adminRole);
        const isAdmin = message.member.permissions.has(PermissionsBitField.Flags.Administrator);

        if (!hasRole && !isAdmin) {
            return message.reply('You do not have permission to use this command.');
        }

        const challenges = storage.getChallenges();

        if (challenges.length === 0) {
            return message.reply('No challenges found.');
        }

        message.reply('Posting challenges...');

        for (const challenge of challenges) {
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

            await message.channel.send({ embeds: [embed], components: [row] });
        }
    },
};
