const { PermissionsBitField } = require('discord.js');

module.exports = {
    name: 'clearchallenges',
    description: 'Delete all challenges from the database (Admin only)',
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
            return message.reply('There are no challenges to delete.');
        }

        const count = challenges.length;

        // Clear the challenges array
        storage.saveChallenges([]);

        message.reply(`✅ Successfully deleted **${count}** challenge(s) from the database.\n\n⚠️ **Note:** This does NOT delete the challenge messages in Discord. You may want to manually delete them or clear the channel.`);
    },
};
