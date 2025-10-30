import { Client, GatewayIntentBits, Collection, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
import { TournamentCommands } from './commands/TournamentCommands.js';
import { UserCommands } from './commands/UserCommands.js';
import { AdminCommands } from './commands/AdminCommands.js';

export class TournamentBot {
    constructor({ database, solanaService, steamService }) {
        this.database = database;
        this.solanaService = solanaService;
        this.steamService = steamService;
        
        this.client = new Client({
            intents: [
                GatewayIntentBits.Guilds,
                GatewayIntentBits.GuildMessages,
                GatewayIntentBits.MessageContent,
                GatewayIntentBits.GuildMembers,
                GatewayIntentBits.DirectMessages
            ]
        });

        this.commands = new Collection();
        this.cooldowns = new Collection();
        
        this.setupEventHandlers();
        this.loadCommands();
    }

    async initialize() {
        await this.client.login(process.env.DISCORD_API_TOKEN);
        await this.registerSlashCommands();
    }

    setupEventHandlers() {
        this.client.once('ready', () => {
            console.log(`🤖 Bot logged in as ${this.client.user.tag}`);
            this.client.user.setActivity('CS2 Tournaments', { type: 'WATCHING' });
        });

        this.client.on('interactionCreate', async (interaction) => {
            if (interaction.isChatInputCommand()) {
                await this.handleSlashCommand(interaction);
            } else if (interaction.isButton()) {
                await this.handleButtonInteraction(interaction);
            }
        });

        this.client.on('messageCreate', async (message) => {
            if (message.author.bot) return;
            await this.handleMessage(message);
        });

        this.client.on('error', (error) => {
            console.error('Discord client error:', error);
        });
    }

    loadCommands() {
        this.tournamentCommands = new TournamentCommands(this);
        this.userCommands = new UserCommands(this);
        this.adminCommands = new AdminCommands(this);

        // Register all commands
        const allCommands = [
            ...this.tournamentCommands.getCommands(),
            ...this.userCommands.getCommands(),
            ...this.adminCommands.getCommands()
        ];

        allCommands.forEach(command => {
            this.commands.set(command.data.name, command);
        });
    }

    async registerSlashCommands() {
        const commandData = Array.from(this.commands.values()).map(cmd => cmd.data.toJSON());
        
        try {
            const guild = this.client.guilds.cache.get(process.env.DISCORD_GUILD_ID);
            if (guild) {
                await guild.commands.set(commandData);
                console.log(`✅ Registered ${commandData.length} slash commands for guild ${guild.name}`);
            } else {
                await this.client.application.commands.set(commandData);
                console.log(`✅ Registered ${commandData.length} global slash commands`);
            }
        } catch (error) {
            console.error('Error registering slash commands:', error);
        }
    }

    async handleSlashCommand(interaction) {
        const command = this.commands.get(interaction.commandName);
        if (!command) return;

        // Check cooldowns
        if (!this.cooldowns.has(command.data.name)) {
            this.cooldowns.set(command.data.name, new Collection());
        }

        const now = Date.now();
        const timestamps = this.cooldowns.get(command.data.name);
        const cooldownAmount = (command.cooldown || 3) * 1000;

        if (timestamps.has(interaction.user.id)) {
            const expirationTime = timestamps.get(interaction.user.id) + cooldownAmount;
            if (now < expirationTime) {
                const timeLeft = (expirationTime - now) / 1000;
                return interaction.reply({
                    content: `⏰ Please wait ${timeLeft.toFixed(1)} more seconds before using \`${command.data.name}\` again.`,
                    ephemeral: true
                });
            }
        }

        timestamps.set(interaction.user.id, now);
        setTimeout(() => timestamps.delete(interaction.user.id), cooldownAmount);

        try {
            await command.execute(interaction);
        } catch (error) {
            console.error('Error executing command:', error);
            const errorEmbed = new EmbedBuilder()
                .setColor('#ff0000')
                .setTitle('❌ Command Error')
                .setDescription('An error occurred while executing this command.')
                .setTimestamp();

            if (interaction.replied || interaction.deferred) {
                await interaction.followUp({ embeds: [errorEmbed], ephemeral: true });
            } else {
                await interaction.reply({ embeds: [errorEmbed], ephemeral: true });
            }
        }
    }

    async handleButtonInteraction(interaction) {
        const [action, ...params] = interaction.customId.split('_');

        try {
            switch (action) {
                case 'join-tournament':
                    await this.handleJoinTournament(interaction, params[0]);
                    break;
                case 'leave-tournament':
                    await this.handleLeaveTournament(interaction, params[0]);
                    break;
                case 'accept-match':
                    await this.handleAcceptMatch(interaction, params[0]);
                    break;
                case 'submit-score':
                    await this.handleSubmitScore(interaction, params[0]);
                    break;
                case 'link-wallet':
                    await this.handleLinkWallet(interaction);
                    break;
                case 'verify-steam':
                    await this.handleVerifySteam(interaction);
                    break;
                default:
                    await interaction.reply({
                        content: '❌ Unknown button interaction.',
                        ephemeral: true
                    });
            }
        } catch (error) {
            console.error('Error handling button interaction:', error);
            await interaction.reply({
                content: '❌ An error occurred while processing your request.',
                ephemeral: true
            });
        }
    }

    async handleMessage(message) {
        // Handle prefix commands if needed
        if (!message.content.startsWith(process.env.BOT_PREFIX)) return;

        const args = message.content.slice(process.env.BOT_PREFIX.length).trim().split(/ +/);
        const commandName = args.shift().toLowerCase();

        // Handle legacy prefix commands here if needed
    }

    async handleJoinTournament(interaction, tournamentId) {
        await interaction.deferReply({ ephemeral: true });

        try {
            const tournament = await this.database.getTournament(tournamentId);
            if (!tournament) {
                return interaction.editReply('❌ Tournament not found.');
            }

            if (tournament.status !== 'open') {
                return interaction.editReply('❌ Tournament registration is closed.');
            }

            // Check if user is already registered
            const existingRegistration = await this.database.getUserTournamentRegistration(
                interaction.user.id, 
                tournamentId
            );

            if (existingRegistration) {
                return interaction.editReply('❌ You are already registered for this tournament.');
            }

            // Check if user has linked wallet and Steam
            const user = await this.database.getUser(interaction.user.id);
            if (!user || !user.wallet_address || !user.steam_id) {
                const embed = new EmbedBuilder()
                    .setColor('#ff9900')
                    .setTitle('⚠️ Profile Incomplete')
                    .setDescription('You need to link your wallet and verify your Steam profile before joining tournaments.')
                    .addFields(
                        { name: 'Missing', value: `${!user?.wallet_address ? '• Wallet Address\n' : ''}${!user?.steam_id ? '• Steam Profile' : ''}` }
                    );

                const row = new ActionRowBuilder()
                    .addComponents(
                        new ButtonBuilder()
                            .setCustomId('link-wallet')
                            .setLabel('Link Wallet')
                            .setStyle(ButtonStyle.Primary)
                            .setEmoji('💰'),
                        new ButtonBuilder()
                            .setCustomId('verify-steam')
                            .setLabel('Verify Steam')
                            .setStyle(ButtonStyle.Secondary)
                            .setEmoji('🎮')
                    );

                return interaction.editReply({ embeds: [embed], components: [row] });
            }

            // Check entry fee
            if (tournament.entry_fee > 0) {
                const balance = await this.solanaService.getTokenBalance(user.wallet_address);
                if (balance < tournament.entry_fee) {
                    return interaction.editReply(
                        `❌ Insufficient balance. You need ${tournament.entry_fee} tokens but have ${balance}.`
                    );
                }

                // Deduct entry fee
                await this.solanaService.transferTokens(
                    user.wallet_address,
                    process.env.TOURNAMENT_TREASURY_WALLET,
                    tournament.entry_fee
                );
            }

            // Register user for tournament
            await this.database.registerUserForTournament(interaction.user.id, tournamentId);

            const embed = new EmbedBuilder()
                .setColor('#00ff00')
                .setTitle('✅ Tournament Registration Successful')
                .setDescription(`You have successfully registered for **${tournament.name}**!`)
                .addFields(
                    { name: 'Tournament', value: tournament.name, inline: true },
                    { name: 'Entry Fee', value: `${tournament.entry_fee} tokens`, inline: true },
                    { name: 'Start Time', value: `<t:${Math.floor(new Date(tournament.start_time).getTime() / 1000)}:F>`, inline: true }
                );

            await interaction.editReply({ embeds: [embed] });

        } catch (error) {
            console.error('Error joining tournament:', error);
            await interaction.editReply('❌ An error occurred while joining the tournament.');
        }
    }

    async handleLeaveTournament(interaction, tournamentId) {
        // Implementation for leaving tournament
        await interaction.reply({ content: 'Tournament leave functionality coming soon!', ephemeral: true });
    }

    async handleAcceptMatch(interaction, matchId) {
        // Implementation for accepting match
        await interaction.reply({ content: 'Match accept functionality coming soon!', ephemeral: true });
    }

    async handleSubmitScore(interaction, matchId) {
        // Implementation for submitting score
        await interaction.reply({ content: 'Score submission functionality coming soon!', ephemeral: true });
    }

    async handleLinkWallet(interaction) {
        await interaction.reply({
            content: '💰 **Wallet Linking**\n\nTo link your Solana wallet, please send me a direct message with your wallet address.\n\n**Format:** `!link-wallet YOUR_WALLET_ADDRESS`\n\n⚠️ **Security Note:** Your wallet address will be encrypted and stored securely. We never ask for private keys.',
            ephemeral: true
        });
    }

    async handleVerifySteam(interaction) {
        await interaction.reply({
            content: '🎮 **Steam Verification**\n\nTo verify your Steam profile, please send me a direct message with your Steam profile URL or Steam ID.\n\n**Format:** `!verify-steam YOUR_STEAM_ID_OR_URL`\n\n**Example:**\n• `!verify-steam 76561198000000000`\n• `!verify-steam https://steamcommunity.com/id/yourprofile`',
            ephemeral: true
        });
    }

    async shutdown() {
        console.log('🛑 Shutting down Discord bot...');
        this.client.destroy();
    }
}
