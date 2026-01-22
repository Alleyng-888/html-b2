// Custom Popup Function
function showPopup(message, type = 'info', showButton = true) {
    // Remove existing popup if any
    const existingPopup = document.querySelector('.custom-popup');
    if (existingPopup) {
        existingPopup.remove();
    }
    
    const popup = document.createElement('div');
    popup.className = `custom-popup ${type}`;
    
    const content = document.createElement('div');
    content.className = 'popup-content';
    
    const messageEl = document.createElement('div');
    messageEl.className = 'popup-message';
    messageEl.textContent = message;
    
    content.appendChild(messageEl);
    
    if (showButton) {
        const closeBtn = document.createElement('button');
        closeBtn.className = 'popup-close';
        closeBtn.textContent = 'OK';
        closeBtn.onclick = () => popup.remove();
        content.appendChild(closeBtn);
    }
    
    popup.appendChild(content);
    document.body.appendChild(popup);
    
    // Auto close after 3 seconds
    setTimeout(() => {
        if (popup.parentElement) {
            popup.classList.add('fade-out');
            setTimeout(() => popup.remove(), 300);
        }
    }, 3000);
}

// Custom Confirm Function
function showConfirm(message, onConfirm, onCancel) {
    // Remove existing popup if any
    const existingPopup = document.querySelector('.custom-popup');
    if (existingPopup) {
        existingPopup.remove();
    }
    
    const popup = document.createElement('div');
    popup.className = 'custom-popup confirm';
    
    const content = document.createElement('div');
    content.className = 'popup-content';
    
    const messageEl = document.createElement('div');
    messageEl.className = 'popup-message';
    messageEl.innerHTML = message.replace(/\n/g, '<br>');
    
    const btnContainer = document.createElement('div');
    btnContainer.className = 'popup-buttons';
    
    const cancelBtn = document.createElement('button');
    cancelBtn.className = 'popup-btn popup-cancel';
    cancelBtn.textContent = 'HỦY';
    cancelBtn.onclick = () => {
        popup.remove();
        if (onCancel) onCancel();
    };
    
    const confirmBtn = document.createElement('button');
    confirmBtn.className = 'popup-btn popup-confirm';
    confirmBtn.textContent = 'XÁC NHẬN';
    confirmBtn.onclick = () => {
        popup.remove();
        if (onConfirm) onConfirm();
    };
    
    btnContainer.appendChild(cancelBtn);
    btnContainer.appendChild(confirmBtn);
    content.appendChild(messageEl);
    content.appendChild(btnContainer);
    popup.appendChild(content);
    document.body.appendChild(popup);
}

// Game State
const gameState = {
    balance: 20300000,
    currentBet: 0,
    selectedChip: 0,
    roomInfo: null, // Store room info for dynamic chips
    bets: {
        fish: 0,
        crab: 0,
        shrimp: 0,
        rooster: 0,
        deer: 0,
        gourd: 0
    },
    roundBets: null, // Lưu bets của round hiện tại (player)
    roundBots: null, // Lưu bets của round hiện tại (bots)
    timer: 15,
    isPlaying: false,
    timerInterval: null
};

// Animal icons mapping
const animalIcons = {
    fish: '🐟',
    crab: '🦀',
    shrimp: '🦐',
    rooster: '🐓',
    deer: '🦌',
    gourd: '<img src="gourd.png" alt="Bầu" class="dice-img">'
};

// Bot players - will be generated dynamically based on room
let botPlayers = [];

