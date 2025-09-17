# Akıllı Tahta Etkinlikleri

HTML5, CSS ve JavaScript ile geliştirilen etkileşimli sınıf etkinlikleri. Akıllı tahta ve tabletlerde tam ekran kullanıma uygundur.

## Başlangıç
1. Proje klasörünü açın.
2. `index.html` dosyasını çift tıklayarak tarayıcıda açın.
3. Menülerden etkinlik seçin ve dokunarak/ tıklayarak oynayın.

## Proje Yapısı
```
index.html     # Ana sayfa ve oyun alanı
style.css      # Ortak stil
script.js      # Etkinlik mantığı
assets/
  images/      # Renk, sayı veya harf görselleri için
  sounds/      # Geri bildirim sesleri
README.md      # Bu dosya
```

## Etkinlikler
- Sayıları bul (sayı kartlarından doğru olanı seç)
- Renkleri seç (sesli talimatla rengi bul)
- Harf avı (harfi dinleyip görsel kartı seç)
- Eşleştirme oyunu (açıklama ile nesneyi eşleştir)
- Hafıza oyunu (2x2, 3x2 ve 3x3 ızgaralarda aynı sembolleri eşleştir)
- Sayı çizimi (1-9 arasındaki sayıları rehber üzerinden çiz)

## Ses ve Görseller
- `assets/sounds/correct.wav` ve `assets/sounds/wrong.wav` dosyaları örnek geri bildirim sesleridir.
- Kendi seslerinizi kullanmak isterseniz aynı dosya adlarıyla yeni dosyalar ekleyebilirsiniz.
- Görsel materyalleri `assets/images` klasörüne ekleyin ve gerekirse HTML/JS üzerinden kullanın.

## Yeni Etkinlik Eklemek
1. `nav` alanına yeni bir buton ekleyin ve `data-game` değerini belirleyin.
2. `script.js` dosyasında `games` nesnesine yeni etkinlik fonksiyonunu tanımlayın.
3. Gerekirse yeni CSS sınıfları ekleyin.

## Notlar
- Kod yapısı öğretmenlerin kolayca düzenleyebilmesi için sade tutuldu.
- Dokunmatik cihazlarda rahat kullanım için butonlar geniş alanlara sahip.
- Doğru/yanlış cevaplarda görsel renk değişimi ve sesli geri bildirim sağlanır.
