# Fanus

Cam fanusun içinde, masaüstünde duran üç boyutlu küçük bir dünya. Kum, toprak, taş, su ve lav birbirini etkiler; ağaçlar büyür, yağmur ve kar yağar, gün batar, mevsimler döner. Adada bir köy yaşar: köylüler tarla sürer, ekin eker ve biçer, balık tutar, gece evine gidip yatar. İstersen kendi karakterinle adayı gezer, kazar, kurar, sıcak hava balonuyla adanın üstünde süzülürsün.

![Fanusun içindeki ada, kuşbakışı](ekran/ada.jpg)

## İndir, oyna

**Windows:** [Sürümler](../../releases/latest) sayfasında, *Assets* başlığının altındaki `Fanus-Kurulum-1.6.1.zip` dosyasını indir; aynı yerdeki *Source code* dosyaları kaynak koddur, kurulum değil. Zip'i aç (sağ tık › Tümünü ayıkla), içinden çıkan `Fanus-Kurulum-1.6.1.exe` dosyasını çalıştır. Yönetici izni istemez; önceki sürümün üstüne kurulur, dünyaların yerinde kalır. Dosya imzalı olmadığı için Windows "Windows kişisel bilgisayarınızı korudu" diyebilir: **Ek bilgi › Yine de çalıştır**.

**Tarayıcıda:** Kurulum gerekmez: [murat120495-coder.github.io/FANUS](https://murat120495-coder.github.io/FANUS/) adresini aç. Dünyaların o tarayıcıda saklanır.

<table>
<tr>
<td width="33%"><img src="ekran/koy.jpg" alt="Köy meydanı ve çevresindeki evler"></td>
<td width="33%"><img src="ekran/ev.jpg" alt="Senin evin: bahçesi, çiti"></td>
<td width="33%"><img src="ekran/balon.jpg" alt="Adanın üstünde sıcak hava balonu"></td>
</tr>
<tr>
<td align="center">Köy, ortasında kuyu olan bir meydanın çevresinde</td>
<td align="center">Senin evin: dört oda, bahçe, çit</td>
<td align="center">Sıcak hava balonu: <kbd>E</kbd> ile bin, Boşlukla yüksel</td>
</tr>
</table>

## Neler var

- Birbirini etkileyen küplerden kurulu, değişen bir ada: 64 ya da 96 küp genişliğinde.
- Köy: köylüler, aileler, çocuklar; postacı, gece bekçisi; ahır, ağıl, değirmen, pazar tezgâhı.
- Hayvanlar: koyun, tavuk, inek, at, köpek, kedi, ördek, tavşan, kurbağa, martı, sincap, yengeç, balık.
- Mevsimler, yağmur, kar, fırtına, yıldırım; gece ile gündüz.
- Kendi karakterinle ya da yönettiğin bir köylüyle: kır, koy, ek, sula, pişir, pazarda sat; sandala, ata bin, olta at; mağarada maden çıkar.
- Birden çok dünya, kendiliğinden kayıt; masaüstünde duran pencere ve köşe penceresi.

## Tuşlar

| Tuş | Ne yapar |
|---|---|
| `J` | Kendi karakterine geç (üstteki Oyna düğmesi de olur) |
| `W` `A` `S` `D` | Yürü |
| Boşluk | Zıpla; balondayken ateşi yak, yüksel |
| `E` | Konuş, hayvanı sev, bin, in, topla |
| `R` | Çanta |
| `M` / `H` | Haritayı gizle, göster / eve dön |
| `X` | Karakterden çık |
| `Tab` | Alttaki araç şeridini gizle |
| `Esc` | Hemen gizle |

Bütün kısayollar oyunun içinde, Ayarlar › Kısayollar bölümünde.

## EXE'yi kendin yapmak

Oynamak için gerekmez; hazır kurulum dosyası Sürümler sayfasında. Kaynaktan kendin üretmek istersen (Windows 10 ya da 11):

1. [Node.js](https://nodejs.org/) LTS sürümünü kur.
2. Bu sayfanın üstündeki **Code › Download ZIP** ile repoyu indir, zip'i aç.
3. `uygulama` klasörüne gir, adres çubuğuna tıklayıp yolu **Ctrl+C** ile kopyala.
4. Başlat'ta `cmd` yaz, **Komut İstemi**'ne sağ tıkla ve **Yönetici olarak çalıştır**'ı seç. Derleme aracı, yönetici olmayan pencerede "Cannot create symbolic link" hatası verebiliyor.
5. Pencereye `cd /d "` yaz, kopyaladığın yolu yapıştır, sonuna `"` koy ve Enter'a bas.
6. Sırayla `npm ci` ve `npm run dist` yaz.

Birkaç dakika sonra kurulum dosyası `uygulama\cikti\Fanus-Kurulum-1.6.1.exe` olarak çıkar. İlk seferde Electron ve kurulum araçları indirilir. Kendi yaptığın EXE de imzasızdır; Windows aynı uyarıyı gösterebilir.

## Kodla uğraşmak

Python 3 ve Node.js 20 ya da üstü gerekir (Windows'ta `python3` yerine `py`):

```
cd sayfa && python3 derle.py
cd ../uygulama && npm ci && npm start
```

`derle.py`, `sayfa/bolum/` içindeki parçaları birleştirip tek dosyalık oyunu `uygulama/app/fanus.html` olarak yazar; bu dosya tarayıcıda tek başına da açılır. Pages'in yayınladığı `docs/index.html` onun kopyasıdır, sayfayı değiştirince onu da güncelle. Sınamalar `test/` içinde (Playwright); kullandıkları eski sürüm sayfaları `test/eski.zip` içinde.

## Ayrıntılar

Bütün özellikler, eski dünyaların açılması, kaynak kodun düzeni, sürüm notları ve sınama durumu: [AYRINTILI.md](AYRINTILI.md).

Tasarım, kod, modeller ve sesler özgündür; hazır doku, model, ses dosyası ya da oyun motoru kullanılmadı. Yazı tipleri (Figtree, Literata) SIL Open Font License 1.1 ile dağıtılır (`sayfa/yazitipi/`).