// Generate random bot players
function generateBotPlayers(count) {
    const avatars = ['👨‍💼', '👩‍🦰', '👨‍🎓', '👩‍💻', '👨‍🔧', '👩‍🎨', '👨‍🍳', '👩‍⚕️', '👨‍✈️', '👩‍🚀'];
    const names = ['An', 'Bình', 'Chi', 'Dũng', 'Hoa', 'Khoa', 'Linh', 'Mai', 'Nam', 'Phúc', 'Quân', 'Sơn', 'Trang', 'Tuấn', 'Uyên', 'Vân'];
    
    const bots = [];
    for (let i = 0; i < count; i++) {
        const randomAvatar = avatars[Math.floor(Math.random() * avatars.length)];
        const randomName = names[Math.floor(Math.random() * names.length)] + ' ' + (i + 1);
        const randomBalance = Math.floor(Math.random() * 30000000) + 5000000; // 5M - 35M
        
        bots.push({
            name: randomName,
            balance: randomBalance,
            avatar: randomAvatar,
            bets: {}
        });
    }
    
    return bots;
}

// Initialize game
function init() {
    // Load balance from localStorage if available
    const savedBalance = localStorage.getItem('playerBalance');
    if (savedBalance) {
        gameState.balance = parseInt(savedBalance);
    }
    
    // Load room info and generate bots based on player count
    const roomInfo = localStorage.getItem('currentRoom');
    let botCount = 3; // Default
    
    if (roomInfo) {
        const room = JSON.parse(roomInfo);
        gameState.roomInfo = room;
        botCount = room.players || 3;
        console.log('Phòng:', room.name, '| Số bot:', botCount);
        // Create dynamic chips based on room
        createDynamicChips(room);
    } else {
        console.log('Không có thông tin phòng, dùng 3 bot mặc định');
        // Use default chips
        createDefaultChips();
    }
    
    // Generate bots based on room's player count
    botPlayers = generateBotPlayers(botCount);
    console.log('Đã tạo', botPlayers.length, 'bot players');
    
    // Create bot player cards in UI
    createBotPlayerCards();
    
    updateBalance();
    setupEventListeners();
    addExitButton();
    startNewRound();
}

// Create chips based on room bet limits
function createDynamicChips(room) {
    const chips = [];
    const minBet = room.minBet;
    const maxBet = room.maxBet;
    
    // Add extra small chip for Bronze room (5k)
    if (minBet === 10000) {
        chips.push(5000);
    }
    
    // Add extra small chip for Silver room (50k)
    if (minBet === 100000) {
        chips.push(50000);
    }
    
    // Generate chips: minBet, minBet*3, minBet*10, maxBet
    chips.push(minBet);
    chips.push(Math.min(minBet * 3, maxBet));
    chips.push(Math.min(minBet * 10, maxBet));
    chips.push(maxBet);
    
    // Remove duplicates and sort
    const uniqueChips = [...new Set(chips)].sort((a, b) => a - b);
    
    updateChipsHTML(uniqueChips);
}

// Default chips if no room info
function createDefaultChips() {
    const defaultChips = [100000, 500000, 1000000, 5000000];
    updateChipsHTML(defaultChips);
}

// Update HTML with chip values
function updateChipsHTML(chipValues) {
    const chipsContainer = document.querySelector('.chips');
    chipsContainer.innerHTML = '';
    
    chipValues.forEach((value, index) => {
        const chipEl = document.createElement('div');
        chipEl.className = `chip chip-${index}`;
        chipEl.setAttribute('data-value', value);
        chipEl.textContent = formatMoney(value);
        
        chipEl.addEventListener('click', () => {
            document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
            chipEl.classList.add('active');
            gameState.selectedChip = value;
        });
        
        chipsContainer.appendChild(chipEl);
    });
}

// Create bot player cards dynamically
function createBotPlayerCards() {
    const leftPlayers = document.getElementById('leftPlayers');
    const rightPlayers = document.getElementById('rightPlayers');
    
    // Clear existing bot cards
    leftPlayers.innerHTML = '';
    // Keep main player card, remove only bot cards from right
    const mainPlayerCard = rightPlayers.querySelector('.player-card.you');
    rightPlayers.innerHTML = '';
    
    // Add bots to left and right sides
    botPlayers.forEach((bot, index) => {
        const card = document.createElement('div');
        card.className = 'player-card';
        card.setAttribute('data-bot-index', index);
        card.innerHTML = `
            <div class="player-avatar">${bot.avatar}</div>
            <div class="player-name">${bot.name}</div>
            <div class="player-balance">💰 ${formatMoney(bot.balance)}</div>
        `;
        
        // Distribute bots: half to left, half to right
        const halfCount = Math.ceil(botPlayers.length / 2);
        if (index < halfCount) {
            leftPlayers.appendChild(card);
        } else {
            rightPlayers.appendChild(card);
        }
    });
    
    // Add main player card back to right side
    rightPlayers.appendChild(mainPlayerCard);
}

