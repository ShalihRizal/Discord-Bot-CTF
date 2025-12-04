const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'register',
    description: 'Register a new team',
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
            return message.reply('Usage: `!register <team_name>`');
        }

        const teamName = args.join(' ');

        // Check if team name exists
        for (const teamId in teams) {
            if (teams[teamId].name.toLowerCase() === teamName.toLowerCase()) {
                return message.reply('A team with that name already exists!');
            }
        }

        // Generate unique 6-char ID
        let teamId;
        do {
            teamId = Math.random().toString(36).substring(2, 8).toUpperCase();
        } while (teams[teamId]);

        teams[teamId] = {
            name: teamName,
            members: [userId],
            solves: [],
            score: 0,
            created_at: Date.now()
        };

        storage.saveTeams(teams);

        const embed = new EmbedBuilder()
            .setColor('#00FF00')
            .setTitle('Team Registered!')
            .setDescription(`Team **${teamName}** has been created successfully.`)
            .addFields(
                { name: 'Join Code', value: `\`${teamId}\``, inline: true },
                { name: 'How to invite', value: `Share the code \`${teamId}\` with your teammates so they can join using \`!join ${teamId}\`.` }
            );

        message.reply({ embeds: [embed] });
    },
};
