import { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';

export class UserCommands {
    constructor(bot) {
        this.bot = bot;
    }

    getCommands() {
        return [
            {
                data: new SlashCommandBuilder()
                    .setName('profile')
                    .setDescription('View your tournament profile'),
                execute: async (interaction) => {
                    await this.showProfile(interaction);
                },
                cooldown: 5
            },
            {
                data: new SlashCommandBuilder()
                    .setName('link-wallet')
                    .setDescription('Link your Solana wallet')
                    .addStringOption(option =>
                        option.setName('address')
                            .setDescription('Your Solana wallet address')
                            .setRequired(true)),
                execute: async (interaction) => {
                    await this.linkWallet(interaction);
                },
                cooldown: 30
            },
            {
                data: new SlashCommandBuilder()
                    .setName('verify-steam')
                    .setDescription('Verify your Steam profile')
                    .addStringOption(option =>
                        option.setName('steam-id')
                            .setDescription('Your Steam ID or profile URL')
                            .setRequired(true)),
                execute: async (interaction) => {
                    await this.verifySteam(interaction);
                },
                cooldown: 30
            },
            {
                data: new SlashCommandBuilder()
                    .setName('my-matches')
                    .setDescription('View your active matches'),
                execute: async (interaction) => {
                    await this.showMatches(interaction);
                },
                cooldown: 5
            },
            {
                data: new SlashCommandBuilder()
                    .setName('challenge')
                    .setDescription('Challenge another player to a 1v1')
                    .addUserOption(option =>
                        option.setName('opponent')
                            .setDescription('Player to challenge')
                            .setRequired(true))
                    .addNumberOption(option =>
                        option.setName('wager')
                            .setDescription('Token wager amount')
                            .setRequired(false)
                            .setMinValue(0)),
                execute: async (interaction) => {
                    await this.challengePlayer(interaction);
                },
                cooldown: 60
            },
            {
                data: new SlashCommandBuilder()
                    .setName('submit-score')
                    .setDescription('Submit match score')
                    .addStringOption(option =>
                        option.setName('match-id')
                            .setDescription('Match ID')
                            .setRequired(true))
                    .addIntegerOption(option =>
                        option.setName('your-score')
                            .setDescription('Your score')
                            .setRequired(true)
                            .setMinValue(0))
                    .addIntegerOption(option =>
                        option.setName('opponent-score')
                            .setDescription('Opponent score')
                            .setRequired(true)
                            .setMinValue(0))
                    .addStringOption(option =>
                        option.setName('screenshot')
                            .setDescription('Screenshot URL as proof')
                            .setRequired(false)),
                execute: async (interaction) => {
                    await this.submitScore(interaction);
                },
                cooldown: 10
            }
        ];
    }

    async showProfile(interaction) {
        await interaction.deferReply({ ephemeral: true });

        try {
            const user = await this.bot.database.getUser(interaction.user.id);
            const stats = await this.bot.database.getUserStats(interaction.user.id);

            const embed = new EmbedBuilder()
                .setColor('#0099ff')
                .setTitle(`🎮 ${interaction.user.username}'s Profile`)
                .setThumbnail(interaction.user.displayAvatarURL())
                .setTimestamp();

            if (!user) {
                embed.setDescription('❌ Profile not found. Use `/link-wallet` and `/verify-steam` to set up your profile.');
                return interaction.editReply({ embeds: [embed] });
            }

            embed.addFields(
                { name: '💰 Wallet', value: user.wallet_address ? `\`${user.wallet_address.slice(0, 8)}...${user.wallet_address.slice(-8)}\`` : '❌ Not linked', inline: true },
                { name: '🎮 Steam', value: user.steam_id ? `✅ Verified` : '❌ Not verified', inline: true },
                { name: '🏆 Tournaments', value: stats.tournaments_played?.toString() || '0', inline: true },
                { name: '🎯 Matches Won', value: stats.matches_won?.toString() || '0', inline: true },
                { name: '📊 Win Rate', value: stats.total_matches > 0 ? `${((stats.matches_won / stats.total_matches) * 100).toFixed(1)}%` : '0%', inline: true },
                { name: '💎 Tokens Earned', value: stats.tokens_earned?.toString() || '0', inline: true }
            );

            if (user.steam_id) {
                try {
                    const steamProfile = await this.bot.steamService.getPlayerSummary(user.steam_id);
                    if (steamProfile) {
                        embed.addFields(
                            { name: '👤 Steam Name', value: steamProfile.personaname || 'Unknown', inline: true },
                            { name: '🕐 Steam Level', value: steamProfile.level?.toString() || 'Unknown', inline: true }
                        );
                    }
                } catch (error) {
                    console.error('Error fetching Steam profile:', error);
                }
            }

            const row = new ActionRowBuilder();
            if (!user.wallet_address) {
                row.addComponents(
                    new ButtonBuilder()
                        .setCustomId('link-wallet')
                        .setLabel('Link Wallet')
                        .setStyle(ButtonStyle.Primary)
                        .setEmoji('💰')
                );
            }
            if (!user.steam_id) {
                row.addComponents(
                    new ButtonBuilder()
                        .setCustomId('verify-steam')
                        .setLabel('Verify Steam')
                        .setStyle(ButtonStyle.Secondary)
                        .setEmoji('🎮')
                );
            }

            await interaction.editReply({ 
                embeds: [embed], 
                components: row.components.length > 0 ? [row] : [] 
            });

        } catch (error) {
            console.error('Error showing profile:', error);
            await interaction.editReply('❌ An error occurred while fetching your profile.');
        }
    }

    async linkWallet(interaction) {
        await interaction.deferReply({ ephemeral: true });

        try {
            const walletAddress = interaction.options.getString('address');

            // Basic validation
            if (!walletAddress || walletAddress.length < 32) {
                return interaction.editReply('❌ Invalid wallet address format.');
            }

            // Check if wallet is already linked
            const existingUser = await this.bot.database.getUserByWallet(walletAddress);
            if (existingUser && existingUser.user_id !== interaction.user.id) {
                return interaction.editReply('❌ This wallet is already linked to another account.');
            }

            // Encrypt and store wallet address
            const encryptedWallet = await this.bot.database.encryptWalletAddress(walletAddress);
            await this.bot.database.updateUser(interaction.user.id, {
                wallet_address: encryptedWallet,
                wallet_linked_at: new Date()
            });

            const embed = new EmbedBuilder()
                .setColor('#00ff00')
                .setTitle('✅ Wallet Linked Successfully')
                .setDescription('Your Solana wallet has been securely linked to your profile.')
                .addFields(
                    { name: '💰 Wallet Address', value: `\`${walletAddress.slice(0, 8)}...${walletAddress.slice(-8)}\`` },
                    { name: '🔒 Security', value: 'Your wallet address is encrypted and stored securely.' }
                )
                .setTimestamp();

            await interaction.editReply({ embeds: [embed] });

        } catch (error) {
            console.error('Error linking wallet:', error);
            await interaction.editReply('❌ An error occurred while linking your wallet.');
        }
    }

    async verifySteam(interaction) {
        await interaction.deferReply({ ephemeral: true });

        try {
            const steamInput = interaction.options.getString('steam-id');
            let steamId = steamInput;

            // Extract Steam ID from URL if provided
            if (steamInput.includes('steamcommunity.com')) {
                const match = steamInput.match(/\/id\/([^\/]+)|\/profiles\/([^\/]+)/);
                if (match) {
                    steamId = match[1] || match[2];
                }
            }

            // Verify Steam profile exists
            const steamProfile = await this.bot.steamService.getPlayerSummary(steamId);
            if (!steamProfile) {
                return interaction.editReply('❌ Steam profile not found. Please check your Steam ID or URL.');
            }

            // Check if Steam ID is already linked
            const existingUser = await this.bot.database.getUserBySteam(steamId);
            if (existingUser && existingUser.user_id !== interaction.user.id) {
                return interaction.editReply('❌ This Steam profile is already linked to another account.');
            }

            // Store Steam ID
            await this.bot.database.updateUser(interaction.user.id, {
                steam_id: steamId,
                steam_verified_at: new Date()
            });

            const embed = new EmbedBuilder()
                .setColor('#00ff00')
                .setTitle('✅ Steam Profile Verified')
                .setDescription('Your Steam profile has been successfully verified.')
                .addFields(
                    { name: '👤 Steam Name', value: steamProfile.personaname || 'Unknown' },
                    { name: '🆔 Steam ID', value: steamId },
                    { name: '🎮 Profile Status', value: steamProfile.communityvisibilitystate === 3 ? 'Public' : 'Private' }
                )
                .setThumbnail(steamProfile.avatarfull || null)
                .setTimestamp();

            await interaction.editReply({ embeds: [embed] });

        } catch (error) {
            console.error('Error verifying Steam:', error);
            await interaction.editReply('❌ An error occurred while verifying your Steam profile.');
        }
    }

    async showMatches(interaction) {
        await interaction.deferReply({ ephemeral: true });

        try {
            const matches = await this.bot.database.getUserMatches(interaction.user.id);

            if (matches.length === 0) {
                const embed = new EmbedBuilder()
                    .setColor('#ffaa00')
                    .setTitle('📋 No Active Matches')
                    .setDescription('You have no active matches. Join a tournament or challenge someone to a 1v1!');

                return interaction.editReply({ embeds: [embed] });
            }

            const embed = new EmbedBuilder()
                .setColor('#0099ff')
                .setTitle('🎮 Your Active Matches')
                .setDescription(`You have ${matches.length} active match(es)`)
                .setTimestamp();

            matches.slice(0, 5).forEach(match => {
                const opponent = match.player1_id === interaction.user.id ? match.player2_id : match.player1_id;
                const statusEmoji = {
                    'pending': '⏳',
                    'active': '🎮',
                    'disputed': '⚠️',
                    'completed': '✅'
                }[match.status] || '❓';

                embed.addFields({
                    name: `${statusEmoji} Match ${match.id}`,
                    value: `**Opponent:** <@${opponent}>\n**Status:** ${match.status}\n**Tournament:** ${match.tournament_name || 'Challenge Match'}\n**Round:** ${match.round || 'N/A'}`,
                    inline: true
                });
            });

            if (matches.length > 5) {
                embed.setFooter({ text: `Showing first 5 of ${matches.length} matches` });
            }

            await interaction.editReply({ embeds: [embed] });

        } catch (error) {
            console.error('Error showing matches:', error);
            await interaction.editReply('❌ An error occurred while fetching your matches.');
        }
    }

    async challengePlayer(interaction) {
        await interaction.deferReply();

        try {
            const opponent = interaction.options.getUser('opponent');
            const wager = interaction.options.getNumber('wager') || 0;

            if (opponent.id === interaction.user.id) {
                return interaction.editReply('❌ You cannot challenge yourself!');
            }

            if (opponent.bot) {
                return interaction.editReply('❌ You cannot challenge bots!');
            }

            // Check if both users have profiles set up
            const challenger = await this.bot.database.getUser(interaction.user.id);
            const challengedUser = await this.bot.database.getUser(opponent.id);

            if (!challenger || !challenger.wallet_address || !challenger.steam_id) {
                return interaction.editReply('❌ You need to complete your profile (link wallet and verify Steam) before challenging players.');
            }

            if (!challengedUser || !challengedUser.wallet_address || !challengedUser.steam_id) {
                return interaction.editReply('❌ The opponent needs to complete their profile before accepting challenges.');
            }

            // Check for existing pending challenge
            const existingChallenge = await this.bot.database.getPendingChallenge(interaction.user.id, opponent.id);
            if (existingChallenge) {
                return interaction.editReply('❌ You already have a pending challenge with this player.');
            }

            // Check wager balance if applicable
            if (wager > 0) {
                const balance = await this.bot.solanaService.getTokenBalance(challenger.wallet_address);
                if (balance < wager) {
                    return interaction.editReply(`❌ Insufficient balance. You need ${wager} tokens but have ${balance}.`);
                }
            }

            // Create challenge
            const challengeId = await this.bot.database.createChallenge({
                challenger_id: interaction.user.id,
                challenged_id: opponent.id,
                wager_amount: wager,
                status: 'pending'
            });

            const embed = new EmbedBuilder()
                .setColor('#ff9900')
                .setTitle('⚔️ Challenge Sent!')
                .setDescription(`<@${opponent.id}>, you have been challenged to a 1v1 CS2 match!`)
                .addFields(
                    { name: '👤 Challenger', value: `<@${interaction.user.id}>`, inline: true },
                    { name: '🎯 Challenged', value: `<@${opponent.id}>`, inline: true },
                    { name: '💰 Wager', value: `${wager} tokens`, inline: true },
                    { name: '🆔 Challenge ID', value: challengeId, inline: true }
                )
                .setTimestamp();

            const row = new ActionRowBuilder()
                .addComponents(
                    new ButtonBuilder()
                        .setCustomId(`accept-challenge_${challengeId}`)
                        .setLabel('Accept Challenge')
                        .setStyle(ButtonStyle.Success)
                        .setEmoji('✅'),
                    new ButtonBuilder()
                        .setCustomId(`decline-challenge_${challengeId}`)
                        .setLabel('Decline Challenge')
                        .setStyle(ButtonStyle.Danger)
                        .setEmoji('❌')
                );

            await interaction.editReply({ 
                content: `<@${opponent.id}>`,
                embeds: [embed], 
                components: [row] 
            });

        } catch (error) {
            console.error('Error creating challenge:', error);
            await interaction.editReply('❌ An error occurred while creating the challenge.');
        }
    }

    async submitScore(interaction) {
        await interaction.deferReply({ ephemeral: true });

        try {
            const matchId = interaction.options.getString('match-id');
            const yourScore = interaction.options.getInteger('your-score');
            const opponentScore = interaction.options.getInteger('opponent-score');
            const screenshot = interaction.options.getString('screenshot');

            const match = await this.bot.database.getMatch(matchId);
            if (!match) {
                return interaction.editReply('❌ Match not found.');
            }

            if (match.player1_id !== interaction.user.id && match.player2_id !== interaction.user.id) {
                return interaction.editReply('❌ You are not a participant in this match.');
            }

            if (match.status === 'completed') {
                return interaction.editReply('❌ This match has already been completed.');
            }

            // Submit score
            await this.bot.database.submitMatchScore({
                match_id: matchId,
                submitter_id: interaction.user.id,
                player1_score: match.player1_id === interaction.user.id ? yourScore : opponentScore,
                player2_score: match.player2_id === interaction.user.id ? yourScore : opponentScore,
                screenshot_url: screenshot
            });

            const embed = new EmbedBuilder()
                .setColor('#00ff00')
                .setTitle('✅ Score Submitted')
                .setDescription('Your match score has been submitted and is pending verification.')
                .addFields(
                    { name: '🆔 Match ID', value: matchId },
                    { name: '🎯 Your Score', value: yourScore.toString(), inline: true },
                    { name: '🎯 Opponent Score', value: opponentScore.toString(), inline: true },
                    { name: '📸 Screenshot', value: screenshot ? 'Provided' : 'Not provided', inline: true }
                )
                .setTimestamp();

            await interaction.editReply({ embeds: [embed] });

            // Notify opponent
            const opponentId = match.player1_id === interaction.user.id ? match.player2_id : match.player1_id;
            const opponent = await this.bot.client.users.fetch(opponentId);
            
            if (opponent) {
                const notificationEmbed = new EmbedBuilder()
                    .setColor('#ffaa00')
                    .setTitle('📊 Score Submitted')
                    .setDescription(`<@${interaction.user.id}> has submitted a score for your match.`)
                    .addFields(
                        { name: '🆔 Match ID', value: matchId },
                        { name: '📊 Reported Score', value: `${yourScore} - ${opponentScore}` }
                    );

                try {
                    await opponent.send({ embeds: [notificationEmbed] });
                } catch (error) {
                    console.error('Could not send DM to opponent:', error);
                }
            }

        } catch (error) {
            console.error('Error submitting score:', error);
            await interaction.editReply('❌ An error occurred while submitting the score.');
        }
    }
}
