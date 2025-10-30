import { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } from 'discord.js';

export class AdminCommands {
    constructor(bot) {
        this.bot = bot;
    }

    getCommands() {
        return [
            {
                data: new SlashCommandBuilder()
                    .setName('admin-stats')
                    .setDescription('View bot statistics (Admin only)')
                    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
                execute: async (interaction) => {
                    await this.showStats(interaction);
                },
                cooldown: 10
            },
            {
                data: new SlashCommandBuilder()
                    .setName('resolve-dispute')
                    .setDescription('Resolve a match dispute (Admin only)')
                    .addStringOption(option =>
                        option.setName('match-id')
                            .setDescription('Match ID')
                            .setRequired(true))
                    .addUserOption(option =>
                        option.setName('winner')
                            .setDescription('Match winner')
                            .setRequired(true))
                    .addStringOption(option =>
                        option.setName('reason')
                            .setDescription('Resolution reason')
                            .setRequired(false))
                    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
                execute: async (interaction) => {
                    await this.resolveDispute(interaction);
                },
                cooldown: 30
            },
            {
                data: new SlashCommandBuilder()
                    .setName('ban-user')
                    .setDescription('Ban user from tournaments (Admin only)')
                    .addUserOption(option =>
                        option.setName('user')
                            .setDescription('User to ban')
                            .setRequired(true))
                    .addStringOption(option =>
                        option.setName('reason')
                            .setDescription('Ban reason')
                            .setRequired(true))
                    .addIntegerOption(option =>
                        option.setName('duration')
                            .setDescription('Ban duration in days (0 = permanent)')
                            .setRequired(false)
                            .setMinValue(0))
                    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
                execute: async (interaction) => {
                    await this.banUser(interaction);
                },
                cooldown: 30
            },
            {
                data: new SlashCommandBuilder()
                    .setName('unban-user')
                    .setDescription('Unban user from tournaments (Admin only)')
                    .addUserOption(option =>
                        option.setName('user')
                            .setDescription('User to unban')
                            .setRequired(true))
                    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
                execute: async (interaction) => {
                    await this.unbanUser(interaction);
                },
                cooldown: 30
            },
            {
                data: new SlashCommandBuilder()
                    .setName('force-match-result')
                    .setDescription('Force a match result (Admin only)')
                    .addStringOption(option =>
                        option.setName('match-id')
                            .setDescription('Match ID')
                            .setRequired(true))
                    .addUserOption(option =>
                        option.setName('winner')
                            .setDescription('Match winner')
                            .setRequired(true))
                    .addIntegerOption(option =>
                        option.setName('winner-score')
                            .setDescription('Winner score')
                            .setRequired(true)
                            .setMinValue(0))
                    .addIntegerOption(option =>
                        option.setName('loser-score')
                            .setDescription('Loser score')
                            .setRequired(true)
                            .setMinValue(0))
                    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
                execute: async (interaction) => {
                    await this.forceMatchResult(interaction);
                },
                cooldown: 30
            }
        ];
    }

    async showStats(interaction) {
        if (!this.checkAdminPermission(interaction)) {
            return interaction.reply({
                content: '❌ You need admin permissions to use this command.',
                ephemeral: true
            });
        }

        await interaction.deferReply({ ephemeral: true });

        try {
            const stats = await this.bot.database.getBotStats();

            const embed = new EmbedBuilder()
                .setColor('#0099ff')
                .setTitle('🤖 Bot Statistics')
                .addFields(
                    { name: '👥 Total Users', value: stats.total_users?.toString() || '0', inline: true },
                    { name: '🏆 Total Tournaments', value: stats.total_tournaments?.toString() || '0', inline: true },
                    { name: '🎮 Total Matches', value: stats.total_matches?.toString() || '0', inline: true },
                    { name: '✅ Completed Matches', value: stats.completed_matches?.toString() || '0', inline: true },
                    { name: '⏳ Pending Matches', value: stats.pending_matches?.toString() || '0', inline: true },
                    { name: '⚠️ Disputed Matches', value: stats.disputed_matches?.toString() || '0', inline: true },
                    { name: '💰 Total Tokens Wagered', value: stats.total_tokens_wagered?.toString() || '0', inline: true },
                    { name: '🔗 Linked Wallets', value: stats.linked_wallets?.toString() || '0', inline: true },
                    { name: '🎮 Verified Steam', value: stats.verified_steam?.toString() || '0', inline: true }
                )
                .setTimestamp()
                .setFooter({ text: 'CS Tournament Bot Statistics' });

            await interaction.editReply({ embeds: [embed] });

        } catch (error) {
            console.error('Error showing stats:', error);
            await interaction.editReply('❌ An error occurred while fetching statistics.');
        }
    }

