export function GET() {
  return new Response(`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Get Dr. Dorsey</title><link rel="manifest" href="/dorsey.webmanifest"><link rel="apple-touch-icon" href="/d512.png">
<meta name="theme-color" content="#090909">
<style>
*{box-sizing:border-box}body{margin:0;background:#090909;color:white;font:17px/1.5 system-ui;display:grid;place-items:center;min-height:100svh;padding:32px 20px;text-align:center}
main{width:min(100%,380px)}img{border-radius:20%}h1{font:bold 36px/1.1 system-ui;letter-spacing:-.04em;margin:14px 0 8px}p{color:#ccc;margin:8px 0 22px}button,a{display:block;border:0;background:#ffffff;color:#080808;font:700 17px system-ui;width:100%;padding:16px;border-radius:14px;text-decoration:none;cursor:pointer}a{margin-top:16px;background:transparent;border:1px solid #888;color:white}
#steps{white-space:pre-line;text-align:left;line-height:1.8}#status{overflow-wrap:anywhere}#qr{border-radius:8px} [hidden]{display:none}
</style></head><body data-brand="dr-dorsey" data-host="doctordorsey.com"><main>
<img src="/d512.png" alt="" width="96" height="96"><h1>Dr. Dorsey</h1><p>Books, ventures and the founder’s perspective.</p>
<section id="setup"><img id="qr" src="/dr-dorsey-get.svg" width="210" height="210" alt="Scan to get Dr. Dorsey" hidden>
<button id="install" hidden>Install Dr. Dorsey</button><p id="steps">Use your browser menu to add this site to your Home Screen.</p>
<button id="copy" hidden>Copy link</button></section>
<div id="status" role="status"></div><a href="/">Open Dr. Dorsey</a>
</main><script src="/home-install.js"></script></body></html>`, {headers:{'Content-Type':'text/html; charset=utf-8'}});
}
