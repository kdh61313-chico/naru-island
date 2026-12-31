// 윈도우 설치 파일 만들기: npm install 다음 npm run build
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '../..'), www = path.join(__dirname, 'www');
fs.rmSync(www, { recursive: true, force: true }); for (const f of ['index.html', 'manifest.webmanifest', 'css', 'font', 'icons', 'js', 'lib']) fs.cpSync(path.join(root, f), path.join(www, f), { recursive: true });
fs.copyFileSync(path.join(root, 'icons/icon-512.png'), path.join(__dirname, 'icon.png'));
require('electron-builder').build({ win: ['nsis'], x64: true, publish: 'never', projectDir: __dirname }).then(f => console.log(f.join('\n')), e => { console.error(e); process.exit(1); });