    async resolveDispute(interaction) {
        if (!this.checkAdminPermission(interaction)) {
            return interaction.reply({
                content: '❌ You need admin permissions to use this command.',
                ephemeral: true
            });
        }

        await interaction.deferReply();

        try {
            const matchId = interaction.options.getString('match-id');
            const winner = interaction.options.getUser('winner');
            const reason = interaction.options.getString('reason') || 'Admin resolution';

            const match = await this.bot.database.getMatch(matchId);
            if (!match) {
                return interaction.editReply('❌ Match not found.');
            }

            if (match.status !== 'disputed') {
                return interaction.editReply('❌ This match is not in disputed status.');
            }

            if (match.player1_id !== winner.id && match.player2_id !== winner.id) {
                return interaction.editReply('❌ Winner must be one of the match participants.');
            }

            // Resolve dispute
            await this.bot.database.resolveMatchDispute({
                match_id: matchId,
                winner_id: winner.id,
                resolved_by: interaction.user.id,
                resolution_reason: reason
            });

            // Handle prize distribution if applicable
            if (match.wager_amount > 0) {
                const winnerUser = await this.bot.database.getUser(winner.id);
                if (winnerUser && winnerUser.wallet_address) {
                    await this.bot.solanaService.transferTokens(
                        process.env.TOURNAMENT_TREASURY_WALLET,
                        winnerUser.wallet_address,
                        match.wager_amount * 2 // Winner gets both wagers
                    );
                }
            }

            const embed = new EmbedBuilder()
                .setColor('#00ff00')
                .setTitle('✅ Dispute Resolved')
                .setDescription(`Match dispute has been resolved by admin.`)
                .addFields(
                    { name: '🆔 Match ID', value: matchId },
                    { name: '🏆 Winner', value: `<@${winner.id}>`, inline: true },
                    { name: '👤 Resolved By', value: `<@${interaction.user.id}>`, inline: true },
                    { name: '📝 Reason', value: reason },
                    { name: '💰 Prize', value: match.wager_amount > 0 ? `${match.wager_amount * 2} tokens` : 'No wager' }
                )
                .setTimestamp();

            await interaction.editReply({ embeds: [embed] });

            // Notify participants
            const loser = match.player1_id === winner.id ? match.player2_id : match.player1_id;
            await this.notifyMatchResolution(matchId, winner.id, loser, reason);

        } catch (error) {
            console.error('Error resolving dispute:', error);
            await interaction.editReply('❌ An error occurred while resolving the dispute.');
        }
    }