// Add exit button to header
function addExitButton() {
    const exitBtn = document.createElement('button');
    exitBtn.className = 'exit-btn';
    exitBtn.innerHTML = 'Thoát';
    
    // Use addEventListener with capture phase for better event handling
    exitBtn.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        handleExit();
    }, true);
    
    // Tạo wrapper để chứa button dưới game-title
    const wrapper = document.createElement('div');
    wrapper.className = 'exit-btn-wrapper';
    wrapper.appendChild(exitBtn);
    
    const gameTitle = document.querySelector('.game-title');
    gameTitle.appendChild(wrapper);
}

// Setup event listeners
function setupEventListeners() {
    // Cell betting
    document.querySelectorAll('.cell').forEach(cell => {
        cell.addEventListener('click', () => {
            // Không cho đặt cược nếu đã confirm hoặc chưa chọn chip
            if (gameState.selectedChip === 0) {
                showPopup('Vui lòng chọn mệnh giá chip trước!', 'warning');
                return;
            }
            
            // Không cho đặt cược sau khi đã confirm
            if (gameState.roundBets !== null) {
                showPopup('Đã xác nhận cược! Vui lòng chờ kết quả.', 'info');
                return;
            }
            
            const animal = cell.dataset.animal;
            placeBet(animal, cell);
        });
    });

    // Buttons
    document.querySelector('.btn-reset').addEventListener('click', resetBets);
    document.querySelector('.btn-confirm').addEventListener('click', confirmBets);
    document.querySelector('.btn-roll').addEventListener('click', rollDice);
}

// Place bet
function placeBet(animal, cell) {
    const betAmount = gameState.selectedChip;
    
    if (gameState.balance < betAmount) {
        showNotEnoughMoneyDialog();
        return;
    }

    // Trừ tiền ngay khi đặt cược (theo luật chuẩn)
    gameState.balance -= betAmount;
    updateBalance();
    
    gameState.bets[animal] += betAmount;
    gameState.currentBet += betAmount;
    
    // Add visual chip on cell with avatar
    let chipDisplay = cell.querySelector('.bet-chips');
    if (!chipDisplay) {
        chipDisplay = createChipDisplay(cell);
    }
    updateChipDisplay(chipDisplay, gameState.bets[animal]);
}

// Create chip display on cell
function createChipDisplay(cell) {
    const chipDisplay = document.createElement('div');
    chipDisplay.className = 'bet-chips';
    chipDisplay.innerHTML = `
        <div class="bet-avatar">😎</div>
        <div class="bet-amount"></div>
    `;
    cell.appendChild(chipDisplay);
    return chipDisplay;
}

// Update chip display
function updateChipDisplay(chipDisplay, amount) {
    const amountEl = chipDisplay.querySelector('.bet-amount');
    amountEl.textContent = formatMoney(amount);
    chipDisplay.style.display = amount > 0 ? 'flex' : 'none';
}

// Reset bets
function resetBets() {
    if (!gameState.isPlaying) return;
    
    // Hoàn tiền tất cả bets hiện tại nếu chưa confirm
    if (gameState.currentBet > 0 && !gameState.roundBets) {
        gameState.balance += gameState.currentBet;
        updateBalance();
    }
    
    gameState.bets = {
        fish: 0,
        crab: 0,
        shrimp: 0,
        rooster: 0,
        deer: 0,
        gourd: 0
    };
    gameState.currentBet = 0;
    
    document.querySelectorAll('.bet-chips').forEach(chip => {
        chip.style.display = 'none';
    });
}

