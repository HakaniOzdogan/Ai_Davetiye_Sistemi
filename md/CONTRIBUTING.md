# Katkı Rehberi

DavetiyeAI'a katkıda bulunmak istediğin için teşekkürler. Bu belge branch stratejisi, commit formatı ve kod kalitesi standartlarını tanımlar.

---

## Branch Stratejisi

```
main          → üretim, her zaman kararlı
develop       → entegrasyon, aktif geliştirme
feature/*     → yeni özellikler  (develop'tan açılır)
fix/*         → hata düzeltmeleri
chore/*       → bağımlılık güncellemesi, config değişikliği
docs/*        → yalnızca dokümantasyon
```

### Örnek

```bash
git checkout develop
git pull origin develop
git checkout -b feature/ai-text-generator
# ... değişiklikler ...
git push origin feature/ai-text-generator
# Pull request → develop'a
```

`main`'e doğrudan push yapılmaz. Her şey PR üzerinden geçer.

---

## Commit Formatı

[Conventional Commits](https://www.conventionalcommits.org/) standardı kullanılır.

```
<tip>(<kapsam>): <kısa açıklama>

[isteğe bağlı gövde]

[isteğe bağlı referans: #issue-no]
```

### Tipler

| Tip | Kullanım |
|---|---|
| `feat` | Yeni özellik |
| `fix` | Hata düzeltmesi |
| `docs` | Yalnızca dokümantasyon değişikliği |
| `style` | Biçimlendirme (işlevsel değişiklik yok) |
| `refactor` | Yeniden yapılandırma |
| `test` | Test ekleme veya düzeltme |
| `chore` | Bağımlılık, araç güncellemesi |
| `perf` | Performans iyileştirmesi |

### Örnekler

```bash
feat(ai): ollama streaming entegrasyonu eklendi
fix(pdf): bleed alanı 3mm yerine 0mm üretiliyordu
docs(api): generate endpoint istek örnekleri eklendi
chore(deps): qwen2.5 model versiyonu güncellendi
test(prompt): dini ton prompt testleri eklendi
```

---

## Kod Standartları

### TypeScript

- `strict: true` zorunlu
- `any` kullanımı yasak — `unknown` kullan
- Her fonksiyon ve servis için tip tanımı zorunlu
- Shared Types paketindeki ortak tipler tercih edilir

### Stil

```bash
pnpm lint       # ESLint çalıştır
pnpm format     # Prettier ile biçimlendir
```

Commit öncesi otomatik olarak çalışır (husky + lint-staged).

### Dosya İsimlendirme

```
bileşenler    → PascalCase   (TextGenerator.tsx)
servisler     → camelCase    (ollamaService.ts)
sabitler      → UPPER_SNAKE  (AYET_KUTUPHANESI.ts)
testler       → *.test.ts    (promptBuilder.test.ts)
```

---

## Pull Request Kuralları

- PR başlığı commit formatına uymalı
- En az 1 onay zorunlu
- Tüm CI kontrolleri geçmeli (lint, test, build)
- `main`'e merge için 2 onay zorunlu
- Squash merge tercih edilir

### PR Şablonu

```markdown
## Ne değişti?
[Kısa açıklama]

## Neden?
[Motivasyon veya ilgili issue]

## Test edildi mi?
- [ ] Birim test eklendi/güncellendi
- [ ] Manuel test yapıldı
- [ ] E2E test güncellendi (gerekiyorsa)

## Ekran görüntüsü (UI değişikliği varsa)
```

---

## Geliştirme Ortamı

Tüm kurulum adımları için [README.md](./README.md) dosyasına bak.

Sorular için proje tartışma kanalını kullan.
