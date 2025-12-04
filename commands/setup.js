const { PermissionsBitField, ChannelType } = require('discord.js');

module.exports = {
    name: 'setup',
    description: 'Auto-configure server channels (Admin only)',
    async execute(message, args, storage) {
        const config = storage.getConfig();
        const adminRole = config.adminRole;

        const hasRole = message.member.roles.cache.some(r => r.name === adminRole);
        const isAdmin = message.member.permissions.has(PermissionsBitField.Flags.Administrator);

        if (!hasRole && !isAdmin) {
            return message.reply('You do not have permission to use this command.');
        }

        const guild = message.guild;
        message.reply('⏳ Setting up server... This might take a moment.');

        try {
            // 1. CTF EVENT Category
            const catEvent = await guild.channels.create({
                name: '🚩 CTF EVENT',
                type: ChannelType.GuildCategory,
            });

            const announcementsChannel = await guild.channels.create({
                name: '📢-announcements',
                type: ChannelType.GuildText,
                parent: catEvent.id,
                permissionOverwrites: [
                    {
                        id: guild.id, // @everyone
                        deny: [PermissionsBitField.Flags.SendMessages],
                    },
                ],
            });

            const rulesChannel = await guild.channels.create({
                name: '📜-rules',
                type: ChannelType.GuildText,
                parent: catEvent.id,
                permissionOverwrites: [
                    {
                        id: guild.id,
                        deny: [PermissionsBitField.Flags.SendMessages],
                    },
                ],
            });


            const leaderboardChannel = await guild.channels.create({
                name: '🏆-leaderboard',
                type: ChannelType.GuildText,
                parent: catEvent.id,
                permissionOverwrites: [
                    {
                        id: guild.id,
                        deny: [PermissionsBitField.Flags.SendMessages],
                    },
                    {
                        id: message.client.user.id, // Bot needs to send
                        allow: [PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.ViewChannel],
                    },
                ],
            });

            // 2. CHALLENGES Category
            const catChallenges = await guild.channels.create({
                name: '🧩 CHALLENGES',
                type: ChannelType.GuildCategory,
            });

            const challengeChannel = await guild.channels.create({
                name: '💀-challenges',
                type: ChannelType.GuildText,
                parent: catChallenges.id,
                permissionOverwrites: [
                    {
                        id: guild.id, // @everyone
                        deny: [PermissionsBitField.Flags.SendMessages], // Players can't send
                        allow: [PermissionsBitField.Flags.ViewChannel], // But can view
                    },
                    {
                        id: message.client.user.id, // Bot itself
                        allow: [PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.ViewChannel], // Bot can send
                    },
                ],
            });

            // 3. GENERAL Category
            const catGeneral = await guild.channels.create({
                name: '💬 GENERAL',
                type: ChannelType.GuildCategory,
            });

            await guild.channels.create({
                name: '🤖-bot-commands',
                type: ChannelType.GuildText,
                parent: catGeneral.id,
                permissionOverwrites: [
                    {
                        id: guild.id, // @everyone
                        allow: [PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.ViewChannel],
                    },
                    {
                        id: message.client.user.id, // Bot
                        allow: [PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.ViewChannel],
                    },
                ],
            });

            await guild.channels.create({
                name: '💬-chat',
                type: ChannelType.GuildText,
                parent: catGeneral.id,
                permissionOverwrites: [
                    {
                        id: guild.id, // @everyone
                        allow: [PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.ViewChannel],
                    },
                ],
            });

            // Save channel IDs to config
            config.challengeChannelId = challengeChannel.id;
            config.leaderboardChannelId = leaderboardChannel.id;
            config.announcementsChannelId = announcementsChannel.id; // Save announcements ID
            config.rulesChannelId = rulesChannel.id; // Save rules ID

            const fs = require('fs');
            const path = require('path');
            fs.writeFileSync(
                path.join(__dirname, '../data/config.json'),
                JSON.stringify(config, null, 2)
            );

            // Post Rules (English)
            const { EmbedBuilder } = require('discord.js');
            const rulesEmbedEN = new EmbedBuilder()
                .setColor('#FF0000')
                .setTitle('📜 CTF Rules & Regulations (English)')
                .setDescription('Welcome to the CTF! Please follow these rules to ensure a fair and fun competition.')
                .addFields(
                    { name: '1. No DoS/DDoS', value: 'Do not attack the competition infrastructure or other players. Focus on the challenges.' },
                    { name: '2. No Flag Sharing', value: 'Do not share flags or solutions with other teams. Collaboration within your team is encouraged!' },
                    { name: '3. No Brute Force', value: 'Unless a challenge explicitly requires it, brute forcing is not the intended solution.' },
                    { name: '4. Fair Play', value: 'Do not exploit bugs in the scoring system. Report them to admins.' },
                    { name: '5. Have Fun!', value: 'Enjoy the challenges and learn something new!' }
                )
                .setFooter({ text: 'Violation of these rules may lead to disqualification.' });

            // Post Rules (Bahasa Indonesia)
            const rulesEmbedID = new EmbedBuilder()
                .setColor('#FFFFFF') // Red and White for Indonesia? Or just distinct. Let's use White to contrast with Red.
                .setTitle('📜 Peraturan CTF (Bahasa Indonesia)')
                .setDescription('Selamat datang di CTF! Harap ikuti peraturan ini untuk memastikan kompetisi yang adil dan menyenangkan.')
                .addFields(
                    { name: '1. Dilarang DoS/DDoS', value: 'Jangan menyerang infrastruktur kompetisi atau pemain lain. Fokus pada tantangan.' },
                    { name: '2. Dilarang Berbagi Flag', value: 'Jangan membagikan flag atau solusi dengan tim lain. Kolaborasi dalam tim Anda sangat dianjurkan!' },
                    { name: '3. Dilarang Brute Force', value: 'Kecuali tantangan secara eksplisit membutuhkannya, brute force bukanlah solusi yang dimaksud.' },
                    { name: '4. Bermain Adil', value: 'Jangan memanfaatkan bug dalam sistem penilaian. Laporkan kepada admin.' },
                    { name: '5. Selamat Bersenang-senang!', value: 'Nikmati tantangannya dan pelajari sesuatu yang baru!' }
                )
                .setFooter({ text: 'Pelanggaran peraturan ini dapat menyebabkan diskualifikasi.' });

            await rulesChannel.send({ embeds: [rulesEmbedEN, rulesEmbedID] });

            // Initialize live leaderboard
            const { updateLeaderboard } = require('../utils/leaderboardUpdater');
            await updateLeaderboard(message.client, storage);

            message.channel.send(`✅ **Setup Complete!**\n\nI have created the necessary channels with proper permissions:\n\n📢 **Announcements, Rules, Leaderboard**: Read-only\n💀 **Challenges**: Button-only (no typing)\n🤖 **Bot Commands**: Players can type commands\n💬 **Chat**: Players can chat freely\n\n👉 **Next Steps:**\n1. Post your challenges in ${challengeChannel} using \`!postchallenges\`.\n2. Tell players to register in \`#bot-commands\`.\n\n🔔 **Auto-posting enabled**: New challenges will automatically appear in ${challengeChannel}!`);

        } catch (error) {
            console.error(error);
            message.channel.send('❌ An error occurred during setup. Please check my permissions (I need "Manage Channels").');
        }
    },
};
