# m-склад - Depo Yönetim Sistemi PRD

## Proje Özeti
Depo ürün konum takip uygulaması. iOS ve Android cihazlarda çalışan web tabanlı uygulama.

## Tarih
- İlk Sürüm: 2 Şubat 2026

## Kullanıcı Personası
- Depo çalışanları
- Eldiven ile çalışabilecek büyük butonlar
- Basit ve hızlı arayüz

## Temel Gereksinimler (Statik)
1. Şifre korumalı giriş (2936)
2. Ürün ekleme (kod, sıra/raf, sol/sağ)
3. Ürün düzenleme
4. Ürün silme
5. Ürün arama - aynı ürün birden fazla yerde olabilir
6. Türkçe/Rusça dil desteği

## Konum Formatı
- Örnek: 2344 (ürün kodu) → 2/5 (sıra/raf) → Sol/Sağ

## Uygulanan Özellikler ✅
- [x] Şifre girişi sayfası
- [x] Ana sayfa (ürün arama)
- [x] Ürün ekleme sayfası
- [x] Ürün düzenleme sayfası
- [x] Ürün silme
- [x] Dil değiştirme (TR/RU)
- [x] Çıkış butonu
- [x] Responsive tasarım (mobil uyumlu)

## Teknik Mimari
- **Frontend:** React.js + Tailwind CSS
- **Backend:** FastAPI (Python)
- **Veritabanı:** MongoDB
- **Durum Yönetimi:** React Context API

## API Endpoints
- POST /api/auth/login - Giriş
- GET /api/products - Tüm ürünler
- GET /api/products/search/{code} - Arama
- POST /api/products - Ekleme
- PUT /api/products/{id} - Güncelleme
- DELETE /api/products/{id} - Silme

## Öncelikli Backlog
### P0 (Tamamlandı)
- Tüm temel özellikler

### P1 (Gelecek)
- Toplu ürün ekleme (CSV import)
- QR/Barkod tarama

### P2 (İsteğe Bağlı)
- Ürün geçmişi (loglama)
- Kullanıcı yönetimi (çoklu şifre)
- Raporlama

## Sonraki Adımlar
1. QR/Barkod tarama özelliği
2. Toplu veri aktarımı (CSV/Excel)
