'use client'

import { useState, useRef, Suspense } from 'react'
import { useSession } from 'next-auth/react'
import { useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useToast } from '@/components/ui/Toast'

const MODES = [
  { value: 'SIFIRDAN', label: 'Sıfırdan Üretim', desc: 'Tüm bilgilerden özgün metin' },
  { value: 'HAZIR_SABLON', label: 'Hazır Şablon', desc: 'Yer tutucuları doldurur' },
  { value: 'KISISELLESTIME', label: 'Kişiselleştirme', desc: 'Şablonu tona göre dönüştürür' },
]
const TONS = [
  { value: 'resmi', label: 'Resmi' }, { value: 'samimi', label: 'Samimi' },
  { value: 'siirsel', label: 'Şiirsel' }, { value: 'geleneksel', label: 'Geleneksel' },
]
const AYETLER = [
  { id: 'rum-30-21', label: 'Rum 30:21', meal: '…aranıza sevgi ve merhamet koymuştur.' },
  { id: 'bakara-2-187', label: 'Bakara 2:187', meal: 'Eşleriniz sizin için bir elbise…' },
  { id: 'furkan-25-74', label: 'Furkan 25:74', meal: 'Rabbimiz, bize göz aydınlığı ver.' },
]

function GenerateContent() {
  const { data: session } = useSession()
  const token = (session?.user as { accessToken?: string })?.accessToken
  const params = useSearchParams()
  const { error: showError } = useToast()

  const [form, setForm] = useState({
    orderId: params.get('orderId') ?? '', mod: 'SIFIRDAN', ton: 'resmi', dil: 'Turkce', dini: 'laik',
    damat: '', gelin: '', damatAile: '', gelinAile: '',
    nikahTarih: '', nikahSaat: '', nikahMekan: '',
    dugunTarih: '', dugunSaat: '', dugunMekan: '',
    adet: '2', verseId: '',
  })
  const [streaming, setStreaming] = useState(false)
  const [output, setOutput] = useState('')
  const [aiTextId, setAiTextId] = useState<string | null>(null)
  const [rating, setRating] = useState(0)
  const abortRef = useRef<AbortController | null>(null)
  const upd = (f: string, v: string) => setForm(p => ({ ...p, [f]: v }))

  async function handleGenerate() {
    if (!form.damat || !form.gelin) return showError('Damat ve gelin adları zorunludur.')
    setStreaming(true); setOutput(''); setAiTextId(null); setRating(0)
    abortRef.current = new AbortController()
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1'}/generate/text`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          orderId: form.orderId || 'temp-order-id', mod: form.mod,
          damat: form.damat, gelin: form.gelin,
          damatAile: form.damatAile || `${form.damat} Ailesi`,
          gelinAile: form.gelinAile || `${form.gelin} Ailesi`,
          nikah: { tarih: form.nikahTarih, saat: form.nikahSaat, mekan: form.nikahMekan },
          dugun: { tarih: form.dugunTarih, saat: form.dugunSaat, mekan: form.dugunMekan },
          ton: form.ton, dil: form.dil, dini: form.dini, adet: parseInt(form.adet),
          verseId: form.dini === 'dini' && form.verseId ? form.verseId : undefined,
        }),
        signal: abortRef.current.signal,
      })
      const reader = res.body?.getReader()
      if (!reader) return
      const decoder = new TextDecoder()
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        const lines = decoder.decode(value, { stream: true }).split('\n').filter(l => l.startsWith('data: '))
        for (const line of lines) {
          try {
            const evt = JSON.parse(line.slice(6))
            if (evt.type === 'start') setAiTextId(evt.aiTextId)
            if (evt.type === 'token') setOutput(p => p + evt.content)
            if (evt.type === 'done') setOutput(evt.fullText)
            if (evt.type === 'error') showError(evt.message)
          } catch {}
        }
      }
    } catch (e: unknown) {
      if ((e as Error).name !== 'AbortError') showError('Bağlantı hatası oluştu.')
    } finally {
      setStreaming(false)
    }
  }

  async function handleRate(score: number) {
    if (!aiTextId || !token) return
    setRating(score)
    await fetch(`${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1'}/generate/text/${aiTextId}/rate`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ score }),
    })
  }

  return (
    <div className="p-6 lg:p-8 max-w-page mx-auto">
      <div className="mb-8">
        <h1 className="font-display text-h1 text-kahve-900">AI Metin Üretici</h1>
        <p className="text-body text-muted mt-1">Davetiye metni oluşturmak için bilgileri girin.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sol: Form */}
        <div className="space-y-5">
          {/* Mod */}
          <div className="card-standard">
            <h3 className="text-h4 text-primary mb-3">Üretim Modu</h3>
            <div className="space-y-2">
              {MODES.map(m => (
                <label key={m.value} className={['flex items-start gap-3 p-3 rounded-lg cursor-pointer border transition-all', form.mod === m.value ? 'border-gold-400 bg-gold-50' : 'border-bej-300 hover:border-gold-300'].join(' ')}>
                  <input type="radio" name="mod" value={m.value} checked={form.mod === m.value} onChange={e => upd('mod', e.target.value)} className="mt-0.5 accent-gold-500" />
                  <div><p className="text-body-sm font-medium text-primary">{m.label}</p><p className="text-caption text-muted">{m.desc}</p></div>
                </label>
              ))}
            </div>
          </div>

          {/* Kişiler */}
          <div className="card-standard space-y-4">
            <h3 className="text-h4 text-primary">Düğün Bilgileri</h3>
            <div className="grid grid-cols-2 gap-3">
              <Input label="Damat" placeholder="Ahmet" value={form.damat} onChange={e => upd('damat', e.target.value)} />
              <Input label="Gelin" placeholder="Ayşe" value={form.gelin} onChange={e => upd('gelin', e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Input label="Damat Ailesi" placeholder="Mehmet ve Fatma" value={form.damatAile} onChange={e => upd('damatAile', e.target.value)} />
              <Input label="Gelin Ailesi" placeholder="Ali ve Zeynep" value={form.gelinAile} onChange={e => upd('gelinAile', e.target.value)} />
            </div>
            <div className="border-t border-light pt-3">
              <p className="text-label text-muted uppercase tracking-wider mb-2">Nikah</p>
              <div className="grid grid-cols-3 gap-2">
                <Input label="Tarih" type="date" value={form.nikahTarih} onChange={e => upd('nikahTarih', e.target.value)} />
                <Input label="Saat" placeholder="14:00" value={form.nikahSaat} onChange={e => upd('nikahSaat', e.target.value)} />
                <Input label="Mekan" placeholder="Nikah Salonu" value={form.nikahMekan} onChange={e => upd('nikahMekan', e.target.value)} />
              </div>
              <p className="text-label text-muted uppercase tracking-wider mb-2 mt-3">Düğün</p>
              <div className="grid grid-cols-3 gap-2">
                <Input label="Tarih" type="date" value={form.dugunTarih} onChange={e => upd('dugunTarih', e.target.value)} />
                <Input label="Saat" placeholder="19:00" value={form.dugunSaat} onChange={e => upd('dugunSaat', e.target.value)} />
                <Input label="Mekan" placeholder="Grand Hotel" value={form.dugunMekan} onChange={e => upd('dugunMekan', e.target.value)} />
              </div>
            </div>
          </div>

          {/* Ton & Dini */}
          <div className="card-standard space-y-4">
            <h3 className="text-h4 text-primary">Ton & Dil</h3>
            <div className="grid grid-cols-2 gap-2">
              {TONS.map(t => (
                <label key={t.value} className={['flex items-center gap-2 p-2.5 rounded-md cursor-pointer border text-body-sm transition-all', form.ton === t.value ? 'border-gold-400 bg-gold-50 text-gold-700 font-medium' : 'border-bej-300 text-muted hover:border-gold-300'].join(' ')}>
                  <input type="radio" name="ton" value={t.value} checked={form.ton === t.value} onChange={e => upd('ton', e.target.value)} className="accent-gold-500" />
                  {t.label}
                </label>
              ))}
            </div>
            <div className="flex gap-3">
              <div className="flex-1">
                <p className="text-label text-muted uppercase tracking-wider mb-1.5">Dil</p>
                <select value={form.dil} onChange={e => upd('dil', e.target.value)} className="input-field">
                  <option value="Turkce">Türkçe</option>
                  <option value="Osmanlica">Osmanlıca</option>
                  <option value="Ingilizce">İngilizce</option>
                </select>
              </div>
              <div className="flex-1">
                <p className="text-label text-muted uppercase tracking-wider mb-1.5">Dini Tercih</p>
                <select value={form.dini} onChange={e => upd('dini', e.target.value)} className="input-field">
                  <option value="laik">Laik</option>
                  <option value="dini">Dini</option>
                </select>
              </div>
            </div>
            {form.dini === 'dini' && (
              <div>
                <p className="text-label text-muted uppercase tracking-wider mb-2">Ayet Seç</p>
                <div className="space-y-1.5">
                  {AYETLER.map(a => (
                    <label key={a.id} className={['flex items-start gap-2 p-2.5 rounded-md cursor-pointer border text-caption transition-all', form.verseId === a.id ? 'border-gold-400 bg-gold-50' : 'border-bej-300 hover:border-gold-300'].join(' ')}>
                      <input type="radio" name="verse" value={a.id} checked={form.verseId === a.id} onChange={e => upd('verseId', e.target.value)} className="accent-gold-500 mt-0.5" />
                      <span className="font-medium text-primary">{a.label}</span>
                      <span className="text-muted italic ml-1">"{a.meal}"</span>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <Button onClick={handleGenerate} loading={streaming} variant="primary" size="lg" className="flex-1">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 3L9.5 9.5L3 12l6.5 2.5L12 21l2.5-6.5L21 12l-6.5-2.5L12 3z"/></svg>
              {streaming ? 'Üretiliyor…' : 'Metin Üret'}
            </Button>
            {streaming && <Button onClick={() => abortRef.current?.abort()} variant="secondary" size="lg">Durdur</Button>}
          </div>
        </div>

        {/* Sağ: Önizleme */}
        <div className="sticky top-6 self-start">
          <div className="card-invite min-h-[400px] flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <p className="text-caption text-muted uppercase tracking-widest">Davetiye Önizleme</p>
              {output && (
                <button onClick={() => navigator.clipboard.writeText(output)} className="text-caption text-gold-600 hover:text-gold-500 flex items-center gap-1">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
                  Kopyala
                </button>
              )}
            </div>
            <div className="w-12 h-px bg-gold-300 mx-auto mb-5" />
            {output ? (
              <div className={['font-invite text-kahve-700 whitespace-pre-wrap flex-1', streaming ? 'typing-cursor' : ''].join(' ')}>{output}</div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center text-muted">
                <span className="text-gold-200 text-5xl font-serif mb-4">❧</span>
                <p className="text-body-sm">Formu doldurun ve "Metin Üret" butonuna basın.</p>
              </div>
            )}
            {output && !streaming && aiTextId && (
              <div className="mt-6 pt-4 border-t border-krem-300 text-center">
                <p className="text-caption text-muted mb-2">Bu metni değerlendirin</p>
                <div className="flex justify-center gap-2">
                  {[1,2,3,4,5].map(s => (
                    <button key={s} onClick={() => handleRate(s)} className={['text-xl transition-transform hover:scale-110', s <= rating ? 'text-gold-400' : 'text-bej-300'].join(' ')}>★</button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function GeneratePage() {
  return <Suspense><GenerateContent /></Suspense>
}