    async banUser(interaction) {
        if (!this.checkAdminPermission(interaction)) {
            return interaction.reply({
                content: '❌ You need admin permissions to use this command.',
                ephemeral: true
            });
        }

        await interaction.deferReply();

        try {
            const user = interaction.options.getUser('user');
            const reason = interaction.options.getString('reason');
            const duration = interaction.options.getInteger('duration') || 0;

            if (user.id === interaction.user.id) {
                return interaction.editReply('❌ You cannot ban yourself!');
            }

            // Check if user is already banned
            const existingBan = await this.bot.database.getUserBan(user.id);
            if (existingBan && existingBan.is_active) {
                return interaction.editReply('❌ User is already banned.');
            }

            const banData = {
                user_id: user.id,
                banned_by: interaction.user.id,
                reason: reason,
                duration_days: duration,
                banned_at: new Date(),
                expires_at: duration > 0 ? new Date(Date.now() + duration * 24 * 60 * 60 * 1000) : null
            };

            await this.bot.database.banUser(banData);

            // Remove user from active tournaments
            await this.bot.database.removeUserFromActiveTournaments(user.id);

            const embed = new EmbedBuilder()
                .setColor('#ff0000')
                .setTitle('🔨 User Banned')
                .setDescription(`<@${user.id}> has been banned from tournaments.`)
                .addFields(
                    { name: '👤 Banned User', value: `<@${user.id}>`, inline: true },
                    { name: '👮 Banned By', value: `<@${interaction.user.id}>`, inline: true },
                    { name: '⏰ Duration', value: duration > 0 ? `${duration} days` : 'Permanent', inline: true },
                    { name: '📝 Reason', value: reason }
                )
                .setTimestamp();

            await interaction.editReply({ embeds: [embed] });

            // Try to notify the banned user
            try {
                const dmEmbed = new EmbedBuilder()
                    .setColor('#ff0000')
                    .setTitle('🔨 Tournament Ban Notice')
                    .setDescription('You have been banned from participating in tournaments.')
                    .addFields(
                        { name: '📝 Reason', value: reason },
                        { name: '⏰ Duration', value: duration > 0 ? `${duration} days` : 'Permanent' },
                        { name: '📞 Appeal', value: 'Contact server administrators to appeal this ban.' }
                    );

                await user.send({ embeds: [dmEmbed] });
            } catch (error) {
                console.log('Could not send ban notification to user');
            }

        } catch (error) {
            console.error('Error banning user:', error);
            await interaction.editReply('❌ An error occurred while banning the user.');
        }
    }

    async unbanUser(interaction) {
        if (!this.checkAdminPermission(interaction)) {
            return interaction.reply({
                content: '❌ You need admin permissions to use this command.',
                ephemeral: true
            });
        }

        await interaction.deferReply();

        try {
            const user = interaction.options.getUser('user');

            const ban = await this.bot.database.getUserBan(user.id);
            if (!ban || !ban.is_active) {
                return interaction.editReply('❌ User is not currently banned.');
            }

            await this.bot.database.unbanUser(user.id, interaction.user.id);

            const embed = new EmbedBuilder()
                .setColor('#00ff00')
                .setTitle('✅ User Unbanned')
                .setDescription(`<@${user.id}> has been unbanned and can now participate in tournaments.`)
                .addFields(
                    { name: '👤 Unbanned User', value: `<@${user.id}>`, inline: true },
                    { name: '👮 Unbanned By', value: `<@${interaction.user.id}>`, inline: true }
                )
                .setTimestamp();

            await interaction.editReply({ embeds: [embed] });

            // Try to notify the unbanned user
            try {
                const dmEmbed = new EmbedBuilder()
                    .setColor('#00ff00')
                    .setTitle('✅ Tournament Ban Lifted')
                    .setDescription('Your tournament ban has been lifted. You can now participate in tournaments again.')
                    .addFields(
                        { name: '👮 Unbanned By', value: `<@${interaction.user.id}>` }
                    );

                await user.send({ embeds: [dmEmbed] });
            } catch (error) {
                console.log('Could not send unban notification to user');
            }

        } catch (error) {
            console.error('Error unbanning user:', error);
            await interaction.editReply('❌ An error occurred while unbanning the user.');
        }
    }

