#!/usr/bin/env node

/**
 * Fund AI Wallets Script
 * Checks treasury balance and funds AI wallets if sufficient funds available
 */

import fetch from 'node-fetch';

const API_BASE = 'http://localhost:3000';

async function checkTreasuryBalance() {
  try {
    const response = await fetch(`${API_BASE}/api/treasury/info`);
    const data = await response.json();
    
    if (data.success) {
      console.log('🏦 Treasury Status:');
      console.log(`💰 Address: ${data.treasury.publicKey}`);
      console.log(`💵 Balance: ${data.treasury.balance} SOL`);
      console.log(`🌐 Network: ${data.treasury.network}`);
      return data.treasury.balance;
    } else {
      console.error('❌ Failed to get treasury info:', data.error);
      return 0;
    }
  } catch (error) {
    console.error('❌ Error checking treasury:', error.message);
    return 0;
  }
}

async function getAIWallets() {
  try {
    const response = await fetch(`${API_BASE}/api/eliza/wallets`);
    const data = await response.json();
    
    if (data.success) {
      console.log('\n🤖 AI Wallets Status:');
      console.log(`📊 Total Wallets: ${data.wallets.walletCount}`);
      console.log(`💰 Total Balance: ${data.wallets.totalBalance} SOL`);
      
      data.wallets.wallets.forEach((wallet, index) => {
        console.log(`${index + 1}. ${wallet.name}: ${wallet.balance} SOL (${wallet.persona})`);
      });
      
      return data.wallets;
    } else {
      console.error('❌ Failed to get AI wallets:', data.error);
      return null;
    }
  } catch (error) {
    console.error('❌ Error getting AI wallets:', error.message);
    return null;
  }
}

async function fundAIWallets() {
  try {
    const response = await fetch(`${API_BASE}/api/eliza/fund-wallets`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    const data = await response.json();
    
    if (data.success) {
      console.log('\n✅ AI Wallets Funding Result:');
      console.log(`💰 Funded: ${data.funded} wallets`);
      console.log(`💵 Total Amount: ${data.totalAmount} SOL`);
      return true;
    } else {
      console.error('❌ Failed to fund AI wallets:', data.error);
      return false;
    }
  } catch (error) {
    console.error('❌ Error funding AI wallets:', error.message);
    return false;
  }
}

async function main() {
  console.log('🚀 AI Wallet Funding System');
  console.log('============================\n');
  
  // Check treasury balance
  const treasuryBalance = await checkTreasuryBalance();
  
  if (treasuryBalance === 0) {
    console.log('\n⚠️  Treasury has no funds!');
    console.log('🚰 Please fund the treasury wallet first:');
    console.log('   Address: C7Vf6cBjFz26WQTkyCLuE2LeT4MuHxfgPPc7tNnsRQ1P');
    console.log('   Faucet: https://faucet.solana.com/');
    console.log('   CLI: solana airdrop 5 C7Vf6cBjFz26WQTkyCLuE2LeT4MuHxfgPPc7tNnsRQ1P --url devnet');
    return;
  }
  
  // Get current AI wallet status
  const wallets = await getAIWallets();
  
  if (!wallets) {
    console.log('❌ Could not retrieve AI wallet information');
    return;
  }
  
  // Check if wallets need funding
  const unfundedWallets = wallets.wallets.filter(w => w.balance === 0);
  
  if (unfundedWallets.length === 0) {
    console.log('\n✅ All AI wallets are already funded!');
    return;
  }
  
  console.log(`\n💡 Found ${unfundedWallets.length} unfunded wallets`);
  console.log(`💰 Treasury balance: ${treasuryBalance} SOL`);
  
  const requiredFunds = unfundedWallets.length * 0.1; // 0.1 SOL per wallet
  
  if (treasuryBalance < requiredFunds + 0.01) { // +0.01 for fees
    console.log(`⚠️  Insufficient treasury funds!`);
    console.log(`   Required: ${requiredFunds + 0.01} SOL`);
    console.log(`   Available: ${treasuryBalance} SOL`);
    return;
  }
  
  console.log('\n🎯 Funding AI wallets...');
  const success = await fundAIWallets();
  
  if (success) {
    console.log('\n🎉 AI wallets funded successfully!');
    
    // Check final status
    setTimeout(async () => {
      console.log('\n📊 Final Status:');
      await getAIWallets();
    }, 2000);
  }
}

// Handle errors gracefully
process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error.message);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Run the script
main().catch(console.error);
