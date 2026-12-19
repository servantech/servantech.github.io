# Şervan Alkan · SOC Analyst Portfolio

Enterprise SOC lab temalı 3D portfolio. React, React Three Fiber, Tailwind CSS ve GSAP kullanır.

## Çalıştırma

```bash
npm install
npm run dev      # geliştirme: http://localhost:5173
npm run build    # üretim çıktısı: dist/
npm run preview  # build'i yerelde dene
```

## İçeriği düzenleme

Metinler, bağlantılar, projeler, beceriler ve sertifikalar tek dosyada: `src/data.js`.

- `PROFILE.links.github` adresini kendi GitHub kullanıcı adınla kontrol et.
- Sertifika eklemek için `CERTIFICATIONS` listesine yeni bir satır ekle.
- Makale eklemek için `ARTICLES.items` listesine `{ title, url }` ekle.

## Yapı

```
src/
  App.jsx                    boot → sahne → panel akışı
  data.js                    tüm içerik
  components/
    BootSequence.jsx         açılış ekranı (GSAP timeline)
    Hud.jsx                  üst menü ve karşılama metni
    Panel.jsx                About / Projects / Skills / Certifications / Articles / Contact
    Scene.jsx                Canvas ve kamera kontrolü
    three/SocRoom.jsx        masa, 3 monitör, rack, klavye, ışıklar
    three/screens.js         monitör içerikleri (canvas 2D, demo veri)
```

Monitör içerikleri gerçek veri değildir. Ekranlarda "SIMULATED · demo data" yazar.

## Performans

- Harici model ya da doku dosyası yok. Tüm geometri koddan üretilir.
- Gölge yok, piksel oranı en fazla 1.5.
- Monitör dokuları saniyede yaklaşık 3 kez güncellenir.
- Three.js ayrı bir parça olarak yüklenir, boot ekranı hemen açılır.
- WebGL yoksa içerik yine paneller üzerinden okunabilir.

## GitHub Pages'e yayınlama

1. Bu dosyaları `servantech.github.io` deposuna koy (eski içeriği önce yedekle).
2. Depo ayarlarında **Settings → Pages → Source: GitHub Actions** seç.
3. `main` dalına push et. `.github/workflows/deploy.yml` build alıp yayınlar.

## Kullanım

- Monitöre tıkla: sol monitör Projects, orta monitör Skills, sağ monitör Articles.
- Server rack'e tıkla: Certifications.
- Fareyi hareket ettirince kamera hafifçe kayar. Boot ekranı `Enter`, `Esc` veya Skip ile geçilir.
