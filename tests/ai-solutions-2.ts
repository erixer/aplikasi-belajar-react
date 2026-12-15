// Solusi lengkap latihan Fase 4-6 (ai4-l1 .. ai6-l3).
// HANYA untuk test harness: memverifikasi setiap latihan bisa
// diselesaikan dan lulus semua checks-nya. File ini tidak pernah
// diimpor aplikasi dan tidak boleh bocor ke peserta.

export const AI_SOLUTIONS_2: Record<string, string> = {
  "ai4-l1": `import math

def sigmoid(x):
    return 1 / (1 + math.exp(-x))

def relu(x):
    return max(0, x)

def tanh(x):
    return math.tanh(x)

print("sigmoid(0) =", round(sigmoid(0), 3))
print("sigmoid(2) =", round(sigmoid(2), 3))
print("relu(-3) =", relu(-3))
print("relu(5) =", relu(5))
print("tanh(0) =", round(tanh(0), 3))
print("tanh(1) =", round(tanh(1), 3))
`,
  "ai4-l2": `import math

def sigmoid(x):
    return 1 / (1 + math.exp(-x))

def relu(x):
    return max(0.0, x)

x = [1.0, 0.5]
W1 = [[0.5, 0.8], [-0.3, 0.2]]  # bobot per neuron hidden
b1 = [0.1, -0.1]
W2 = [0.6, -0.4]
b2 = 0.05

hidden = []
for j in range(2):
    z = x[0] * W1[j][0] + x[1] * W1[j][1] + b1[j]
    hidden.append(relu(z))

z_out = hidden[0] * W2[0] + hidden[1] * W2[1] + b2
output = sigmoid(z_out)

print("hidden =", hidden)
print("output =", round(output, 3))
`,
  "ai4-l3": `import math
import random

def sigmoid(x):
    return 1 / (1 + math.exp(-x))

random.seed(42)
# Bobot input -> hidden (2x4) dan hidden -> output (4)
W1 = [[random.uniform(-1, 1) for _ in range(4)] for _ in range(2)]
b1 = [0.0, 0.0, 0.0, 0.0]
W2 = [random.uniform(-1, 1) for _ in range(4)]
b2 = 0.0

X = [[0, 0], [0, 1], [1, 0], [1, 1]]
Y = [0, 1, 1, 0]  # XOR
lr = 5.0

for epoch in range(1500):
    gW1 = [[0.0] * 4 for _ in range(2)]
    gb1 = [0.0] * 4
    gW2 = [0.0] * 4
    gb2 = 0.0
    for x, y in zip(X, Y):
        # Forward pass
        h = [sigmoid(x[0] * W1[0][j] + x[1] * W1[1][j] + b1[j]) for j in range(4)]
        o = sigmoid(sum(h[j] * W2[j] for j in range(4)) + b2)
        # Backward pass
        do = (o - y) * o * (1 - o)
        for j in range(4):
            gW2[j] += do * h[j]
            dh = do * W2[j] * h[j] * (1 - h[j])
            gb1[j] += dh
            gW1[0][j] += dh * x[0]
            gW1[1][j] += dh * x[1]
        gb2 += do
    # Update bobot: geser melawan gradien rata-rata
    n = len(X)
    for i in range(2):
        for j in range(4):
            W1[i][j] -= lr * gW1[i][j] / n
    for j in range(4):
        b1[j] -= lr * gb1[j] / n
        W2[j] -= lr * gW2[j] / n
    b2 -= lr * gb2 / n

prediksi = []
for x in X:
    h = [sigmoid(x[0] * W1[0][j] + x[1] * W1[1][j] + b1[j]) for j in range(4)]
    o = sigmoid(sum(h[j] * W2[j] for j in range(4)) + b2)
    prediksi.append(round(o, 1))

print("target   =", [float(y) for y in Y])
print("prediksi =", prediksi)
`,
  "ai4-l4": `import math

def sigmoid(x):
    return 1 / (1 + math.exp(-x))

data = [(0.0, 0), (1.0, 0), (2.0, 0), (3.0, 1), (4.0, 1), (5.0, 1)]

def hitung_loss(w, b):
    total = 0.0
    for x, y in data:
        p = sigmoid(w * x + b)
        p = min(max(p, 0.000000001), 0.999999999)
        total += -(y * math.log(p) + (1 - y) * math.log(1 - p))
    return total / len(data)

w = 0.0
b = 0.0
lr = 0.1
loss_awal = hitung_loss(w, b)

for epoch in range(1000):
    gw = 0.0
    gb = 0.0
    for x, y in data:
        p = sigmoid(w * x + b)
        gw += (p - y) * x
        gb += (p - y)
    w -= lr * gw / len(data)
    b -= lr * gb / len(data)

loss_akhir = hitung_loss(w, b)
print(f"loss awal = {loss_awal:.3f}")
print(f"loss akhir = {loss_akhir:.3f}")
print("loss turun:", loss_akhir < loss_awal)
`,
  "ai5-l1": `import re

kalimat = [
    "Kucing makan ikan.",
    "Anjing makan daging!",
    "Kucing tidur.",
]

def tokenisasi(teks):
    return re.findall(r"[a-z]+", teks.lower())

semua_kata = []
for k in kalimat:
    semua_kata.extend(tokenisasi(k))

vocab = {kata: i for i, kata in enumerate(sorted(set(semua_kata)))}

encoding = [vocab[kata] for kata in tokenisasi(kalimat[0])]

print("ukuran vocab =", len(vocab))
print("vocab =", vocab)
print("encoding kalimat pertama =", encoding)
`,
  "ai5-l2": `import math

dokumen = [
    "kucing makan ikan",
    "anjing makan daging",
    "kucing tidur nyenyak",
]

def tfidf(kata, dokumen):
    df = sum(1 for d in dokumen if kata in d.split())
    idf = math.log(len(dokumen) / df)
    skor = []
    for d in dokumen:
        kata_dok = d.split()
        tf = kata_dok.count(kata) / len(kata_dok)
        skor.append(round(tf * idf, 3))
    return skor

print("tfidf kucing =", tfidf("kucing", dokumen))
print("tfidf ikan =", tfidf("ikan", dokumen))
`,
  "ai5-l3": `import math

embedding = {
    "kucing": [2, 1, 0],
    "anjing": [2, 0, 1],
    "ikan": [0, 1, 2],
    "burung": [0, 2, 1],
}

def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    panjang_a = math.sqrt(sum(x * x for x in a))
    panjang_b = math.sqrt(sum(y * y for y in b))
    return dot / (panjang_a * panjang_b)

query = "kucing"
terbaik = None
skor_terbaik = -1
for kata, vektor in embedding.items():
    if kata == query:
        continue
    skor = cosine(embedding[query], vektor)
    if skor > skor_terbaik:
        skor_terbaik = skor
        terbaik = kata

print("paling mirip dengan kucing:", terbaik)
print("skor cosine =", round(skor_terbaik, 3))
print("cosine kucing-ikan =", round(cosine(embedding["kucing"], embedding["ikan"]), 3))
`,
  "ai6-l1": `class MockLLM:
    """Tiruan API LLM: chat(messages) -> dict seperti respons API asli."""

    def chat(self, messages):
        prompt = messages[-1]["content"].lower()
        if "embedding" in prompt:
            teks = "Embedding adalah vektor angka yang mewakili makna kata atau kalimat."
        elif "halo" in prompt:
            teks = "Halo! Ada yang bisa saya bantu?"
        else:
            teks = "Maaf, saya mock sederhana dan belum paham pertanyaan itu."
        return {"choices": [{"message": {"role": "assistant", "content": teks}}]}

client = MockLLM()

messages = [
    {"role": "system", "content": "Kamu asisten belajar AI. Jawab singkat dan jelas."},
    {"role": "user", "content": "Halo, apa itu embedding?"},
]

respon = client.chat(messages)
jawaban = respon["choices"][0]["message"]["content"]
print(jawaban)
`,
  "ai6-l2": `class MockLLM:
    """Tiruan API LLM: chat(messages) -> dict seperti respons API asli."""

    def chat(self, messages):
        prompt = messages[-1]["content"].lower()
        if "sentimen" in prompt:
            teks = "sentimen: positif\\nskor: 0.9\\nalasan: pelanggan puas dengan layanan yang cepat"
        else:
            teks = "Maaf, saya mock sederhana dan belum paham pertanyaan itu."
        return {"choices": [{"message": {"role": "assistant", "content": teks}}]}

client = MockLLM()
messages = [
    {"role": "system", "content": "Kamu penganalisis sentimen. Jawab persis dengan format sentimen, skor, alasan."},
    {"role": "user", "content": "Analisis sentimen ulasan ini: pelayanannya cepat, saya puas sekali!"},
]
respon = client.chat(messages)
teks = respon["choices"][0]["message"]["content"]

hasil = {}
for baris in teks.split("\\n"):
    kunci, nilai = baris.split(":", 1)
    hasil[kunci.strip()] = nilai.strip()

skor = float(hasil["skor"])

print("sentimen =", hasil["sentimen"])
print("skor =", skor)
print("alasan =", hasil["alasan"])
`,
  "ai6-l3": `import random

prompt = "Jelaskan cara kerja embedding kepada pemula dengan contoh sederhana dan bahasa yang mudah dipahami"
budget = 50

estimasi = int(len(prompt.split()) * 1.3)
print("estimasi token =", estimasi)
print("dalam budget:", estimasi <= budget)

kandidat = ["apel", "jeruk", "mangga", "pisang"]
random.seed(1)
pilihan = random.choice(kandidat)
print("kata terpilih =", pilihan)
`,
};
