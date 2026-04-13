// ==================== 游戏状态管理 ====================
const gameState = {
  currentGame: null, // 'game1' 或 'game2'
  currentMode: null, // 'easy' 或 'hard'
  isPlaying: false,
  
  // 游戏1状态
  colorGame: {
    score: 0,
    round: 0,
    maxRounds: 20,
    currentCard: null, // 'green' 或 'red'
    ruleReversed: false, // 难度2：规则是否已切换
    switchRound: 10, // 第10轮切换规则
    waitingForInput: false
  },
  
  // 游戏2状态
  memoryGame: {
    score: 0,
    round: 0,
    maxRounds: 5,
    cards: [], // { emoji, name, id }
    targetCardId: null,
    isRememberPhase: false,
    isSwapPhase: false,
    waitingForSelection: false,
    cardCount: 3
  }
};

// ==================== DOM元素引用 ====================
const game1Panel = document.getElementById('game1-panel');
const game2Panel = document.getElementById('game2-panel');
const game1Title = document.getElementById('game1-title');
const game2Title = document.getElementById('game2-title');
const game1RuleText = document.getElementById('game1-rule-text');
const game2RuleText = document.getElementById('game2-rule-text');

// 游戏1元素
const cardDisplay = document.getElementById('current-card');
const clapBtn = document.getElementById('clap-btn');
const freezeBtn = document.getElementById('freeze-btn');
const game1StartBtn = document.getElementById('game1-start');
const game1ResetBtn = document.getElementById('game1-reset');
const game1Score = document.getElementById('game1-score');
const game1Round = document.getElementById('game1-round');
const game1Feedback = document.getElementById('game1-feedback');

// 游戏2元素
const memoryCardsContainer = document.getElementById('memory-cards');
const phaseIndicator = document.getElementById('phase-indicator');
const targetDisplay = document.getElementById('target-display');
const targetCardName = document.getElementById('target-card-name');
const game2StartBtn = document.getElementById('game2-start');
const game2ResetBtn = document.getElementById('game2-reset');
const game2Score = document.getElementById('game2-score');
const game2Round = document.getElementById('game2-round');
const game2Feedback = document.getElementById('game2-feedback');

// 大厅按钮
const modeButtons = document.querySelectorAll('.enter-btn');

// ==================== 游戏配置数据 ====================
const cardEmojis = [
  { emoji: '🐶', name: '小狗' },
  { emoji: '🐱', name: '小猫' },
  { emoji: '🐰', name: '小兔' },
  { emoji: '🐻', name: '小熊' },
  { emoji: '🦊', name: '小狐' },
  { emoji: '🐼', name: '熊猫' },
  { emoji: '🐨', name: '考拉' },
  { emoji: '🦁', name: '狮子' }
];

