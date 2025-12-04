const { PermissionsBitField } = require('discord.js');

module.exports = {
    name: 'addchallenge',
    description: 'Add a new challenge (Admin only)',
    async execute(message, args, storage) {
        const config = storage.getConfig();
        const adminRole = config.adminRole;

        // Check permissions: either has the role or is administrator
        const hasRole = message.member.roles.cache.some(r => r.name === adminRole);
        const isAdmin = message.member.permissions.has(PermissionsBitField.Flags.Administrator);

        if (!hasRole && !isAdmin) {
            return message.reply('You do not have permission to use this command.');
        }

        // Expected format: !addchallenge id | points | flag | category | title | description
        const content = args.join(' ');
        const parts = content.split('|').map(p => p.trim());

        if (parts.length < 6) {
            return message.reply('Usage: `!addchallenge id | points | flag | category | title | description`');
        }

        const [id, pointsStr, flag, category, title, description] = parts;
        const points = parseInt(pointsStr);

        if (isNaN(points)) {
            return message.reply('Points must be a number.');
        }

        const challenges = storage.getChallenges();

        // Check if ID exists
        if (challenges.find(c => c.id === id)) {
            return message.reply(`Challenge with ID \`${id}\` already exists.`);
        }

        // Capture attachments
        const files = message.attachments.map(a => a.url);

        const newChallenge = {
            id,
            title,
            description,
            category,
            initial_points: points,
            min_points: Math.floor(points / 2), // Default min points to half
            decay_rate: config.decayRate || 10,
            flag,
            files, // Store array of URLs
            release_time: Date.now()
        };

        challenges.push(newChallenge);
        storage.saveChallenges(challenges);

        let replyMsg = `Challenge **${title}** (${category}) added successfully with ID \`${id}\`.`;
        if (files.length > 0) {
            replyMsg += `\n📎 **${files.length}** file(s) attached.`;
        }
        replyMsg += `\n\n⏸️ Challenge saved but not posted yet. Use \`!startctf\` to post all challenges and start the competition.`;

        message.reply(replyMsg);
    },
};
