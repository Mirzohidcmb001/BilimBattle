
const TelegramBot = require('node-telegram-bot-api');
const checkers = require('./checkers');

// BotFather bergan tokenni shu yerga yoz
const TOKEN = 'BU_YERGA_BOT_TOKEN';

const bot = new TelegramBot(TOKEN, { polling: true });

const mainMenu = {
  reply_markup: {
    keyboard: [
      ['📚 Ma’lumot', '🧮 Kalkulyator'],
      ['💡 Maslahatlar', '👨‍💻 Dasturlash'],
      ['♟️ Shashka', 'ℹ️ Bot haqida']
    ],
    resize_keyboard: true
  }
};

const games = {};

bot.onText(/\/start/, (msg) => {
  bot.sendMessage(
    msg.chat.id,
    `Assalomu alaykum, ${msg.from.first_name}! 👋

MirzohidBot'ga xush kelibsiz!

Kerakli bo‘limni tanlang:`,
    mainMenu
  );
});

bot.on('message', (msg) => {
  if (!msg.text || msg.text.startsWith('/')) return;

  const chatId = msg.chat.id;
  const text = msg.text;

  if (text === '📚 Ma’lumot') {
    bot.sendMessage(chatId,
      '📚 Ma’lumot bo‘limi\n\nBu yerda foydali ma’lumotlar joylashadi.'
    );
  }

  else if (text === '🧮 Kalkulyator') {
    bot.sendMessage(chatId,
      '🧮 Kalkulyator\n\nHozircha oddiy hisoblash uchun:\n\nMasalan: 25 + 15'
    );
  }

  else if (text === '💡 Maslahatlar') {
    bot.sendMessage(chatId,
      '💡 Foydali maslahatlar:\n\n1. Har kuni yangi bilim o‘rganing.\n2. Vaqtingizni rejalashtiring.\n3. Ko‘proq kitob o‘qing.\n4. Maqsadingiz sari harakat qiling.'
    );
  }

  else if (text === '👨‍💻 Dasturlash') {
    bot.sendMessage(chatId,
      '👨‍💻 Dasturlash bo‘limi\n\nHTML — sayt tuzilishi.\nCSS — sayt dizayni.\nJavaScript — sayt harakatlari.\n\nDasturlashni o‘rganishdan to‘xtamang!'
    );
  }

  else if (text === '♟️ Shashka') {
    bot.sendMessage(chatId,
      '♟️ Shashka o‘yini\n\nO‘yin turini tanlang:',
      {
        reply_markup: {
          keyboard: [
            ['👥 Ikki o‘yinchi'],
            ['📖 Shashka qoidalari'],
            ['⬅️ Bosh menyu']
          ],
          resize_keyboard: true
        }
      }
    );
  }

  else if (text === '👥 Ikki o‘yinchi') {
    games[chatId] = {
      board: checkers.createBoard(),
      turn: 'w',
      selected: null
    };

    bot.sendMessage(chatId,
      '♟️ Shashka boshlandi!\n\n⚪ Oq donalar birinchi yuradi.',
      {
        reply_markup: {
          inline_keyboard: checkers.drawBoard(games[chatId].board)
        }
      }
    );
  }

  else if (text === '📖 Shashka qoidalari') {
    bot.sendMessage(chatId,
      '📖 Shashka qoidalari:\n\n1. Oq va qora donalar navbat bilan yuradi.\n2. Donalar diagonal yuradi.\n3. Raqib donasini sakrab olish mumkin.\n4. Raqib donalarini tugatgan o‘yinchi g‘olib bo‘ladi.'
    );
  }

  else if (text === '⬅️ Bosh menyu') {
    bot.sendMessage(chatId, 'Bosh menyuga qaytdingiz.', mainMenu);
  }

  else if (text === 'ℹ️ Bot haqida') {
    bot.sendMessage(chatId,
      '🤖 MirzohidBot\n\nYaratuvchi: Mirzohid\nDaraja: Super Admin\n\nBot foydali bo‘limlar va o‘yinlar uchun yaratilgan.'
    );
  }
});

bot.on('callback_query', async (query) => {
  const chatId = query.message.chat.id;
  const data = query.data;
  const game = games[chatId];

  if (!game || !data.startsWith('move_')) {
    return bot.answerCallbackQuery(query.id);
  }

  const parts = data.split('_');
  const r = Number(parts[1]);
  const c = Number(parts[2]);

  if (game.selected === null) {
    const piece = game.board[r][c];

    if (piece !== game.turn) {
      return bot.answerCallbackQuery(query.id, {
        text: 'Navbatdagi donani tanlang!'
      });
    }

    game.selected = [r, c];
  } else {
    const from = game.selected;
    const moved = checkers.movePiece(game.board, from, [r, c]);

    if (moved) {
      game.turn = game.turn === 'w' ? 'b' : 'w';
      game.selected = null;
    } else if (game.board[r][c] === game.turn) {
      game.selected = [r, c];
    } else {
      game.selected = null;
    }
  }

  await bot.answerCallbackQuery(query.id);

  await bot.editMessageReplyMarkup(
    {
      inline_keyboard: checkers.drawBoard(
        game.board,
        game.selected
      )
    },
    {
      chat_id: chatId,
      message_id: query.message.message_id
    }
  );

  if (game.selected === null) {
    bot.sendMessage(
      chatId,
      game.turn === 'w' ? '⚪ Oq donalar navbati.' : '⚫ Qora donalar navbati.'
    );
  }
});

bot.on('polling_error', (error) => {
  console.log('Telegram ulanish xatosi:', error.message);
});

console.log('MirzohidBot ishga tushdi!');