// Confirm bets
function confirmBets() {
    if (gameState.currentBet === 0) {
        showPopup('Vui lòng đặt cược trước!', 'warning');
        return;
    }
    
    // Lưu bets của round này trước khi lock
    gameState.roundBets = JSON.parse(JSON.stringify(gameState.bets));
    
    // Lock buttons after confirm
    document.querySelector('.btn-confirm').disabled = true;
    document.querySelector('.btn-reset').disabled = true;
    
    showPopup('Đã xác nhận cược! Chờ kết quả...', 'success');
}

// Start new round
function startNewRound() {
    gameState.isPlaying = true;
    gameState.timer = 15;
    gameState.currentBet = 0;
    
    // Reset round bets từ round trước (phải làm trước resetBets)
    gameState.roundBets = null;
    gameState.roundBots = null;
    
    // Reset bets display (không hoàn tiền vì currentBet = 0)
    gameState.bets = {
        fish: 0,
        crab: 0,
        shrimp: 0,
        rooster: 0,
        deer: 0,
        gourd: 0
    };
    
    document.querySelectorAll('.bet-chips').forEach(chip => {
        chip.style.display = 'none';
    });
    
    document.querySelector('.btn-confirm').disabled = false;
    document.querySelector('.btn-reset').disabled = false;
    
    // Remove rolling class from exit button
    const exitBtn = document.querySelector('.exit-btn');
    if (exitBtn) {
        exitBtn.classList.remove('rolling');
    }
    
    // Bots place random bets
    botPlaceBets();
    
    // Start timer
    startTimer();
}

// Timer countdown
function startTimer() {
    updateTimerDisplay();
    
    gameState.timerInterval = setInterval(() => {
        gameState.timer--;
        updateTimerDisplay();
        
        if (gameState.timer <= 0) {
            clearInterval(gameState.timerInterval);
            endBettingPhase();
        }
    }, 1000);
}

// Update timer display
function updateTimerDisplay() {
    document.getElementById('seconds').textContent = gameState.timer.toString().padStart(2, '0');
    const progress = (gameState.timer / 15) * 100;
    document.getElementById('timerProgress').style.width = progress + '%';
}

// End betting phase
function endBettingPhase() {
    gameState.isPlaying = false;
    
    // Auto-confirm: lưu bets hiện tại nếu chưa được save
    if (!gameState.roundBets && gameState.currentBet > 0) {
        gameState.roundBets = JSON.parse(JSON.stringify(gameState.bets));
    }
    
    // Nếu không có cược, vẫn set roundBets thành empty object để game flow tiếp tục
    if (!gameState.roundBets) {
        gameState.roundBets = { fish: 0, crab: 0, shrimp: 0, rooster: 0, deer: 0, gourd: 0 };
        showPopup('Ván này bạn chưa đặt cược', 'warning', false);
    }
    
    document.querySelector('.btn-confirm').disabled = true;
    document.querySelector('.btn-reset').disabled = true;
    
    // Roll dice
    setTimeout(() => {
        rollDice();
    }, 500);
}

// Roll dice with bowl animation
function rollDice() {
    // Ngừng timer nếu vẫn chạy
    if (gameState.timerInterval) {
        clearInterval(gameState.timerInterval);
    }
    gameState.isPlaying = false;
    
    // Add rolling class to exit button to disable hover effect
    const exitBtn = document.querySelector('.exit-btn');
    if (exitBtn) {
        exitBtn.classList.add('rolling');
    }
    
    // Disable all buttons during roll (except exit button)
    document.querySelectorAll('button').forEach(btn => {
        if (!btn.classList.contains('exit-btn')) {
            btn.disabled = true;
        }
    });
    
    // Generate results
    const results = [
        getRandomAnimal(),
        getRandomAnimal(),
        getRandomAnimal()
    ];
    
    // Start bowl animation
    animateBowlCover(results);
}

