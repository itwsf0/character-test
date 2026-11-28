'use strict';
const http = require('node:http');
const pug = require('pug')

const questions = [
  {
    text: '休日の過ごし方で理想に近いのは？',
    a: '友達と予定を合わせて、外に出かけたりイベントを楽しんだりしたい',
    b: '誰にも気を遣わず、家で好きなことをしてのんびり過ごしたい'
  },
  {
    text: '初対面の人が多い集まりに参加したら？',
    a: '自分から話しかけて、すぐに打ち解けるほうだ',
    b: 'まずは周りの様子を見て、話しかけられるのを待つほうだ'
  },
  {
    text: '何か新しいことを始めるときのスタイルは？',
    a: '細かいことは気にせず、とりあえず動きながら考える',
    b: '失敗しないように、事前にしっかり調べて計画を立てる'
  },
  {
    text: '友達が落ち込んでいるとき、どう接する？',
    a: '「元気出しなよ！」と明るく励ましたり、遊びに誘ったりする',
    b: 'そっと隣に寄り添って話を聞いたり、静かに見守ったりする'
  },
  {
    text: '映画やドラマを見ていて心を動かされるのは？',
    a: '登場人物の気持ちに感情移入して、一緒に泣いたり笑ったりする',
    b: 'ストーリーの伏線や「なぜこうなったのか」という設定・構造を分析する'
  }
];

const server = http.createServer((req, res) => {
    console.log(req.url);
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8'
    });

    switch (req.method) {
      case 'GET':
        if (req.url === '/') {
          res.write(pug.renderFile('./views/top.pug'))
        } else if (req.url === '/questions') {
          res.write(pug.renderFile('./views/questions.pug', { questions: questions }))
        }
        res.end();
        break;

      case 'POST':
        if (req.url === '/result') {
          let rawData = '';
        req
          .on('data', chunk => {
            rawData += chunk;
          })
          .on('end', () => {
            const answer = new URLSearchParams(rawData);
            let score = 0;
            for (let i = 1; i <= 5; i++) {
              score += Number(answer.get(`q${i}`)) || 0;
            }
            
            let resultType = '';
            let description = '';
            let goodMatch = '';
            if (score === 5) {
              resultType = '犬タイプ'
              description = 'みんなを笑顔にする天性のムードメーカー！好奇心旺盛で人懐っこく、周囲を明るくする人気者です。';
              goodMatch = 'フクロウタイプ（冷静なアドバイスであなたを支えてくれます）';
            } else if (score >= 3) {
              resultType = '猫タイプ'
              description = '自分の心地よさを知る気まぐれな魅力の持ち主！周囲に流されず、自分のペースを大切にできるバランス派です。';
              goodMatch = 'うさぎタイプ（程よい距離感で楽しく過ごせます）';
            } else if (score >= 1) {
              resultType = 'うさぎタイプ'
              description = '周りをよく見て寄り添える癒やし系サポーター！普段は慎重ですが、心を開いた相手にはとことん優しいタイプです。';
              goodMatch = '猫タイプ（お互いのペースを尊重し合えます）';
            } else {
              resultType = 'フクロウタイプ'
              description = '物事の本質を見抜くクールな賢者！冷静に状況を判断できる、頼りになる知性派です。';
              goodMatch = '犬タイプ（新しい世界へ連れ出してくれます）';
            }
            res.write(pug.renderFile('./views/result.pug', {
              score: score,
              resultType: resultType,
              description: description,
              goodMatch: goodMatch,
            }))
            res.end();
          });
          break;
        }
        default:
          break;
        }
    })
  .on('error', e => {
    console.error('Server Error', e);
  })
  .on('clientError', e => {
    console.error('Client Error', e);
  });

const port = process.env.PORT || 8000;
server.listen(port, () => {
  console.info(`Listening on ${port}`);
});