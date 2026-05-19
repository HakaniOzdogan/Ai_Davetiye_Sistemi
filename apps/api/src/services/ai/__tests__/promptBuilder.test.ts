// TESTING.md §6 — AI Metin Modülü Testleri
import { describe, it, expect } from 'vitest'
import { buildSystemPrompt, buildUserPrompt, TEMPERATURE_BY_TONE } from '../promptBuilder.js'
import type { InvitationParams } from '../promptBuilder.js'

const baseParams: InvitationParams = {
  mode: 'SIFIRDAN',
  damat: 'Ahmet Yılmaz',
  gelin: 'Ayşe Kaya',
  damatAile: 'Mehmet ve Fatma Yılmaz',
  gelinAile: 'Ali ve Zeynep Kaya',
  nikah: { tarih: '15 Haziran 2025', saat: '14:00', mekan: 'Belediye Nikah Salonu' },
  dugun: { tarih: '15 Haziran 2025', saat: '19:00', mekan: 'Grand Hotel Antalya' },
  ton: 'resmi',
  dil: 'Turkce',
  dini: 'laik',
  adet: 2,
}

describe('buildSystemPrompt', () => {
  it('laik mod için standart sistem promptu döner', () => {
    const prompt = buildSystemPrompt(baseParams)
    expect(prompt).toContain('düğün davetiyesi metin yazarısın')
    expect(prompt).toContain('Türkçe')
    expect(prompt).not.toContain('İslami')
  })

  it('dini mod için dini sistem promptu döner', () => {
    const prompt = buildSystemPrompt({ ...baseParams, dini: 'dini' })
    expect(prompt).toContain('İslami gelenek')
    expect(prompt).toContain('Ayet meallerini tam ve doğru kullan')
  })
})

describe('buildUserPrompt', () => {
  it('SIFIRDAN modunda bilgileri içerir', () => {
    const prompt = buildUserPrompt(baseParams)
    expect(prompt).toContain('Ahmet Yılmaz')
    expect(prompt).toContain('Ayşe Kaya')
    expect(prompt).toContain('15 Haziran 2025')
    expect(prompt).toContain('Grand Hotel Antalya')
    expect(prompt).toContain('2 adet')
  })

  it('HAZIR_SABLON modunda şablon metnini içerir', () => {
    const prompt = buildUserPrompt({
      ...baseParams,
      mode: 'HAZIR_SABLON',
      sablon: 'Test şablon metni',
    })
    expect(prompt).toContain('Test şablon metni')
    expect(prompt).toContain('yer tutucuları')
  })

  it('dini modda ayet bilgisini içerir', () => {
    const prompt = buildUserPrompt({
      ...baseParams,
      dini: 'dini',
      verseId: 'rum-30-21',
    })
    expect(prompt).toContain('sevgi ve merhamet')
    expect(prompt).toContain('Rum Suresi')
  })

  it('KISITLAR bölümü tarih değiştirme uyarısı içerir', () => {
    const prompt = buildUserPrompt(baseParams)
    expect(prompt).toContain('değiştirme')
  })
})

describe('TEMPERATURE_BY_TONE', () => {
  it('resmi ton için düşük temperature kullanır', () => {
    expect(TEMPERATURE_BY_TONE['resmi']).toBeLessThan(TEMPERATURE_BY_TONE['siirsel'])
  })

  it('şiirsel ton için en yüksek temperature kullanır', () => {
    const values = Object.values(TEMPERATURE_BY_TONE)
    expect(TEMPERATURE_BY_TONE['siirsel']).toBe(Math.max(...values))
  })

  it('tüm tonlar 0-1 arasında', () => {
    for (const [, temp] of Object.entries(TEMPERATURE_BY_TONE)) {
      expect(temp).toBeGreaterThan(0)
      expect(temp).toBeLessThanOrEqual(1)
    }
  })
})
