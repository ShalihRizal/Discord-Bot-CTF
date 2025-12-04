const { PermissionsBitField, AttachmentBuilder } = require('discord.js');
const fs = require('fs');
const path = require('path');

module.exports = {
    name: 'importchallenges',
    description: 'Import challenges from CTF_Challenges/manifest.json (Admin only)',
    async execute(message, args, storage) {
        const config = storage.getConfig();
        const adminRole = config.adminRole;

        const hasRole = message.member.roles.cache.some(r => r.name === adminRole);
        const isAdmin = message.member.permissions.has(PermissionsBitField.Flags.Administrator);

        if (!hasRole && !isAdmin) {
            return message.reply('You do not have permission to use this command.');
        }

        const manifestPath = path.join(__dirname, '../CTF_Challenges/manifest.json');
        if (!fs.existsSync(manifestPath)) {
            return message.reply('❌ Manifest file not found: `CTF_Challenges/manifest.json`');
        }

        let manifest;
        try {
            const data = fs.readFileSync(manifestPath, 'utf8');
            manifest = JSON.parse(data);
        } catch (error) {
            console.error(error);
            return message.reply('❌ Error reading manifest file. Check console for details.');
        }

        message.reply(`🔄 **Importing ${manifest.length} challenges...**\nThis may take a moment if files need to be uploaded.`);

        const challenges = storage.getChallenges();
        let addedCount = 0;
        let updatedCount = 0;

        for (const item of manifest) {
            // Check if challenge already exists
            const existingIndex = challenges.findIndex(c => c.id === item.id);

            let fileUrls = [];
            if (item.filename) {
                const filePath = path.join(__dirname, '../CTF_Challenges', item.filename);
                if (fs.existsSync(filePath)) {
                    try {
                        const attachment = new AttachmentBuilder(filePath);
                        // Send to the current channel to get a URL
                        const sentMsg = await message.channel.send({
                            content: `📂 Uploading file for challenge **${item.id}**...`,
                            files: [attachment]
                        });

                        if (sentMsg.attachments.size > 0) {
                            fileUrls.push(sentMsg.attachments.first().url);
                        }
                    } catch (err) {
                        console.error(`Failed to upload file for ${item.id}:`, err);
                        message.channel.send(`⚠️ Failed to upload file for **${item.id}**: ${err.message}`);
                    }
                } else {
                    message.channel.send(`⚠️ File not found for **${item.id}**: \`${item.filename}\``);
                }
            }

            const newChallenge = {
                id: item.id,
                points: item.points,
                initial_points: item.points, // For dynamic scoring
                flag: item.flag,
                category: item.category,
                title: item.title,
                description: item.description,
                files: fileUrls,
                release_time: null, // Not released yet
                messageId: null
            };

            if (existingIndex !== -1) {
                // Update existing
                // Preserve release_time and messageId if they exist and we aren't resetting
                // But for a fresh import, we usually want to overwrite.
                // Let's overwrite but keep messageId if it was posted? 
                // No, if we import, we assume we want fresh data.
                challenges[existingIndex] = newChallenge;
                updatedCount++;
            } else {
                challenges.push(newChallenge);
                addedCount++;
            }
        }

        storage.saveChallenges(challenges);

        message.channel.send(`✅ **Import Complete!**\n\n🆕 Added: **${addedCount}**\n🔄 Updated: **${updatedCount}**\n\nUse \`!startctf\` to post them when ready!`);
    },
};
