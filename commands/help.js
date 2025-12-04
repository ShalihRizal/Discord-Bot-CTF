const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'help',
    description: 'List all available commands',
    async execute(message, args, storage) {
        const embed = new EmbedBuilder()
            .setColor('#0099FF')
            .setTitle('🚩 CTF Bot - Player Commands')
            .setDescription('Welcome to the CTF! Here are the commands you need:')
            .addFields(
                {
                    name: '🎯 Getting Started',
                    value: '`!register <team_name>` - Create a new team\n`!join <team_code>` - Join an existing team\n`!leave` - Leave your current team'
                },
                {
                    name: '🏆 Competition',
                    value: '`!leaderboard` - View current standings\n\n💡 **Tip**: Submit flags by clicking the **Submit Flag** button on each challenge!'
                },
                {
                    name: '📍 Where to Go',
                    value: '• Check challenges in <#' + storage.getConfig().challengeChannelId + '>\n• Use commands in <#🤖-bot-commands>\n• Chat in <#💬-chat>'
                }
            )
            .setFooter({ text: 'Good luck and have fun! 🎉' });

        message.reply({ embeds: [embed] });
    },
};