// Animate bowl cover
function animateBowlCover(results) {
    const bowlContainer = document.querySelector('.dice-bowl-container');
    const plate = document.querySelector('.plate');
    const bowlCover = document.querySelector('.bowl-cover');
    
    // Show bowl container as overlay
    bowlContainer.classList.add('active');
    
    // Bowl cover and plate move down together (1 second)
    setTimeout(() => {
        bowlCover.classList.add('cover-down');
        plate.classList.add('moving-down');
    }, 300);
    
    // Start shaking after covered - wait for move animation to complete
    setTimeout(() => {
        // Keep the down position by setting inline style before shake
        plate.style.transform = 'translateY(0px)';
        plate.classList.add('shaking');
        bowlCover.classList.add('shaking');
        
        // Shake for 2.5 seconds
        setTimeout(() => {
            plate.classList.remove('shaking');
            bowlCover.classList.remove('shaking');
            // Clear inline style
            plate.style.transform = '';
            
            // Lift bowl cover and plate - opening animation
            setTimeout(() => {
                bowlCover.classList.add('cover-up');
                bowlCover.classList.remove('cover-down');
                plate.classList.add('moving-up');
                plate.classList.remove('moving-down');
                
                // Hide bowl container and show results
                setTimeout(() => {
                    bowlContainer.classList.remove('active');
                    plate.classList.remove('shaking');
                    bowlCover.classList.remove('cover-up', 'shaking');
                    
                    // Show results
                    showResults(results);
                }, 1000);
            }, 500);
        }, 2500);
    }, 1300);
}

// Get random animal
function getRandomAnimal() {
    const animals = ['fish', 'crab', 'shrimp', 'rooster', 'deer', 'gourd'];
    return animals[Math.floor(Math.random() * animals.length)];
}

// Show results
function showResults(results) {
    const diceItems = document.querySelectorAll('.dice-item');
    
    // Display final results
    results.forEach((animal, index) => {
        if (animal === 'gourd') {
            diceItems[index].innerHTML = animalIcons[animal];
        } else {
            diceItems[index].textContent = animalIcons[animal];
        }
    });
    
    // Show result popup
    showResultPopup(results);
    
    // Calculate winnings
    setTimeout(() => {
        calculateWinnings(results);
        
        // Start new round after 3 seconds
        setTimeout(() => {
            hideResultPopup();
            
            if (gameState.balance <= 0) {
                showNoMoneyDialog();
            } else {
                startNewRound();
            }
        }, 3000);
    }, 1000);
}

// Show result popup
function showResultPopup(results) {
    const popup = document.createElement('div');
    popup.className = 'result-popup';
    popup.innerHTML = `
        <div class="result-popup-content">
            <h2>🎉 KẾT QUẢ 🎉</h2>
            <div class="result-dice">
                ${results.map(animal => {
                    if (animal === 'gourd') {
                        return `<div class="result-dice-item">${animalIcons[animal]}</div>`;
                    }
                    return `<div class="result-dice-item">${animalIcons[animal]}</div>`;
                }).join('')}
            </div>
        </div>
    `;
    document.body.appendChild(popup);
    
    setTimeout(() => popup.classList.add('show'), 100);
}

// Hide result popup
function hideResultPopup() {
    const popup = document.querySelector('.result-popup');
    if (popup) {
        popup.classList.remove('show');
        setTimeout(() => popup.remove(), 300);
    }
}

