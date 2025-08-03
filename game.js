const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;

// ゲーム状態
const game = {
    state: 'FIELD', // FIELD, BATTLE, MENU, DIALOGUE, GAMEOVER
    mapX: 5,
    mapY: 5,
    currentMap: 'world',
    battleEnemy: null,
    dialogue: null,
    messageLog: [],
    maouEncountered: false // 魔王戦フラグを追加
};

// プレイヤーデータ
const player = {
    name: '勇者',
    level: 1,
    hp: 30,
    maxHp: 30,
    mp: 10,
    maxMp: 10,
    attack: 8,
    defense: 5,
    exp: 0,
    nextExp: 10,
    gold: 50,
    items: {
        herb: 3,
        sword: false,
        armor: false,
        shield: false
    }
};

// マップデータ
const maps = {
    world: {
        width: 20,
        height: 20,
        data: [
            '####################',
            '#~~~~~~.....#......#',
            '#~~~~~......#......#',
            '#~~~~.......#......#',
            '#~~~........#......#',
            '#.....T.....+......#',
            '#...........#......#',
            '#...........#......#',
            '#...........########',
            '#..................#',
            '#..................#',
            '#........C.........#',
            '#..................#',
            '#..................#',
            '#..................#',
            '#..................#',
            '#..................#',
            '#..................#',
            '#..................#',
            '####################'
        ],
        encounters: true
    },
    town: {
        width: 10,
        height: 10,
        data: [
            '##########',
            '#........#',
            '#...N....#',
            '#........#',
            '#...S....#',
            '#........#',
            '#........#',
            '#........#',
            '####++####',
            '##########'
        ],
        encounters: false
    },
    castle: {
        width: 15,
        height: 15,
        data: [
            '###############',
            '#.............#',
            '#.............#',
            '#.............#',
            '#.............#',
            '#.............#',
            '#......M......#',
            '#.............#',
            '#.............#',
            '#.............#',
            '#.............#',
            '#.............#',
            '#.............#',
            '#######+#######',
            '###############'
        ],
        encounters: false
    }
};

// 敵データ
const enemies = {
    slime: { name: 'スライム', hp: 10, attack: 3, defense: 2, exp: 2, gold: 5 },
    bat: { name: 'こうもり', hp: 15, attack: 5, defense: 3, exp: 4, gold: 8 },
    wolf: { name: 'おおかみ', hp: 25, attack: 8, defense: 5, exp: 8, gold: 15 },
    demon: { name: 'あくま', hp: 40, attack: 12, defense: 8, exp: 20, gold: 30 },
    maou: { name: '魔王', hp: 100, attack: 20, defense: 15, exp: 100, gold: 500 }
};

// レンダリング関数
function render() {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (game.state === 'FIELD') {
        renderMap();
        renderPlayer();
    } else if (game.state === 'BATTLE') {
        renderBattle();
    } else if (game.state === 'DIALOGUE' || game.state === 'GAMEOVER') {
        renderMap();
        renderPlayer();
        renderDialogue();
    }

    renderMessages();
    updateStatus();
}

function renderMap() {
    const map = maps[game.currentMap];
    const tileSize = 32;
    const viewWidth = Math.floor(canvas.width / tileSize);
    const viewHeight = Math.floor(canvas.height / tileSize);
    
    // カメラオフセットの計算
    const cameraX = game.mapX - Math.floor(viewWidth / 2);
    const cameraY = game.mapY - Math.floor(viewHeight / 2);
    
    for (let y = 0; y < viewHeight; y++) {
        for (let x = 0; x < viewWidth; x++) {
            const mapX = cameraX + x;
            const mapY = cameraY + y;
            
            // マップ範囲外は黒で塗りつぶす
            if (mapX < 0 || mapX >= map.width || mapY < 0 || mapY >= map.height) {
                ctx.fillStyle = '#000';
                ctx.fillRect(x * tileSize, y * tileSize, tileSize, tileSize);
                continue;
            }
            
            const tile = map.data[mapY][mapX];
            
            // タイル描画
            switch(tile) {
                case '#':
                    ctx.fillStyle = '#666';
                    break;
                case '.':
                    ctx.fillStyle = '#228822';
                    break;
                case '~':
                    ctx.fillStyle = '#2244aa';
                    break;
                case '+':
                    ctx.fillStyle = '#884422';
                    break;
                case 'T':
                case 'C':
                case 'N':
                case 'S':
                case 'M':
                    ctx.fillStyle = '#228822';
                    break;
            }
            
            ctx.fillRect(x * tileSize, y * tileSize, tileSize, tileSize);
            
            // 特殊オブジェクト描画
            ctx.font = '24px monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            
            switch(tile) {
                case 'T':
                    ctx.fillStyle = '#fff';
                    ctx.fillText('町', x * tileSize + tileSize/2, y * tileSize + tileSize/2);
                    break;
                case 'C':
                    ctx.fillStyle = '#ff0';
                    ctx.fillText('城', x * tileSize + tileSize/2, y * tileSize + tileSize/2);
                    break;
                case 'N':
                    ctx.fillStyle = '#0ff';
                    ctx.fillText('人', x * tileSize + tileSize/2, y * tileSize + tileSize/2);
                    break;
                case 'S':
                    ctx.fillStyle = '#f0f';
                    ctx.fillText('店', x * tileSize + tileSize/2, y * tileSize + tileSize/2);
                    break;
                case 'M':
                    ctx.fillStyle = '#f00';
                    ctx.fillText('魔', x * tileSize + tileSize/2, y * tileSize + tileSize/2);
                    break;
            }
        }
    }
}

