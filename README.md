# POYA × GATSBY | MOVING RUBBER
橫式掃碼互動看板試作版，1920×1080、1280×800。保留網頁焦點，掃碼器採 USB HID 鍵盤模式，結尾送 Enter 或 Tab。CMS 只排一個持續播放的網址，不定時重整。

## 試播
解壓後開啟 index.html 可離線測試圖片及掃碼。依序可用 1001 Spiky Edge、1002 Wild Shake、1003 Extreme Mat、1004 Casual Mat、1005 Playful Move、1006 Gloss Rise，加 Enter 模擬掃碼。
要測試 YouTube 請用 HTTPS 靜態網站或在目錄執行 python -m http.server 8000 開啟 http://localhost:8000/ 。直接開檔會跳過 YouTube。影片靜音，禁止觸控。網路、嵌入權限、WebView 或自動播放限制均可能影響播放，逾時自動返回。
## 播放
主視覺 10 秒，CM 一次，循環播放。掃碼中斷，罐蓋放大，五張照片各 4 秒，該款教學影片一次，縮回後重新待機。掃不同款橫向切換，掃同款重新計時。
## 門市設定
config.js 的 codes 依序填入各商品的條碼字串陣列，保留前導零。正式使用前設 demo 為 false。cm 可填影片檔相對路徑，tutorials 依商品順序填入六支影片路徑，例如 ["01.mp4","02.mp4","03.mp4","04.mp4","05.mp4","06.mp4"]。預設採用 GATSBY 官網 YouTube ID，未內附 MP4。建議門市使用授權本機 MP4，並測試播放器解碼、重開機焦點及掃碼。
素材來自使用者提供的主視覺及 https://www.gatsby.com.tw/product/hairstyling/moving-rubber/ 。內部確認用，公開播放前請確認使用授權。

手機直接點選首頁下方的商品罐蓋即可進入介紹。點選進入時會提供返回首頁按鈕，掃碼操作仍自動返回。
