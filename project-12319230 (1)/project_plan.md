# Sahte Siber Saldırı Simülatörü (Cyber Attack Simulator)

## 1. Proje Açıklaması
Eğlence amaçlı, tamamen sahte bir siber saldırı simülasyon dashboard'u. Kullanıcı farklı saldırı modlarını seçip sahte saldırılar başlatabilir, canlı log akışını izleyebilir ve istatistikleri görebilir. Hiçbir gerçek saldırı yapılmaz - tamamen görsel bir şov.

## 2. Sayfa Yapısı
- `/` - Ana Dashboard (Saldırı simülatörü, log konsolu, istatistikler, dünya haritası)
- `/forum` - Forum (Konu listesi, kategoriler, konu detayı ve yorumlar)

## 3. Temel Özellikler
- [x] Karanlık hacker teması (matrix yeşili, terminal stili)
- [x] Sol panel: Saldırı modu seçimi (DDoS, Port Tarama, Brute Force, SQL Injection, Phishing)
- [x] Orta panel: Canlı terminal/log akışı (sahte veriler akan)
- [x] Sağ panel: İstatistikler (paket sayısı, hedef sayısı, başarı oranı)
- [x] Alt bölüm: Dünya haritası üzerinde sahte saldırı kaynak/hedef noktaları
- [x] Başlat/Durdur butonu ile animasyon kontrolü
- [x] İlerleme çubukları ve yüzdelik göstergeler
- [x] Forum: Kategori bazlı konu listesi, arama, sıralama, konu detayı, yorumlar

## 4. Veri Modeli
Bu proje tamamen istemci tarafı çalışır, veritabanı gerektirmez. Tüm veriler sahte/mock'tur.

## 5. Backend / Üçüncü Parti Entegrasyon Planı
- Gerekmiyor. Tamamen frontend uygulaması.

## 6. Geliştirme Aşamaları

### Aşama 1: Ana Dashboard Sayfası
- Hedef: Siber saldırı simülatörünün ana arayüzünü oluşturmak
- Teslim: Çalışan dashboard sayfası - saldırı modu seçimi, terminal konsolu, istatistikler, sahte animasyonlar

### Aşama 2: Görsel İyileştirmeler ve Etkileşim
- Hedef: Daha fazla animasyon, dünya haritası, ekstra saldırı modları
- Teslim: Gelişmiş görsel efektler ve tüm etkileşimler