function renderPlayer() {
    const tileSize = 32;
    const viewWidth = Math.floor(canvas.width / tileSize);
    const viewHeight = Math.floor(canvas.height / tileSize);
    
    // カメラオフセット
    const cameraX = game.mapX - Math.floor(viewWidth / 2);
    const cameraY = game.mapY - Math.floor(viewHeight / 2);
    
    // プレイヤーの画面上の位置
    const screenX = (game.mapX - cameraX) * tileSize + tileSize/2;
    const screenY = (game.mapY - cameraY) * tileSize + tileSize/2;
    
    ctx.fillStyle = '#ff0';
    ctx.font = '24px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('勇', screenX, screenY);
}

function renderBattle() {
    ctx.fillStyle = '#000033';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // 敵描画
    ctx.fillStyle = '#f00';
    ctx.font = '48px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const enemyChar = game.battleEnemy.name[0];
    ctx.fillText(enemyChar, canvas.width/2, 150);
    
    ctx.fillStyle = '#fff';
    ctx.font = '20px monospace';
    ctx.fillText(game.battleEnemy.name, canvas.width/2, 200);
    ctx.fillText(`HP: ${game.battleEnemy.hp}`, canvas.width/2, 230);
    
    // コマンド表示
    ctx.fillStyle = '#222';
    ctx.fillRect(50, 300, canvas.width-100, 150);
    ctx.strokeStyle = '#fff';
    ctx.strokeRect(50, 300, canvas.width-100, 150);
    
    ctx.fillStyle = '#fff';
    ctx.font = '16px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('コマンド:', 70, 330);
    ctx.fillText('A - こうげき', 70, 355);
    ctx.fillText('H - やくそう (×' + player.items.herb + ')', 70, 380);
    ctx.fillText('R - にげる', 70, 405);
}

function renderDialogue() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    ctx.fillRect(50, 300, canvas.width-100, 150);
    ctx.strokeStyle = '#fff';
    ctx.strokeRect(50, 300, canvas.width-100, 150);
    
    ctx.fillStyle = '#fff';
    ctx.font = '16px monospace';
    ctx.textAlign = 'left';
    
    const lines = game.dialogue.split('\n');
    lines.forEach((line, i) => {
        if (i < 4) { // 最大4行まで表示
            ctx.fillText(line, 70, 335 + i * 28);
        }
    });
}

function renderMessages() {
    if (game.messageLog.length > 0) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(10, 10, canvas.width-20, 70);
        
        ctx.fillStyle = '#fff';
        ctx.font = '14px monospace';
        ctx.textAlign = 'left';
        
        const recentMessages = game.messageLog.slice(-3);
        recentMessages.forEach((msg, i) => {
            // 長いメッセージを切り詰める
            const maxLength = 45;
            const displayMsg = msg.length > maxLength ? msg.substring(0, maxLength) + '...' : msg;
            ctx.fillText(displayMsg, 20, 30 + i * 20);
        });
    }
}

function updateStatus() {
    const statusText = `HP: ${player.hp}/${player.maxHp} | MP: ${player.mp}/${player.maxMp} | LV: ${player.level} | EXP: ${player.exp} | GOLD: ${player.gold}`;
    document.getElementById('statusText').textContent = statusText;
}

