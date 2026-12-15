// Solusi latihan AI Engineer bagian 3 (Fase 7-10).
// Hanya untuk harness pengujian: file ini tidak pernah diimpor aplikasi.
// Setiap solusi diverifikasi menghasilkan output yang dituntut checks
// pada latihannya, dan starter code-nya diverifikasi gagal.

export const AI_SOLUTIONS_3: Record<string, string> = {
  "ai10-l1": `class MockLLM:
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
indeks_terbaik = skor.index(max(skor))
chunk_terpilih = chunks[indeks_terbaik]
nama_chunk = "chunk" + str(indeks_terbaik + 1)

prompt = "Konteks: " + chunk_terpilih + "\\nPertanyaan: " + pertanyaan + "\\nJawab hanya berdasarkan konteks."
llm = MockLLM()
respons = llm.chat([{"role": "user", "content": prompt}])
jawaban = respons["choices"][0]["message"]["content"]

print("Chunk terpilih:", nama_chunk)
print(jawaban + " [sumber: " + nama_chunk + "]")
`,
  "ai10-l2": `import re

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
    if "total harga" in pertanyaan.lower():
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
  "ai7-l1": `# Pecah teks jadi chunk maksimal 10 kata, overlap 3 kata.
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
    mulai = mulai + (maks_kata - overlap)

print("Jumlah chunk:", len(chunks))
print("Chunk pertama:", chunks[0])
`,
  "ai7-l2": `# Skor tiap dokumen dari jumlah kata query yang muncul di dokumen.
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
        if kata in doc["teks"].split():
            hitung = hitung + 1
    skor[doc["id"]] = hitung

terurut = sorted(dokumen, key=lambda d: -skor[d["id"]])
top2 = terurut[:2]
for doc in top2:
    print(doc["id"] + ":", skor[doc["id"]])
print("Top-2:", top2[0]["id"] + ",", top2[1]["id"])
`,
  "ai7-l3": `class MockLLM:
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
terbaik = max(dokumen, key=lambda d: skor[d["id"]])
prompt = "Konteks: " + terbaik["teks"] + "\\nPertanyaan: " + pertanyaan + "\\nJawab hanya berdasarkan konteks."

llm = MockLLM()
respons = llm.chat([{"role": "user", "content": prompt}])
jawaban = respons["choices"][0]["message"]["content"]
print(jawaban + " [sumber: " + terbaik["id"] + "]")
`,
  "ai8-l1": `# MockLLM mengeluarkan instruksi tool dalam format teks.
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
    nama_tool = bagian[1]
    argumen = " ".join(bagian[2:])
    hasil = tools[nama_tool](argumen)
    print("Hasil " + nama_tool + ":", hasil)
`,
  "ai8-l2": `# Agent berjalan dalam loop: minta aksi berikutnya, simpan ke memori,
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
    memori.append(aksi)
    if aksi.startswith("SELESAI"):
        jawaban_akhir = aksi.replace("SELESAI: ", "")
        break

print("Langkah:", len(memori))
print("Memori:", " | ".join(memori))
print("Jawaban akhir:", jawaban_akhir)
`,
  "ai8-l3": `# Guardrail: output harus menyebut Gayo dan minimal 30 karakter.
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
    return "Gayo" in output and len(output) >= 30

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
  "ai9-l1": `# Handler API: terima payload dict, kembalikan dict status/data/error.
# Prompt kosong atau tidak ada harus ditolak dengan status 400.
def handle_request(payload):
    # TODO: tolak kalau prompt tidak ada atau hanya berisi spasi/kosong
    if "prompt" not in payload or payload["prompt"].strip() == "":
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
  "ai9-l2": `# Simulasi layanan: cache untuk prompt berulang + rate limit per user.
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
    hitungan_user[user] = hitungan_user.get(user, 0) + 1
    if hitungan_user[user] > 3:
        diblokir = diblokir + 1
    elif prompt in cache:
        cache_hit = cache_hit + 1
    else:
        cache[prompt] = panggil_llm(prompt)
        panggilan_llm = panggilan_llm + 1

print("Cache hit:", cache_hit)
print("Panggilan LLM:", panggilan_llm)
print("Diblokir:", diblokir)
`,
  "ai9-l3": `# Hitung metrik dari log request: total, error rate, rata-rata latency.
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
error_rate = round(jumlah_error / total * 100, 1)
rata_latency = round(total_latency / total, 1)

print("Total request:", total)
print("Error rate:", str(error_rate) + "%")
print("Rata-rata latency:", rata_latency, "ms")
if error_rate > 10:
    print("Status: ALERT error rate melebihi 10%")
else:
    print("Status: OK")
`,
};
