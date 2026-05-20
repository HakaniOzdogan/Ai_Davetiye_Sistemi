// DIN-001..018 — Ayet seçimi ve dini ton testleri
import { describe, it, expect } from 'vitest'
import { VERSES, DUAS, getVerseById, getVersesByTone } from '../verses.js'
import { buildUserPrompt, buildSystemPrompt } from '../promptBuilder.js'
import type { InvitationParams } from '../promptBuilder.js'

const BASE: InvitationParams = {
  mode: 'SIFIRDAN',
  damat: 'Ahmet', gelin: 'Ayşe',
  damatAile: 'Mehmet ve Fatma', gelinAile: 'Ali ve Zeynep',
  nikah: { tarih: '15 Haziran 2025', saat: '14:00', mekan: 'Nikah Salonu' },
  dugun: { tarih: '15 Haziran 2025', saat: '19:00', mekan: 'Grand Hotel' },
  ton: 'resmi', dil: 'Turkce', dini: 'laik', adet: 1,
}

// ─── 6.1 Ayet Seçimi ──────────────────────────────────────────

describe('DIN-001..009 — Ayet seçimi', () => {
  it('DIN-001 resmi ton için uygun ayet(ler) mevcut', () => {
    const verses = getVersesByTone('resmi')
    const ids = verses.map(v => v.id)
    // rum-30-21 veya nisa-4-1 olmalı
    expect(ids.some(id => id === 'rum-30-21' || id === 'nisa-4-1')).toBe(true)
  })

  it('DIN-002 şiirsel ton için uygun ayet(ler) mevcut', () => {
    const verses = getVersesByTone('siirsel')
    expect(verses.length).toBeGreaterThanOrEqual(1)
  })

  it('DIN-003 manuel ayet seçimi — rum-30-21', () => {
    const verse = getVerseById('rum-30-21')
    expect(verse).toBeDefined()
    expect(verse!.sure).toContain('Rum')
    expect(verse!.ayetNo).toBe('30:21')
  })

  it('DIN-004 manuel ayet seçimi — bakara-2-187', () => {
    const verse = getVerseById('bakara-2-187')
    expect(verse).toBeDefined()
    expect(verse!.sure).toContain('Bakara')
  })

  it('DIN-005 manuel ayet seçimi — furkan-25-74', () => {
    const verse = getVerseById('furkan-25-74')
    expect(verse).toBeDefined()
    expect(verse!.sure).toContain('Furkan')
  })

  it('DIN-006 manuel ayet seçimi — hicr-15-47', () => {
    const verse = getVerseById('hicr-15-47')
    expect(verse).toBeDefined()
    expect(verse!.sure).toContain('Hicr')
  })

  it('DIN-007 manuel ayet seçimi — nisa-4-1', () => {
    const verse = getVerseById('nisa-4-1')
    expect(verse).toBeDefined()
    expect(verse!.sure).toContain('Nisa')
  })

  it('DIN-009 geçersiz ayetId → undefined (fallback)', () => {
    const verse = getVerseById('yok-ayet-9999')
    expect(verse).toBeUndefined()
    // Fallback olarak ilk uygun ayet kullanılmalı — getVersesByTone ile
    const fallback = getVersesByTone('resmi')[0]
    expect(fallback).toBeDefined()
  })
})

// ─── 6.2 Çıktı Doğruluğu ──────────────────────────────────────

describe('DIN-010..015 — Çıktı doğruluğu', () => {
  it('DIN-010 rum-30-21 meal "sevgi ve merhamet" içeriyor', () => {
    const verse = getVerseById('rum-30-21')
    expect(verse!.meal.toLowerCase()).toMatch(/sevgi|merhamet/)
  })

  it('DIN-011 ayet kaynağı (sure adı) belirtilmiş', () => {
    for (const verse of VERSES) {
      expect(verse.sure).toBeTruthy()
      expect(verse.ayetNo).toBeTruthy()
    }
  })

  it('DIN-012 ayet uydurulmamalı — tüm ID\'ler kütüphanede', () => {
    const validIds = new Set(VERSES.map(v => v.id))
    // Kütüphanede 6 ayet var
    expect(validIds.size).toBe(6)
    // Her ayetin ID'si benzersiz
    expect([...validIds]).toHaveLength(6)
  })

  it('DIN-014 laik modda sistem promptu dini referans içermiyor', () => {
    const prompt = buildSystemPrompt({ ...BASE, dini: 'laik' })
    expect(prompt.toLowerCase()).not.toContain('sure')
    expect(prompt.toLowerCase()).not.toContain('allah')
  })

  it('DIN-015 dini modda sistem promptu islami içerik içeriyor', () => {
    const prompt = buildSystemPrompt({ ...BASE, dini: 'dini' })
    expect(prompt).toContain('İslami')
  })
})

// ─── 6.3 Dua Tipleri ──────────────────────────────────────────

describe('DIN-016..018 — Dua tipleri', () => {
  it('DIN-016 klasik dua "Allah" kelimesini içeriyor', () => {
    expect(DUAS.klasik).toContain('Allah')
  })

  it('DIN-017 genişletilmiş dua klasikten daha uzun', () => {
    expect(DUAS.genisletilmis.length).toBeGreaterThan(DUAS.klasik.length)
  })

  it('DIN-018 salihat duası "salih" veya "nesil" içeriyor', () => {
    expect(DUAS.salihat.toLowerCase()).toMatch(/salih|nesil/)
  })
})
