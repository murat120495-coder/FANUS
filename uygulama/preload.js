'use strict';
// Sayfaya yalnızca gereken birkaç işlevi açar; sayfanın dosya sistemine ya da Node'a doğrudan erişimi yoktur.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('fanusApi', {
  baslangic: ipcRenderer.sendSync('baslangic'),
  dunyaListe: () => ipcRenderer.sendSync('dunya-liste'),
  dunyaOku: ad => ipcRenderer.sendSync('dunya-oku', String(ad)),
  dunyaYaz: (ad, veri) => ipcRenderer.send('dunya-yaz', String(ad), String(veri)),
  dunyaYazEs: (ad, veri) => ipcRenderer.sendSync('dunya-yaz-es', String(ad), String(veri)),
  dunyaSil: ad => ipcRenderer.send('dunya-sil', String(ad)),
  ayar: yama => ipcRenderer.send('ayar', yama),
  fare: yoksay => ipcRenderer.send('fare', !!yoksay),
  tasi: asama => ipcRenderer.send('tasi', String(asama)),
  boyut: asama => ipcRenderer.send('boyut', String(asama)),
  gizle: () => ipcRenderer.send('gizle'),
  cik: () => ipcRenderer.send('cik'),
  yeniden: () => ipcRenderer.send('yeniden'),      // 1.6: başka boydaki dünyaya geçerken sayfa yeniden açılır
  dinle: fn => { ipcRenderer.on('durum', (_e, d) => { try { fn(d); } catch (_) {} }); },
});
