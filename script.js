(() => {
  const gameArea = document.getElementById('gameArea');
  const menuButtons = Array.from(document.querySelectorAll('.menu-button'));

  const focusGameArea = () => {
    if (!gameArea) {
      return;
    }
    try {
      gameArea.focus({ preventScroll: false });
    } catch (err) {
      gameArea.focus();
    }
  };

  const createEl = (tag, options = {}) => {
    const element = document.createElement(tag);
    if (options.className) {
      element.className = options.className;
    }
    if (options.text) {
      element.textContent = options.text;
    }
    if (options.html) {
      element.innerHTML = options.html;
    }
    if (options.attrs) {
      Object.entries(options.attrs).forEach(([key, value]) => element.setAttribute(key, value));
    }
    return element;
  };

  const shuffle = (items) => {
    const arr = items.slice();
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };

  const randomInRange = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

  const audioController = (() => {
    if (typeof Audio === 'function') {
      try {
        const successAudio = new Audio('assets/sounds/correct.wav');
        const errorAudio = new Audio('assets/sounds/wrong.wav');
        successAudio.preload = 'auto';
        errorAudio.preload = 'auto';
        const clips = [successAudio, errorAudio];
        let primed = false;

        const unlockAudio = () => {
          if (primed) {
            return;
          }
          primed = true;
          clips.forEach((clip) => {
            const originalVolume = clip.volume;
            clip.volume = 0;
            const attempt = clip.play();
            if (attempt && typeof attempt.then === 'function') {
              attempt.then(() => {
                clip.pause();
                clip.currentTime = 0;
                clip.volume = originalVolume;
              }).catch(() => {
                clip.volume = originalVolume;
              });
            } else {
              clip.volume = originalVolume;
            }
          });
        };

        document.addEventListener('pointerdown', unlockAudio, { once: true });
        document.addEventListener('keydown', unlockAudio, { once: true });

        const playClip = (clip) => {
          clip.currentTime = 0;
          const attempt = clip.play();
          if (attempt && typeof attempt.catch === 'function') {
            attempt.catch(() => {});
          }
        };

        return {
          playSuccess: () => playClip(successAudio),
          playError: () => playClip(errorAudio),
        };
      } catch (err) {
        // Fallback to Web Audio below.
      }
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      return {
        playSuccess: () => {},
        playError: () => {},
      };
    }

    const context = new AudioCtx();

    const resume = () => {
      if (context.state === 'suspended') {
        context.resume();
      }
    };

    const unlockContext = () => {
      resume();
      document.removeEventListener('pointerdown', unlockContext);
      document.removeEventListener('keydown', unlockContext);
    };

    document.addEventListener('pointerdown', unlockContext, { once: true });
    document.addEventListener('keydown', unlockContext, { once: true });

    const playSequence = (steps) => {
      resume();
      const startTime = context.currentTime;
      steps.forEach((step, index) => {
        const osc = context.createOscillator();
        const gain = context.createGain();
        osc.type = 'sine';
        osc.frequency.value = step.frequency;
        osc.connect(gain);
        gain.connect(context.destination);

        const begin = startTime + index * step.duration;
        gain.gain.setValueAtTime(0.0001, begin);
        gain.gain.linearRampToValueAtTime(0.25, begin + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, begin + step.duration);

        osc.start(begin);
        osc.stop(begin + step.duration);
      });
    };

    return {
      playSuccess: () => {
        playSequence([
          { frequency: 784, duration: 0.18 },
          { frequency: 988, duration: 0.22 },
          { frequency: 1174, duration: 0.25 },
        ]);
      },
      playError: () => {
        playSequence([
          { frequency: 196, duration: 0.3 },
          { frequency: 146, duration: 0.35 },
        ]);
      },
    };
  })();

  const speak = (text) => {
    if (!('speechSynthesis' in window)) {
      return;
    }
    const message = new SpeechSynthesisUtterance(text);
    message.lang = 'tr-TR';
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(message);
  };

  const numberNames = {
    1: 'bir',
    2: 'iki',
    3: 'üç',
    4: 'dört',
    5: 'beş',
    6: 'altı',
    7: 'yedi',
    8: 'sekiz',
    9: 'dokuz',
    10: 'on',
  };

  const formatNumberName = (value) => {
    const word = numberNames[value];
    if (!word) {
      return String(value);
    }
    return word.charAt(0).toUpperCase() + word.slice(1);
  };

  const tracingNumbers = [1, 2, 3, 4, 5, 6, 7, 8, 9];

  const colorBank = [
    { key: 'kirmizi', label: 'Kırmızı', hex: '#e63946' },
    { key: 'mavi', label: 'Mavi', hex: '#457b9d' },
    { key: 'sari', label: 'Sarı', hex: '#f4d35e' },
    { key: 'yesil', label: 'Yeşil', hex: '#2a9d8f' },
    { key: 'turuncu', label: 'Turuncu', hex: '#f77f00' },
    { key: 'mor', label: 'Mor', hex: '#9d4edd' },
    { key: 'pembe', label: 'Pembe', hex: '#ff99c8' },
    { key: 'lacivert', label: 'Lacivert', hex: '#1d3557' },
  ];

  const letterBank = [
    { letter: 'A', word: 'Arı', emoji: '🐝' },
    { letter: 'E', word: 'Elma', emoji: '🍎' },
    { letter: 'I', word: 'Işık', emoji: '💡' },
    { letter: 'İ', word: 'İp', emoji: '🧶' },
    { letter: 'O', word: 'Orman', emoji: '🌳' },
    { letter: 'Ö', word: 'Ördek', emoji: '🦆' },
    { letter: 'U', word: 'Uçurtma', emoji: '🪁' },
    { letter: 'Ü', word: 'Üzüm', emoji: '🍇' },
  ];

  const emojiChoices = [
    { label: 'A', emoji: '🐝', word: 'Arı' },
    { label: 'E', emoji: '🍎', word: 'Elma' },
    { label: 'I', emoji: '💡', word: 'Işık' },
    { label: 'İ', emoji: '🧶', word: 'İp' },
    { label: 'O', emoji: '🌳', word: 'Orman' },
    { label: 'Ö', emoji: '🦆', word: 'Ördek' },
    { label: 'U', emoji: '🪁', word: 'Uçurtma' },
    { label: 'Ü', emoji: '🍇', word: 'Üzüm' },
    { label: 'B', emoji: '🐟', word: 'Balık' },
    { label: 'K', emoji: '🐱', word: 'Kedi' },
    { label: 'M', emoji: '🐭', word: 'Minik fare' },
    { label: 'S', emoji: '🌞', word: 'Güneş' },
    { label: 'T', emoji: '🚂', word: 'Tren' },
    { label: 'Y', emoji: '🍋', word: 'Limon' },
    { label: 'Z', emoji: '🦓', word: 'Zebra' },
  ];

  const memorySymbols = [
    '🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮',
    '🐷', '🐸', '🐵', '🐔', '🦄', '🐝', '🐞', '🦋', '🐢', '🐙', '🦀', '🐠',
    '🌟', '⚽️', '🎲', '🎈', '🚀', '🚗', '✈️', '🎵', '🍎', '🍉', '🍌', '🍇',
    '🍓', '🥕', '🌼', '🌈', '☀️', '🌙', '⭐️', '🟥', '🟧', '🟩', '🟦', '🟪'
  ];


  const matchingPairs = [
    { id: 'kirmizi', left: 'Kırmızı Balon', right: 'Rengi kırmızı olan balon' },
    { id: 'mavi', left: 'Mavi Gökyüzü', right: 'Bulutsuz açık hava' },
    { id: 'yesil', left: 'Yeşil Yaprak', right: 'İlkbahar rengi' },
    { id: 'ucgen', left: 'Üçgen', right: 'Üç kenarı vardır' },
    { id: 'kare', left: 'Kare', right: 'Dört kenarı eşit şekil' },
    { id: 'daire', left: 'Daire', right: 'Tekerleğe benzer' },
    { id: 'elma', left: 'Elma', right: 'Yuvarlak ve sulu meyve' },
    { id: 'muz', left: 'Muz', right: 'Sarı kabuklu meyve' },
    { id: 'panda', left: 'Panda', right: 'Siyah beyaz ayı' },
    { id: 'zebra', left: 'Zebra', right: 'Çizgili at' },
  ];

  const memoryLevels = [
    { key: 'grid-2-2', label: '2 x 2', columns: 2, rows: 2 },
    { key: 'grid-3-2', label: '3 x 2', columns: 3, rows: 2 },
    { key: 'grid-3-3', label: '3 x 3', columns: 3, rows: 3 },
  ];

  const getReadableTextColor = (hexColor) => {
    const hex = hexColor.replace('#', '');
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    return luminance > 0.6 ? '#1f2933' : '#ffffff';
  };

  const createNumbersGame = () => {
    const section = createEl('section', { className: 'game-section' });
    const title = createEl('h2', { text: 'Sayıları Bul' });
    const instructions = createEl('div', {
      className: 'instructions',
      text: 'Verilen sayıyı kartlar arasından seç.'
    });
    const options = createEl('div', { className: 'game-options' });
    const feedback = createEl('div', { className: 'feedback' });
    const actionRow = createEl('div', { className: 'action-row' });
    const nextButton = createEl('button', { text: 'Yeni soru' });
    nextButton.disabled = true;

    let targetNumber = 1;

    const enableOptions = (enabled) => {
      options.querySelectorAll('button').forEach((btn) => {
        btn.disabled = !enabled;
      });
    };

    const setFeedback = (message, isSuccess) => {
      feedback.textContent = message;
      feedback.className = 'feedback';
      if (isSuccess === true) {
        feedback.classList.add('success');
      } else if (isSuccess === false) {
        feedback.classList.add('error');
      }
    };

    const buildRound = () => {
      options.innerHTML = '';
      enableOptions(true);
      nextButton.disabled = true;
      targetNumber = randomInRange(1, 10);
      const pool = new Set([targetNumber]);
      while (pool.size < 4) {
        pool.add(randomInRange(1, 10));
      }
      const choices = shuffle(Array.from(pool));
      instructions.textContent = `${targetNumber} sayısını bul! (${numberNames[targetNumber]})`;
      setFeedback('', null);

      choices.forEach((value) => {
        const button = createEl('button', {
          className: 'option-card',
          text: String(value),
          attrs: { 'aria-label': `${value} sayısı` }
        });
        button.addEventListener('click', () => {
          if (value === targetNumber) {
            button.classList.add('correct');
            enableOptions(false);
            setFeedback('Harika! Doğru cevabı buldun.', true);
            audioController.playSuccess();
            nextButton.disabled = false;
          } else {
            button.classList.add('wrong');
            setFeedback('Tekrar dene!', false);
            audioController.playError();
            setTimeout(() => button.classList.remove('wrong'), 600);
          }
        });
        options.appendChild(button);
      });
    };

    nextButton.addEventListener('click', () => {
      buildRound();
      focusGameArea();
    });

    actionRow.appendChild(nextButton);
    section.append(title, instructions, options, feedback, actionRow);
    buildRound();
    return section;
  };

  const createColorGame = () => {
    const section = createEl('section', { className: 'game-section' });
    const title = createEl('h2', { text: 'Renkleri Seç' });
    const instructions = createEl('div', {
      className: 'instructions',
      text: 'İstenen rengi bulmak için renk kartlarına dokun.'
    });
    const options = createEl('div', { className: 'game-options' });
    const feedback = createEl('div', { className: 'feedback' });
    const actionRow = createEl('div', { className: 'action-row' });
    const nextButton = createEl('button', { text: 'Yeni renk' });
    const listenButton = createEl('button', { text: 'Talimatı dinle' });

    let targetColor = colorBank[0];
    let lock = false;

    const setFeedback = (message, isSuccess) => {
      feedback.textContent = message;
      feedback.className = 'feedback';
      if (isSuccess === true) {
        feedback.classList.add('success');
      } else if (isSuccess === false) {
        feedback.classList.add('error');
      }
    };

    const describeColor = (color) => `${color.label} rengini bul.`;

    const buildRound = () => {
      options.innerHTML = '';
      lock = false;
      const selection = shuffle(colorBank).slice(0, 4);
      targetColor = selection[randomInRange(0, selection.length - 1)];
      instructions.textContent = describeColor(targetColor);
      setFeedback('', null);
      selection.forEach((color) => {
        const button = createEl('button', {
          className: 'option-card color-card',
          text: '',
          attrs: { 'aria-label': `${color.label} rengi` }
        });
        button.style.background = color.hex;
        button.style.setProperty('--card-text', getReadableTextColor(color.hex));
        const label = createEl('span', { text: color.label });
        button.appendChild(label);
        button.addEventListener('click', () => {
          if (lock) {
            return;
          }
          if (color.key === targetColor.key) {
            button.classList.add('correct');
            setFeedback('Aferin! Doğru rengi buldun.', true);
            audioController.playSuccess();
            lock = true;
            setTimeout(() => buildRound(), 1200);
          } else {
            button.classList.add('wrong');
            setFeedback('Bu renk değil, tekrar dene.', false);
            audioController.playError();
            setTimeout(() => button.classList.remove('wrong'), 600);
          }
        });
        options.appendChild(button);
      });
    };

    nextButton.addEventListener('click', () => {
      buildRound();
      focusGameArea();
    });

    listenButton.addEventListener('click', () => {
      speak(instructions.textContent);
    });

    actionRow.append(listenButton, nextButton);
    section.append(title, instructions, options, feedback, actionRow);
    buildRound();
    return section;
  };

  const createLetterGame = () => {
    const section = createEl('section', { className: 'game-section' });
    const title = createEl('h2', { text: 'Harf Avı' });
    const instructions = createEl('div', {
      className: 'instructions',
      text: 'Dinlediğin harfle başlayan emojiyi seç.'
    });
    const options = createEl('div', { className: 'game-options' });
    options.classList.add('emoji-options');
    const feedback = createEl('div', { className: 'feedback' });
    const actionRow = createEl('div', { className: 'action-row' });
    const listenButton = createEl('button', { text: 'Harfi dinle' });
    const nextButton = createEl('button', { text: 'Yeni harf' });

    let target = letterBank[0];
    let solved = false;

    const setFeedback = (message, isSuccess) => {
      feedback.textContent = message;
      feedback.className = 'feedback';
      if (isSuccess === true) {
        feedback.classList.add('success');
      } else if (isSuccess === false) {
        feedback.classList.add('error');
      }
    };

    const buildChoices = () => {
      const distractors = shuffle(emojiChoices.filter((item) => item.label !== target.letter)).slice(0, 3);
      const correctChoice = {
        label: target.letter,
        emoji: target.emoji,
        word: target.word,
        correct: true,
      };
      const mappedDistractors = distractors.map((item) => ({
        label: item.label,
        emoji: item.emoji,
        word: item.word,
        correct: false,
      }));
      return shuffle([correctChoice, ...mappedDistractors]);
    };

    const buildRound = () => {
      options.innerHTML = '';
      solved = false;
      target = letterBank[randomInRange(0, letterBank.length - 1)];
      setFeedback('', null);
      instructions.textContent = `"${target.letter}" harfi ile başlayan emojiyi seç.`;

      const choices = buildChoices();
      choices.forEach((choice) => {
        const button = createEl('button', {
          className: 'option-card emoji-card',
          attrs: { 'data-letter': choice.label, 'aria-label': `${choice.word} emojisi` }
        });
        const symbol = createEl('span', { className: 'emoji-symbol', text: choice.emoji });
        const label = createEl('span', { className: 'emoji-word', text: choice.word });
        button.append(symbol, label);

        button.addEventListener('click', () => {
          if (solved) {
            return;
          }
          if (choice.correct) {
            button.classList.add('correct');
            setFeedback(`Harika! ${choice.word} "${target.letter}" harfi ile başlıyor.`, true);
            audioController.playSuccess();
            solved = true;
            options.querySelectorAll('button').forEach((btn) => {
              btn.disabled = true;
            });
          } else {
            button.classList.add('wrong');
            setFeedback('Bu emoji o harfle başlamıyor. Tekrar dene!', false);
            audioController.playError();
            setTimeout(() => button.classList.remove('wrong'), 600);
          }
        });

        options.appendChild(button);
      });

      window.setTimeout(() => speak(target.letter), 200);
    };

    listenButton.addEventListener('click', () => {
      speak(target.letter);
    });

    nextButton.addEventListener('click', () => {
      buildRound();
      focusGameArea();
    });

    actionRow.append(listenButton, nextButton);
    section.append(title, instructions, options, feedback, actionRow);
    buildRound();
    return section;
  };

  const createMemoryGame = () => {
    const section = createEl('section', { className: 'game-section memory-section' });
    const title = createEl('h2', { text: 'Hafıza Oyunu' });
    const instructions = createEl('div', {
      className: 'instructions',
      text: 'Seviyeyi seç, kartları çevir ve aynı sembolleri eşleştir.'
    });
    const levelTabs = createEl('div', { className: 'memory-levels', attrs: { role: 'tablist' } });
    const statsBar = createEl('div', { className: 'memory-stats' });
    const matchStat = createEl('span', { className: 'memory-stat', text: 'Eşleşmeler: 0/0' });
    const moveStat = createEl('span', { className: 'memory-stat', text: 'Hamle: 0' });
    const board = createEl('div', { className: 'memory-board' });
    const feedback = createEl('div', { className: 'feedback' });
    const actionRow = createEl('div', { className: 'action-row' });
    const resetButton = createEl('button', { text: 'Yeniden karıştır' });

    statsBar.append(matchStat, moveStat);

    let currentLevel = memoryLevels[0];
    const levelButtons = new Map();
    let firstCard = null;
    let secondCard = null;
    let lockBoard = false;
    let matches = 0;
    let moves = 0;
    let totalPairs = 0;

    const setFeedback = (message, status) => {
      feedback.textContent = message;
      feedback.className = 'feedback';
      if (status === 'success') {
        feedback.classList.add('success');
      } else if (status === 'error') {
        feedback.classList.add('error');
      }
    };

    const updateStats = () => {
      matchStat.textContent = `Eşleşmeler: ${matches}/${totalPairs}`;
      moveStat.textContent = `Hamle: ${moves}`;
    };

    const resetReveals = () => {
      firstCard = null;
      secondCard = null;
      lockBoard = false;
    };

    const handleMatch = () => {
      matches += 1;
      audioController.playSuccess();
      setFeedback('Aferin! Bir eşleşme daha buldun.', 'success');
      updateStats();
      resetReveals();
      if (matches === totalPairs) {
        setFeedback('Tebrikler! Tüm eşleşmeleri tamamladın.', 'success');
      }
    };

    const handleMismatch = () => {
      lockBoard = true;
      audioController.playError();
      setFeedback('Uymadı, tekrar dene.', 'error');
      window.setTimeout(() => {
        if (firstCard) {
          firstCard.classList.remove('flipped');
        }
        if (secondCard) {
          secondCard.classList.remove('flipped');
        }
        resetReveals();
      }, 800);
    };

    const onCardClick = (event) => {
      const card = event.currentTarget;
      if (lockBoard || card.classList.contains('matched') || card === firstCard) {
        return;
      }
      card.classList.add('flipped');
      if (!firstCard) {
        firstCard = card;
        setFeedback('Bir kart daha seç ve eşleştir.', null);
        return;
      }
      secondCard = card;
      moves += 1;
      updateStats();
      if (firstCard.dataset.symbol === secondCard.dataset.symbol) {
        firstCard.classList.add('matched');
        secondCard.classList.add('matched');
        firstCard.disabled = true;
        secondCard.disabled = true;
        handleMatch();
      } else {
        handleMismatch();
      }
    };

    const buildBoard = () => {
      board.innerHTML = '';
      matches = 0;
      moves = 0;
      totalPairs = 0;
      resetReveals();
      setFeedback('Kartları çevirerek eşleşmeleri bul.', null);
      const { columns, rows } = currentLevel;
      const totalCards = columns * rows;
      totalPairs = Math.floor(totalCards / 2);
      board.style.setProperty('--memory-columns', columns);
      const symbols = shuffle(memorySymbols).slice(0, totalPairs);
      const deck = symbols.flatMap((symbol, index) => ([
        { id: `${symbol}-${index}-a`, symbol },
        { id: `${symbol}-${index}-b`, symbol },
      ]));
      if (totalCards % 2 === 1) {
        deck.push({ id: 'placeholder', placeholder: true });
      }
      const cards = shuffle(deck);
      cards.forEach((item) => {
        if (item.placeholder) {
          const placeholder = createEl('div', { className: 'memory-card placeholder-card', attrs: { 'aria-hidden': 'true' } });
          board.appendChild(placeholder);
          return;
        }
        const card = createEl('button', {
          className: 'memory-card',
          attrs: { type: 'button', 'data-symbol': item.symbol, 'aria-label': 'Hafıza kartı' }
        });
        const cover = createEl('span', { className: 'memory-card-cover', text: '❓' });
        const symbol = createEl('span', { className: 'memory-card-symbol', text: item.symbol });
        card.append(cover, symbol);
        card.addEventListener('click', onCardClick);
        board.appendChild(card);
      });
      updateStats();
    };

    const setLevel = (level) => {
      currentLevel = level;
      levelButtons.forEach((btn, key) => {
        btn.classList.toggle('active', key === level.key);
      });
      buildBoard();
      focusGameArea();
    };

    memoryLevels.forEach((level, index) => {
      const button = createEl('button', {
        className: 'memory-level-button',
        text: level.label,
        attrs: { type: 'button', role: 'tab', 'data-level': level.key }
      });
      if (index === 0) {
        button.classList.add('active');
      }
      button.addEventListener('click', () => {
        if (currentLevel.key === level.key) {
          return;
        }
        setLevel(level);
      });
      levelTabs.appendChild(button);
      levelButtons.set(level.key, button);
    });

    resetButton.addEventListener('click', () => {
      buildBoard();
      focusGameArea();
    });

    actionRow.appendChild(resetButton);
    section.append(title, instructions, levelTabs, statsBar, board, feedback, actionRow);
    buildBoard();
    return section;
  };

  const createTracingGame = () => {
    const section = createEl('section', { className: 'game-section trace-section' });
    const title = createEl('h2', { text: 'Sayı Çizimi' });
    const instructions = createEl('div', {
      className: 'instructions',
      text: 'Bir sayı seç, büyük örneği incele ve silik rehberin üzerinden çiz.'
    });
    const layout = createEl('div', { className: 'trace-layout' });
    const preview = createEl('div', { className: 'trace-preview' });
    const numberDisplay = createEl('div', { className: 'trace-number-display', text: '1' });
    const wordDisplay = createEl('div', { className: 'trace-word', text: formatNumberName(1) });
    preview.append(numberDisplay, wordDisplay);

    const canvasWrapper = createEl('div', { className: 'trace-canvas-wrapper' });
    const canvas = createEl('canvas', {
      className: 'trace-canvas',
      attrs: { width: 320, height: 320, 'aria-label': 'Çizim alanı' }
    });
    canvasWrapper.appendChild(canvas);
    layout.append(preview, canvasWrapper);

    const choiceList = createEl('div', { className: 'trace-choice-list' });
    const buttonsMap = new Map();
    tracingNumbers.forEach((value) => {
      const button = createEl('button', {
        className: 'trace-choice-button',
        text: String(value),
        attrs: { type: 'button', 'data-number': value, 'aria-label': `${value} sayısını çiz` }
      });
      button.addEventListener('click', () => setNumber(value));
      choiceList.appendChild(button);
      buttonsMap.set(value, button);
    });

    const feedback = createEl('div', { className: 'feedback' });
    const actionRow = createEl('div', { className: 'action-row' });
    const listenButton = createEl('button', { text: 'Talimatı dinle' });
    const randomButton = createEl('button', { text: 'Rastgele sayı' });
    const clearButton = createEl('button', { text: 'Temizle' });
    actionRow.append(listenButton, randomButton, clearButton);

    let currentNumber = tracingNumbers[0];
    const ctx = canvas.getContext('2d');
    const baseSize = 320;
    let deviceScale = window.devicePixelRatio || 1;
    let isDrawing = false;

    const configureCanvas = () => {
      deviceScale = window.devicePixelRatio || 1;
      canvas.width = baseSize * deviceScale;
      canvas.height = baseSize * deviceScale;
      canvas.style.width = `${baseSize}px`;
      canvas.style.height = `${baseSize}px`;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#1d3557';
      ctx.lineWidth = 5 * deviceScale;
      drawGuide(currentNumber);
    };

    const drawGuide = (value) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.save();
      ctx.scale(deviceScale, deviceScale);
      ctx.lineWidth = 6;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(29, 53, 87, 0.16)';
      ctx.font = `${baseSize * 0.72}px \"Poppins\", \"Segoe UI\", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.strokeText(String(value), baseSize / 2, baseSize / 2);
      ctx.restore();
      ctx.strokeStyle = '#1d3557';
      ctx.lineWidth = 5 * deviceScale;
      ctx.beginPath();
    };

    const clearDrawing = () => {
      drawGuide(currentNumber);
    };

    const setNumber = (value) => {
      currentNumber = value;
      numberDisplay.textContent = String(value);
      wordDisplay.textContent = formatNumberName(value);
      buttonsMap.forEach((button, key) => {
        button.classList.toggle('active', key === value);
      });
      clearDrawing();
      feedback.textContent = `Şimdi ${formatNumberName(value)} sayısını çiz.`;
      feedback.className = 'feedback';
    };

    const getCanvasPoint = (event) => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: (event.clientX - rect.left) * deviceScale,
        y: (event.clientY - rect.top) * deviceScale,
      };
    };

    const startDrawing = (event) => {
      event.preventDefault();
      canvas.setPointerCapture(event.pointerId);
      isDrawing = true;
      const { x, y } = getCanvasPoint(event);
      ctx.beginPath();
      ctx.moveTo(x, y);
    };

    const drawLine = (event) => {
      if (!isDrawing) {
        return;
      }
      event.preventDefault();
      const { x, y } = getCanvasPoint(event);
      ctx.lineTo(x, y);
      ctx.stroke();
    };

    const endDrawing = (event) => {
      if (!isDrawing) {
        return;
      }
      event.preventDefault();
      isDrawing = false;
      try {
        canvas.releasePointerCapture(event.pointerId);
      } catch (err) {
        // Ignore release errors
      }
      ctx.beginPath();
    };

    canvas.addEventListener('pointerdown', startDrawing);
    canvas.addEventListener('pointermove', drawLine);
    canvas.addEventListener('pointerup', endDrawing);
    canvas.addEventListener('pointercancel', endDrawing);
    canvas.addEventListener('pointerleave', endDrawing);

    listenButton.addEventListener('click', () => {
      speak(`${formatNumberName(currentNumber)} sayısını çiz.`);
    });

    randomButton.addEventListener('click', () => {
      const alternatives = tracingNumbers.filter((value) => value !== currentNumber);
      const next = alternatives[Math.floor(Math.random() * alternatives.length)] || currentNumber;
      setNumber(next);
      focusGameArea();
    });

    clearButton.addEventListener('click', () => {
      clearDrawing();
      feedback.textContent = 'Alan temizlendi. Yeniden başlayabilirsin.';
      feedback.className = 'feedback';
    });

    configureCanvas();
    setNumber(currentNumber);

    section.append(title, instructions, layout, choiceList, feedback, actionRow);
    return section;
  };

  const createMatchingGame = () => {
    const section = createEl('section', { className: 'game-section' });
    const title = createEl('h2', { text: 'Eşleştirme Oyunu' });
    const instructions = createEl('div', {
      className: 'instructions',
      text: 'Soldan bir kart seç ve sağdaki doğru açıklamayla eşleştir.'
    });
    const layout = createEl('div', { className: 'match-layout' });
    const leftColumn = createEl('div', { className: 'match-column' });
    const rightColumn = createEl('div', { className: 'match-column' });
    const feedback = createEl('div', { className: 'feedback' });
    const actionRow = createEl('div', { className: 'action-row' });
    const resetButton = createEl('button', { text: 'Yeniden karıştır' });

    layout.append(leftColumn, rightColumn);

    let selectedLeft = null;
    let solved = 0;
    let currentPairs = [];

    const clearSelection = () => {
      if (selectedLeft) {
        selectedLeft.classList.remove('selected');
      }
      selectedLeft = null;
    };

    const setFeedback = (message, isSuccess) => {
      feedback.textContent = message;
      feedback.className = 'feedback';
      if (isSuccess === true) {
        feedback.classList.add('success');
      } else if (isSuccess === false) {
        feedback.classList.add('error');
      }
    };

    const buildRound = () => {
      const pool = shuffle(matchingPairs).slice(0, 4);
      currentPairs = pool;
      solved = 0;
      setFeedback('Bir kart seçerek başla.', null);
      leftColumn.innerHTML = '';
      rightColumn.innerHTML = '';
      clearSelection();

      const leftCards = shuffle(pool);
      const rightCards = shuffle(pool);

      leftCards.forEach((item) => {
        const button = createEl('button', {
          className: 'match-card',
          text: item.left,
          attrs: { 'data-id': item.id, 'aria-label': `${item.left} kartı` }
        });
        button.addEventListener('click', () => {
          if (button.classList.contains('solved')) {
            return;
          }
          if (selectedLeft === button) {
            button.classList.remove('selected');
            selectedLeft = null;
            return;
          }
          clearSelection();
          selectedLeft = button;
          button.classList.add('selected');
          setFeedback('Şimdi sağdaki açıklamayı seç.', null);
        });
        leftColumn.appendChild(button);
      });

      rightCards.forEach((item) => {
        const button = createEl('button', {
          className: 'match-card',
          text: item.right,
          attrs: { 'data-id': item.id, 'aria-label': `${item.right} kartı` }
        });
        button.addEventListener('click', () => {
          if (button.classList.contains('solved')) {
            return;
          }
          if (!selectedLeft) {
            setFeedback('Önce soldan bir kart seçmelisin.', false);
            audioController.playError();
            button.classList.add('wrong');
            setTimeout(() => button.classList.remove('wrong'), 500);
            return;
          }
          if (button.getAttribute('data-id') === selectedLeft.getAttribute('data-id')) {
            button.classList.add('solved');
            selectedLeft.classList.add('solved');
            button.disabled = true;
            selectedLeft.disabled = true;
            solved += 1;
            setFeedback('Doğru eşleştirme! Böyle devam.', true);
            audioController.playSuccess();
            clearSelection();
            if (solved === currentPairs.length) {
              setFeedback('Tebrikler! Tüm eşleştirmeleri tamamladın.', true);
            }
          } else {
            button.classList.add('wrong');
            selectedLeft.classList.add('wrong');
            setFeedback('Bu eşleşmedi, tekrar dene.', false);
            audioController.playError();
            setTimeout(() => {
              button.classList.remove('wrong');
              if (selectedLeft) {
                selectedLeft.classList.remove('wrong');
                selectedLeft.classList.remove('selected');
              }
              selectedLeft = null;
            }, 600);
          }
        });
        rightColumn.appendChild(button);
      });
    };

    resetButton.addEventListener('click', () => {
      buildRound();
      focusGameArea();
    });

    actionRow.appendChild(resetButton);
    section.append(title, instructions, layout, feedback, actionRow);
    buildRound();
    return section;
  };

  const games = {
    sayilar: createNumbersGame,
    renkler: createColorGame,
    harfler: createLetterGame,
    eslestirme: createMatchingGame,
    hafiza: createMemoryGame,
    sayicizimi: createTracingGame,
  };

  const showGame = (gameKey, triggerButton) => {
    const factory = games[gameKey];
    if (!factory) {
      return;
    }

    menuButtons.forEach((btn) => btn.classList.toggle('active', btn === triggerButton));

    gameArea.innerHTML = '';
    const section = factory();
    gameArea.appendChild(section);
    focusGameArea();
  };

  menuButtons.forEach((button) => {
    button.addEventListener('click', () => showGame(button.dataset.game, button));
  });
})();