    async forceMatchResult(interaction) {
        if (!this.checkAdminPermission(interaction)) {
            return interaction.reply({
                content: '❌ You need admin permissions to use this command.',
                ephemeral: true
            });
        }

        await interaction.deferReply();

        try {
            const matchId = interaction.options.getString('match-id');
            const winner = interaction.options.getUser('winner');
            const winnerScore = interaction.options.getInteger('winner-score');
            const loserScore = interaction.options.getInteger('loser-score');

            const match = await this.bot.database.getMatch(matchId);
            if (!match) {
                return interaction.editReply('❌ Match not found.');
            }

            if (match.status === 'completed') {
                return interaction.editReply('❌ This match has already been completed.');
            }

            if (match.player1_id !== winner.id && match.player2_id !== winner.id) {
                return interaction.editReply('❌ Winner must be one of the match participants.');
            }

            const loser = match.player1_id === winner.id ? match.player2_id : match.player1_id;

            // Force match result
            await this.bot.database.forceMatchResult({
                match_id: matchId,
                winner_id: winner.id,
                loser_id: loser,
                winner_score: winnerScore,
                loser_score: loserScore,
                forced_by: interaction.user.id
            });

            // Handle prize distribution
            if (match.wager_amount > 0) {
                const winnerUser = await this.bot.database.getUser(winner.id);
                if (winnerUser && winnerUser.wallet_address) {
                    await this.bot.solanaService.transferTokens(
                        process.env.TOURNAMENT_TREASURY_WALLET,
                        winnerUser.wallet_address,
                        match.wager_amount * 2
                    );
                }
            }

            const embed = new EmbedBuilder()
                .setColor('#00ff00')
                .setTitle('⚖️ Match Result Forced')
                .setDescription('Match result has been set by admin.')
                .addFields(
                    { name: '🆔 Match ID', value: matchId },
                    { name: '🏆 Winner', value: `<@${winner.id}>`, inline: true },
                    { name: '📊 Score', value: `${winnerScore} - ${loserScore}`, inline: true },
                    { name: '👮 Forced By', value: `<@${interaction.user.id}>`, inline: true },
                    { name: '💰 Prize', value: match.wager_amount > 0 ? `${match.wager_amount * 2} tokens` : 'No wager' }
                )
                .setTimestamp();

            await interaction.editReply({ embeds: [embed] });

            // Notify participants
            await this.notifyMatchResult(matchId, winner.id, loser, winnerScore, loserScore, true);

        } catch (error) {
            console.error('Error forcing match result:', error);
            await interaction.editReply('❌ An error occurred while forcing the match result.');
        }
    }

    checkAdminPermission(interaction) {
        return interaction.member.roles.cache.has(process.env.ADMIN_ROLE_ID) || 
               interaction.member.permissions.has(PermissionFlagsBits.Administrator);
    }

    async notifyMatchResolution(matchId, winnerId, loserId, reason) {
        try {
            const winner = await this.bot.client.users.fetch(winnerId);
            const loser = await this.bot.client.users.fetch(loserId);

            const winnerEmbed = new EmbedBuilder()
                .setColor('#00ff00')
                .setTitle('🏆 Match Dispute Resolved - You Won!')
                .addFields(
                    { name: '🆔 Match ID', value: matchId },
                    { name: '📝 Resolution', value: reason }
                );

            const loserEmbed = new EmbedBuilder()
                .setColor('#ff0000')
                .setTitle('📋 Match Dispute Resolved')
                .addFields(
                    { name: '🆔 Match ID', value: matchId },
                    { name: '📝 Resolution', value: reason }
                );

            await winner.send({ embeds: [winnerEmbed] }).catch(() => {});
            await loser.send({ embeds: [loserEmbed] }).catch(() => {});

        } catch (error) {
            console.error('Error notifying match resolution:', error);
        }
    }

    async notifyMatchResult(matchId, winnerId, loserId, winnerScore, loserScore, forced = false) {
        try {
            const winner = await this.bot.client.users.fetch(winnerId);
            const loser = await this.bot.client.users.fetch(loserId);

            const title = forced ? '⚖️ Match Result Set by Admin' : '🏆 Match Completed';

            const winnerEmbed = new EmbedBuilder()
                .setColor('#00ff00')
                .setTitle(`${title} - You Won!`)
                .addFields(
                    { name: '🆔 Match ID', value: matchId },
                    { name: '📊 Final Score', value: `${winnerScore} - ${loserScore}` }
                );

            const loserEmbed = new EmbedBuilder()
                .setColor('#ff0000')
                .setTitle(`${title}`)
                .addFields(
                    { name: '🆔 Match ID', value: matchId },
                    { name: '📊 Final Score', value: `${winnerScore} - ${loserScore}` }
                );

            await winner.send({ embeds: [winnerEmbed] }).catch(() => {});
            await loser.send({ embeds: [loserEmbed] }).catch(() => {});

        } catch (error) {
            console.error('Error notifying match result:', error);
        }
    }
}
