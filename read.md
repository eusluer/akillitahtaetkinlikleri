# 🎲 Akıllı Tahta Etkinlikleri (HTML5 Oyun Sitesi)

## 🎯 Amaç
Okul öncesi sınıflarında akıllı tahtalarda kullanılacak **etkileşimli HTML5 etkinlikleri** geliştirmek.  
Çocuklar oynayarak öğrenmeli (sayılar, renkler, harfler, eşleştirme gibi etkinlikler).

## 🏗️ Genel Gereksinimler
- HTML5 + CSS + JavaScript kullanılacak (ekstra framework yok).  
- Dokunmatik uyumlu (akıllı tahta ve tabletlerde sorunsuz çalışmalı).  
- Büyük butonlar, sade ve renkli tasarım, kolay kullanım.  
- Menü üzerinden etkinlik seçilebilmeli.  
- Her etkinlik ayrı bir bölümde (`section`) açılacak.  
- Görsel ve ses desteği olacak (örn. doğru cevapta alkış sesi, yanlışta uyarı).  
- Basit kod yapısı, öğretmenlerin rahatça etkinlik ekleyebilmesi için açıklamalı olacak.  

## 📂 Yapı
/proje-kok-klasoru
├── index.html   # Ana sayfa, menü ve etkinlik alanı
├── style.css    # Ortak stil dosyası
├── script.js    # Etkinlik kontrol kodları
├── assets/
│    ├── images/ # Görseller (renkler, hayvanlar, harfler)
│    ├── sounds/ # Ses efektleri (alkış, doğru-yanlış sesi)
└── README.md    # Proje açıklaması ve kurulum notları

## 📖 Örnek Etkinlikler
1. **Sayılar** → Ekranda sayı kartları, doğru seçilirse sesli onay.  
2. **Renkler** → “Kırmızıyı bul” → çocuk doğru renge tıklarsa alkış sesi.  
3. **Harfler** → Harf kartları ve sesli telaffuz.  
4. **Eşleştirme** → Nesneleri gölgeleri/renkleri/harfleriyle eşleştirme.  

## 🖥️ index.html için Örnek Taslak
```html
<header>🎲 Akıllı Tahta Etkinlikleri 🎲</header>

<nav>
  <button onclick="showGame('sayilar')">Sayılar</button>
  <button onclick="showGame('renkler')">Renkler</button>
  <button onclick="showGame('harfler')">Harfler</button>
  <button onclick="showGame('eslestirme')">Eşleştirme</button>
</nav>

<section id="gameArea">
  <h2>Bir etkinlik seçiniz</h2>
</section>