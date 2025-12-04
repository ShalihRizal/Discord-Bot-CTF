const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'join',
    description: 'Join an existing team',
    async execute(message, args, storage) {
        const teams = storage.getTeams();
        const userId = message.author.id;

        // Check if user is already in a team
        for (const teamId in teams) {
            if (teams[teamId].members.includes(userId)) {
                return message.reply(`You are already in a team: **${teams[teamId].name}**. Leave it first with \`!leave\`.`);
            }
        }

        if (args.length < 1) {
            return message.reply('Usage: `!join <team_code>`');
        }

        const teamCode = args[0].toUpperCase();
        const team = teams[teamCode];

        if (!team) {
            return message.reply('Invalid team code. Please check with your team captain.');
        }

        // Add user to team
        team.members.push(userId);
        storage.saveTeams(teams);

        const embed = new EmbedBuilder()
            .setColor('#00FF00')
            .setTitle('Joined Team!')
            .setDescription(`You have successfully joined **${team.name}**.`)
            .addFields({ name: 'Current Members', value: `${team.members.length}` });

        message.reply({ embeds: [embed] });
    },
};
