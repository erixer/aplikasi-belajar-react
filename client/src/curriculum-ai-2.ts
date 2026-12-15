// Kurikulum jalur AI Engineer, bagian 2: Fase 4-6.
// Deep learning dari nol, NLP dan embedding, lalu LLM engineering
// dengan mock lokal berbentuk API sungguhan. Semua kode latihan
// hanya memakai math, random, re, dan collections supaya jalan
// di interpreter Skulpt di browser.

import type { AiPhase } from "./curriculum-ai";

export const AI_PHASES_2: AiPhase[] = [
  {
    id: "ai-fase-4",
    phaseLabel: "Fase 4",
    title: "Deep Learning dari Nol",
    goal: "Memahami neuron, forward pass, backpropagation, dan training loop dengan menulisnya sendiri tanpa library, supaya framework seperti PyTorch tidak lagi terasa seperti kotak hitam.",
    lessons: [
      {
        id: "ai4-l1",
        title: "Neuron dan Fungsi Aktivasi",
        minutes: 20,
        body: [
          "Neuron buatan itu sederhana: ambil input, kalikan dengan bobot (weight), tambah bias, lalu lewatkan hasilnya ke fungsi aktivasi. Tanpa fungsi aktivasi, jaringan sedalam apa pun hanya bisa menghitung fungsi linear — padahal masalah nyata hampir tidak pernah linear.",
          "Tiga aktivasi yang wajib kamu kenal: sigmoid memetakan angka apa pun ke rentang 0 sampai 1 (cocok untuk probabilitas di output), tanh memetakan ke -1 sampai 1, dan ReLU memotong nilai negatif menjadi 0 dan membiarkan nilai positif lewat apa adanya. ReLU adalah pilihan default di hidden layer jaringan modern karena murah dihitung dan gradiennya tidak mudah hilang.",
          "Di latihan ini kamu menulis ketiganya dari nol memakai modul math. Perhatikan bentuk kurvanya lewat angka: sigmoid(0) tepat 0.5, dan makin besar inputnya, makin dekat hasilnya ke 1 tanpa pernah mencapainya.",
        ],
        example: {
          title: "Satu neuron dengan sigmoid",
          code: `import math

def sigmoid(x):
    return 1 / (1 + math.exp(-x))

# Neuron: z = w * x + b, lalu aktivasi
x = 2.0
w = 0.5
b = -0.5
z = w * x + b
print("z =", z)
print("sigmoid(z) =", round(sigmoid(z), 3))
`,
        },
        exercise: {
          id: "ai4-l1",
          title: "Tulis sigmoid, ReLU, dan tanh",
          minutes: 15,
          instruction: [
            "Lengkapi tiga fungsi aktivasi: sigmoid memakai math.exp, relu memakai max, tanh memakai math.tanh.",
            "Baris print sudah disediakan — jangan ubah formatnya, cukup isi bagian ______.",
          ],
          starterCode: `import math

def sigmoid(x):
    return ______

def relu(x):
    return ______

def tanh(x):
    return ______

print("sigmoid(0) =", round(sigmoid(0), 3))
print("sigmoid(2) =", round(sigmoid(2), 3))
print("relu(-3) =", relu(-3))
print("relu(5) =", relu(5))
print("tanh(0) =", round(tanh(0), 3))
print("tanh(1) =", round(tanh(1), 3))
`,
          hints: [
            "Rumus sigmoid: 1 / (1 + math.exp(-x)). Perhatikan tanda minus di eksponennya.",
            "ReLU mengembalikan nilai yang lebih besar antara 0 dan x: max(0, x).",
            "tanh sudah tersedia di modul math, tinggal panggil math.tanh(x).",
          ],
          checks: [
            { label: "sigmoid(2) menghasilkan 0.881", expectOutput: "sigmoid(2) = 0.881" },
            { label: "relu(-3) memotong nilai negatif menjadi 0", expectOutput: "relu(-3) = 0" },
            { label: "tanh(1) menghasilkan 0.762", expectOutput: "tanh(1) = 0.762" },
          ],
        },
        explain: [
          "Kenapa jaringan tanpa fungsi aktivasi hanya bisa belajar fungsi linear, sedalam apa pun lapisannya?",
          "Kapan kamu memilih sigmoid di layer output, dan kenapa ReLU lebih umum di hidden layer?",
          "Apa yang terjadi pada sigmoid kalau inputnya sangat besar, misalnya 100? Kenapa itu bisa jadi masalah saat training?",
        ],
      },
      {
        id: "ai4-l2",
        title: "Jaringan Dua Layer: Forward Pass",
        minutes: 25,
        body: [
          "Forward pass adalah proses mengalirkan input melewati jaringan sampai jadi output. Setiap neuron di hidden layer menghitung jumlah berbobot dari semua input, menambah bias, lalu menerapkan aktivasi. Output hidden layer itu kemudian menjadi input bagi layer berikutnya.",
          "Di latihan ini jaringannya kecil: 2 input, 2 neuron hidden dengan ReLU, 1 neuron output dengan sigmoid. Bobotnya sudah ditentukan, jadi tugasmu murni menghitung alirannya dengan benar — persis yang dilakukan framework di balik layar, hanya saja dalam bentuk perkalian matriks.",
          "Perhatikan neuron hidden kedua: hasil jumlah berbobotnya negatif, sehingga ReLU memotongnya menjadi 0. Neuron yang mati seperti ini tidak menyumbang apa-apa ke output — fenomena nyata yang juga terjadi di jaringan besar.",
        ],
        example: {
          title: "Forward pass jaringan 2-1-1",
          code: `import math

def sigmoid(x):
    return 1 / (1 + math.exp(-x))

def relu(x):
    return max(0.0, x)

x = [1.0, 2.0]
# Satu neuron hidden: bobot [0.3, -0.1], bias 0.2
h = relu(x[0] * 0.3 + x[1] * -0.1 + 0.2)
# Neuron output: bobot 0.9, bias -0.1
o = sigmoid(h * 0.9 - 0.1)
print("hidden =", round(h, 3))
print("output =", round(o, 3))
`,
        },
        exercise: {
          id: "ai4-l2",
          title: "Hitung forward pass jaringan 2-2-1",
          minutes: 20,
          instruction: [
            "Input x = [1.0, 0.5]. Bobot hidden per neuron ada di W1, biasnya di b1, aktivasi ReLU.",
            "Neuron output memakai bobot W2, bias b2, aktivasi sigmoid. Cetak hidden dan output sesuai format yang disediakan.",
          ],
          starterCode: `import math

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
    z = ______  # x[0]*W1[j][0] + x[1]*W1[j][1] + b1[j]
    hidden.append(relu(z))

z_out = ______  # hidden[0]*W2[0] + hidden[1]*W2[1] + b2
output = sigmoid(z_out)

print("hidden =", hidden)
print("output =", round(output, 3))
`,
          hints: [
            "Untuk neuron hidden ke-j: z = x[0] * W1[j][0] + x[1] * W1[j][1] + b1[j].",
            "Neuron hidden kedua akan menghasilkan z negatif, jadi ReLU membuatnya 0.0 — itu memang diharapkan.",
            "z_out = hidden[0] * W2[0] + hidden[1] * W2[1] + b2, lalu output = sigmoid(z_out).",
          ],
          checks: [
            { label: "Hidden layer menghasilkan [1.0, 0.0]", expectOutput: "hidden = [1.0, 0.0]" },
            { label: "Output akhir 0.657", expectOutput: "output = 0.657" },
          ],
        },
        explain: [
          "Jelaskan dengan kata-katamu sendiri apa yang terjadi di setiap neuron saat forward pass.",
          "Kenapa neuron hidden kedua tidak berpengaruh ke output pada latihan ini?",
          "Kalau jaringan ini diperbesar jadi 100 neuron hidden, bagian mana dari kodemu yang berubah dan mana yang tetap sama?",
        ],
      },
      {
        id: "ai4-l3",
        title: "Backpropagation: Belajar XOR",
        minutes: 45,
        body: [
          "XOR adalah masalah klasik: output 1 hanya kalau kedua input berbeda. Satu neuron tidak akan pernah bisa menyelesaikannya karena XOR tidak bisa dipisahkan garis lurus. Butuh hidden layer — dan cara melatih hidden layer itulah backpropagation.",
          "Idenya: hitung error di output, lalu salurkan error itu mundur ke setiap bobot sebanding dengan sumbangannya. Turunan sigmoid punya bentuk rapi, o * (1 - o), sehingga gradien tiap bobot bisa dihitung dengan aturan rantai. Setiap epoch, semua bobot digeser sedikit melawan arah gradien (gradient descent).",
          "Di latihan ini kamu melatih jaringan 2-4-1 dari bobot acak (seed tetap supaya hasilnya bisa diulang) sampai prediksinya untuk keempat kombinasi XOR menjadi [0.0, 1.0, 1.0, 0.0]. Learning rate 5.0 terlihat besar, tapi karena gradien dirata-rata ke 4 contoh data, langkahnya tetap stabil.",
        ],
        example: {
          title: "Satu langkah gradient descent pada satu bobot",
          code: `# Model y = w * x, target y = 6 saat x = 2, jadi w ideal = 3.
w = 0.0
x = 2.0
y = 6.0
lr = 0.1
for langkah in range(5):
    prediksi = w * x
    error = prediksi - y
    gradien = 2 * error * x  # turunan (w*x - y)^2 terhadap w
    w = w - lr * gradien
    print("langkah", langkah, "w =", round(w, 3))
`,
        },
        exercise: {
          id: "ai4-l3",
          title: "Latih MLP kecil sampai bisa XOR",
          minutes: 35,
          instruction: [
            "Kerangka training sudah disediakan: inisialisasi bobot acak dengan seed 42, jaringan 2-4-1 sigmoid, 1500 epoch, learning rate 5.0.",
            "Lengkapi bagian ______: gradien output, gradien hidden, dan update bobotnya. Target akhir: prediksi [0.0, 1.0, 1.0, 0.0].",
          ],
          starterCode: `import math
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
        do = ______  # (o - y) * o * (1 - o)
        for j in range(4):
            gW2[j] += do * h[j]
            dh = ______  # do * W2[j] * h[j] * (1 - h[j])
            gb1[j] += dh
            gW1[0][j] += dh * x[0]
            gW1[1][j] += dh * x[1]
        gb2 += do
    # Update bobot: geser melawan gradien rata-rata
    n = len(X)
    for i in range(2):
        for j in range(4):
            W1[i][j] -= ______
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
          hints: [
            "Gradien di output: do = (o - y) * o * (1 - o). Faktor o * (1 - o) adalah turunan sigmoid.",
            "Gradien ke neuron hidden ke-j: dh = do * W2[j] * h[j] * (1 - h[j]) — error output disalurkan lewat bobot W2[j], lalu dikali turunan sigmoid hidden.",
            "Update W1 sama polanya dengan b1 dan W2: W1[i][j] -= lr * gW1[i][j] / n.",
          ],
          checks: [
            { label: "Prediksi XOR tepat [0.0, 1.0, 1.0, 0.0]", expectOutput: "prediksi = [0.0, 1.0, 1.0, 0.0]" },
            { label: "Memakai seed tetap supaya hasil bisa diulang", expectCode: "random\\.seed" },
          ],
        },
        explain: [
          "Kenapa satu neuron tidak bisa menyelesaikan XOR, tapi jaringan dengan hidden layer bisa?",
          "Jelaskan peran faktor o * (1 - o) dalam gradien. Apa yang terjadi kalau o sudah sangat dekat ke 0 atau 1?",
          "Apa risiko learning rate terlalu besar dan terlalu kecil? Bagaimana kamu tahu dari hasil training-nya?",
        ],
      },
      {
        id: "ai4-l4",
        title: "Training Loop dan Loss",
        minutes: 30,
        body: [
          "Training loop selalu punya empat langkah yang berulang: forward pass untuk dapat prediksi, hitung loss (seberapa salah prediksi), backward pass untuk dapat gradien, lalu update bobot. Semua framework deep learning pada dasarnya mengulang empat langkah ini jutaan kali.",
          "Loss adalah satu angka yang merangkum kesalahan model. Untuk klasifikasi biner, loss yang umum adalah binary cross-entropy: menghukum keras prediksi yang yakin tapi salah. Kalau model memprediksi 0.99 untuk jawaban yang benarnya 0, hukumannya jauh lebih besar daripada prediksi ragu-ragu 0.6.",
          "Di latihan ini satu neuron logistik belajar memisahkan data: x di bawah 3 labelnya 0, x 3 ke atas labelnya 1. Kamu akan mencetak loss di awal dan di akhir training — bukti paling dasar bahwa model benar-benar belajar adalah loss yang turun.",
        ],
        example: {
          title: "Menghitung MSE secara manual",
          code: `prediksi = [0.9, 0.2, 0.8]
target = [1, 0, 1]

total = 0.0
for p, y in zip(prediksi, target):
    total += (p - y) ** 2
mse = total / len(target)
print("MSE =", round(mse, 3))
`,
        },
        exercise: {
          id: "ai4-l4",
          title: "Latih neuron logistik dan buktikan loss turun",
          minutes: 25,
          instruction: [
            "Data: x 0-2 label 0, x 3-5 label 1. Mulai dari w = 0, b = 0, learning rate 0.1, 1000 epoch.",
            "Lengkapi akumulasi gradien dan update bobotnya, lalu cetak loss awal, loss akhir, dan apakah loss turun.",
          ],
          starterCode: `import math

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
        gw += ______  # (p - y) * x
        gb += ______  # (p - y)
    w -= ______  # lr * gw / len(data)
    b -= lr * gb / len(data)

loss_akhir = hitung_loss(w, b)
print(f"loss awal = {loss_awal:.3f}")
print(f"loss akhir = {loss_akhir:.3f}")
print("loss turun:", loss_akhir < loss_awal)
`,
          hints: [
            "Untuk cross-entropy dengan sigmoid, gradiennya menyederhanakan jadi (p - y). Gradien terhadap w dikali x, terhadap b tidak.",
            "Update bobot: w -= lr * gw / len(data), sama pola dengan baris b di bawahnya.",
            "Loss awal dengan w = 0 dan b = 0 berarti p = 0.5 untuk semua data, jadi loss-nya -log(0.5) = 0.693.",
          ],
          checks: [
            { label: "Loss awal 0.693 (model menebak 0.5 untuk semua)", expectOutput: "loss awal = 0.693" },
            { label: "Loss akhir turun ke 0.113", expectOutput: "loss akhir = 0.113" },
            { label: "Program menyatakan loss turun", expectOutput: "loss turun: True" },
          ],
        },
        explain: [
          "Sebutkan empat langkah training loop dan apa yang terjadi di masing-masing langkah.",
          "Kenapa cross-entropy menghukum prediksi 0.99 yang salah jauh lebih keras daripada prediksi 0.6 yang salah?",
          "Kalau loss tidak turun sama sekali saat training, apa saja yang akan kamu periksa pertama kali?",
        ],
      },
    ],
  },
  {
    id: "ai-fase-5",
    phaseLabel: "Fase 5",
    title: "NLP dan Embedding",
    goal: "Mengubah teks menjadi angka yang bisa diproses model: tokenisasi dan vocabulary, pembobotan TF-IDF, lalu embedding dan cosine similarity sebagai fondasi pencarian semantik dan RAG.",
    lessons: [
      {
        id: "ai5-l1",
        title: "Tokenisasi dan Vocabulary",
        minutes: 20,
        body: [
          "Model tidak membaca huruf — model membaca angka. Langkah pertama NLP selalu sama: pecah teks menjadi token (di sini: kata), kumpulkan semua kata unik menjadi vocabulary, lalu beri setiap kata nomor indeks. Kalimat apa pun sesudah itu bisa ditulis sebagai daftar angka.",
          "Tokenisasi sederhana pun butuh keputusan: huruf besar dan kecil dianggap sama (lowercase), tanda baca dibuang. Regex [a-z]+ mengambil hanya rangkaian huruf kecil, jadi 'Kucing makan ikan.' menjadi ['kucing', 'makan', 'ikan']. Tokenizer LLM sungguhan bekerja per potongan kata (subword), tapi idenya persis sama.",
          "Vocabulary diurutkan abjad supaya indeksnya stabil dan bisa diprediksi. Di sistem nyata, kata yang tidak ada di vocabulary adalah masalah tersendiri — itulah salah satu alasan tokenizer subword diciptakan.",
        ],
        example: {
          title: "Tokenisasi dan hitung kata dengan Counter",
          code: `import re
from collections import Counter

teks = "Kucing makan ikan, kucing tidur!"
token = re.findall(r"[a-z]+", teks.lower())
print(token)
print(Counter(token))
`,
        },
        exercise: {
          id: "ai5-l1",
          title: "Bangun vocabulary dan encode kalimat",
          minutes: 20,
          instruction: [
            "Tokenisasi tiga kalimat yang disediakan: lowercase, lalu ambil kata dengan regex [a-z]+.",
            "Bangun vocab kata -> indeks dari kata unik yang diurutkan abjad, cetak ukuran vocab, vocab-nya, dan encoding kalimat pertama.",
          ],
          starterCode: `import re

kalimat = [
    "Kucing makan ikan.",
    "Anjing makan daging!",
    "Kucing tidur.",
]

def tokenisasi(teks):
    return ______  # re.findall(r"[a-z]+", teks.lower())

semua_kata = []
for k in kalimat:
    semua_kata.extend(tokenisasi(k))

vocab = ______  # {kata: i for i, kata in enumerate(sorted(set(semua_kata)))}

encoding = [vocab[kata] for kata in tokenisasi(kalimat[0])]

print("ukuran vocab =", len(vocab))
print("vocab =", vocab)
print("encoding kalimat pertama =", encoding)
`,
          hints: [
            "tokenisasi: return re.findall(r\"[a-z]+\", teks.lower()) — pola [a-z]+ mengambil rangkaian huruf kecil saja, tanda baca otomatis terbuang.",
            "set(semua_kata) membuang duplikat, sorted(...) mengurutkan abjad, enumerate memberi nomor mulai dari 0.",
            "Dict comprehension: {kata: i for i, kata in enumerate(sorted(set(semua_kata)))}.",
          ],
          checks: [
            { label: "Ukuran vocab 6 kata unik", expectOutput: "ukuran vocab = 6" },
            {
              label: "Vocab terurut abjad dengan indeks mulai 0",
              expectOutput: "vocab = {'anjing': 0, 'daging': 1, 'ikan': 2, 'kucing': 3, 'makan': 4, 'tidur': 5}",
            },
            { label: "Encoding kalimat pertama [3, 4, 2]", expectOutput: "encoding kalimat pertama = [3, 4, 2]" },
          ],
        },
        explain: [
          "Kenapa teks harus diubah jadi angka dulu sebelum bisa diproses model?",
          "Apa yang terjadi kalau saat encoding muncul kata yang tidak ada di vocabulary? Bagaimana tokenizer subword menyelesaikan masalah itu?",
          "Kenapa vocabulary sebaiknya diurutkan atau dibuat stabil, bukan mengikuti urutan kemunculan kata?",
        ],
      },
      {
        id: "ai5-l2",
        title: "TF-IDF Sederhana",
        minutes: 25,
        body: [
          "Tidak semua kata sama pentingnya. Kata 'yang' muncul di mana-mana dan tidak memberi tahu isi dokumen, sedangkan kata 'kucing' jauh lebih informatif. TF-IDF memberi skor pada kata di sebuah dokumen dengan dua faktor: seberapa sering kata itu muncul di dokumen ini (term frequency), dan seberapa jarang kata itu muncul di seluruh koleksi (inverse document frequency).",
          "Rumus yang dipakai di sini: tf = jumlah kemunculan kata di dokumen dibagi total kata dokumen itu; idf = log(jumlah dokumen / jumlah dokumen yang mengandung kata). Skor TF-IDF adalah tf dikali idf. Kata yang ada di semua dokumen mendapat idf = log(1) = 0, alias tidak bernilai sama sekali — persis seperti kata 'yang'.",
          "TF-IDF adalah fondasi mesin pencari klasik dan masih dipakai untuk pencarian kata kunci (keyword search) sampai sekarang, sering dikombinasikan dengan pencarian embedding di sistem RAG modern.",
        ],
        example: {
          title: "IDF: kata umum vs kata langka",
          code: `import math

dokumen = [
    "kucing makan ikan",
    "anjing makan daging",
    "kucing tidur nyenyak",
]

for kata in ["makan", "ikan"]:
    df = sum(1 for d in dokumen if kata in d.split())
    idf = math.log(len(dokumen) / df)
    print(kata, "muncul di", df, "dokumen, idf =", round(idf, 3))
`,
        },
        exercise: {
          id: "ai5-l2",
          title: "Hitung TF-IDF untuk dua kata",
          minutes: 20,
          instruction: [
            "Untuk kata tertentu, hitung skor TF-IDF-nya di ketiga dokumen: tf = kemunculan / total kata dokumen, idf = math.log(3 / df).",
            "Cetak daftar skor (dibulatkan 3 angka desimal) untuk kata 'kucing' dan kata 'ikan'.",
          ],
          starterCode: `import math

dokumen = [
    "kucing makan ikan",
    "anjing makan daging",
    "kucing tidur nyenyak",
]

def tfidf(kata, dokumen):
    df = sum(1 for d in dokumen if kata in d.split())
    idf = ______  # math.log(len(dokumen) / df)
    skor = []
    for d in dokumen:
        kata_dok = d.split()
        tf = ______  # kata_dok.count(kata) / len(kata_dok)
        skor.append(round(tf * idf, 3))
    return skor

print("tfidf kucing =", tfidf("kucing", dokumen))
print("tfidf ikan =", tfidf("ikan", dokumen))
`,
          hints: [
            "df adalah jumlah dokumen yang mengandung kata itu; baris df sudah disediakan, tinggal pakai untuk idf.",
            "idf = math.log(len(dokumen) / df). Untuk 'kucing' df = 2, untuk 'ikan' df = 1.",
            "tf = kata_dok.count(kata) / len(kata_dok). Setiap dokumen berisi 3 kata, jadi tf kata yang muncul sekali adalah 1/3.",
          ],
          checks: [
            { label: "TF-IDF 'kucing' adalah [0.135, 0.0, 0.135]", expectOutput: "tfidf kucing = [0.135, 0.0, 0.135]" },
            { label: "TF-IDF 'ikan' adalah [0.366, 0.0, 0.0] (lebih langka, skor lebih tinggi)", expectOutput: "tfidf ikan = [0.366, 0.0, 0.0]" },
            { label: "Memakai math.log untuk IDF", expectCode: "math\\.log" },
          ],
        },
        explain: [
          "Kenapa kata yang muncul di semua dokumen mendapat skor TF-IDF nol?",
          "'Ikan' hanya muncul sekali, sama seperti 'kucing' di dokumen pertama. Kenapa skor 'ikan' lebih tinggi?",
          "Di sistem pencarian modern, kapan TF-IDF masih lebih baik daripada pencarian embedding, dan sebaliknya?",
        ],
      },
      {
        id: "ai5-l3",
        title: "Embedding dan Cosine Similarity",
        minutes: 25,
        body: [
          "Embedding mewakili kata (atau kalimat, atau dokumen) sebagai vektor angka, dengan sifat penting: makna yang mirip menghasilkan vektor yang arahnya mirip. Vektornya dipelajari dari data oleh model, bukan ditulis tangan — di latihan ini kita memakai vektor kecil buatan tangan supaya hitungannya bisa diikuti.",
          "Kemiripan dua vektor biasanya diukur dengan cosine similarity: dot product dibagi hasil kali panjang kedua vektor. Nilainya 1 kalau arahnya persis sama, 0 kalau tegak lurus (tidak berhubungan), -1 kalau berlawanan. Karena dibagi panjangnya, cosine hanya peduli arah, bukan besar vektor.",
          "Inilah mesin di balik pencarian semantik dan RAG: dokumen diubah jadi embedding, pertanyaan pengguna diubah jadi embedding, lalu dokumen dengan cosine similarity tertinggi diambil sebagai konteks. Skalanya saja yang berbeda — vektornya ratusan sampai ribuan dimensi, bukan tiga.",
        ],
        example: {
          title: "Cosine similarity dua vektor sederhana",
          code: `import math

def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    panjang_a = math.sqrt(sum(x * x for x in a))
    panjang_b = math.sqrt(sum(y * y for y in b))
    return dot / (panjang_a * panjang_b)

print("cosine [1,0] dan [1,1] =", round(cosine([1, 0], [1, 1]), 3))
print("cosine [1,0] dan [0,1] =", round(cosine([1, 0], [0, 1]), 3))
`,
        },
        exercise: {
          id: "ai5-l3",
          title: "Cari kata paling mirip dengan 'kucing'",
          minutes: 20,
          instruction: [
            "Lengkapi fungsi cosine: dot product dibagi hasil kali panjang kedua vektor.",
            "Lalu cari kata (selain 'kucing' sendiri) dengan cosine similarity tertinggi terhadap 'kucing', cetak kata dan skornya.",
          ],
          starterCode: `import math

embedding = {
    "kucing": [2, 1, 0],
    "anjing": [2, 0, 1],
    "ikan": [0, 1, 2],
    "burung": [0, 2, 1],
}

def cosine(a, b):
    dot = ______  # sum(x * y for x, y in zip(a, b))
    panjang_a = math.sqrt(sum(x * x for x in a))
    panjang_b = ______  # math.sqrt(sum(y * y for y in b))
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
          hints: [
            "Dot product: sum(x * y for x, y in zip(a, b)) — kalikan pasangan elemen, lalu jumlahkan.",
            "Panjang vektor b polanya sama dengan panjang a: math.sqrt(sum(y * y for y in b)).",
            "Loop pencarian kata terbaik sudah lengkap; kalau cosine-mu benar, 'anjing' menang dengan skor 0.8.",
          ],
          checks: [
            { label: "Kata paling mirip adalah anjing", expectOutput: "paling mirip dengan kucing: anjing" },
            { label: "Skor cosine tertinggi 0.8", expectOutput: "skor cosine = 0.8" },
            { label: "Cosine kucing-ikan 0.2", expectOutput: "cosine kucing-ikan = 0.2" },
          ],
        },
        explain: [
          "Kenapa cosine similarity membagi dengan panjang vektor? Apa bedanya dengan hanya memakai dot product?",
          "Jelaskan bagaimana cosine similarity dipakai di pencarian semantik / RAG, dari dokumen sampai jawaban.",
          "Embedding buatan tangan di latihan ini punya 3 dimensi. Apa keuntungan vektor ratusan dimensi di model sungguhan?",
        ],
      },
    ],
  },
  {
    id: "ai-fase-6",
    phaseLabel: "Fase 6",
    title: "LLM Engineering",
    goal: "Memakai LLM seperti engineer: menyusun pesan system dan user, mem-parsing output terstruktur, dan mengendalikan temperature serta budget token — dilatih dengan mock lokal berbentuk API sungguhan, tanpa API key.",
    lessons: [
      {
        id: "ai6-l1",
        title: "Prompt dan Panggilan API (Mock)",
        minutes: 20,
        body: [
          "API LLM modern menerima daftar pesan (messages), bukan satu string mentah. Setiap pesan punya role: system menetapkan perilaku asisten ('jawab singkat', 'kamu tutor Python'), user adalah pertanyaan pengguna, dan assistant adalah jawaban model sebelumnya. Hampir semua provider — OpenAI, Anthropic, dan yang kompatibel — memakai bentuk ini.",
          "Di fase ini kamu berlatih dengan MockLLM: kelas lokal yang meniru bentuk API sungguhan, client.chat(messages) mengembalikan dict bersarang choices -> message -> content, persis seperti respons API asli. Bedanya, jawabannya sudah ditentukan berdasarkan kata kunci di prompt, jadi tidak butuh API key dan hasilnya selalu sama. Kode yang kamu tulis di sini tinggal diganti client-nya saat memakai API sungguhan.",
          "Kebiasaan penting: jangan pernah mengasumsikan respons selalu sesuai harapan. Di kode produksi, akses bersarang seperti respon['choices'][0]['message']['content'] perlu dibungkus penanganan error — tapi pertama-tama, pahami dulu bentuk datanya.",
        ],
        example: {
          title: "Bentuk respons API LLM dan cara mengambil teksnya",
          code: `class MockLLM:
    def chat(self, messages):
        teks = "Halo Ahmad, siap belajar AI hari ini?"
        return {"choices": [{"message": {"role": "assistant", "content": teks}}]}

client = MockLLM()
respon = client.chat([{"role": "user", "content": "Halo!"}])
jawaban = respon["choices"][0]["message"]["content"]
print(jawaban)
`,
        },
        exercise: {
          id: "ai6-l1",
          title: "Susun pesan system + user, panggil mock, ambil jawabannya",
          minutes: 15,
          instruction: [
            "MockLLM sudah disediakan dan menjawab berdasarkan kata kunci di pesan terakhir. Tugasmu: susun messages berisi satu pesan system dan satu pesan user yang menanyakan apa itu embedding.",
            "Panggil client.chat(messages), ambil teks jawabannya dari struktur choices/message/content, lalu cetak.",
          ],
          starterCode: `class MockLLM:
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

messages = ______  # [{"role": "system", "content": "..."}, {"role": "user", "content": "Halo, apa itu embedding?"}]

respon = ______  # client.chat(messages)
jawaban = ______  # respon["choices"][0]["message"]["content"]
print(jawaban)
`,
          hints: [
            "messages adalah list berisi dua dict: yang pertama role-nya \"system\" dengan instruksi perilaku, yang kedua role-nya \"user\" dengan pertanyaanmu.",
            "Panggil mock-nya: respon = client.chat(messages).",
            "Teks jawaban bersarang di respon[\"choices\"][0][\"message\"][\"content\"].",
          ],
          checks: [
            {
              label: "Jawaban mock tentang embedding tercetak",
              expectOutput: "Embedding adalah vektor angka yang mewakili makna kata atau kalimat.",
            },
            { label: "Memakai pesan dengan role system", expectCode: "\"system\"|'system'" },
            { label: "Memanggil client.chat", expectCode: "\\.chat\\(" },
          ],
        },
        explain: [
          "Apa beda peran pesan system dan user? Beri contoh instruksi system yang mengubah perilaku jawaban.",
          "Kenapa API LLM memakai daftar pesan ber-role, bukan satu string prompt saja?",
          "Bagian mana dari kodemu yang berubah kalau MockLLM diganti client API sungguhan, dan mana yang tetap?",
        ],
      },
      {
        id: "ai6-l2",
        title: "Structured Output: Parsing Hasil LLM",
        minutes: 25,
        body: [
          "Untuk aplikasi sungguhan, jawaban LLM berupa paragraf bebas itu sulit dipakai program. Engineer meminta output terstruktur: format tetap yang bisa di-parsing, misalnya baris-baris 'kunci: nilai', atau JSON. Prompt-mu yang menentukan formatnya, kodemu yang mem-parsing dan memvalidasinya.",
          "Di latihan ini mock mengembalikan tiga baris: sentimen, skor, alasan. Tugasmu memecahnya menjadi dict, mengubah skor menjadi float, dan mencetak tiap field. Perhatikan detail kecil yang sering jadi bug: nilai bisa mengandung tanda titik dua, jadi pecah hanya pada titik dua pertama (split dengan maxsplit 1), dan selalu strip spasi di sekitar kunci dan nilai.",
          "Di produksi, parsing ini wajib defensif: model kadang menambah teks pembuka, mengubah kapitalisasi kunci, atau memberi skor di luar rentang. Validasi hasil parsing sebelum dipakai — jangan percaya output LLM mentah-mentah.",
        ],
        example: {
          title: "Parsing teks kunci: nilai menjadi dict",
          code: `teks = "nama: Ahmad\\nkota: Tangerang\\npekerjaan: web developer"

hasil = {}
for baris in teks.split("\\n"):
    kunci, nilai = baris.split(":", 1)
    hasil[kunci.strip()] = nilai.strip()

print(hasil)
print("kota =", hasil["kota"])
`,
        },
        exercise: {
          id: "ai6-l2",
          title: "Parsing output terstruktur dari mock LLM",
          minutes: 20,
          instruction: [
            "Minta mock menganalisis sentimen ulasan pelanggan; mock membalas tiga baris: sentimen, skor, alasan.",
            "Parsing balasan itu menjadi dict, ubah skor menjadi float, lalu cetak ketiga field sesuai format yang disediakan.",
          ],
          starterCode: `class MockLLM:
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
    kunci, nilai = ______  # baris.split(":", 1)
    hasil[kunci.strip()] = ______  # nilai.strip()

skor = ______  # float(hasil["skor"])

print("sentimen =", hasil["sentimen"])
print("skor =", skor)
print("alasan =", hasil["alasan"])
`,
          hints: [
            "Setiap baris berbentuk 'kunci: nilai'. Pecah dengan baris.split(\":\", 1) supaya titik dua di dalam nilai tidak ikut memecah.",
            "Simpan dengan hasil[kunci.strip()] = nilai.strip() untuk membuang spasi berlebih.",
            "Skor dari teks masih string; ubah dengan float(hasil[\"skor\"]) supaya bisa dipakai berhitung.",
          ],
          checks: [
            { label: "Sentimen ter-parsing: positif", expectOutput: "sentimen = positif" },
            { label: "Skor ter-parsing sebagai angka 0.9", expectOutput: "skor = 0.9" },
            { label: "Skor diubah memakai float()", expectCode: "float\\(" },
          ],
        },
        explain: [
          "Kenapa output terstruktur lebih berguna untuk aplikasi daripada jawaban paragraf bebas?",
          "Apa saja yang bisa salah saat mem-parsing output LLM sungguhan, dan bagaimana kamu memvalidasinya?",
          "Kenapa split(\":\", 1) lebih aman daripada split(\":\") untuk format kunci: nilai?",
        ],
      },
      {
        id: "ai6-l3",
        title: "Temperature, Sampling, dan Budget Token",
        minutes: 25,
        body: [
          "LLM tidak memilih kata berikutnya secara pasti — model menghasilkan distribusi probabilitas, lalu satu token di-sampling dari distribusi itu. Temperature mengendalikan seberapa acak sampling-nya: temperature 0 (atau mendekati 0) hampir selalu mengambil token paling mungkin sehingga jawaban stabil dan bisa diulang; temperature tinggi membuat jawaban lebih beragam dan kreatif, tapi juga lebih mudah melantur.",
          "Untuk tugas yang butuh konsistensi — klasifikasi, ekstraksi data, parsing — pakai temperature rendah. Untuk brainstorming dan penulisan kreatif, temperature lebih tinggi masuk akal. Di latihan ini sampling disimulasikan dengan random.choice dan seed tetap, prinsip yang sama dengan temperature 0: hasil yang bisa direproduksi.",
          "Token juga adalah satuan biaya dan batas konteks. Aturan praktis estimasi: jumlah token kira-kira 1.3 kali jumlah kata (untuk bahasa Inggris; bahasa Indonesia cenderung sedikit lebih boros). Engineer memeriksa estimasi ini sebelum memanggil API supaya tidak menabrak batas konteks atau membengkakkan biaya.",
        ],
        example: {
          title: "Estimasi token dan sampling dengan seed tetap",
          code: `import random

teks = "Belajar AI itu seru"
estimasi = int(len(teks.split()) * 1.3)
print("kata =", len(teks.split()))
print("estimasi token =", estimasi)

random.seed(42)
print("lempar dadu =", random.randint(1, 6))
`,
        },
        exercise: {
          id: "ai6-l3",
          title: "Cek budget token dan sampling yang bisa diulang",
          minutes: 15,
          instruction: [
            "Estimasi token prompt yang disediakan dengan rumus int(jumlah_kata * 1.3), lalu periksa apakah masih di dalam budget 50 token.",
            "Setelah itu lakukan sampling satu kata dari kandidat memakai random.seed(1) dan random.choice, lalu cetak hasilnya.",
          ],
          starterCode: `import random

prompt = "Jelaskan cara kerja embedding kepada pemula dengan contoh sederhana dan bahasa yang mudah dipahami"
budget = 50

estimasi = ______  # int(len(prompt.split()) * 1.3)
print("estimasi token =", estimasi)
print("dalam budget:", estimasi <= budget)

kandidat = ["apel", "jeruk", "mangga", "pisang"]
random.seed(1)
pilihan = ______  # random.choice(kandidat)
print("kata terpilih =", pilihan)
`,
          hints: [
            "Jumlah kata: len(prompt.split()). Estimasi tokennya int(jumlah_kata * 1.3) — prompt ini punya 14 kata.",
            "Perbandingan estimasi <= budget menghasilkan True atau False, langsung cetak saja.",
            "Sampling-nya: pilihan = random.choice(kandidat). Seed 1 membuat hasilnya sama setiap program dijalankan.",
          ],
          checks: [
            { label: "Estimasi token 18", expectOutput: "estimasi token = 18" },
            { label: "Prompt masih dalam budget", expectOutput: "dalam budget: True" },
            { label: "Sampling dengan seed 1 memilih jeruk", expectOutput: "kata terpilih = jeruk" },
          ],
        },
        explain: [
          "Kapan kamu memakai temperature rendah, dan kapan temperature tinggi? Beri contoh tugas untuk masing-masing.",
          "Kenapa seed tetap penting saat menguji aplikasi LLM, dan apa hubungannya dengan temperature 0?",
          "Apa risiko kalau prompt melebihi batas konteks model, dan bagaimana estimasi token membantumu mencegahnya?",
        ],
      },
    ],
  },
];
