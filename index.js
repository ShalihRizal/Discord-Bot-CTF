const { Client, GatewayIntentBits, Collection, Events } = require('discord.js');
const fs = require('fs');
const path = require('path');
const storage = require('./utils/storage');
require('dotenv').config();

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.DirectMessages,
        GatewayIntentBits.GuildMembers // Required for member join events
    ]
});

client.commands = new Collection();
const commandsPath = path.join(__dirname, 'commands');

// Load commands
if (fs.existsSync(commandsPath)) {
    const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));
    for (const file of commandFiles) {
        const filePath = path.join(commandsPath, file);
        const command = require(filePath);
        if ('name' in command && 'execute' in command) {
            client.commands.set(command.name, command);
        } else {
            console.log(`[WARNING] The command at ${filePath} is missing a required "name" or "execute" property.`);
        }
    }
}

client.once(Events.ClientReady, () => {
    console.log(`Logged in as ${client.user.tag}!`);
});

// Auto-assign Player role to new members
client.on(Events.GuildMemberAdd, async member => {
    try {
        // Find or create "Player" role
        let playerRole = member.guild.roles.cache.find(role => role.name === 'Player');

        if (!playerRole) {
            // Create the role if it doesn't exist
            playerRole = await member.guild.roles.create({
                name: 'Player',
                color: '#3498db',
                reason: 'Auto-created for CTF players',
            });
            console.log('[Auto-Role] Created Player role');
        }

        // Assign the role
        await member.roles.add(playerRole);
        console.log(`[Auto-Role] Assigned Player role to ${member.user.tag}`);
    } catch (error) {
        console.error('[Auto-Role] Error assigning role:', error);
    }
});


client.on(Events.MessageCreate, async message => {
    if (message.author.bot) return;

    const config = storage.getConfig();
    const prefix = config.prefix || '!';

    if (!message.content.startsWith(prefix)) return;

    const args = message.content.slice(prefix.length).trim().split(/ +/);
    const commandName = args.shift().toLowerCase();

    const command = client.commands.get(commandName);

    if (!command) return;

    try {
        await command.execute(message, args, storage);
    } catch (error) {
        console.error(error);
        await message.reply('There was an error while executing this command!');
    }
});

// Handle button interactions
client.on(Events.InteractionCreate, async interaction => {
    if (!interaction.isButton() && !interaction.isModalSubmit()) return;

    // Handle Submit Flag button click
    if (interaction.isButton() && interaction.customId.startsWith('submit_flag_')) {
        const config = storage.getConfig();
        if (config.ctfActive === false) {
            return interaction.reply({ content: '🛑 The CTF has ended. Submissions are closed.', ephemeral: true });
        }

        const challengeId = interaction.customId.replace('submit_flag_', '');

        const { ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder } = require('discord.js');

        const modal = new ModalBuilder()
            .setCustomId(`flag_modal_${challengeId}`)
            .setTitle(`Submit Flag - ${challengeId}`);

        const flagInput = new TextInputBuilder()
            .setCustomId('flag_input')
            .setLabel('Enter your flag')
            .setStyle(TextInputStyle.Short)
            .setPlaceholder('CTF{...}')
            .setRequired(true);

        const row = new ActionRowBuilder().addComponents(flagInput);
        modal.addComponents(row);

        await interaction.showModal(modal);
    }

    // Handle modal submission
    if (interaction.isModalSubmit() && interaction.customId.startsWith('flag_modal_')) {
        const challengeId = interaction.customId.replace('flag_modal_', '');
        const submittedFlag = interaction.fields.getTextInputValue('flag_input');
        const userId = interaction.user.id;

        const teams = storage.getTeams();
        const challenges = storage.getChallenges();

        // Find user's team
        let userTeamId = null;
        for (const teamId in teams) {
            if (teams[teamId].members.includes(userId)) {
                userTeamId = teamId;
                break;
            }
        }

        if (!userTeamId) {
            return interaction.reply({ content: 'You must be in a team to submit flags. Use `!register` or `!join`.', ephemeral: true });
        }

        const team = teams[userTeamId];

        // Find challenge
        const challenge = challenges.find(c => c.id === challengeId);
        if (!challenge) {
            return interaction.reply({ content: 'Invalid challenge ID.', ephemeral: true });
        }

        // Check if already solved
        if (team.solves.some(s => s.challenge_id === challengeId)) {
            return interaction.reply({ content: 'Your team has already solved this challenge!', ephemeral: true });
        }

        // Check flag
        if (submittedFlag !== challenge.flag) {
            return interaction.reply({ content: '❌ Incorrect flag. Try again!', ephemeral: true });
        }

        // Calculate points
        const { calculatePoints } = require('./utils/scoring');
        const points = calculatePoints(challenge);

        // Award points
        team.solves.push({
            challenge_id: challengeId,
            timestamp: Date.now(),
            points_awarded: points,
            user_id: userId
        });
        team.score += points;

        storage.saveTeams(teams);

        // Update the challenge message with new solve count
        const { updateChallengeMessage } = require('./utils/challengeUpdater');
        await updateChallengeMessage(interaction.client, challenge, storage);

        // Update live leaderboard
        const { updateLeaderboard } = require('./utils/leaderboardUpdater');
        await updateLeaderboard(interaction.client, storage);

        await interaction.reply({ content: `✅ Correct! **${team.name}** gained **${points}** points!`, ephemeral: false });
    }
});

// Check for token in config or env
const token = process.env.DISCORD_TOKEN || storage.getConfig().token;

if (token === 'YOUR_BOT_TOKEN_HERE' || !token) {
    console.error('CRITICAL: No Discord token found. Please set DISCORD_TOKEN in .env or token in data/config.json');
} else {
    client.login(token);
}
