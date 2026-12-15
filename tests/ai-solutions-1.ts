// Solusi lengkap latihan kurikulum AI bagian 1 (Fase 1-3).
// Hanya untuk test harness: memastikan setiap latihan bisa
// diselesaikan dan outputnya cocok dengan checks. File ini
// tidak pernah diimpor oleh aplikasi.

export const AI_SOLUTIONS_1: Record<string, string> = {
  "ai1-l1": `berat = 70
tinggi = 1.75

bmi = berat / (tinggi * tinggi)

if bmi < 18.5:
    kategori = "Kurus"
elif bmi < 25:
    kategori = "Normal"
elif bmi < 30:
    kategori = "Gemuk"
else:
    kategori = "Obesitas"

print(f"BMI: {round(bmi, 1)}")
print(f"Kategori: {kategori}")`,

  "ai1-l2": `kalimat = "ai belajar ai python ai data"

kata_list = kalimat.split()
frekuensi = {}

for kata in kata_list:
    frekuensi[kata] = frekuensi.get(kata, 0) + 1

terbanyak = ""
jumlah = 0
for kata in frekuensi:
    if frekuensi[kata] > jumlah:
        terbanyak = kata
        jumlah = frekuensi[kata]

print(f"Kata terbanyak: {terbanyak}")
print(f"Jumlah: {jumlah}")`,

  "ai1-l3": `def nilai_huruf(skor):
    if skor >= 85:
        return "A"
    if skor >= 70:
        return "B"
    if skor >= 55:
        return "C"
    return "D"

skor_list = [90, 72, 58, 40]

for skor in skor_list:
    print(f"{skor}: {nilai_huruf(skor)}")`,

  "ai1-l4": `class Dompet:
    def __init__(self, saldo_awal):
        self.saldo = saldo_awal

    def setor(self, jumlah):
        self.saldo += jumlah

    def tarik(self, jumlah):
        if jumlah > self.saldo:
            print("Saldo tidak cukup")
            return
        self.saldo -= jumlah

dompet = Dompet(100000)
dompet.setor(50000)
dompet.tarik(30000)
dompet.tarik(200000)
print(f"Saldo akhir: {dompet.saldo}")`,

  "ai2-l1": `import math

a = [1, 2, 3]
b = [4, 5, 6]

dot = 0
for i in range(len(a)):
    dot += a[i] * b[i]

jumlah_kuadrat = 0
for nilai in a:
    jumlah_kuadrat += nilai * nilai
panjang = math.sqrt(jumlah_kuadrat)

print(f"Dot product: {dot}")
print(f"Panjang vektor a: {round(panjang, 2)}")`,

  "ai2-l2": `A = [
    [1, 2, 3],
    [4, 5, 6],
]
B = [
    [7, 8],
    [9, 10],
    [11, 12],
]

hasil = []
for i in range(len(A)):
    baris_hasil = []
    for j in range(len(B[0])):
        total = 0
        for k in range(len(B)):
            total += A[i][k] * B[k][j]
        baris_hasil.append(total)
    hasil.append(baris_hasil)

for baris in hasil:
    print(baris)`,

  "ai2-l3": `import math

data = [2, 4, 4, 4, 5, 5, 7, 9]

mean = sum(data) / len(data)

jumlah_kuadrat = 0
for nilai in data:
    jumlah_kuadrat += (nilai - mean) ** 2
varians = jumlah_kuadrat / len(data)
std = math.sqrt(varians)

z_scores = []
for nilai in data:
    z = (nilai - mean) / std
    z_scores.append(round(z, 2))

print(f"Mean: {round(mean, 2)}")
print(f"Std: {round(std, 2)}")
print(f"Z-score: {z_scores}")`,

  "ai3-l1": `x_data = [1, 2, 3, 4, 5]
y_data = [3, 5, 7, 9, 11]

w = 0.0
b = 0.0
learning_rate = 0.01

for epoch in range(1000):
    dw = 0
    db = 0
    for i in range(len(x_data)):
        prediksi = w * x_data[i] + b
        error = prediksi - y_data[i]
        dw += 2 * error * x_data[i] / len(x_data)
        db += 2 * error / len(x_data)
    w -= learning_rate * dw
    b -= learning_rate * db

print(f"w: {round(w, 1)}")
print(f"b: {round(b, 1)}")
print(f"Prediksi x=6: {round(w * 6 + b, 1)}")`,

  "ai3-l2": `import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

x_data = [-2, -1, 1, 2]
y_data = [0, 0, 1, 1]

w = 0.0
b = 0.0
learning_rate = 0.5

for epoch in range(1000):
    dw = 0
    db = 0
    for i in range(len(x_data)):
        prediksi = sigmoid(w * x_data[i] + b)
        error = prediksi - y_data[i]
        dw += error * x_data[i] / len(x_data)
        db += error / len(x_data)
    w -= learning_rate * dw
    b -= learning_rate * db

def prediksi_kelas(x):
    probabilitas = sigmoid(w * x + b)
    if probabilitas >= 0.5:
        return 1
    return 0

print(f"sigmoid(0): {round(sigmoid(0), 2)}")
print(f"Prediksi -2: {prediksi_kelas(-2)}")
print(f"Prediksi 2: {prediksi_kelas(2)}")`,

  "ai3-l3": `import math

data = [
    ((1, 1), "A"),
    ((1, 2), "A"),
    ((2, 1), "A"),
    ((8, 8), "B"),
    ((8, 9), "B"),
    ((9, 8), "B"),
]

def jarak(titik_a, titik_b):
    total = 0
    for i in range(len(titik_a)):
        selisih = titik_a[i] - titik_b[i]
        total += selisih * selisih
    return math.sqrt(total)

def knn(query, k):
    jarak_list = []
    for titik, label in data:
        jarak_list.append((jarak(query, titik), label))
    jarak_list.sort()
    tetangga = jarak_list[:k]

    suara = {}
    for _, label in tetangga:
        suara[label] = suara.get(label, 0) + 1

    label_terbaik = ""
    suara_terbanyak = 0
    for label in suara:
        if suara[label] > suara_terbanyak:
            label_terbaik = label
            suara_terbanyak = suara[label]
    return label_terbaik

for query in [(2, 2), (8, 7)]:
    print(f"Prediksi {query}: {knn(query, 3)}")`,

  "ai3-l4": `y_true = [1, 0, 1, 1, 0, 0, 1, 0]
y_pred = [1, 0, 0, 1, 0, 1, 1, 0]

tp = 0
fp = 0
tn = 0
fn = 0

for asli, prediksi in zip(y_true, y_pred):
    if asli == 1 and prediksi == 1:
        tp += 1
    elif asli == 0 and prediksi == 1:
        fp += 1
    elif asli == 0 and prediksi == 0:
        tn += 1
    else:
        fn += 1

akurasi = (tp + tn) / len(y_true)
print(f"Akurasi: {round(akurasi, 2)}")
print(f"TP: {tp}")
print(f"FP: {fp}")
print(f"TN: {tn}")
print(f"FN: {fn}")`,
};