// Calculate winnings
function calculateWinnings(results) {
    let totalWin = 0;
    let totalBetAmount = 0;
    let playerHasBet = false; // Lưu trạng thái xem player có bet không
    
    // Dùng roundBets đã lưu từ confirmBets(), không dùng gameState.bets (đã reset)
    const roundBets = gameState.roundBets || gameState.bets;
    
    // Count each animal in results
    const counts = {};
    results.forEach(animal => {
        counts[animal] = (counts[animal] || 0) + 1;
    });
    
    // Calculate winnings for each bet (trả lại bet + lợi nhuận)
    Object.keys(roundBets).forEach(animal => {
        const betAmount = roundBets[animal];
        totalBetAmount += betAmount;
        if (betAmount > 0) {
            playerHasBet = true;
            const multiplier = counts[animal] || 0;
            if (multiplier > 0) {
                // Thắng: cợc × (1 + số lần xuất hiện) = trả lại cợc + lợi nhuận
                totalWin += betAmount * (1 + multiplier);
            }
        }
    });
    
    console.log('DEBUG:', { totalWin, totalBetAmount, playerHasBet, balance: gameState.balance, roundBets });
    
    // Update balance - chỉ cộng tiền thắng (tiền bet đã trừ lúc đặt)
    if (playerHasBet) {
        gameState.balance += totalWin;
        updateBalance();
        
        const balanceEl = document.querySelector('.balance-amount');
        // Tính net change để hiển thị: nếu không trúng gì = -totalBetAmount, trúng = +lợi nhuận
        let netChange = totalWin - totalBetAmount;
        showMoneyChange(netChange, balanceEl);
        if (netChange > 0) {
            balanceEl.classList.add('balance-increase');
            setTimeout(() => balanceEl.classList.remove('balance-increase'), 1000);
        } else if (netChange < 0) {
            balanceEl.classList.add('balance-decrease');
            setTimeout(() => balanceEl.classList.remove('balance-decrease'), 500);
        }
    }
    
    // Update bot balances with actual calculations
    updateBotBalances(results);
}

// Show money change animation
function showMoneyChange(amount, targetElement) {
    const changeEl = document.createElement('div');
    changeEl.className = amount > 0 ? 'money-change money-increase' : 'money-change money-decrease';
    const sign = amount > 0 ? '+' : '−';
    changeEl.textContent = sign + formatMoney(Math.abs(amount));
    
    targetElement.style.position = 'relative';
    targetElement.appendChild(changeEl);
    
    setTimeout(() => changeEl.remove(), 2000);
}

// Bot place bets
function botPlaceBets() {
    const animals = ['fish', 'crab', 'shrimp', 'rooster', 'deer', 'gourd'];
    
    botPlayers.forEach((bot, botIndex) => {
        // Check if bot has no money left - replace with new bot
        if (bot.balance <= 0) {
            // Generate new bot
            const botNames = ['Minh', 'Tuấn', 'Linh', 'Hà', 'Quân', 'Dương', 'Thắng', 'Hùng'];
            const botAvatars = ['👨‍💼', '👩‍🦰', '👨‍🎓', '👩‍💻', '👨‍🔧', '👩‍🏫', '👨‍⚕️', '👩‍🌾'];
            const randomName = botNames[Math.floor(Math.random() * botNames.length)];
            const randomAvatar = botAvatars[Math.floor(Math.random() * botAvatars.length)];
            
            botPlayers[botIndex] = {
                name: randomName,
                balance: 20000000,
                avatar: randomAvatar,
                bets: {}
            };
            
            // Update display
            updateBotPlayerCard(botIndex, botPlayers[botIndex]);
        }
        
        // Reset bot bets
        bot.bets = {
            fish: 0,
            crab: 0,
            shrimp: 0,
            rooster: 0,
            deer: 0,
            gourd: 0
        };
        
        // Random number of bets (1-3)
        const betCount = Math.floor(Math.random() * 3) + 1;
        const betValues = [100000, 500000, 1000000];
        let totalBotBet = 0;
        
        for (let i = 0; i < betCount; i++) {
            const randomAnimal = animals[Math.floor(Math.random() * animals.length)];
            const randomBetValue = betValues[Math.floor(Math.random() * betValues.length)];
            
            if (bot.balance >= randomBetValue + totalBotBet) {
                bot.bets[randomAnimal] = (bot.bets[randomAnimal] || 0) + randomBetValue;
                totalBotBet += randomBetValue;
            }
        }
        
        // Trừ tiền bot ngay khi đặt cược (theo luật chuẩn)
        bot.balance -= totalBotBet;
        
        // Không trừ tiền bot khi đặt cược (sẽ trừ sau khi tính kết quả)
        updateBotDisplay(botIndex);
        
        // Show bot bets on cells
        displayBotBets(bot, botIndex);
    });
}

