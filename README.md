# Mini AI Hub

Next.js ve TypeScript ile adım adım geliştirdiğim kurumsal yapay zekâ asistanı projesi.

## Şu ana kadar yapılanlar
- Gemini API bağlantısı (`lib/llm.ts`)
- Model geçici hata verirse (429/503) yedek modele geçiş
- Gelen isteği doğrulayan chat API'si (`app/api/chat/route.ts`)
- Sohbet ekranı (`app/page.tsx`)
- Konuşma geçmişi (son 21 mesaj)
- Cevapların akarak gelmesi (streaming)
- Sohbetlerin veritabanına kaydedilmesi (SQLite)
- Eski sohbetleri listeleme ve kaldığı yerden devam etme
- RAG: şirket dokümanlarından kaynak göstererek cevap verme
- Takip sorularını tamamlama (query rewriting)
- Azure OpenAI ile cevap üretme, yoğunlukta Gemini'ye geçiş
- Agent döngüsü ve tool calling (kalan izin sorgulama)
- Onaylı izin talebi oluşturma (kurallar kodda doğrulanıyor)
- Aynı izin agent'ının LangGraph ile kurulmuş örneği (`ornekler/langgraph-izin.ts`)
- Kullanıcı girişi (JWT, httpOnly çerez, hash'lenmiş parola)
- Sohbetlere sahiplik kontrolü (IDOR koruması)
- GitHub Actions ile otomatik kontrol (lint, test, build)
- Sohbet silme ve yenilenmiş arayüz
**Canlı demo:** https://mini-ai-hub-yusuf-axdtf2hecvebarbh.swedencentral-01.azurewebsites.net

Şirket içi bir uygulama senaryosu olduğu için kayıt ekranı yoktur. Deneme hesabı istek üzerine paylaşılır.
## Kurulum
```bash
npm install
npm run dev
```
Ana klasörde `.env.local` dosyası oluşturup içine `GEMINI_API_KEY=...` yazın.

## Teknolojiler
Next.js, TypeScript, Tailwind CSS, Google Gemini API