@echo off

echo Premi ctrl+c e poi 'n' per fermare le applicazioni

start /b node frontend\index.js
node backend\server.js
taskkill /f /im node.exe

@echo on