// ==================== 游戏模式切换 ====================
function showGamePanel(game, mode) {
  // 隐藏所有游戏面板
  game1Panel.style.display = 'none';
  game2Panel.style.display = 'none';
  
  // 重置状态
  resetGameState();
  
  gameState.currentGame = game;
  gameState.currentMode = mode;
  
  if (game === 'game1') {
    game1Panel.style.display = 'block';
    setupColorGame(mode);
  } else if (game === 'game2') {
    game2Panel.style.display = 'block';
    setupMemoryGame(mode);
  }
  
  // 滚动到游戏面板
  setTimeout(() => {
    const panel = game === 'game1' ? game1Panel : game2Panel;
    panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 100);
}

function setupColorGame(mode) {
  if (mode === 'easy') {
    game1Title.textContent = '颜色反应游戏 - 难度1';
    game1RuleText.textContent = '规则：绿色卡牌→拍手，红色卡牌→不动';
  } else {
    game1Title.textContent = '规则切换游戏 - 难度2';
    game1RuleText.textContent = '规则：前10轮 绿色拍手、红色不动；后10轮 规则互换';
  }
  
  updateColorGameUI();
  showFeedback(game1Feedback, '点击"开始游戏"开始挑战！', 'info');
}

function setupMemoryGame(mode) {
  if (mode === 'easy') {
    game2Title.textContent = '记忆配对游戏 - 难度1';
    game2RuleText.textContent = '规则：记住卡牌位置，翻面后找出目标卡牌';
  } else {
    game2Title.textContent = '动态换位游戏 - 难度2';
    game2RuleText.textContent = '规则：记住位置，换位后找出目标卡牌的新位置';
  }
  
  updateMemoryGameUI();
  showFeedback(game2Feedback, '点击"开始记忆"开始挑战！', 'info');
}

function resetGameState() {
  // 重置游戏1状态
  gameState.colorGame.score = 0;
  gameState.colorGame.round = 0;
  gameState.colorGame.currentCard = null;
  gameState.colorGame.ruleReversed = false;
  gameState.colorGame.waitingForInput = false;
  
  // 重置游戏2状态
  gameState.memoryGame.score = 0;
  gameState.memoryGame.round = 0;
  gameState.memoryGame.cards = [];
  gameState.memoryGame.targetCardId = null;
  gameState.memoryGame.isRememberPhase = false;
  gameState.memoryGame.isSwapPhase = false;
  gameState.memoryGame.waitingForSelection = false;
  
  // 重置UI
  cardDisplay.className = 'color-card';
  cardDisplay.innerHTML = '<span class="card-text">准备开始</span>';
  clapBtn.disabled = true;
  freezeBtn.disabled = true;
  game1StartBtn.style.display = 'inline-block';
  game1ResetBtn.style.display = 'none';
  game2StartBtn.style.display = 'inline-block';
  game2ResetBtn.style.display = 'none';
  memoryCardsContainer.innerHTML = '';
  phaseIndicator.innerHTML = '<span class="phase">点击"开始记忆"开始游戏</span>';
  phaseIndicator.className = 'phase-indicator';
  targetDisplay.style.display = 'none';
  
  // 清除反馈
  game1Feedback.className = 'feedback-area';
  game1Feedback.textContent = '';
  game2Feedback.className = 'feedback-area';
  game2Feedback.textContent = '';
  
  // 移除规则切换提示
  const notice = document.querySelector('.rule-switch-notice');
  if (notice) notice.remove();
}

// ==================== 游戏1：颜色反应游戏逻辑 ====================
function startColorGame() {
  gameState.isPlaying = true;
  gameState.colorGame.round = 0;
  gameState.colorGame.score = 0;
  gameState.colorGame.ruleReversed = false;
  
  game1StartBtn.style.display = 'none';
  game1ResetBtn.style.display = 'inline-block';
  
  updateColorGameUI();
  nextColorRound();
}

function nextColorRound() {
  const { colorGame } = gameState;
  
  if (colorGame.round >= colorGame.maxRounds) {
    endColorGame();
    return;
  }
  
  colorGame.round++;
  
  // 难度2：第10轮切换规则
  if (gameState.currentMode === 'hard' && colorGame.round === colorGame.switchRound + 1) {
    colorGame.ruleReversed = true;
    showRuleSwitchNotice();
    updateColorGameUI();
  }
  
  updateColorGameUI();
  
  // 随机生成卡牌
  setTimeout(() => {
    colorGame.currentCard = Math.random() > 0.5 ? 'green' : 'red';
    showColorCard(colorGame.currentCard);
    colorGame.waitingForInput = true;
    clapBtn.disabled = false;
    freezeBtn.disabled = false;
  }, 500);
}

function showColorCard(color) {
  const cardText = color === 'green' ? '绿色' : '红色';
  cardDisplay.className = `color-card ${color}`;
  cardDisplay.innerHTML = `<span class="card-text">${cardText}</span>`;
}

function handleColorResponse(response) {
  const { colorGame } = gameState;
  if (!colorGame.waitingForInput) return;
  
  colorGame.waitingForInput = false;
  clapBtn.disabled = true;
  freezeBtn.disabled = true;
  
  // 判断答案
  const isGreen = colorGame.currentCard === 'green';
  let isCorrect;
  
  if (gameState.currentMode === 'hard' && colorGame.ruleReversed) {
    // 规则已切换：绿色不动，红色拍手
    isCorrect = (isGreen && response === 'freeze') || (!isGreen && response === 'clap');
  } else {
    // 正常规则：绿色拍手，红色不动
    isCorrect = (isGreen && response === 'clap') || (!isGreen && response === 'freeze');
  }
  
  // 计分
  if (gameState.currentMode === 'hard' && colorGame.round === colorGame.switchRound + 1) {
    // 切换后的第一轮双倍计分
    if (isCorrect) {
      colorGame.score += 2;
      showFeedback(game1Feedback, '✓ 正确！切换规则后第一轮 +2分', 'correct');
    } else {
      colorGame.score -= 1;
      showFeedback(game1Feedback, '✗ 错误！切换规则后第一轮 -1分', 'wrong');
    }
  } else {
    if (isCorrect) {
      colorGame.score += 1;
      showFeedback(game1Feedback, '✓ 正确！+1分', 'correct');
    } else {
      showFeedback(game1Feedback, '✗ 错误！不得分', 'wrong');
    }
  }
  
  updateColorGameUI();
  
  // 下一轮
  setTimeout(() => nextColorRound(), 1500);
}

function showRuleSwitchNotice() {
  const notice = document.createElement('div');
  notice.className = 'rule-switch-notice';
  notice.innerHTML = `
    <h3>⚠️ 规则切换！</h3>
    <p>现在规则变了：<br>绿色→不动，红色→拍手</p>
  `;
  document.body.appendChild(notice);
  
  setTimeout(() => notice.remove(), 3000);
}

function endColorGame() {
  gameState.isPlaying = false;
  
  let comment = '';
  const score = gameState.colorGame.score;
  if (score >= 18) comment = '🌟 太棒了！反应非常敏捷！';
  else if (score >= 14) comment = '👍 很好！反应不错！';
  else if (score >= 10) comment = '💪 还可以，继续加油！';
  else comment = '📚 多练习几次会更好！';
  
  cardDisplay.className = 'color-card';
  cardDisplay.innerHTML = '<span class="card-text">游戏结束</span>';
  
  game1Feedback.innerHTML = `
    <div class="game-over-panel">
      <h3>游戏结束！</h3>
      <div class="final-score">${score}分</div>
      <div class="score-comment">${comment}</div>
    </div>
  `;
  game1Feedback.className = 'feedback-area';
}

function updateColorGameUI() {
  game1Score.textContent = gameState.colorGame.score;
  game1Round.textContent = gameState.colorGame.round;
  
  // 更新规则说明
  if (gameState.currentMode === 'hard' && gameState.colorGame.ruleReversed) {
    game1RuleText.textContent = '当前规则：绿色→不动，红色→拍手（已切换）';
    game1RuleText.style.color = '#dc2626';
  } else {
    game1RuleText.textContent = gameState.currentMode === 'easy' 
      ? '规则：绿色卡牌→拍手，红色卡牌→不动'
      : '规则：绿色→拍手，红色→不动（第10轮将切换）';
    game1RuleText.style.color = '';
  }
}

// ==================== 游戏2：记忆配对游戏逻辑 ====================
function startMemoryGame() {
  gameState.isPlaying = true;
  gameState.memoryGame.round = 0;
  gameState.memoryGame.score = 0;
  
  game2StartBtn.style.display = 'none';
  game2ResetBtn.style.display = 'inline-block';
  
  nextMemoryRound();
}

function nextMemoryRound() {
  const { memoryGame } = gameState;
  
  if (memoryGame.round >= memoryGame.maxRounds) {
    endMemoryGame();
    return;
  }
  
  memoryGame.round++;
  updateMemoryGameUI();
  
  // 根据回合增加卡牌数量
  memoryGame.cardCount = Math.min(3 + Math.floor((memoryGame.round - 1) / 2), 5);
  
  // 随机选择卡牌
  const shuffled = [...cardEmojis].sort(() => Math.random() - 0.5);
  memoryGame.cards = shuffled.slice(0, memoryGame.cardCount).map((item, index) => ({
    ...item,
    id: index
  }));
  
  // 随机选择目标
  const targetIndex = Math.floor(Math.random() * memoryGame.cards.length);
  memoryGame.targetCardId = memoryGame.cards[targetIndex].id;
  
  // 渲染卡牌（正面朝上）
  renderMemoryCards(true);
  
  // 记忆阶段
  memoryGame.isRememberPhase = true;
  phaseIndicator.innerHTML = '<span class="phase">请记住这些卡牌的位置！</span>';
  phaseIndicator.className = 'phase-indicator countdown';
  targetDisplay.style.display = 'none';
  showFeedback(game2Feedback, '观察并记住每个卡牌的位置', 'info');
  
  // 10秒倒计时
  let countdown = 10;
  const timer = setInterval(() => {
    countdown--;
    phaseIndicator.innerHTML = `<span class="phase">记忆倒计时：${countdown}秒</span>`;
    
    if (countdown <= 0) {
      clearInterval(timer);
      endRememberPhase();
    }
  }, 1000);
}

function endRememberPhase() {
  const { memoryGame } = gameState;
  memoryGame.isRememberPhase = false;
  
  // 翻面
  renderMemoryCards(false);
  phaseIndicator.innerHTML = '<span class="phase">卡牌已翻面</span>';
  phaseIndicator.className = 'phase-indicator';
  
  // 难度2：换位阶段
  if (gameState.currentMode === 'hard') {
    memoryGame.isSwapPhase = true;
    showFeedback(game2Feedback, '注意看！卡牌要换位了！', 'info');
    
    setTimeout(() => {
      performCardSwap();
    }, 1000);
  } else {
    // 难度1：直接显示目标
    setTimeout(() => {
      showTargetSelection();
    }, 500);
  }
}

function performCardSwap() {
  const { memoryGame } = gameState;
  const cards = memoryGame.cards;
  
  if (cards.length >= 2) {
    // 随机选择两张卡牌交换位置
    const idx1 = Math.floor(Math.random() * cards.length);
    let idx2 = Math.floor(Math.random() * cards.length);
    while (idx2 === idx1) {
      idx2 = Math.floor(Math.random() * cards.length);
    }
    
    // 交换
    [cards[idx1], cards[idx2]] = [cards[idx2], cards[idx1]];
    
    // 重新渲染并显示换位动画
    renderMemoryCards(false, true);
    
    phaseIndicator.innerHTML = '<span class="phase">卡牌已换位！</span>';
    showFeedback(game2Feedback, '换位完成！请记住新的位置', 'info');
  }
  
  memoryGame.isSwapPhase = false;
  
  setTimeout(() => {
    showTargetSelection();
  }, 1500);
}

function showTargetSelection() {
  const { memoryGame } = gameState;
  const targetCard = memoryGame.cards.find(c => c.id === memoryGame.targetCardId);
  
  targetCardName.textContent = targetCard.name;
  targetDisplay.style.display = 'block';
  phaseIndicator.innerHTML = '<span class="phase">请选择目标卡牌的位置</span>';
  
  showFeedback(game2Feedback, `请找出：${targetCard.name}`, 'info');
  
  memoryGame.waitingForSelection = true;
  
  // 启用卡牌点击
  const cardElements = memoryCardsContainer.querySelectorAll('.memory-card');
  cardElements.forEach((el, index) => {
    el.classList.remove('disabled');
    el.onclick = () => handleCardSelection(index);
  });
}

function handleCardSelection(selectedIndex) {
  const { memoryGame } = gameState;
  if (!memoryGame.waitingForSelection) return;
  
  memoryGame.waitingForSelection = false;
  
  // 禁用所有卡牌点击
  const cardElements = memoryCardsContainer.querySelectorAll('.memory-card');
  cardElements.forEach(el => {
    el.classList.add('disabled');
    el.onclick = null;
  });
  
  // 检查是否正确
  const selectedCard = memoryGame.cards[selectedIndex];
  const isCorrect = selectedCard.id === memoryGame.targetCardId;
  
  // 显示选择的卡牌
  cardElements[selectedIndex].classList.add('face-up');
  cardElements[selectedIndex].innerHTML = `
    <span class="card-emoji">${selectedCard.emoji}</span>
    <span class="card-label">${selectedCard.name}</span>
  `;
  
  // 显示结果
  if (isCorrect) {
    const points = gameState.currentMode === 'hard' ? 2 : 1;
    memoryGame.score += points;
    cardElements[selectedIndex].classList.add('correct-reveal');
    showFeedback(game2Feedback, `✓ 正确！+${points}分`, 'correct');
  } else {
    // 显示正确答案
    const correctIndex = memoryGame.cards.findIndex(c => c.id === memoryGame.targetCardId);
    const correctCard = memoryGame.cards[correctIndex];
    cardElements[selectedIndex].classList.add('wrong-reveal');
    cardElements[correctIndex].classList.add('face-up', 'correct-reveal');
    cardElements[correctIndex].innerHTML = `
      <span class="card-emoji">${correctCard.emoji}</span>
      <span class="card-label">${correctCard.name}</span>
    `;
    showFeedback(game2Feedback, `✗ 错误！正确答案是位置${correctIndex + 1}`, 'wrong');
  }
  
  updateMemoryGameUI();
  targetDisplay.style.display = 'none';
  
  // 下一轮
  setTimeout(() => nextMemoryRound(), 2500);
}

function renderMemoryCards(faceUp, animateSwap = false) {
  const { memoryGame } = gameState;
  
  memoryCardsContainer.innerHTML = '';
  
  memoryGame.cards.forEach((card, index) => {
    const cardEl = document.createElement('div');
    cardEl.className = 'memory-card';
    cardEl.dataset.index = index;
    
    if (animateSwap) {
      cardEl.classList.add('moving');
      setTimeout(() => cardEl.classList.remove('moving'), 600);
    }
    
    if (faceUp) {
      cardEl.classList.add('face-up');
      cardEl.innerHTML = `
        <span class="card-emoji">${card.emoji}</span>
        <span class="card-label">${card.name}</span>
      `;
    } else {
      cardEl.classList.add('flipped');
      cardEl.innerHTML = '<div class="card-back-pattern"></div>';
    }
    
    memoryCardsContainer.appendChild(cardEl);
  });
}

function endMemoryGame() {
  gameState.isPlaying = false;
  
  let comment = '';
  const score = gameState.memoryGame.score;
  const maxScore = gameState.currentMode === 'hard' ? 10 : 5;
  
  if (score >= maxScore * 0.9) comment = '🌟 记忆力超群！';
  else if (score >= maxScore * 0.7) comment = '👍 记忆力不错！';
  else if (score >= maxScore * 0.5) comment = '💪 还可以，继续练习！';
  else comment = '📚 多练习记忆力会更好！';
  
  memoryCardsContainer.innerHTML = '';
  phaseIndicator.innerHTML = '<span class="phase">游戏结束</span>';
  targetDisplay.style.display = 'none';
  
  game2Feedback.innerHTML = `
    <div class="game-over-panel">
      <h3>游戏结束！</h3>
      <div class="final-score">${score}分</div>
      <div class="score-comment">${comment}</div>
    </div>
  `;
  game2Feedback.className = 'feedback-area';
}

function updateMemoryGameUI() {
  game2Score.textContent = gameState.memoryGame.score;
  game2Round.textContent = gameState.memoryGame.round;
}

// ==================== 辅助函数 ====================
function showFeedback(element, message, type) {
  element.textContent = message;
  element.className = `feedback-area ${type}`;
}

// ==================== 事件绑定 ====================
modeButtons.forEach(button => {
  button.addEventListener('click', () => {
    const mode = button.dataset.mode;
    const [game, difficulty] = mode.split('-');
    showGamePanel(game, difficulty);
  });
});

game1StartBtn.addEventListener('click', startColorGame);
game1ResetBtn.addEventListener('click', () => {
  resetGameState();
  setupColorGame(gameState.currentMode);
});

game2StartBtn.addEventListener('click', startMemoryGame);
game2ResetBtn.addEventListener('click', () => {
  resetGameState();
  setupMemoryGame(gameState.currentMode);
});

clapBtn.addEventListener('click', () => handleColorResponse('clap'));
freezeBtn.addEventListener('click', () => handleColorResponse('freeze'));