// Update bot player card display
function updateBotPlayerCard(botIndex, bot) {
    const playerCard = document.querySelector(`.player-card[data-bot-index="${botIndex}"]`);
    if (playerCard) {
        const nameEl = playerCard.querySelector('.player-name');
        const avatarEl = playerCard.querySelector('.player-avatar');
        const balanceEl = playerCard.querySelector('.player-balance');
        
        if (nameEl) nameEl.textContent = bot.name;
        if (avatarEl) avatarEl.textContent = bot.avatar;
        if (balanceEl) balanceEl.textContent = '💰 ' + formatMoney(bot.balance);
    }
}

// Update bot display
function updateBotDisplay(botIndex) {
    const playerCard = document.querySelector(`.player-card[data-bot-index="${botIndex}"]`);
    if (playerCard) {
        const balanceEl = playerCard.querySelector('.player-balance');
        const oldBalance = botPlayers[botIndex].balance;
        balanceEl.textContent = '💰 ' + formatMoney(botPlayers[botIndex].balance);
        
        // Tính toán số tiền thay đổi
        const totalBotBet = Object.values(botPlayers[botIndex].bets).reduce((sum, bet) => sum + bet, 0);
        if (totalBotBet > 0) {
            showMoneyChange(-totalBotBet, balanceEl);
        }
        
        // Animation khi trừ tiền
        balanceEl.classList.add('balance-decrease');
        setTimeout(() => balanceEl.classList.remove('balance-decrease'), 500);
    }
}

// Display bot bets on cells
function displayBotBets(bot, botIndex) {
    Object.keys(bot.bets).forEach(animal => {
        if (bot.bets[animal] > 0) {
            const cell = document.querySelector(`[data-animal="${animal}"]`);
            if (cell) {
                let botBetDisplay = cell.querySelector(`.bot-bet-${botIndex}`);
                if (!botBetDisplay) {
                    botBetDisplay = createBotBetDisplay(cell, botIndex, bot.avatar);
                }
                const amountSpan = botBetDisplay.querySelector('.bot-amount');
                amountSpan.textContent = formatMoney(bot.bets[animal]);
                botBetDisplay.style.display = 'flex';
            }
        }
    });
}

// Create bot bet display
function createBotBetDisplay(cell, botIndex, avatar) {
    const botBet = document.createElement('div');
    botBet.className = `bot-bet bot-bet-${botIndex}`;
    botBet.innerHTML = `
        <div class="bet-avatar">${avatar}</div>
        <div class="bot-amount"></div>
    `;
    cell.appendChild(botBet);
    return botBet;
}

// Update bot balances based on results
function updateBotBalances(results) {
    const playerCards = document.querySelectorAll('.player-card:not(.you)');
    
    botPlayers.forEach((bot, index) => {
        // Count each animal in results
        const counts = {};
        results.forEach(animal => {
            counts[animal] = (counts[animal] || 0) + 1;
        });
        
        let totalWin = 0;
        let totalBetAmount = 0;
        
        // Tính winnings (trả lại bet + lợi nhuận)
        Object.keys(bot.bets).forEach(animal => {
            const betAmount = bot.bets[animal];
            totalBetAmount += betAmount;
            if (betAmount > 0) {
                const multiplier = counts[animal] || 0;
                if (multiplier > 0) {
                    totalWin += betAmount * (1 + multiplier);
                }
            }
        });
        
        // Update bot balance - chỉ cộng tiền thắng (tiền bet đã trừ lúc đặt)
        if (totalBetAmount > 0) {
            bot.balance += totalWin;
        }
        
        // Update display
        if (playerCards[index]) {
            const balanceEl = playerCards[index].querySelector('.player-balance');
            balanceEl.textContent = '💰 ' + formatMoney(bot.balance);
            
            // Show money change based on result
            if (totalBetAmount > 0) {
                let netChange = totalWin - totalBetAmount;
                showMoneyChange(netChange, balanceEl);
                if (netChange > 0) {
                    balanceEl.classList.add('balance-increase');
                    setTimeout(() => balanceEl.classList.remove('balance-increase'), 1000);
                } else if (netChange < 0) {
                    balanceEl.classList.add('balance-decrease');
                    setTimeout(() => balanceEl.classList.remove('balance-decrease'), 500);
                }
            }
        }
        
        // Clear bot bets display
        clearBotBetsDisplay(index);
    });
}

