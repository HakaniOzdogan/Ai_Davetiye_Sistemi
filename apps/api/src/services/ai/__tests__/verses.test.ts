// TESTING.md §6 — Ayet Seçimi Testleri
import { describe, it, expect } from 'vitest'
import { VERSES, getVersesByTone, getVerseById, DUAS } from '../verses.js'

describe('Ayet Kütüphanesi', () => {
  it('6 ayet içerir', () => {
    expect(VERSES).toHaveLength(6)
  })

  it('her ayette gerekli alanlar mevcut', () => {
    for (const verse of VERSES) {
      expect(verse.id).toBeTruthy()
      expect(verse.sure).toBeTruthy()
      expect(verse.ayetNo).toBeTruthy()
      expect(verse.meal).toBeTruthy()
      expect(verse.suitableTones.length).toBeGreaterThan(0)
    }
  })

  it('rum-30-21 ayeti resmi ve geleneksel ton için uygun', () => {
    const verse = getVerseById('rum-30-21')
    expect(verse).toBeDefined()
    expect(verse!.suitableTones).toContain('resmi')
    expect(verse!.suitableTones).toContain('geleneksel')
  })
})

describe('getVersesByTone', () => {
  it('resmi ton için en az 2 ayet döner', () => {
    const verses = getVersesByTone('resmi')
    expect(verses.length).toBeGreaterThanOrEqual(2)
  })

  it('bilinmeyen ton için boş dizi döner', () => {
    const verses = getVersesByTone('bilinmeyen')
    expect(verses).toHaveLength(0)
  })
})

describe('getVerseById', () => {
  it('geçerli ID ile ayet döner', () => {
    const verse = getVerseById('bakara-2-187')
    expect(verse).toBeDefined()
    expect(verse!.meal).toContain('elbise')
  })

  it('geçersiz ID ile undefined döner', () => {
    const verse = getVerseById('yok-9999')
    expect(verse).toBeUndefined()
  })
})

describe('DUAS', () => {
  it('3 dua şablonu içerir', () => {
    expect(Object.keys(DUAS)).toHaveLength(3)
    expect(DUAS.klasik).toBeTruthy()
    expect(DUAS.genisletilmis).toBeTruthy()
    expect(DUAS.salihat).toBeTruthy()
  })
})
