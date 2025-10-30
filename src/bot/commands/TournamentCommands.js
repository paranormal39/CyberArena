import { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';

export class TournamentCommands {
    constructor(bot) {
        this.bot = bot;
    }

    getCommands() {
        return [
            {
                data: new SlashCommandBuilder()
                    .setName('create-tournament')
                    .setDescription('Create a new CS2 tournament')
                    .addStringOption(option =>
                        option.setName('name')
                            .setDescription('Tournament name')
                            .setRequired(true))
                    .addStringOption(option =>
                        option.setName('description')
                            .setDescription('Tournament description')
                            .setRequired(true))
                    .addIntegerOption(option =>
                        option.setName('max-players')
                            .setDescription('Maximum number of players')
                            .setRequired(true)
                            .setMinValue(2)
                            .setMaxValue(128))
                    .addNumberOption(option =>
                        option.setName('entry-fee')
                            .setDescription('Entry fee in tokens')
                            .setRequired(false)
                            .setMinValue(0))
                    .addNumberOption(option =>
                        option.setName('prize-pool')
                            .setDescription('Prize pool in tokens')
                            .setRequired(false)
                            .setMinValue(0))
                    .addStringOption(option =>
                        option.setName('format')
                            .setDescription('Tournament format')
                            .setRequired(false)
                            .addChoices(
                                { name: 'Single Elimination', value: 'single_elimination' },
                                { name: 'Double Elimination', value: 'double_elimination' },
                                { name: 'Round Robin', value: 'round_robin' },
                                { name: '1v1 Ladder', value: '1v1_ladder' }
                            ))
                    .addStringOption(option =>
                        option.setName('start-time')
                            .setDescription('Start time (YYYY-MM-DD HH:MM)')
                            .setRequired(false)),
                execute: async (interaction) => {
                    await this.createTournament(interaction);
                },
                cooldown: 30
            },
            {
                data: new SlashCommandBuilder()
                    .setName('tournaments')
                    .setDescription('List active tournaments')
                    .addStringOption(option =>
                        option.setName('status')
                            .setDescription('Filter by status')
                            .setRequired(false)
                            .addChoices(
                                { name: 'Open for Registration', value: 'open' },
                                { name: 'In Progress', value: 'active' },
                                { name: 'Completed', value: 'completed' }
                            )),
                execute: async (interaction) => {
                    await this.listTournaments(interaction);
                },
                cooldown: 5
            },
            {
                data: new SlashCommandBuilder()
                    .setName('tournament-info')
                    .setDescription('Get detailed information about a tournament')
                    .addStringOption(option =>
                        option.setName('tournament-id')
                            .setDescription('Tournament ID')
                            .setRequired(true)),
                execute: async (interaction) => {
                    await this.getTournamentInfo(interaction);
                },
                cooldown: 5
            },
            {
                data: new SlashCommandBuilder()
                    .setName('join-tournament')
                    .setDescription('Join a tournament')
                    .addStringOption(option =>
                        option.setName('tournament-id')
                            .setDescription('Tournament ID')
                            .setRequired(true)),
                execute: async (interaction) => {
                    await this.joinTournament(interaction);
                },
                cooldown: 10
            },
            {
                data: new SlashCommandBuilder()
                    .setName('leave-tournament')
                    .setDescription('Leave a tournament')
                    .addStringOption(option =>
                        option.setName('tournament-id')
                            .setDescription('Tournament ID')
                            .setRequired(true)),
                execute: async (interaction) => {
                    await this.leaveTournament(interaction);
                },
                cooldown: 10
            },
            {
                data: new SlashCommandBuilder()
                    .setName('start-tournament')
                    .setDescription('Start a tournament (Admin only)')
                    .addStringOption(option =>
                        option.setName('tournament-id')
                            .setDescription('Tournament ID')
                            .setRequired(true)),
                execute: async (interaction) => {
                    await this.startTournament(interaction);
                },
                cooldown: 30
            }
        ];
    }

    async createTournament(interaction) {
        // Check if user has admin permissions
        if (!interaction.member.roles.cache.has(process.env.ADMIN_ROLE_ID)) {
            return interaction.reply({
                content: '❌ You need admin permissions to create tournaments.',
                ephemeral: true
            });
        }

        await interaction.deferReply();

        try {
            const name = interaction.options.getString('name');
            const description = interaction.options.getString('description');
            const maxPlayers = interaction.options.getInteger('max-players');
            const entryFee = interaction.options.getNumber('entry-fee') || 0;
            const prizePool = interaction.options.getNumber('prize-pool') || 0;
            const format = interaction.options.getString('format') || 'single_elimination';
            const startTimeStr = interaction.options.getString('start-time');

            let startTime = null;
            if (startTimeStr) {
                startTime = new Date(startTimeStr);
                if (isNaN(startTime.getTime())) {
                    return interaction.editReply('❌ Invalid start time format. Use YYYY-MM-DD HH:MM');
                }
            }

            const tournamentData = {
                name,
                description,
                max_players: maxPlayers,
                entry_fee: entryFee,
                prize_pool: prizePool,
                format,
                start_time: startTime,
                created_by: interaction.user.id,
                status: 'open'
            };

            const tournamentId = await this.bot.database.createTournament(tournamentData);

            const embed = new EmbedBuilder()
                .setColor('#00ff00')
                .setTitle('🏆 Tournament Created Successfully!')
                .setDescription(`**${name}** has been created and is now open for registration.`)
                .addFields(
                    { name: '🆔 Tournament ID', value: tournamentId, inline: true },
                    { name: '👥 Max Players', value: maxPlayers.toString(), inline: true },
                    { name: '💰 Entry Fee', value: `${entryFee} tokens`, inline: true },
                    { name: '🏅 Prize Pool', value: `${prizePool} tokens`, inline: true },
                    { name: '📋 Format', value: format.replace('_', ' ').toUpperCase(), inline: true },
                    { name: '⏰ Start Time', value: startTime ? `<t:${Math.floor(startTime.getTime() / 1000)}:F>` : 'TBD', inline: true },
                    { name: '📝 Description', value: description }
                )
                .setTimestamp()
                .setFooter({ text: `Created by ${interaction.user.username}` });

            const row = new ActionRowBuilder()
                .addComponents(
                    new ButtonBuilder()
                        .setCustomId(`join-tournament_${tournamentId}`)
                        .setLabel('Join Tournament')
                        .setStyle(ButtonStyle.Primary)
                        .setEmoji('🎮')
                );

            await interaction.editReply({ embeds: [embed], components: [row] });

            // Announce in tournament channel if configured
            const tournamentChannel = this.bot.client.channels.cache.get(process.env.TOURNAMENT_CHANNEL_ID);
            if (tournamentChannel) {
                await tournamentChannel.send({ embeds: [embed], components: [row] });
            }

        } catch (error) {
            console.error('Error creating tournament:', error);
            await interaction.editReply('❌ An error occurred while creating the tournament.');
        }
    }

    async listTournaments(interaction) {
        await interaction.deferReply();

        try {
            const status = interaction.options.getString('status') || 'open';
            const tournaments = await this.bot.database.getTournaments({ status });

            if (tournaments.length === 0) {
                const embed = new EmbedBuilder()
                    .setColor('#ffaa00')
                    .setTitle('📋 No Tournaments Found')
                    .setDescription(`No tournaments found with status: **${status}**`);

                return interaction.editReply({ embeds: [embed] });
            }

            const embed = new EmbedBuilder()
                .setColor('#0099ff')
                .setTitle(`🏆 ${status.charAt(0).toUpperCase() + status.slice(1)} Tournaments`)
                .setDescription(`Found ${tournaments.length} tournament(s)`)
                .setTimestamp();

            tournaments.slice(0, 10).forEach(tournament => {
                const playerCount = tournament.player_count || 0;
                const statusEmoji = {
                    'open': '🟢',
                    'active': '🟡',
                    'completed': '🔴'
                }[tournament.status] || '⚪';

                embed.addFields({
                    name: `${statusEmoji} ${tournament.name}`,
                    value: `**ID:** ${tournament.id}\n**Players:** ${playerCount}/${tournament.max_players}\n**Entry Fee:** ${tournament.entry_fee} tokens\n**Prize Pool:** ${tournament.prize_pool} tokens`,
                    inline: true
                });
            });

            if (tournaments.length > 10) {
                embed.setFooter({ text: `Showing first 10 of ${tournaments.length} tournaments` });
            }

            await interaction.editReply({ embeds: [embed] });

        } catch (error) {
            console.error('Error listing tournaments:', error);
            await interaction.editReply('❌ An error occurred while fetching tournaments.');
        }
    }

    async getTournamentInfo(interaction) {
        await interaction.deferReply();

        try {
            const tournamentId = interaction.options.getString('tournament-id');
            const tournament = await this.bot.database.getTournament(tournamentId);

            if (!tournament) {
                return interaction.editReply('❌ Tournament not found.');
            }

            const participants = await this.bot.database.getTournamentParticipants(tournamentId);
            const matches = await this.bot.database.getTournamentMatches(tournamentId);

            const statusEmoji = {
                'open': '🟢 Open for Registration',
                'active': '🟡 In Progress',
                'completed': '🔴 Completed'
            }[tournament.status] || '⚪ Unknown';

            const embed = new EmbedBuilder()
                .setColor('#0099ff')
                .setTitle(`🏆 ${tournament.name}`)
                .setDescription(tournament.description)
                .addFields(
                    { name: '🆔 Tournament ID', value: tournament.id, inline: true },
                    { name: '📊 Status', value: statusEmoji, inline: true },
                    { name: '👥 Players', value: `${participants.length}/${tournament.max_players}`, inline: true },
                    { name: '💰 Entry Fee', value: `${tournament.entry_fee} tokens`, inline: true },
                    { name: '🏅 Prize Pool', value: `${tournament.prize_pool} tokens`, inline: true },
                    { name: '📋 Format', value: tournament.format.replace('_', ' ').toUpperCase(), inline: true },
                    { name: '⏰ Start Time', value: tournament.start_time ? `<t:${Math.floor(new Date(tournament.start_time).getTime() / 1000)}:F>` : 'TBD', inline: true },
                    { name: '🎮 Matches', value: matches.length.toString(), inline: true },
                    { name: '👤 Created By', value: `<@${tournament.created_by}>`, inline: true }
                );

            if (participants.length > 0) {
                const participantList = participants
                    .slice(0, 10)
                    .map(p => `<@${p.user_id}>`)
                    .join(', ');
                
                embed.addFields({
                    name: '👥 Participants',
                    value: participantList + (participants.length > 10 ? ` and ${participants.length - 10} more...` : '')
                });
            }

            const row = new ActionRowBuilder();
            
            if (tournament.status === 'open') {
                row.addComponents(
                    new ButtonBuilder()
                        .setCustomId(`join-tournament_${tournamentId}`)
                        .setLabel('Join Tournament')
                        .setStyle(ButtonStyle.Primary)
                        .setEmoji('🎮'),
                    new ButtonBuilder()
                        .setCustomId(`leave-tournament_${tournamentId}`)
                        .setLabel('Leave Tournament')
                        .setStyle(ButtonStyle.Danger)
                        .setEmoji('❌')
                );
            }

            await interaction.editReply({ 
                embeds: [embed], 
                components: row.components.length > 0 ? [row] : [] 
            });

        } catch (error) {
            console.error('Error getting tournament info:', error);
            await interaction.editReply('❌ An error occurred while fetching tournament information.');
        }
    }

    async joinTournament(interaction) {
        const tournamentId = interaction.options.getString('tournament-id');
        await this.bot.handleJoinTournament(interaction, tournamentId);
    }

    async leaveTournament(interaction) {
        await interaction.deferReply({ ephemeral: true });

        try {
            const tournamentId = interaction.options.getString('tournament-id');
            const tournament = await this.bot.database.getTournament(tournamentId);

            if (!tournament) {
                return interaction.editReply('❌ Tournament not found.');
            }

            if (tournament.status !== 'open') {
                return interaction.editReply('❌ Cannot leave tournament after registration has closed.');
            }

            const registration = await this.bot.database.getUserTournamentRegistration(
                interaction.user.id, 
                tournamentId
            );

            if (!registration) {
                return interaction.editReply('❌ You are not registered for this tournament.');
            }

            // Remove user from tournament
            await this.bot.database.removeUserFromTournament(interaction.user.id, tournamentId);

            // Refund entry fee if applicable
            if (tournament.entry_fee > 0) {
                const user = await this.bot.database.getUser(interaction.user.id);
                if (user && user.wallet_address) {
                    await this.bot.solanaService.transferTokens(
                        process.env.TOURNAMENT_TREASURY_WALLET,
                        user.wallet_address,
                        tournament.entry_fee
                    );
                }
            }

            const embed = new EmbedBuilder()
                .setColor('#ff9900')
                .setTitle('✅ Left Tournament')
                .setDescription(`You have successfully left **${tournament.name}**.`)
                .addFields(
                    { name: 'Refund', value: tournament.entry_fee > 0 ? `${tournament.entry_fee} tokens refunded` : 'No entry fee to refund' }
                );

            await interaction.editReply({ embeds: [embed] });

        } catch (error) {
            console.error('Error leaving tournament:', error);
            await interaction.editReply('❌ An error occurred while leaving the tournament.');
        }
    }

    async startTournament(interaction) {
        // Check if user has admin permissions
        if (!interaction.member.roles.cache.has(process.env.ADMIN_ROLE_ID)) {
            return interaction.reply({
                content: '❌ You need admin permissions to start tournaments.',
                ephemeral: true
            });
        }

        await interaction.deferReply();

        try {
            const tournamentId = interaction.options.getString('tournament-id');
            const tournament = await this.bot.database.getTournament(tournamentId);

            if (!tournament) {
                return interaction.editReply('❌ Tournament not found.');
            }

            if (tournament.status !== 'open') {
                return interaction.editReply('❌ Tournament is not in open status.');
            }

            const participants = await this.bot.database.getTournamentParticipants(tournamentId);

            if (participants.length < 2) {
                return interaction.editReply('❌ Need at least 2 participants to start the tournament.');
            }

            // Update tournament status
            await this.bot.database.updateTournament(tournamentId, { status: 'active' });

            // Generate initial matches based on format
            await this.generateMatches(tournamentId, tournament.format, participants);

            const embed = new EmbedBuilder()
                .setColor('#00ff00')
                .setTitle('🚀 Tournament Started!')
                .setDescription(`**${tournament.name}** has officially started with ${participants.length} participants.`)
                .addFields(
                    { name: '🆔 Tournament ID', value: tournamentId, inline: true },
                    { name: '👥 Participants', value: participants.length.toString(), inline: true },
                    { name: '📋 Format', value: tournament.format.replace('_', ' ').toUpperCase(), inline: true }
                )
                .setTimestamp();

            await interaction.editReply({ embeds: [embed] });

            // Notify participants
            const tournamentChannel = this.bot.client.channels.cache.get(process.env.TOURNAMENT_CHANNEL_ID);
            if (tournamentChannel) {
                const notificationEmbed = new EmbedBuilder()
                    .setColor('#ffaa00')
                    .setTitle('📢 Tournament Alert')
                    .setDescription(`**${tournament.name}** has started! Check your matches and get ready to compete.`);

                await tournamentChannel.send({ 
                    content: participants.map(p => `<@${p.user_id}>`).join(' '),
                    embeds: [notificationEmbed] 
                });
            }

        } catch (error) {
            console.error('Error starting tournament:', error);
            await interaction.editReply('❌ An error occurred while starting the tournament.');
        }
    }

    async generateMatches(tournamentId, format, participants) {
        // Shuffle participants for random seeding
        const shuffled = [...participants].sort(() => Math.random() - 0.5);

        switch (format) {
            case 'single_elimination':
                await this.generateSingleEliminationMatches(tournamentId, shuffled);
                break;
            case 'double_elimination':
                await this.generateDoubleEliminationMatches(tournamentId, shuffled);
                break;
            case 'round_robin':
                await this.generateRoundRobinMatches(tournamentId, shuffled);
                break;
            case '1v1_ladder':
                await this.generate1v1LadderMatches(tournamentId, shuffled);
                break;
            default:
                await this.generateSingleEliminationMatches(tournamentId, shuffled);
        }
    }

    async generateSingleEliminationMatches(tournamentId, participants) {
        const matches = [];
        const round = 1;

        // Pair up participants for first round
        for (let i = 0; i < participants.length; i += 2) {
            if (i + 1 < participants.length) {
                matches.push({
                    tournament_id: tournamentId,
                    player1_id: participants[i].user_id,
                    player2_id: participants[i + 1].user_id,
                    round: round,
                    status: 'pending'
                });
            } else {
                // Bye for odd number of participants
                matches.push({
                    tournament_id: tournamentId,
                    player1_id: participants[i].user_id,
                    player2_id: null,
                    round: round,
                    status: 'bye'
                });
            }
        }

        // Create matches in database
        for (const match of matches) {
            await this.bot.database.createMatch(match);
        }
    }

    async generateDoubleEliminationMatches(tournamentId, participants) {
        // Similar to single elimination but with winner/loser brackets
        // Implementation would be more complex
        await this.generateSingleEliminationMatches(tournamentId, participants);
    }

    async generateRoundRobinMatches(tournamentId, participants) {
        const matches = [];
        let round = 1;

        // Generate all possible pairings
        for (let i = 0; i < participants.length; i++) {
            for (let j = i + 1; j < participants.length; j++) {
                matches.push({
                    tournament_id: tournamentId,
                    player1_id: participants[i].user_id,
                    player2_id: participants[j].user_id,
                    round: round,
                    status: 'pending'
                });
            }
        }

        // Create matches in database
        for (const match of matches) {
            await this.bot.database.createMatch(match);
        }
    }

    async generate1v1LadderMatches(tournamentId, participants) {
        // For ladder, we don't pre-generate matches
        // Players can challenge each other dynamically
        // This would be handled by a separate challenge system
    }
}