// ゲームロジック
function movePlayer(dx, dy) {
    if (game.state !== 'FIELD') return;
    
    const map = maps[game.currentMap];
    const newX = game.mapX + dx;
    const newY = game.mapY + dy;
    
    if (newX >= 0 && newX < map.width && newY >= 0 && newY < map.height) {
        const tile = map.data[newY][newX];
        
        if (tile !== '#' && tile !== '~') {
            game.mapX = newX;
            game.mapY = newY;
            
            // ランダムエンカウント
            if (map.encounters && tile === '.' && Math.random() < 0.1) {
                // HPが0以下の場合はエンカウントしない
                if (player.hp > 0) {
                    startBattle();
                }
            }
        }
    }
}

function interact() {
    if (game.state === 'DIALOGUE') {
        // 魔王戦の場合は会話をスキップできない
        if (!game.maouEncountered) {
            game.state = 'FIELD';
            game.dialogue = null;
        }
        return;
    }
    
    if (game.state !== 'FIELD' || game.state === 'GAMEOVER') return;
    
    const map = maps[game.currentMap];
    const tile = map.data[game.mapY][game.mapX];
    
    switch(tile) {
        case 'T':
            if (game.currentMap === 'world') {
                game.currentMap = 'town';
                game.mapX = 5;
                game.mapY = 8;
                addMessage('町に入った！');
            }
            break;
        case 'C':
            if (game.currentMap === 'world') {
                game.currentMap = 'castle';
                game.mapX = 7;
                game.mapY = 13;
                addMessage('魔王の城に入った！');
            }
            break;
        case '+':
            if (game.currentMap === 'town') {
                game.currentMap = 'world';
                game.mapX = 5;
                game.mapY = 5;
                addMessage('町を出た！');
            } else if (game.currentMap === 'castle') {
                game.currentMap = 'world';
                game.mapX = 10;
                game.mapY = 11;
                game.maouEncountered = false; // 城を出たらフラグをリセット
                addMessage('城を出た！');
            }
            break;
        case 'N':
            game.state = 'DIALOGUE';
            game.dialogue = '村人「勇者様！魔王は北の城にいます。\nどうか世界を救ってください！」';
            break;
        case 'S':
            game.state = 'DIALOGUE';
            if (!player.items.sword && player.gold >= 100) {
                game.dialogue = '武器屋「剣はいかがですか？100ゴールドです。」\n（スペースで購入）';
                // 簡易的な購入処理
                setTimeout(() => {
                    if (game.state === 'DIALOGUE') {
                        player.gold -= 100;
                        player.items.sword = true;
                        player.attack += 5;
                        addMessage('剣を手に入れた！攻撃力が上がった！');
                    }
                }, 0);
            } else if (player.items.sword) {
                game.dialogue = '武器屋「もう商品はありません。」';
            } else {
                game.dialogue = '武器屋「お金が足りません。」';
            }
            break;
        case 'M':
            if (!game.maouEncountered) {
                game.state = 'DIALOGUE';
                game.dialogue = '魔王「よく来たな勇者よ！\nお前の旅もここまでだ！」';
                game.maouEncountered = true;
                setTimeout(() => {
                    game.state = 'FIELD';
                    game.dialogue = null;
                    const maou = {...enemies.maou};
                    game.battleEnemy = maou;
                    game.state = 'BATTLE';
                    addMessage('魔王が現れた！');
                }, 2000);
            }
            break;
    }
}

function startBattle() {
    const enemyTypes = ['slime', 'bat', 'wolf'];
    if (player.level >= 3) enemyTypes.push('demon');
    
    const enemyType = enemyTypes[Math.floor(Math.random() * enemyTypes.length)];
    const enemy = {...enemies[enemyType]};
    
    game.battleEnemy = enemy;
    game.state = 'BATTLE';
    addMessage(enemy.name + 'が現れた！');
}

function battleCommand(command) {
    if (game.state !== 'BATTLE') return;
    
    switch(command) {
        case 'attack':
            const damage = Math.max(1, player.attack - game.battleEnemy.defense + Math.floor(Math.random() * 5));
            game.battleEnemy.hp -= damage;
            addMessage(`${game.battleEnemy.name}に${damage}のダメージ！`);
            
            if (game.battleEnemy.hp <= 0) {
                victory();
                return;
            }
            
            enemyTurn();
            break;
            
        case 'heal':
            if (player.items.herb > 0) {
                player.items.herb--;
                const heal = 20;
                player.hp = Math.min(player.maxHp, player.hp + heal);
                addMessage(`体力が${heal}回復した！`);
                enemyTurn();
            } else {
                addMessage('やくそうを持っていない！');
            }
            break;
            
        case 'run':
            if (game.battleEnemy.name === '魔王') {
                addMessage('魔王からは逃げられない！');
                enemyTurn();
            } else if (Math.random() < 0.6) {
                game.state = 'FIELD';
                game.battleEnemy = null;
                addMessage('逃げ出した！');
            } else {
                addMessage('逃げられなかった！');
                enemyTurn();
            }
            break;
    }
}

