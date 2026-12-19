export function GET() {
  return new Response(`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Get The Kollective</title><link rel="manifest" href="/member.webmanifest"><link rel="apple-touch-icon" href="/k512.png">
<meta name="theme-color" content="#090909">
<style>
*{box-sizing:border-box}body{margin:0;background:#090909;color:white;font:17px/1.5 system-ui;display:grid;place-items:center;min-height:100svh;padding:32px 20px;text-align:center}
main{width:min(100%,380px)}img{border-radius:20%}h1{font:bold 36px/1.1 system-ui;letter-spacing:-.04em;margin:14px 0 8px}p{color:#ccc;margin:8px 0 22px}button,a{display:block;border:0;background:#dfbc69;color:#080808;font:700 17px system-ui;width:100%;padding:16px;border-radius:14px;text-decoration:none;cursor:pointer}a{margin-top:16px;background:transparent;border:1px solid #888;color:white}
#steps{white-space:pre-line;text-align:left;line-height:1.8}#status{overflow-wrap:anywhere}#qr{border-radius:8px} [hidden]{display:none}
</style></head><body data-brand="the-kollective" data-host="thekollectivehospitality.com"><main>
<img src="/k512.png" alt="" width="96" height="96"><h1>The Kollective</h1><p>Your events, reservations and member perks.</p>
<section id="setup"><img id="qr" src="/the-kollective-get.svg" width="210" height="210" alt="Scan to get The Kollective" hidden>
<button id="install" hidden>Install The Kollective</button><p id="steps">Use your browser menu to add this site to your Home Screen.</p>
<button id="copy" hidden>Copy link</button></section>
<div id="status" role="status"></div><a href="/app">Open The Kollective</a>
</main><script src="/home-install.js"></script></body></html>`, {headers:{'Content-Type':'text/html; charset=utf-8'}});
}
