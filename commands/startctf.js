const { PermissionsBitField } = require('discord.js');
const { postChallengeToChannel } = require('../utils/challengePoster');

module.exports = {
    name: 'startctf',
    description: 'Start the CTF by posting all challenges and resetting decay timers (Admin only)',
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
            return message.reply('No challenges found. Add some challenges first with `!addchallenge`.');
        }

        if (!config.challengeChannelId) {
            return message.reply('No challenge channel configured. Run `!setup` first.');
        }

        message.reply(`🚀 **Starting CTF...**\n\nPosting ${challenges.length} challenge(s) and resetting decay timers...`);

        // Enable CTF
        config.ctfActive = true;
        const fs = require('fs');
        const path = require('path');
        fs.writeFileSync(
            path.join(__dirname, '../data/config.json'),
            JSON.stringify(config, null, 2)
        );

        const now = Date.now();

        // Reset all release times to NOW
        for (const challenge of challenges) {
            challenge.release_time = now; // Reset decay timer
        }

        // Save release times FIRST so postChallengeToChannel sees them and doesn't overwrite them
        storage.saveChallenges(challenges);

        // Post challenges (this will update messageIds in the file)
        for (const challenge of challenges) {
            await postChallengeToChannel(message.client, challenge, storage);
        }

        // Update leaderboard
        const { updateLeaderboard } = require('../utils/leaderboardUpdater');
        await updateLeaderboard(message.client, storage);

        // Send Announcement
        if (config.announcementsChannelId) {
            try {
                const announcementChannel = await message.client.channels.fetch(config.announcementsChannelId);
                if (announcementChannel) {
                    announcementChannel.send(
                        '📢 **CTF Started! Yeay!** 🎉\n\n' +
                        'The competition has officially begun! Check <#' + config.challengeChannelId + '> for challenges. Good luck!\n\n' +
                        '━━━━━━━━━━━━━━━━━━━━━━\n\n' +
                        '📢 **CTF Dimulai! Hore!** 🎉\n\n' +
                        'Kompetisi telah resmi dimulai! Cek <#' + config.challengeChannelId + '> untuk tantangan. Selamat berjuang!'
                    );
                }
            } catch (error) {
                console.error('Error sending start announcement:', error);
            }
        }

        message.channel.send(`✅ **CTF Started!**\n\n🚩 **${challenges.length}** challenges are now live in <#${config.challengeChannelId}>!\n⏱️ Points will decay at **${config.decayRate || 10}** points per hour.\n🏆 Good luck to all teams!`);
    },
};
