// Kurikulum AI Engineer bagian 3: Fase 7-10 (RAG, AI Agents,
// Produksi dan MLOps, Capstone dan Interview).
// LLM disimulasikan lokal dengan MockLLM berbentuk klien API sungguhan
// dan jawaban canned yang deterministik: tanpa API key, tanpa biaya.
// File ini tidak memuat solusi latihan; solusi hanya ada di
// tests/ai-solutions-3.ts untuk harness pengujian.

import type { AiPhase } from "./curriculum-ai";

export const AI_PHASES_3: AiPhase[] = [
  {
    id: "ai-fase-7",
    phaseLabel: "Fase 7",
    title: "RAG: Retrieval-Augmented Generation",
    goal: "Membangun pipeline RAG sederhana dari nol: chunking dokumen, retrieval berdasarkan relevansi, lalu menjawab pertanyaan hanya dari konteks dengan sitasi sumber.",
    lessons: [
      {
        id: "ai7-l1",
        title: "Chunking Dokumen",
        minutes: 20,
        body: [
          "RAG (Retrieval-Augmented Generation) membuat LLM menjawab dari dokumenmu sendiri, bukan dari ingatannya. Langkah pertama: dokumen panjang dipecah jadi potongan kecil bernama chunk, karena yang dikirim ke LLM nanti hanya potongan yang relevan, bukan seluruh dokumen. Chunk yang terlalu besar membuat konteks boros dan berisik; terlalu kecil membuat makna terpotong.",
          "Dua parameter yang selalu kamu atur: ukuran chunk (misalnya maksimal 10 kata di latihan ini, di dunia nyata sering 300-800 token) dan overlap, yaitu jumlah kata yang diulang di awal chunk berikutnya. Overlap menjaga kalimat yang terpotong di batas chunk tetap utuh di salah satu chunk. Di produksi, chunking biasanya menghormati batas paragraf dan kalimat, tapi prinsip geser jendelanya sama seperti latihan ini.",
        ],
        example: {
          title: "Chunking kata dengan overlap",
          code: `teks = "satu dua tiga empat lima enam tujuh delapan"
kata = teks.split()
maks = 3
overlap = 1
langkah = maks - overlap

chunks = []
mulai = 0
while mulai < len(kata):
    potongan = kata[mulai:mulai + maks]
    chunks.append(" ".join(potongan))
    if mulai + maks >= len(kata):
        break
    mulai = mulai + langkah

for i in range(len(chunks)):
    print("chunk", i + 1, ":", chunks[i])
`,
        },
        exercise: {
          id: "ai7-l1",
          title: "Pecah teks toko kopi jadi chunk",
          minutes: 15,
          instruction: [
            "Lengkapi TODO: geser posisi mulai sejauh maks_kata - overlap setiap putaran.",
            "Loop berhenti sendiri saat chunk sudah mencapai akhir teks. Output harus menampilkan jumlah chunk dan chunk pertama persis seperti hasil algoritma itu.",
          ],
          starterCode: `# Pecah teks jadi chunk maksimal 10 kata, overlap 3 kata.
teks = "Toko Kopi Senja menjual biji kopi arabika dari Gayo dan Toraja. Pengiriman dilakukan setiap hari Senin sampai Jumat. Pelanggan dapat memesan melalui WhatsApp dan membayar dengan transfer bank atau dompet digital."
maks_kata = 10
overlap = 3

kata = teks.split()
chunks = []
mulai = 0
while mulai < len(kata):
    potongan = kata[mulai:mulai + maks_kata]
    chunks.append(" ".join(potongan))
    if mulai + maks_kata >= len(kata):
        break
    # TODO: geser posisi mulai sejauh maks_kata - overlap
    mulai = mulai + ______

print("Jumlah chunk:", len(chunks))
print("Chunk pertama:", chunks[0])
`,
          hints: [
            "Langkah geser = ukuran chunk dikurangi overlap, supaya 3 kata terakhir chunk ini jadi awal chunk berikutnya.",
            "Dengan maks 10 dan overlap 3, posisi mulai bergerak 0, 7, 14, 21.",
            "Tulis mulai = mulai + (maks_kata - overlap).",
          ],
          checks: [
            {
              label: "Jumlah chunk benar",
              expectOutput: "Jumlah chunk: 4",
            },
            {
              label: "Chunk pertama persis 10 kata pertama",
              expectOutput: "Chunk pertama: Toko Kopi Senja menjual biji kopi arabika dari Gayo dan",
            },
          ],
        },
        explain: [
          "Kenapa dokumen harus di-chunk sebelum masuk RAG, tidak dikirim utuh ke LLM?",
          "Apa fungsi overlap, dan apa risikonya kalau overlap terlalu besar?",
          "Kalau chunk terlalu kecil, masalah apa yang muncul saat menjawab pertanyaan?",
        ],
      },
      {
        id: "ai7-l2",
        title: "Retrieval: Skor Relevansi",
        minutes: 20,
        body: [
          "Retrieval adalah tahap memilih chunk mana yang paling relevan dengan pertanyaan user. Di sistem sungguhan, relevansi dihitung dari kemiripan embedding (vektor makna) yang disimpan di vector database. Di latihan ini kita pakai versi paling sederhana yang transparan: skor = jumlah kata query yang muncul di dokumen. Prinsipnya sama, hanya cara mengukur kemiripannya yang berbeda.",
          "Hasil retrieval hampir selalu diambil top-k, misalnya 2 atau 3 chunk teratas, bukan cuma satu. Alasannya: jawaban sering tersebar di beberapa potongan, dan skor tertinggi belum tentu satu-satunya yang benar. Perhatikan juga kasus seri: urutan asli dokumen jadi penentu, supaya hasilmu deterministik dan bisa diuji.",
        ],
        example: {
          title: "Skor overlap kata query vs dokumen",
          code: `dokumen = [
    {"id": "doc1", "teks": "kopi arabika gayo rasanya cokelat"},
    {"id": "doc2", "teks": "pengiriman dilakukan setiap hari kerja"},
    {"id": "doc3", "teks": "harga kopi robusta lebih murah"},
]
query = "harga kopi robusta"

for doc in dokumen:
    skor = 0
    for kata in set(query.split()):
        if kata in doc["teks"].split():
            skor = skor + 1
    print(doc["id"], "skor", skor)
`,
        },
        exercise: {
          id: "ai7-l2",
          title: "Ambil top-2 dokumen paling relevan",
          minutes: 15,
          instruction: [
            "Lengkapi TODO: tambah skor kalau kata query ada di teks dokumen.",
            "Cetak 2 dokumen teratas beserta skornya, lalu baris Top-2. Kalau skor seri, dokumen yang muncul lebih dulu di daftar menang.",
          ],
          starterCode: `# Skor tiap dokumen dari jumlah kata query yang muncul di dokumen.
# Ambil 2 dokumen skor tertinggi; kalau seri, urutan asli dokumen menang.
dokumen = [
    {"id": "doc1", "teks": "kopi arabika gayo memiliki rasa cokelat dan gula aren"},
    {"id": "doc2", "teks": "pengiriman kopi dilakukan setiap hari kerja dengan kurir kilat"},
    {"id": "doc3", "teks": "harga biji kopi robusta lampung lebih murah untuk espresso"},
    {"id": "doc4", "teks": "cara menyeduh kopi tubruk dengan air panas sembilan puluh derajat"},
]
query = "harga kopi robusta untuk espresso"

skor = {}
for doc in dokumen:
    hitung = 0
    for kata in set(query.split()):
        # TODO: tambah hitung kalau kata ada di teks dokumen
        if ______:
            hitung = hitung + 1
    skor[doc["id"]] = hitung

terurut = sorted(dokumen, key=lambda d: -skor[d["id"]])
top2 = terurut[:2]
for doc in top2:
    print(doc["id"] + ":", skor[doc["id"]])
print("Top-2:", top2[0]["id"] + ",", top2[1]["id"])
`,
          hints: [
            "Cek keanggotaan kata di daftar kata dokumen: kata in doc[\"teks\"].split().",
            "doc3 mengandung semua 5 kata query, jadi skornya 5 dan pasti peringkat pertama.",
            "sorted dengan key negatif menjaga urutan asli untuk skor yang seri (sort Python stabil).",
          ],
          checks: [
            {
              label: "Dokumen teratas dan skornya",
              expectOutput: "doc3: 5",
            },
            {
              label: "Peringkat kedua dari seri skor 1",
              expectOutput: "doc1: 1",
            },
            {
              label: "Baris Top-2 berurutan",
              expectOutput: "Top-2: doc3, doc1",
            },
          ],
        },
        explain: [
          "Apa beda skor overlap kata di latihan ini dengan kemiripan embedding di RAG sungguhan?",
          "Kenapa retrieval mengambil top-k, bukan hanya 1 dokumen terbaik?",
          "Kata query apa yang tidak tertangkap skor overlap, misalnya sinonim? Beri contoh.",
        ],
      },
      {
        id: "ai7-l3",
        title: "Pipeline RAG: Jawab dari Konteks",
        minutes: 25,
        body: [
          "Sekarang tiga tahap digabung jadi pipeline RAG utuh: pertanyaan masuk, retrieval memilih dokumen terbaik, dokumen itu disisipkan ke prompt sebagai konteks, lalu LLM menjawab hanya berdasarkan konteks tersebut. Instruksi 'jawab hanya berdasarkan konteks' adalah kunci anti-hallucination di RAG: kalau konteks tidak memuat jawabannya, model harus mengaku tidak tahu, bukan mengarang.",
          "Di latihan ini LLM-nya MockLLM: kelas lokal berbentuk klien API sungguhan (method chat menerima messages, mengembalikan choices berisi message content), tapi jawabannya canned dan deterministik. Bentuk panggilannya sengaja sama seperti API asli supaya nanti kamu tinggal mengganti isi method-nya dengan panggilan HTTP sungguhan. Terakhir, jawaban selalu disertai sitasi [sumber: docX] supaya user bisa memeriksa dari mana jawaban berasal.",
        ],
        example: {
          title: "Memanggil MockLLM seperti API asli",
          code: `class MockLLM:
    # Simulasi API LLM: bentuk panggilannya sama seperti API asli,
    # tapi jawabannya canned (deterministik) dan hanya dari konteks.
    def chat(self, messages):
        prompt = messages[0]["content"].lower()
        if "gayo" in prompt and "aceh" in prompt:
            jawaban = "Biji kopi arabika Gayo berasal dari Aceh dan rasanya cokelat."
        else:
            jawaban = "Saya tidak tahu berdasarkan konteks yang diberikan."
        return {"choices": [{"message": {"content": jawaban}}]}

llm = MockLLM()
respons = llm.chat([{"role": "user", "content": "Konteks: kopi Gayo dari Aceh. Pertanyaan: dari mana kopi Gayo?"}])
print(respons["choices"][0]["message"]["content"])
`,
        },
        exercise: {
          id: "ai7-l3",
          title: "Jawab pertanyaan dari dokumen terpilih",
          minutes: 20,
          instruction: [
            "Skor tiap dokumen sudah dihitung. Lengkapi TODO: pilih dokumen berskor tertinggi sebagai konteks.",
            "Prompt dibangun dari konteks itu, dikirim ke MockLLM, dan jawaban dicetak beserta sitasi sumbernya.",
          ],
          starterCode: `class MockLLM:
    # Simulasi API LLM: bentuk panggilannya sama seperti API asli,
    # tapi jawabannya canned (deterministik) dan hanya dari konteks.
    def chat(self, messages):
        prompt = messages[0]["content"].lower()
        if "gayo" in prompt and "aceh" in prompt:
            jawaban = "Biji kopi arabika Gayo berasal dari Aceh dan rasanya cokelat."
        else:
            jawaban = "Saya tidak tahu berdasarkan konteks yang diberikan."
        return {"choices": [{"message": {"content": jawaban}}]}

dokumen = [
    {"id": "doc1", "teks": "pengiriman kopi dilakukan setiap hari kerja dengan kurir kilat"},
    {"id": "doc2", "teks": "biji kopi arabika gayo berasal dari aceh rasanya cokelat dan gula aren"},
    {"id": "doc3", "teks": "harga biji kopi robusta lampung lebih murah untuk espresso"},
]
pertanyaan = "Dari mana asal biji kopi arabika Gayo?"

kata_query = pertanyaan.lower().strip("?").split()
skor = {}
for doc in dokumen:
    hitung = 0
    for kata in set(kata_query):
        if kata in doc["teks"].split():
            hitung = hitung + 1
    skor[doc["id"]] = hitung

# TODO: pilih dokumen dengan skor tertinggi
terbaik = ______
prompt = "Konteks: " + terbaik["teks"] + "\\nPertanyaan: " + pertanyaan + "\\nJawab hanya berdasarkan konteks."

llm = MockLLM()
respons = llm.chat([{"role": "user", "content": prompt}])
jawaban = respons["choices"][0]["message"]["content"]
print(jawaban + " [sumber: " + terbaik["id"] + "]")
`,
          hints: [
            "max() bisa menerima key: max(dokumen, key=lambda d: skor[d[\"id\"]]).",
            "Pertanyaan menyebut biji, kopi, arabika, gayo: dokumen mana yang mengandung keempatnya?",
            "Dokumen terpilih harus doc2, sehingga sitasi yang tercetak [sumber: doc2].",
          ],
          checks: [
            {
              label: "Jawaban berasal dari konteks doc2",
              expectOutput: "Biji kopi arabika Gayo berasal dari Aceh dan rasanya cokelat.",
            },
            {
              label: "Sitasi sumber tercetak",
              expectOutput: "[sumber: doc2]",
            },
          ],
        },
        explain: [
          "Jelaskan alur pipeline RAG dari pertanyaan user sampai jawaban bersitasi.",
          "Kenapa prompt harus memerintahkan model menjawab hanya dari konteks?",
          "Apa yang harus terjadi kalau tidak ada dokumen yang relevan dengan pertanyaan?",
        ],
      },
    ],
  },
  {
    id: "ai-fase-8",
    phaseLabel: "Fase 8",
    title: "AI Agents",
    goal: "Membangun agent sederhana: LLM yang bisa memanggil tool, berjalan dalam loop dengan memori, dan dijaga guardrail plus retry agar outputnya bisa dipercaya.",
    lessons: [
      {
        id: "ai8-l1",
        title: "Tool Calling",
        minutes: 20,
        body: [
          "LLM sendiri tidak bisa menghitung dengan andal, tidak tahu data terbaru, dan tidak bisa menjalankan kode. Tool calling menyelesaikan itu: kamu mendaftarkan fungsi Python biasa sebagai tool, LLM memilih tool mana yang dipanggil beserta argumennya, kodemu yang mengeksekusi, lalu hasilnya dikembalikan ke LLM. Di API sungguhan pilihan itu datang sebagai data terstruktur; di latihan ini mock mengeluarkannya sebagai teks 'TOOL: nama argumen' supaya kamu melihat proses parse-nya secara eksplisit.",
          "Pola pentingnya: tools disimpan dalam dict nama ke fungsi, sehingga menambah tool baru cukup mendaftarkan satu entri, tanpa mengubah kode eksekusi. Ini fondasi yang sama dengan agent WhatsApp berbasis n8n yang pernah kamu buat: model memutuskan, sistem yang bertindak.",
        ],
        example: {
          title: "Dict tools: nama ke fungsi",
          code: `def sapa(nama):
    return "Halo, " + nama + "!"

def kali(a, b):
    return a * b

tools = {"sapa": sapa, "kali": kali}
print(tools["sapa"]("Ahmad"))
print(tools["kali"](6, 7))
`,
        },
        exercise: {
          id: "ai8-l1",
          title: "Parse dan eksekusi instruksi tool",
          minutes: 15,
          instruction: [
            "Dua instruksi mock diberikan dalam format 'TOOL: nama argumen'. Lengkapi TODO untuk mengambil nama tool-nya.",
            "Argumen adalah sisa teks setelah nama tool. Eksekusi lewat dict tools dan cetak hasilnya.",
          ],
          starterCode: `# MockLLM mengeluarkan instruksi tool dalam format teks.
# Tugasmu: parse instruksi itu, lalu eksekusi tool yang sesuai.
def hitung(ekspresi):
    bagian = ekspresi.split("*")
    return int(bagian[0]) * int(bagian[1])

def cari_kota(nama):
    data = {
        "jakarta": "Jakarta adalah ibu kota Indonesia.",
        "bandung": "Bandung adalah ibu kota Jawa Barat.",
        "tangerang": "Tangerang adalah kota di provinsi Banten.",
    }
    return data.get(nama, "Kota tidak ditemukan.")

tools = {"hitung": hitung, "cari_kota": cari_kota}
instruksi_list = ["TOOL: hitung 12*8", "TOOL: cari_kota bandung"]

for instruksi in instruksi_list:
    bagian = instruksi.split(" ")
    # TODO: ambil nama tool dari bagian, sisanya adalah argumen
    nama_tool = ______
    argumen = " ".join(bagian[2:])
    hasil = tools[nama_tool](argumen)
    print("Hasil " + nama_tool + ":", hasil)
`,
          hints: [
            "instruksi.split(\" \") menghasilkan ['TOOL:', 'hitung', '12*8'] untuk instruksi pertama.",
            "Nama tool ada di indeks 1, argumen mulai indeks 2.",
            "tools[nama_tool](argumen) memanggil fungsi yang terdaftar dengan nama itu.",
          ],
          checks: [
            {
              label: "Tool hitung dieksekusi",
              expectOutput: "Hasil hitung: 96",
            },
            {
              label: "Tool cari_kota dieksekusi",
              expectOutput: "Hasil cari_kota: Bandung adalah ibu kota Jawa Barat.",
            },
          ],
        },
        explain: [
          "Kenapa LLM perlu tool untuk hitungan dan data terbaru, tidak menjawab sendiri?",
          "Apa keuntungan menyimpan tools dalam dict dibanding rantai if-elif panjang?",
          "Di API LLM sungguhan, dalam bentuk apa pilihan tool dikembalikan ke kodemu?",
        ],
      },
      {
        id: "ai8-l2",
        title: "Agent Loop dan Memori",
        minutes: 25,
        body: [
          "Agent adalah LLM yang berjalan dalam loop: amati keadaan, pilih aksi berikutnya, eksekusi, simpan hasilnya ke memori, ulangi sampai tugas selesai. Memori di sini sederhana, yaitu list berisi aksi-aksi yang sudah diambil, dan list itu diteruskan ke pemanggilan berikutnya supaya agent tidak mengulang langkah yang sama. Di sistem sungguhan memori ini berupa riwayat pesan yang dikirim ulang ke model setiap putaran.",
          "Dua pengaman wajib ada di setiap agent loop. Pertama, batas langkah maksimum (di sini 5), supaya agent yang bingung tidak berputar selamanya membakar biaya API. Kedua, sinyal berhenti yang jelas, di sini aksi berawalan SELESAI yang sekaligus membawa jawaban akhir. Tanpa keduanya, agent produksi bisa menggantung atau menghabiskan kuota dalam semalam.",
        ],
        example: {
          title: "Loop aksi dengan sinyal SELESAI",
          code: `aksi_list = ["cek stok", "cek harga", "SELESAI: stok tersedia"]
for aksi in aksi_list:
    print("aksi:", aksi)
    if aksi.startswith("SELESAI"):
        print("berhenti, jawaban:", aksi.replace("SELESAI: ", ""))
        break
`,
        },
        exercise: {
          id: "ai8-l2",
          title: "Jalankan agent sampai SELESAI",
          minutes: 20,
          instruction: [
            "MockAgent mengeluarkan aksi satu per satu. Lengkapi TODO: simpan tiap aksi ke memori dan berhenti saat aksi diawali SELESAI.",
            "Jawaban akhir adalah teks setelah 'SELESAI: '. Cetak jumlah langkah, isi memori, dan jawaban akhir.",
          ],
          starterCode: `# Agent berjalan dalam loop: minta aksi berikutnya, simpan ke memori,
# berhenti saat aksi diawali SELESAI. Maksimal 5 langkah.
class MockAgent:
    def __init__(self):
        self.rencana = ["cari harga kopi", "hitung total", "SELESAI: Total harga 3 bungkus kopi adalah Rp135000."]
        self.indeks = 0

    def next_action(self, memori):
        aksi = self.rencana[self.indeks]
        self.indeks = self.indeks + 1
        return aksi

agent = MockAgent()
memori = []
jawaban_akhir = ""

for langkah in range(5):
    aksi = agent.next_action(memori)
    # TODO: simpan aksi ke memori, lalu cek apakah ini aksi SELESAI
    ______

print("Langkah:", len(memori))
print("Memori:", " | ".join(memori))
print("Jawaban akhir:", jawaban_akhir)
`,
          hints: [
            "Setiap aksi, termasuk yang terakhir, harus masuk memori sebelum loop berhenti.",
            "aksi.startswith(\"SELESAI\") mengecek sinyal berhenti; aksi.replace(\"SELESAI: \", \"\") mengambil jawaban akhirnya.",
            "Setelah menyimpan dan mengecek, gunakan break agar loop tidak meminta aksi keempat.",
          ],
          checks: [
            {
              label: "Agent berhenti di langkah ketiga",
              expectOutput: "Langkah: 3",
            },
            {
              label: "Memori berisi semua aksi berurutan",
              expectOutput: "Memori: cari harga kopi | hitung total | SELESAI: Total harga 3 bungkus kopi adalah Rp135000.",
            },
            {
              label: "Jawaban akhir tanpa awalan SELESAI",
              expectOutput: "Jawaban akhir: Total harga 3 bungkus kopi adalah Rp135000.",
            },
          ],
        },
        explain: [
          "Jelaskan siklus agent: amati, pilih aksi, eksekusi, simpan memori, ulangi.",
          "Kenapa agent loop wajib punya batas langkah maksimum?",
          "Apa beda memori list di latihan ini dengan riwayat pesan di agent sungguhan?",
        ],
      },
      {
        id: "ai8-l3",
        title: "Guardrail dan Retry",
        minutes: 20,
        body: [
          "Output LLM tidak pernah boleh langsung dipercaya. Guardrail adalah pemeriksaan otomatis sebelum output dipakai: apakah mengandung kata wajib, apakah panjangnya masuk akal, apakah formatnya sesuai. Kalau pemeriksaan gagal, pola standarnya adalah retry: panggil lagi modelnya, idealnya dengan umpan balik tentang apa yang salah, sampai lolos atau batas percobaan habis.",
          "Di latihan ini MockLLM bersifat stateful: panggilan pertama menghasilkan jawaban asal-asalan yang gagal guardrail, panggilan kedua menghasilkan jawaban yang benar. Ini meniru perilaku model sungguhan yang kadang menjawab terlalu pendek atau melenceng dari instruksi. Perhatikan batas retry-nya tetap ada (maksimal 3): guardrail tanpa batas retry sama berbahayanya dengan agent loop tanpa batas langkah.",
        ],
        example: {
          title: "Fungsi validasi output sederhana",
          code: `def valid(output):
    return "kopi" in output.lower() and len(output) >= 20

print(valid("Kopi enak."))
print(valid("Biji kopi arabika Gayo rasanya cokelat."))
`,
        },
        exercise: {
          id: "ai8-l3",
          title: "Validasi output dan retry sampai lolos",
          minutes: 15,
          instruction: [
            "Lengkapi fungsi valid(): True hanya kalau output mengandung kata Gayo dan panjangnya minimal 30 karakter.",
            "Loop retry sudah disediakan. Cetak jumlah percobaan dan output yang akhirnya valid.",
          ],
          starterCode: `# Guardrail: output harus menyebut Gayo dan minimal 30 karakter.
# MockLLM gagal di percobaan pertama, berhasil di percobaan kedua.
class MockLLM:
    def __init__(self):
        self.panggilan = 0

    def generate(self, prompt):
        self.panggilan = self.panggilan + 1
        if self.panggilan == 1:
            return "Kopi enak."
        return "Biji kopi arabika Gayo memiliki rasa cokelat dan gula aren."

def valid(output):
    # TODO: True hanya kalau output mengandung kata Gayo dan panjangnya >= 30
    return ______

llm = MockLLM()
percobaan = 0
output = ""
for i in range(3):
    percobaan = percobaan + 1
    output = llm.generate("Jelaskan kopi Gayo")
    if valid(output):
        break

print("Percobaan:", percobaan)
print("Output valid:", output)
`,
          hints: [
            "Gabungkan dua syarat dengan and: \"Gayo\" in output and len(output) >= 30.",
            "Output pertama 'Kopi enak.' gagal kedua syarat, jadi loop lanjut ke percobaan kedua.",
            "Percobaan yang benar adalah 2, bukan 1 dan bukan 3.",
          ],
          checks: [
            {
              label: "Retry terjadi tepat satu kali",
              expectOutput: "Percobaan: 2",
            },
            {
              label: "Output akhir lolos guardrail",
              expectOutput: "Output valid: Biji kopi arabika Gayo memiliki rasa cokelat dan gula aren.",
            },
          ],
        },
        explain: [
          "Sebutkan tiga jenis guardrail yang bisa dipasang pada output LLM.",
          "Kenapa retry harus dibatasi, dan apa yang dilakukan sistem setelah batasnya habis?",
          "Bagaimana umpan balik kesalahan bisa membuat retry berikutnya lebih mungkin berhasil?",
        ],
      },
    ],
  },
  {
    id: "ai-fase-9",
    phaseLabel: "Fase 9",
    title: "Produksi dan MLOps",
    goal: "Menyiapkan fitur AI untuk dipakai orang sungguhan: handler API yang memvalidasi input, caching dan rate limit untuk mengendalikan biaya, serta logging dan metrik untuk memantau kesehatan layanan.",
    lessons: [
      {
        id: "ai9-l1",
        title: "API Handler untuk Model",
        minutes: 20,
        body: [
          "Fitur AI di produksi hampir selalu dibungkus API: frontend atau WhatsApp bot mengirim payload, handler memvalidasi, memanggil model, lalu mengembalikan respons terstruktur. Bentuk respons yang konsisten, misalnya selalu ada status dan salah satu dari data atau error, membuat sisi pemanggil gampang menangani semua kemungkinan. Ini pola yang sama dengan endpoint Laravel atau Express yang sudah kamu kenal, hanya isi handlernya yang memanggil LLM.",
          "Validasi di pintu masuk itu wajib, bukan hiasan. Prompt kosong yang lolos ke API LLM tetap membakar biaya dan menghasilkan jawaban sampah. Tolak lebih awal dengan status 400 dan pesan error yang jelas, sebelum satu token pun dibayar. Perhatikan juga prompt berisi spasi saja: secara teknis tidak kosong, tapi tetap tidak berguna, jadi strip dulu sebelum memeriksa.",
        ],
        example: {
          title: "Handler dengan validasi dan status",
          code: `def handle_sapa(payload):
    if "nama" not in payload:
        return {"status": 400, "error": "nama wajib diisi"}
    return {"status": 200, "data": "Halo, " + payload["nama"]}

print(handle_sapa({"nama": "Ahmad"})["status"])
print(handle_sapa({})["error"])
`,
        },
        exercise: {
          id: "ai9-l1",
          title: "Validasi payload sebelum memanggil model",
          minutes: 15,
          instruction: [
            "Lengkapi TODO: tolak request kalau prompt tidak ada di payload atau kosong setelah di-strip.",
            "Request valid mengembalikan status 200 beserta jawaban; yang tidak valid status 400 beserta error.",
          ],
          starterCode: `# Handler API: terima payload dict, kembalikan dict status/data/error.
# Prompt kosong atau tidak ada harus ditolak dengan status 400.
def handle_request(payload):
    # TODO: tolak kalau prompt tidak ada atau hanya berisi spasi/kosong
    if ______:
        return {"status": 400, "error": "prompt wajib diisi"}
    return {"status": 200, "data": {"jawaban": "Jawaban untuk: " + payload["prompt"]}}

r1 = handle_request({"prompt": "kopi gayo"})
print("Status valid:", r1["status"])
print("Jawaban:", r1["data"]["jawaban"])

r2 = handle_request({})
print("Status tanpa prompt:", r2["status"])
print("Error:", r2["error"])

r3 = handle_request({"prompt": "   "})
print("Status prompt kosong:", r3["status"])
`,
          hints: [
            "Dua syarat digabung or: \"prompt\" not in payload or payload[\"prompt\"].strip() == \"\".",
            "Urutan penting: cek keberadaan prompt dulu, baru akses isinya, supaya tidak KeyError.",
            "Prompt berisi tiga spasi harus ikut tertolak, itu gunanya strip().",
          ],
          checks: [
            {
              label: "Request valid diterima",
              expectOutput: "Status valid: 200",
            },
            {
              label: "Jawaban terbentuk dari prompt",
              expectOutput: "Jawaban: Jawaban untuk: kopi gayo",
            },
            {
              label: "Request tanpa prompt ditolak",
              expectOutput: "Status tanpa prompt: 400",
            },
          ],
        },
        explain: [
          "Kenapa validasi harus dilakukan sebelum memanggil API LLM, bukan sesudahnya?",
          "Apa keuntungan bentuk respons yang selalu konsisten berisi status dan data atau error?",
          "Selain prompt kosong, validasi apa lagi yang masuk akal di handler AI?",
        ],
      },
      {
        id: "ai9-l2",
        title: "Caching dan Rate Limit",
        minutes: 20,
        body: [
          "Dua pengendali biaya terpenting di layanan AI adalah caching dan rate limit. Caching menyimpan jawaban untuk prompt yang pernah ditanyakan, sehingga pertanyaan berulang tidak membayar panggilan LLM lagi. Ini sangat efektif untuk chatbot layanan pelanggan, karena pertanyaan yang sama, misalnya harga dan jam buka, ditanyakan ratusan kali. Cache di latihan ini berupa dict prompt ke jawaban; di produksi biasanya Redis dengan masa kedaluwarsa.",
          "Rate limit membatasi jumlah panggilan per user dalam periode tertentu. Tanpa itu, satu user iseng atau satu bug loop di klien bisa menghabiskan kuota API sebulan dalam semalam. Di latihan ini setiap panggilan dihitung ke batas user, maksimal 3, baru setelah lolos cache diperiksa. Urutan ini pilihan desain: kamu bisa berargumen cache hit seharusnya tidak dihitung, dan itu bahan diskusi yang bagus, yang penting aturannya jelas dan konsisten.",
        ],
        example: {
          title: "Cache dict untuk prompt berulang",
          code: `cache = {}
def jawab(prompt):
    if prompt in cache:
        print("dari cache:", prompt)
        return cache[prompt]
    hasil = "Jawaban: " + prompt
    cache[prompt] = hasil
    print("panggil LLM:", prompt)
    return hasil

jawab("harga kopi")
jawab("harga kopi")
jawab("jam buka")
`,
        },
        exercise: {
          id: "ai9-l2",
          title: "Simulasi cache dan rate limit",
          minutes: 20,
          instruction: [
            "Enam panggilan disimulasikan dari dua user. Lengkapi TODO: hitung panggilan per user, blokir yang melebihi 3, lalu periksa cache sebelum memanggil LLM.",
            "Cetak jumlah cache hit, panggilan LLM sungguhan, dan panggilan yang diblokir.",
          ],
          starterCode: `# Simulasi layanan: cache untuk prompt berulang + rate limit per user.
# Aturan: setiap panggilan dihitung ke rate limit (maks 3 per user).
# Kalau lolos dan prompt ada di cache, pakai cache. Kalau tidak, panggil LLM.
def panggil_llm(prompt):
    return "Jawaban: " + prompt

panggilan = [
    ("ahmad", "harga kopi"),
    ("ahmad", "harga kopi"),
    ("budi", "harga kopi"),
    ("ahmad", "jam buka"),
    ("ahmad", "alamat toko"),
    ("ahmad", "menu"),
]

cache = {}
hitungan_user = {}
cache_hit = 0
panggilan_llm = 0
diblokir = 0

for user, prompt in panggilan:
    # TODO: terapkan rate limit, lalu cache, lalu panggilan LLM
    ______

print("Cache hit:", cache_hit)
print("Panggilan LLM:", panggilan_llm)
print("Diblokir:", diblokir)
`,
          hints: [
            "hitungan_user.get(user, 0) + 1 menaikkan hitungan user itu; kalau hasilnya di atas 3, panggilan diblokir.",
            "Prompt 'harga kopi' ditanyakan tiga kali tapi hanya panggilan pertama yang membayar LLM.",
            "Ahmad memanggil 5 kali dengan batas 3, jadi 2 panggilan terakhirnya diblokir.",
          ],
          checks: [
            {
              label: "Dua jawaban diambil dari cache",
              expectOutput: "Cache hit: 2",
            },
            {
              label: "Hanya dua panggilan LLM sungguhan",
              expectOutput: "Panggilan LLM: 2",
            },
            {
              label: "Dua panggilan melewati rate limit",
              expectOutput: "Diblokir: 2",
            },
          ],
        },
        explain: [
          "Pertanyaan seperti apa yang paling menguntungkan untuk di-cache di chatbot toko?",
          "Apa risiko caching jawaban LLM, misalnya jawaban yang sudah kedaluwarsa?",
          "Kenapa rate limit per user lebih adil daripada batas global untuk semua user?",
        ],
      },
      {
        id: "ai9-l3",
        title: "Logging, Monitoring, Evaluasi Batch",
        minutes: 20,
        body: [
          "Layanan AI yang tidak dimonitor akan rusak diam-diam: API provider error, latency naik, atau kualitas jawaban turun, dan kamu baru tahu dari komplain user. Fondasinya adalah log terstruktur per request, minimal status dan latency, yang kemudian diagregasi jadi metrik: total request, error rate, dan rata-rata latency. Tiga angka ini sudah cukup untuk menjawab pertanyaan paling dasar, apakah layanan sehat atau tidak.",
          "Metrik baru berguna kalau ada ambang alert-nya. Di latihan ini error rate di atas 10 persen memicu status ALERT. Di produksi alert itu dikirim ke WhatsApp atau Telegram tim, lengkap dengan konteksnya. Evaluasi batch adalah pasangan monitoring untuk kualitas: secara berkala jalankan sekumpulan pertanyaan uji, nilai jawabannya, dan pastikan perubahan prompt atau model tidak menurunkan kualitas secara diam-diam.",
        ],
        example: {
          title: "Menghitung error dari daftar log",
          code: `logs = [
    {"status": 200, "latency_ms": 100},
    {"status": 500, "latency_ms": 300},
    {"status": 200, "latency_ms": 200},
]
error = 0
for log in logs:
    if log["status"] >= 400:
        error = error + 1
print("error:", error, "dari", len(logs))
`,
        },
        exercise: {
          id: "ai9-l3",
          title: "Hitung metrik dan picu alert",
          minutes: 15,
          instruction: [
            "Delapan log request diberikan. Lengkapi TODO: hitung error rate dalam persen dan rata-rata latency, keduanya dibulatkan 1 desimal.",
            "Status ALERT tercetak kalau error rate melewati 10 persen.",
          ],
          starterCode: `# Hitung metrik dari log request: total, error rate, rata-rata latency.
# Error adalah status >= 400. Alert kalau error rate di atas 10 persen.
logs = [
    {"status": 200, "latency_ms": 120},
    {"status": 200, "latency_ms": 180},
    {"status": 500, "latency_ms": 300},
    {"status": 200, "latency_ms": 150},
    {"status": 404, "latency_ms": 90},
    {"status": 200, "latency_ms": 210},
    {"status": 500, "latency_ms": 330},
    {"status": 200, "latency_ms": 120},
]

total = len(logs)
jumlah_error = 0
total_latency = 0
for log in logs:
    total_latency = total_latency + log["latency_ms"]
    if log["status"] >= 400:
        jumlah_error = jumlah_error + 1

# TODO: hitung error rate (persen) dan rata-rata latency, bulatkan 1 desimal
error_rate = ______
rata_latency = ______

print("Total request:", total)
print("Error rate:", str(error_rate) + "%")
print("Rata-rata latency:", rata_latency, "ms")
if error_rate > 10:
    print("Status: ALERT error rate melebihi 10%")
else:
    print("Status: OK")
`,
          hints: [
            "Error rate = jumlah_error / total * 100, lalu round(..., 1).",
            "Ada 3 error dari 8 request: status 500, 404, dan 500.",
            "Total latency 1500 ms dibagi 8 request menghasilkan rata-rata 187.5 ms.",
          ],
          checks: [
            {
              label: "Error rate terhitung benar",
              expectOutput: "Error rate: 37.5%",
            },
            {
              label: "Rata-rata latency terhitung benar",
              expectOutput: "Rata-rata latency: 187.5 ms",
            },
            {
              label: "Alert terpicu melewati ambang",
              expectOutput: "Status: ALERT error rate melebihi 10%",
            },
          ],
        },
        explain: [
          "Tiga metrik apa yang paling dasar untuk memantau layanan AI, dan kenapa?",
          "Kenapa rata-rata latency saja bisa menipu, dan metrik apa yang melengkapinya?",
          "Apa beda monitoring operasional dengan evaluasi batch kualitas jawaban?",
        ],
      },
    ],
  },
  {
    id: "ai-fase-10",
    phaseLabel: "Fase 10",
    title: "Capstone dan Interview",
    goal: "Menggabungkan semua yang sudah dipelajari jadi asisten toko yang utuh, RAG plus tool, lalu menyiapkan jawaban interview AI Engineer yang jujur dan berbobot.",
    lessons: [
      {
        id: "ai10-l1",
        title: "Capstone 1: Asisten RAG",
        minutes: 45,
        body: [
          "Capstone pertama menggabungkan Fase 7 jadi satu asisten utuh untuk toko fiktif, Toko Roti Senja. Knowledge base berupa satu teks panjang dipecah jadi chunk per kalimat, pertanyaan user dicocokkan ke semua chunk, chunk paling relevan menjadi konteks, dan MockLLM menjawab hanya dari konteks itu lengkap dengan sitasi chunk-nya. Ini persis arsitektur chatbot FAQ toko sungguhan, hanya saja retrieval-nya masih skor kata dan LLM-nya masih mock.",
          "Perhatikan keputusan desain yang kamu buat di sini, karena itu yang akan ditanya saat interview: kenapa chunk per kalimat, kenapa sitasi wajib ada, apa yang terjadi kalau pertanyaan tidak ada jawabannya di knowledge base. Kalau kamu bisa menjelaskan tiga hal itu dengan lancar, kamu sudah memahami RAG lebih dalam daripada sekadar pernah memanggil library-nya.",
        ],
        example: {
          title: "Chunking knowledge base per kalimat",
          code: `kb = "Roti sourdough dipanggang setiap pagi. Toko buka pukul 07.00 setiap hari. Pengiriman tersedia untuk wilayah Tangerang."
chunks = kb.split(". ")
for i in range(len(chunks)):
    print("chunk" + str(i + 1) + ":", chunks[i])
`,
        },
        exercise: {
          id: "ai10-l1",
          title: "Asisten RAG Toko Roti Senja",
          minutes: 35,
          instruction: [
            "Knowledge base sudah di-chunk dan skor tiap chunk sudah dihitung. Lengkapi TODO: ambil indeks chunk berskor tertinggi.",
            "Chunk terpilih menjadi konteks MockLLM; cetak nama chunk-nya dan jawaban beserta sitasi [sumber: chunkX].",
          ],
          starterCode: `class MockLLM:
    # Simulasi API LLM dengan jawaban canned dari konteks.
    def chat(self, messages):
        prompt = messages[0]["content"].lower()
        if "07.00" in prompt:
            jawaban = "Toko buka pukul 07.00 dan tutup pukul 21.00 setiap hari."
        else:
            jawaban = "Saya tidak tahu berdasarkan konteks yang diberikan."
        return {"choices": [{"message": {"content": jawaban}}]}

# Capstone 1: asisten RAG untuk Toko Roti Senja.
# Knowledge base dipecah per kalimat jadi chunk, lalu chunk paling
# relevan dengan pertanyaan dipilih sebagai konteks jawaban.
kb_teks = "Toko Roti Senja menjual sourdough dan croissant segar setiap pagi. Toko buka setiap hari pukul 07.00 dan tutup pukul 21.00. Pengiriman roti tersedia untuk wilayah Tangerang dengan ongkir flat sepuluh ribu rupiah. Pelanggan dapat memesan roti melalui WhatsApp dan membayar dengan dompet digital."
pertanyaan = "Jam berapa toko buka dan tutup setiap hari?"

chunks = kb_teks.split(". ")
kata_query = pertanyaan.lower().strip("?").split()

skor = []
for chunk in chunks:
    hitung = 0
    for kata in set(kata_query):
        if kata in chunk.lower().split():
            hitung = hitung + 1
    skor.append(hitung)

# TODO: ambil indeks chunk dengan skor tertinggi
indeks_terbaik = ______
chunk_terpilih = chunks[indeks_terbaik]
nama_chunk = "chunk" + str(indeks_terbaik + 1)

prompt = "Konteks: " + chunk_terpilih + "\\nPertanyaan: " + pertanyaan + "\\nJawab hanya berdasarkan konteks."
llm = MockLLM()
respons = llm.chat([{"role": "user", "content": prompt}])
jawaban = respons["choices"][0]["message"]["content"]

print("Chunk terpilih:", nama_chunk)
print(jawaban + " [sumber: " + nama_chunk + "]")
`,
          hints: [
            "skor adalah list angka sejajar dengan chunks; indeks terbaik adalah posisi nilai maksimumnya.",
            "skor.index(max(skor)) memberikan indeks pertama dengan skor tertinggi.",
            "Pertanyaan jam buka dan tutup paling cocok dengan chunk kedua, jadi sitasinya [sumber: chunk2].",
          ],
          checks: [
            {
              label: "Chunk jam operasional terpilih",
              expectOutput: "Chunk terpilih: chunk2",
            },
            {
              label: "Jawaban dari konteks chunk terpilih",
              expectOutput: "Toko buka pukul 07.00 dan tutup pukul 21.00 setiap hari.",
            },
            {
              label: "Sitasi chunk tercetak",
              expectOutput: "[sumber: chunk2]",
            },
          ],
        },
        explain: [
          "Jelaskan arsitektur asisten RAG capstone ini dari knowledge base sampai sitasi.",
          "Apa yang akan kamu ubah pertama kali untuk membawanya ke produksi sungguhan?",
          "Bagaimana asisten ini harus berperilaku kalau pertanyaan tidak ada di knowledge base?",
        ],
      },
      {
        id: "ai10-l2",
        title: "Capstone 2: Asisten RAG + Tool",
        minutes: 60,
        body: [
          "Capstone kedua menambahkan kemampuan yang membedakan chatbot biasa dari agent: memutuskan jalur. Pertanyaan hitungan harga tidak boleh dijawab dari dokumen, karena LLM rawan salah hitung dan harga bisa berubah; pertanyaan itu harus pergi ke tool hitung. Sebaliknya pertanyaan jam buka tidak butuh hitungan, cukup diambil dari knowledge base lewat RAG. Keputusan jalur inilah inti desain agent yang akan kamu bangun berulang kali di pekerjaan nyata.",
          "Di latihan ini keputusan dibuat dengan aturan sederhana, frasa 'total harga' memicu tool, dan angka diambil dari pertanyaan memakai regex. Di sistem sungguhan keputusan itu dibuat LLM lewat tool calling terstruktur, tapi bentuk akhirnya sama: satu fungsi jawab() yang mengembalikan jawaban beserta jalur yang dipakai, [tool] atau [rag], supaya perilaku agent bisa diaudit dari log. Tag jalur itu bukan kosmetik; itu yang membuat debugging agent mungkin dilakukan.",
        ],
        example: {
          title: "Keputusan jalur tool vs RAG",
          code: `def jawab(pertanyaan):
    if "hitung" in pertanyaan.lower():
        return "[tool] siap menghitung"
    return "[rag] cari di dokumen dulu"

print(jawab("Tolong hitung total belanja saya"))
print(jawab("Jam berapa toko buka?"))
`,
        },
        exercise: {
          id: "ai10-l2",
          title: "Agent toko: tool untuk hitungan, RAG untuk info",
          minutes: 45,
          instruction: [
            "Lengkapi TODO di fungsi jawab(): pertanyaan berfrasa total harga memakai tool hitung, sisanya dijawab lewat RAG.",
            "Angka di pertanyaan pertama diambil dengan regex dan dikalikan tool. Pertanyaan kedua mengambil dokumen paling relevan dan menjawab dengan sitasi.",
          ],
          starterCode: `import re

class MockLLM:
    # Simulasi API LLM dengan jawaban canned dari konteks.
    def chat(self, messages):
        prompt = messages[0]["content"].lower()
        if "07.00" in prompt:
            jawaban = "Toko buka pukul 07.00 dan tutup pukul 21.00."
        else:
            jawaban = "Saya tidak tahu berdasarkan konteks yang diberikan."
        return {"choices": [{"message": {"content": jawaban}}]}

def hitung(a, b):
    return a * b

tools = {"hitung": hitung}
dokumen = [
    {"id": "doc1", "teks": "toko roti senja menjual sourdough dan croissant segar setiap pagi"},
    {"id": "doc2", "teks": "toko buka setiap hari pukul 07.00 dan tutup pukul 21.00"},
    {"id": "doc3", "teks": "pengiriman roti tersedia untuk wilayah tangerang dengan ongkir flat"},
]
llm = MockLLM()

def jawab(pertanyaan):
    # TODO: kalau pertanyaan mengandung frasa total harga, pakai tool.
    # Selain itu, jawab lewat RAG dari dokumen paling relevan.
    if ______:
        angka = re.findall(r"\\d+", pertanyaan)
        total = tools["hitung"](int(angka[0]), int(angka[1]))
        return "[tool]: Total harga adalah Rp" + str(total) + "."
    kata_query = pertanyaan.lower().strip("?").split()
    terbaik = dokumen[0]
    skor_terbaik = -1
    for doc in dokumen:
        hitung_skor = 0
        for kata in set(kata_query):
            if kata in doc["teks"].split():
                hitung_skor = hitung_skor + 1
        if hitung_skor > skor_terbaik:
            skor_terbaik = hitung_skor
            terbaik = doc
    prompt = "Konteks: " + terbaik["teks"] + "\\nPertanyaan: " + pertanyaan
    respons = llm.chat([{"role": "user", "content": prompt}])
    jawaban = respons["choices"][0]["message"]["content"]
    return "[rag]: " + jawaban + " [sumber: " + terbaik["id"] + "]"

print("Pertanyaan 1", jawab("Berapa total harga 4 croissant jika satu croissant 18000 rupiah?"))
print("Pertanyaan 2", jawab("Jam berapa toko buka?"))
`,
          hints: [
            "Syarat jalurnya: \"total harga\" in pertanyaan.lower().",
            "re.findall mengambil semua angka dari pertanyaan: 4 dan 18000, hasil kalinya 72000.",
            "Pertanyaan jam buka paling cocok dengan doc2, jadi jawaban RAG-nya bersitasi [sumber: doc2].",
          ],
          checks: [
            {
              label: "Pertanyaan hitungan lewat tool",
              expectOutput: "Pertanyaan 1 [tool]: Total harga adalah Rp72000.",
            },
            {
              label: "Pertanyaan info lewat RAG bersitasi",
              expectOutput: "Pertanyaan 2 [rag]: Toko buka pukul 07.00 dan tutup pukul 21.00. [sumber: doc2]",
            },
          ],
        },
        explain: [
          "Kenapa pertanyaan hitungan harga tidak boleh dijawab LLM dari dokumen saja?",
          "Apa beda keputusan jalur berbasis aturan di sini dengan tool calling oleh LLM sungguhan?",
          "Kenapa setiap jawaban agent sebaiknya mencatat jalur yang dipakai di log?",
        ],
      },
      {
        id: "ai10-l3",
        title: "Simulasi Interview AI Engineer",
        minutes: 30,
        body: [
          "Dua pertanyaan yang hampir pasti muncul: 'Kapan pakai RAG, kapan fine-tuning?' dan 'Vector database itu buat apa?'. Jawaban kuat untuk yang pertama: RAG untuk pengetahuan yang berubah dan harus bisa disitasi sumbernya, fine-tuning untuk mengubah gaya, format, atau perilaku model, dan keduanya sering digabung; sebut biaya serta usaha memelihara data latih sebagai trade-off-nya. Untuk vector database: tempat menyimpan embedding chunk dan mencari yang paling mirip maknanya dengan pertanyaan secara cepat, persis peran skor kata di capstone-mu tapi berbasis makna, bukan kata persis.",
          "Berikutnya soal kepercayaan: 'Bagaimana mengevaluasi LLM?' dan 'Bagaimana menangani hallucination?'. Jawaban kuat menyebut set pertanyaan uji yang tetap, metrik yang bisa diulang (akurasi jawaban, kesesuaian sitasi, tingkat penolakan saat tidak tahu), dan evaluasi batch setiap perubahan prompt atau model. Untuk hallucination: batasi jawaban hanya dari konteks RAG, wajibkan sitasi, pasang guardrail dan retry seperti Fase 8, dan sediakan jalur eskalasi ke manusia saat model tidak yakin.",
          "Terakhir soal produksi: 'Bagaimana mengendalikan cost dan latency?' dan 'Guardrail apa untuk agent?'. Jawaban kuat menyebut caching pertanyaan berulang, rate limit per user, memilih model kecil untuk tugas sederhana, membatasi panjang konteks top-k, dan memantau error rate serta latency dengan alert seperti Fase 9. Untuk agent: batas langkah maksimum, validasi output sebelum aksi dijalankan, persetujuan manusia untuk aksi berisiko seperti pembayaran, dan log jalur tool vs RAG yang bisa diaudit.",
          "Cara menjawabnya sama pentingnya dengan isinya: mulai dari masalah, sebut pilihan yang kamu ambil, akui trade-off-nya, lalu tutup dengan cara mengukurnya. Kaitkan dengan pengalaman nyatamu, misalnya chatbot WhatsApp berbasis n8n dan capstone RAG plus tool yang baru kamu bangun, dan jujur soal batasnya, mock di latihan ini versus API sungguhan di produksi. Interviewer menghargai kejujuran teknis jauh lebih tinggi daripada hafalan istilah.",
        ],
        explain: [
          "Jawab dengan suara keras dalam 2 menit: kapan kamu memilih RAG dan kapan fine-tuning, beserta trade-off-nya?",
          "Jawab dengan suara keras: bagaimana kamu mengevaluasi kualitas jawaban chatbot RAG sebelum dan sesudah rilis?",
          "Jawab dengan suara keras: pengguna melaporkan chatbot mengarang harga. Langkah apa yang kamu ambil untuk mencegah hallucination itu terulang?",
          "Jawab dengan suara keras: biaya API naik tiga kali lipat dalam sebulan. Bagaimana kamu menurunkannya tanpa menurunkan kualitas secara terasa?",
          "Jawab dengan suara keras: agent kamu boleh memanggil tool pembayaran. Guardrail apa yang kamu pasang sebelum aksi itu benar-benar dijalankan?",
        ],
      },
    ],
  },
];
