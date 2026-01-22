// Home page logic

// Room definitions based on level
const roomsData = [
    {
        id: 1,
        name: '🎲 Phòng Thử Thách',
        level: 'bronze',
        minBalance: 0,
        maxBalance: 1000000,
        minBet: 5000,
        maxBet: 100000,
        players: Math.floor(Math.random() * 5) + 2, // 2-6 bot (chưa tính người chơi)
        description: 'Dành cho người chơi mới bắt đầu',
        icon: '🎰'
    },
    {
        id: 2,
        name: '💰 Phòng Vàng',
        level: 'silver',
        minBalance: 1000000,
        maxBalance: 100000000,
        minBet: 50000,
        maxBet: 1000000,
        players: Math.floor(Math.random() * 5) + 2, // 2-6 bot (chưa tính người chơi)
        description: 'Dành cho người chơi trung bình',
        icon: '💎'
    },
    {
        id: 3,
        name: '👑 Phòng Platinum',
        level: 'gold',
        minBalance: 100000000,
        maxBalance: 1000000000,
        minBet: 1000000,
        maxBet: 10000000,
        players: Math.floor(Math.random() * 5) + 2, // 2-6 bot (chưa tính người chơi)
        description: 'Dành cho người chơi có kinh nghiệm',
        icon: '👑'
    },
    {
        id: 4,
        name: '🌟 Phòng VIP',
        level: 'platinum',
        minBalance: 1000000000,
        maxBalance: Infinity,
        minBet: 10000000,
        maxBet: 100000000,
        players: Math.floor(Math.random() * 5) + 2, // 2-6 bot (chưa tính người chơi)
        description: 'Dành cho những cao thủ bậc nhất',
        icon: '✨'
    }
];

// Get player balance from localStorage
function getPlayerBalance() {
    const balance = localStorage.getItem('playerBalance');
    return balance ? parseInt(balance) : 20300000;
}

// Set player balance to localStorage
function setPlayerBalance(balance) {
    localStorage.setItem('playerBalance', balance.toString());
}

// Format money
function formatMoney(num) {
    if (num >= 1000000000) {
        return (num / 1000000000).toFixed(1) + ' Tỷ';
    } else if (num >= 1000000) {
        return (num / 1000000).toFixed(1) + ' Tr';
    } else if (num >= 1000) {
        return (num / 1000).toFixed(0) + 'K';
    }
    return num.toString();
}

// Get player level based on balance
function getPlayerLevel(balance) {
    if (balance < 1000000) {
        return 'bronze';
    } else if (balance < 100000000) {
        return 'silver';
    } else if (balance < 1000000000) {
        return 'gold';
    } else {
        return 'platinum';
    }
}

// Initialize home page
function initHome() {
    const balance = getPlayerBalance();
    document.getElementById('playerBalance').textContent = formatMoney(balance);
    
    // Load rooms
    loadRooms(balance);
}

// Load available rooms
function loadRooms(playerBalance) {
    const container = document.getElementById('roomsContainer');
    container.innerHTML = '';
    
    // Show all rooms, with locked state for rooms player can't enter
    roomsData.forEach(room => {
        const roomCard = createRoomCard(room, playerBalance);
        container.appendChild(roomCard);
    });
}

// Create room card element
function createRoomCard(room, playerBalance) {
    const card = document.createElement('div');
    card.className = `room-card ${room.level}`;
    
    const disabled = playerBalance < room.minBalance;
    if (disabled) {
        card.classList.add('disabled');
    }
    
    card.innerHTML = `
        <span class="room-icon">${room.icon}</span>
        <div class="room-level">${room.level.toUpperCase()}</div>
        <div class="room-name">${room.name}</div>
        <div class="room-info">
            <div class="room-info-item">
                <span class="room-info-label"> Cược:</span>
                ${formatMoney(room.minBet)} - ${formatMoney(room.maxBet)}
            </div>
            <div class="room-players">
                👥 Người chơi hiện tại: ${room.players}
            </div>
        </div>
        <button class="room-button" ${disabled ? 'disabled' : ''}>
            ${disabled ? 'KHÔNG ĐỦ TIỀN' : 'VÀO PHÒNG'}
        </button>
    `;
    
    if (!disabled) {
        card.querySelector('.room-button').addEventListener('click', () => {
            enterRoom(room);
        });
    } else {
        // Add click handler for locked rooms to show alert
        card.querySelector('.room-button').addEventListener('click', () => {
            alert(`❌ Chưa đủ tiền để vào phòng này!\n\nYêu cầu tối thiểu: ${formatMoney(room.minBalance)}\nSố dư hiện tại: ${formatMoney(playerBalance)}`);
        });
    }
    
    return card;
}

// Enter room
function enterRoom(room) {
    // Save room info and balance to localStorage
    localStorage.setItem('currentRoom', JSON.stringify(room));
    
    // Redirect to game
    window.location.href = 'game.html';
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', initHome);