function enemyTurn() {
    const damage = Math.max(1, game.battleEnemy.attack - player.defense + Math.floor(Math.random() * 3));
    player.hp -= damage;
    addMessage(`${damage}のダメージを受けた！`);
    
    if (player.hp <= 0) {
        gameOver();
    }
}

function victory() {
    const enemy = game.battleEnemy;
    addMessage(`${enemy.name}を倒した！`);
    addMessage(`${enemy.exp}の経験値と${enemy.gold}ゴールドを獲得！`);
    
    player.exp += enemy.exp;
    player.gold += enemy.gold;
    
    // レベルアップチェック
    if (player.exp >= player.nextExp) {
        levelUp();
    }
    
    if (enemy.name === '魔王') {
        game.state = 'DIALOGUE';
        game.dialogue = 'おめでとう！勇者は魔王を倒した！\n世界に平和が訪れた！\n\n- THE END -\n\nRキーで最初からやり直す';
        game.maouEncountered = false; // 魔王を倒したらフラグをリセット
    } else {
        game.state = 'FIELD';
        game.battleEnemy = null;
    }
}

function levelUp() {
    player.level++;
    player.nextExp = player.level * player.level * 10;
    
    const hpGain = 10 + Math.floor(Math.random() * 5);
    const mpGain = 3 + Math.floor(Math.random() * 3);
    
    player.maxHp += hpGain;
    player.maxMp += mpGain;
    player.hp = player.maxHp;
    player.mp = player.maxMp;
    player.attack += 2;
    player.defense += 2;
    
    addMessage(`レベルが${player.level}に上がった！`);
}

function gameOver() {
    game.state = 'GAMEOVER';
    game.dialogue = '勇者は力尽きた...\n\n- GAME OVER -\n\nRキーで最初からやり直す';
    game.maouEncountered = false; // ゲームオーバー時もフラグをリセット
}

function restart() {
    // ゲーム状態をリセット
    game.state = 'FIELD';
    game.mapX = 5;
    game.mapY = 5;
    game.currentMap = 'world';
    game.battleEnemy = null;
    game.dialogue = null;
    game.messageLog = [];
    game.maouEncountered = false;
    
    // プレイヤーステータスをリセット
    player.level = 1;
    player.hp = 30;
    player.maxHp = 30;
    player.mp = 10;
    player.maxMp = 10;
    player.attack = 8;
    player.defense = 5;
    player.exp = 0;
    player.nextExp = 10;
    player.gold = 50;
    player.items = {
        herb: 3,
        sword: false,
        armor: false,
        shield: false
    };
    
    addMessage('勇者の冒険が始まった！');
}

function addMessage(msg) {
    game.messageLog.push(msg);
    if (game.messageLog.length > 10) {
        game.messageLog.shift();
    }
}

// 入力処理
document.addEventListener('keydown', (e) => {
    // 矢印キーとスペースキーのデフォルト動作を防ぐ
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
    }
    
    // ゲームオーバー時の処理
    if (game.state === 'GAMEOVER') {
        if (e.key === 'r' || e.key === 'R') {
            restart();
        }
        render();
        return;
    }
    
    // エンディング時のリスタート処理
    if (game.state === 'DIALOGUE' && game.dialogue && game.dialogue.includes('THE END')) {
        if (e.key === 'r' || e.key === 'R') {
            restart();
            render();
            return;
        }
    }
    
    switch(e.key) {
        case 'ArrowUp':
            movePlayer(0, -1);
            break;
        case 'ArrowDown':
            movePlayer(0, 1);
            break;
        case 'ArrowLeft':
            movePlayer(-1, 0);
            break;
        case 'ArrowRight':
            movePlayer(1, 0);
            break;
        case ' ':
            interact();
            break;
        case 'a':
        case 'A':
            battleCommand('attack');
            break;
        case 'h':
        case 'H':
            battleCommand('heal');
            break;
        case 'r':
        case 'R':
            battleCommand('run');
            break;
    }
    
    render();
});

// ゲーム開始
addMessage('勇者の冒険が始まった！');
render();

// アニメーションループ
setInterval(render, 100);