// Clear bot bets display
function clearBotBetsDisplay(botIndex) {
    document.querySelectorAll(`.bot-bet-${botIndex}`).forEach(bet => {
        bet.style.display = 'none';
    });
}

// Update balance
function updateBalance() {
    document.getElementById('balance').textContent = formatMoney(gameState.balance);
    const mainPlayerBalance = document.getElementById('main-player-balance');
    if (mainPlayerBalance) {
        mainPlayerBalance.textContent = formatMoney(gameState.balance);
    }
}

// Format money
function formatMoney(amount) {
    if (amount >= 1000000) {
        return (amount / 1000000).toFixed(1) + 'M';
    } else if (amount >= 1000) {
        return (amount / 1000).toFixed(0) + 'K';
    }
    return amount.toString();
}

// Show not enough money dialog
function showNotEnoughMoneyDialog() {
    const dialog = confirm('Số dư không đủ để đặt cược!\n\nBạn có muốn nạp thêm tiền không?');
    
    if (dialog) {
        showDepositDialog();
    }
}

// Show no money dialog
function showNoMoneyDialog() {
    const message = `Rất tiếc! Bạn đã hết tiền chơi 😢\n\nĐừng bỏ cuộc! Vận may đang chờ bạn phía trước.\nNạp thêm tiền để tiếp tục chinh phục!`;
    
    const deposit = confirm(message);
    
    if (deposit) {
        showDepositDialog();
    } else {
        alert('Hẹn gặp lại bạn! Chúc bạn may mắn lần sau! 🍀');
    }
}

// Show deposit dialog
function showDepositDialog() {
    const amount = prompt('Nhập số tiền muốn nạp (VND):', '10000000');
    
    if (amount && !isNaN(amount) && parseInt(amount) > 0) {
        gameState.balance += parseInt(amount);
        updateBalance();
        showPopup(`Nạp tiền thành công! +${formatMoney(parseInt(amount))}`, 'success');
        
        if (!gameState.isPlaying) {
            startNewRound();
        }
    }
}

// Handle exit
function handleExit() {
    const messages = [
        `Bạn đang có ${formatMoney(gameState.balance)} trong tài khoản!\n\nVận may đang mỉm cười với bạn đấy!\nChắc chắn muốn rời đi?`,
        `Chờ đã!\n\nVòng tiếp theo có thể là vòng của bạn!\nBạn thực sự muốn bỏ lỡ cơ hội này?`,
        `Đừng đi mà!\n\nChỉ cần một chút may mắn nữa thôi!\nTiếp tục chơi nhé?`
    ];
    
    const randomMessage = messages[Math.floor(Math.random() * messages.length)];
    
    showConfirm(randomMessage, () => {
        // User confirmed first step, ask final confirmation
        const finalMessage = `Số dư cuối cùng: ${formatMoney(gameState.balance)}\n\nCảm ơn bạn đã chơi!\nChúc bạn may mắn lần sau!\n\nXác nhận thoát?`;
        
        showConfirm(finalMessage, () => {
            // Save balance to localStorage
            localStorage.setItem('playerBalance', gameState.balance.toString());
            
            showPopup('Hẹn gặp lại!', 'success', false);
            // Redirect to home page after a short delay
            setTimeout(() => {
                window.location.href = 'home.html';
            }, 1000);
        });
    });
}

// Initialize game when page loads
window.addEventListener('DOMContentLoaded', init);
