const { PermissionsBitField } = require('discord.js');

module.exports = {
    name: 'stopctf',
    description: 'Stop the CTF (Admin only)',
    async execute(message, args, storage) {
        const config = storage.getConfig();
        const adminRole = config.adminRole;

        const hasRole = message.member.roles.cache.some(r => r.name === adminRole);
        const isAdmin = message.member.permissions.has(PermissionsBitField.Flags.Administrator);

        if (!hasRole && !isAdmin) {
            return message.reply('You do not have permission to use this command.');
        }

        // Set a flag in config to indicate CTF is stopped
        config.ctfActive = false;

        const fs = require('fs');
        const path = require('path');
        fs.writeFileSync(
            path.join(__dirname, '../data/config.json'),
            JSON.stringify(config, null, 2)
        );

        // Clear messages in challenge channel
        const challengeChannelId = config.challengeChannelId;
        if (challengeChannelId) {
            try {
                const channel = await message.client.channels.fetch(challengeChannelId);
                if (channel) {
                    // Bulk delete messages (limit 100)
                    // Note: bulkDelete only works for messages < 14 days old
                    await channel.bulkDelete(100, true);
                    message.channel.send('🧹 **Challenge channel cleared.**');
                }
            } catch (error) {
                console.error('Error clearing challenge channel:', error);
                message.channel.send('⚠️ Could not clear challenge channel (messages might be too old or channel missing).');
            }
        }

        message.channel.send('🛑 **CTF Stopped!**\n\nThe competition has ended. No further submissions will be accepted. Thank you for playing!');
    },
};
