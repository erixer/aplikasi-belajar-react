import type { AiPhase } from "./curriculum-ai";

export const AI_PHASES_1: AiPhase[] = [
  {
    id: "ai-fase-1",
    phaseLabel: "Fase 1",
    title: "Fondasi Python",
    goal: "Menguasai dasar Python yang dipakai di semua kode AI: variabel, list, dict, fungsi, dan class.",
    lessons: [
      {
        id: "ai1-l1",
        title: "Variabel, Tipe Data, dan print",
        minutes: 20,
        body: [
          "Di Python, variabel dibuat cukup dengan tanda sama dengan, tanpa deklarasi tipe. Tipe data dasar yang paling sering dipakai: int untuk bilangan bulat, float untuk bilangan desimal, str untuk teks, dan bool untuk True/False. Python menentukan tipenya dari nilai yang kamu berikan.",
          "print() menampilkan nilai ke layar. Untuk menggabungkan teks dan variabel, pakai f-string: tulis huruf f sebelum tanda kutip, lalu masukkan variabel di dalam kurung kurawal. Ini cara paling bersih dan paling sering dipakai di kode AI untuk menampilkan hasil training, akurasi, dan sebagainya.",
          "Keputusan bercabang memakai if, elif, dan else. Perhatikan indentasi: blok di bawah if harus menjorok 4 spasi, dan indentasi inilah yang menentukan struktur program di Python, bukan kurung kurawal seperti di JavaScript. Untuk membulatkan angka desimal saat ditampilkan, pakai round(angka, jumlah_desimal).",
        ],
        example: {
          title: "Variabel, f-string, dan if/elif",
          code: `nama = "Ahmad"
umur = 25
tinggi = 1.75

print(f"Halo, {nama}!")
print(f"Umur: {umur} tahun")
print(f"Tinggi dibulatkan: {round(tinggi, 1)} meter")

if umur >= 17:
    print("Sudah punya KTP")
elif umur >= 12:
    print("Remaja")
else:
    print("Anak-anak")`,
        },
        exercise: {
          id: "ai1-l1",
          title: "Kalkulator BMI",
          minutes: 15,
          instruction: [
            "Hitung BMI dari berat dan tinggi yang sudah diberikan: BMI = berat / (tinggi * tinggi).",
            "Tentukan kategori dengan if/elif: di bawah 18.5 'Kurus', di bawah 25 'Normal', di bawah 30 'Gemuk', selain itu 'Obesitas'.",
            "Cetak BMI yang dibulatkan 1 angka desimal dengan round(), lalu cetak kategorinya.",
          ],
          starterCode: `berat = 70
tinggi = 1.75

# TODO: hitung BMI = berat / (tinggi * tinggi)
bmi = ______

# TODO: tentukan kategori dengan if/elif/else
if bmi < ______:
    kategori = "Kurus"
elif bmi < ______:
    kategori = "Normal"
elif bmi < ______:
    kategori = "Gemuk"
else:
    kategori = "Obesitas"

print(f"BMI: {round(bmi, 1)}")
print(f"Kategori: {kategori}")`,
          hints: [
            "Rumusnya persis seperti di instruksi: berat dibagi tinggi kuadrat. Tinggi kuadrat bisa ditulis tinggi * tinggi atau tinggi ** 2.",
            "Batas kategorinya berurutan dari kecil ke besar: 18.5, lalu 25, lalu 30. Karena elif hanya dicek kalau kondisi sebelumnya gagal, kamu tidak perlu menulis batas bawah lagi.",
            "Dengan berat 70 dan tinggi 1.75, BMI-nya sekitar 22.857, jadi setelah round(..., 1) tampil 22.9 dan kategorinya Normal.",
          ],
          checks: [
            { label: "BMI tercetak 22.9", expectOutput: "22.9" },
            { label: "Kategori tercetak Normal", expectOutput: "Normal" },
            { label: "Memakai round() untuk membulatkan", expectCode: "round" },
          ],
        },
        explain: [
          "Jelaskan dengan suara keras: apa bedanya int, float, dan str, dan kenapa Python tidak butuh deklarasi tipe?",
          "Jelaskan dengan suara keras: bagaimana f-string menyisipkan variabel ke dalam teks?",
          "Jelaskan dengan suara keras: kenapa urutan kondisi if/elif dari batas terkecil ke terbesar itu penting?",
        ],
      },
      {
        id: "ai1-l2",
        title: "List dan Dictionary",
        minutes: 25,
        body: [
          "List adalah urutan nilai dalam kurung siku, misalnya [10, 20, 30]. Indeksnya mulai dari 0, len() menghitung jumlah elemen, dan append() menambah elemen di akhir. Di AI, list adalah wadah utama untuk data: satu list bisa berisi semua nilai fitur, semua label, atau semua hasil prediksi.",
          "Dictionary menyimpan pasangan kunci-nilai dalam kurung kurawal, misalnya {'nama': 'Ahmad', 'umur': 25}. Nilai diambil lewat kuncinya. Metode get(kunci, nilai_default) sangat berguna saat menghitung frekuensi: kalau kunci belum ada, ia mengembalikan nilai default alih-alih error.",
          "Pola menghitung frekuensi dengan dict adalah pola yang akan kamu temui terus: di pemrosesan teks untuk menghitung kata, di klasifikasi untuk menghitung suara kelas, dan di mana-mana. Kuasai pola 'dict.get(kunci, 0) + 1' ini sekarang.",
        ],
        example: {
          title: "List dan dict untuk menghitung warna",
          code: `warna = ["merah", "biru", "merah", "hijau", "biru", "merah"]
print(f"Jumlah data: {len(warna)}")
print(f"Elemen pertama: {warna[0]}")

hitungan = {}
for w in warna:
    hitungan[w] = hitungan.get(w, 0) + 1

print(hitungan)
print(f"Merah muncul {hitungan['merah']} kali")`,
        },
        exercise: {
          id: "ai1-l2",
          title: "Kata Paling Sering Muncul",
          minutes: 20,
          instruction: [
            "Pecah kalimat menjadi list kata dengan split(), lalu hitung frekuensi tiap kata memakai dictionary dan get().",
            "Cari kata dengan frekuensi tertinggi dengan loop manual.",
            "Cetak kata terbanyak dan jumlah kemunculannya.",
          ],
          starterCode: `kalimat = "ai belajar ai python ai data"

kata_list = kalimat.split()
frekuensi = {}

# TODO: hitung frekuensi tiap kata
for kata in kata_list:
    frekuensi[kata] = ______

# TODO: cari kata dengan frekuensi tertinggi
terbanyak = ""
jumlah = 0
for kata in frekuensi:
    if frekuensi[kata] > ______:
        terbanyak = kata
        jumlah = ______

print(f"Kata terbanyak: {terbanyak}")
print(f"Jumlah: {jumlah}")`,
          hints: [
            "Untuk menghitung: frekuensi.get(kata, 0) mengambil hitungan saat ini (atau 0 kalau kata belum pernah terlihat), lalu tambah 1.",
            "Di loop pencarian, bandingkan frekuensi[kata] dengan jumlah tertinggi yang sudah kamu simpan. Kalau lebih besar, perbarui terbanyak dan jumlah.",
            "Kalimatnya berisi 'ai' sebanyak 3 kali, jadi output yang benar adalah kata 'ai' dengan jumlah 3.",
          ],
          checks: [
            { label: "Kata terbanyak tercetak ai", expectOutput: "Kata terbanyak: ai" },
            { label: "Jumlah kemunculan tercetak 3", expectOutput: "Jumlah: 3" },
            { label: "Memakai .get() pada dictionary", expectCode: "\\.get\\(" },
          ],
        },
        explain: [
          "Jelaskan dengan suara keras: kapan kamu memakai list dan kapan memakai dictionary?",
          "Jelaskan dengan suara keras: apa yang dilakukan frekuensi.get(kata, 0) kalau kata belum ada di dict?",
          "Jelaskan dengan suara keras: bagaimana loop pencarian menemukan kata dengan frekuensi tertinggi?",
        ],
      },
      {
        id: "ai1-l3",
        title: "Fungsi dan Kontrol Alur",
        minutes: 25,
        body: [
          "Fungsi dibuat dengan kata kunci def, menerima parameter, dan mengembalikan hasil dengan return. Return menghentikan fungsi saat itu juga, jadi pola umum di Python adalah serangkaian if yang masing-masing langsung return, tanpa else. Hampir semua kode AI dibungkus fungsi: fungsi prediksi, fungsi hitung loss, fungsi training.",
          "Loop for mengulang isi list satu per satu, sedangkan range(n) menghasilkan angka 0 sampai n-1. Loop while berjalan selama kondisinya True. Untuk training model nanti, kamu akan memakai for epoch in range(...) ribuan kali, jadi biasakan diri dengan pola ini.",
          "Perbedaan penting: print hanya menampilkan, return mengembalikan nilai yang bisa dipakai kode lain. Fungsi yang baik mengembalikan nilai; yang mencetak adalah kode pemanggilnya.",
        ],
        example: {
          title: "Fungsi dengan return dan loop",
          code: `def kuadrat(x):
    return x * x

def status_suhu(suhu):
    if suhu >= 30:
        return "Panas"
    if suhu >= 20:
        return "Sejuk"
    return "Dingin"

for angka in [2, 3, 4]:
    print(f"{angka} kuadrat = {kuadrat(angka)}")

for suhu in [35, 25, 10]:
    print(f"{suhu} derajat: {status_suhu(suhu)}")`,
        },
        exercise: {
          id: "ai1-l3",
          title: "Konversi Nilai ke Huruf",
          minutes: 15,
          instruction: [
            "Buat fungsi nilai_huruf(skor) yang mengembalikan 'A' untuk skor >= 85, 'B' untuk >= 70, 'C' untuk >= 55, dan 'D' selain itu.",
            "Loop daftar skor yang diberikan dan cetak tiap skor beserta hurufnya, format '90: A'.",
          ],
          starterCode: `# TODO: lengkapi fungsi nilai_huruf
def nilai_huruf(skor):
    if skor >= ______:
        return "A"
    if skor >= ______:
        return "B"
    if skor >= ______:
        return "C"
    return ______

skor_list = [90, 72, 58, 40]

for skor in skor_list:
    print(f"{skor}: {nilai_huruf(skor)}")`,
          hints: [
            "Batasnya dari instruksi: A mulai 85, B mulai 70, C mulai 55. Urutkan dari yang terbesar karena return menghentikan fungsi.",
            "Kalau tidak ada kondisi yang cocok, fungsi jatuh ke return terakhir, yaitu huruf untuk skor terendah.",
            "Hasil yang benar: 90 dapat A, 72 dapat B, 58 dapat C, 40 dapat D.",
          ],
          checks: [
            { label: "Skor 90 tercetak sebagai A", expectOutput: "90: A" },
            { label: "Skor 40 tercetak sebagai D", expectOutput: "40: D" },
            { label: "Ada fungsi nilai_huruf", expectCode: "def nilai_huruf" },
          ],
        },
        explain: [
          "Jelaskan dengan suara keras: apa bedanya return dan print di dalam fungsi?",
          "Jelaskan dengan suara keras: kenapa fungsi nilai_huruf tidak butuh else sama sekali?",
          "Jelaskan dengan suara keras: bagaimana for loop memproses tiap elemen list satu per satu?",
        ],
      },
      {
        id: "ai1-l4",
        title: "Class dan Objek",
        minutes: 30,
        body: [
          "Class adalah cetakan untuk membuat objek yang menggabungkan data dan perilaku. Di Python, __init__ adalah konstruktor yang berjalan saat objek dibuat, dan self merujuk ke objek itu sendiri. Setiap metode menerima self sebagai parameter pertama, dan data objek disimpan sebagai self.nama_atribut.",
          "Ini bukan sekadar teori: library AI seperti scikit-learn dan PyTorch semuanya berbentuk class. Model adalah objek, kamu memanggil model.fit(data) untuk melatih dan model.predict(data) untuk memprediksi. Kalau kamu paham class, API library AI akan terasa masuk akal.",
          "Metode bisa menjaga aturan bisnis: misalnya metode tarik menolak penarikan yang melebihi saldo. Data dan aturan yang menjaganya tinggal di tempat yang sama, persis seperti service class yang mungkin sudah kamu kenal dari Laravel.",
        ],
        example: {
          title: "Class sederhana dengan atribut dan metode",
          code: `class Counter:
    def __init__(self):
        self.nilai = 0

    def tambah(self):
        self.nilai += 1

    def reset(self):
        self.nilai = 0

c = Counter()
c.tambah()
c.tambah()
c.tambah()
print(f"Nilai counter: {c.nilai}")
c.reset()
print(f"Setelah reset: {c.nilai}")`,
        },
        exercise: {
          id: "ai1-l4",
          title: "Class Dompet",
          minutes: 20,
          instruction: [
            "Lengkapi class Dompet: __init__ menyimpan saldo awal, setor(jumlah) menambah saldo.",
            "tarik(jumlah) mengurangi saldo, tetapi kalau jumlah melebihi saldo, cetak 'Saldo tidak cukup' dan jangan ubah saldo.",
            "Skenario di bawah sudah ditulis; saldo akhir yang benar adalah 120000.",
          ],
          starterCode: `class Dompet:
    def __init__(self, saldo_awal):
        # TODO: simpan saldo awal
        self.saldo = ______

    def setor(self, jumlah):
        # TODO: tambah saldo
        ______

    def tarik(self, jumlah):
        # TODO: tolak kalau jumlah melebihi saldo
        if jumlah > ______:
            print("Saldo tidak cukup")
            return
        ______

dompet = Dompet(100000)
dompet.setor(50000)
dompet.tarik(30000)
dompet.tarik(200000)
print(f"Saldo akhir: {dompet.saldo}")`,
          hints: [
            "Di __init__, simpan parameter ke atribut: self.saldo diisi dari saldo_awal.",
            "setor menambah: self.saldo += jumlah. tarik yang berhasil mengurangi dengan cara yang sama.",
            "Hitung manual: 100000 + 50000 - 30000 = 120000, dan penarikan 200000 harus ditolak karena melebihi saldo.",
          ],
          checks: [
            { label: "Penarikan berlebih ditolak", expectOutput: "Saldo tidak cukup" },
            { label: "Saldo akhir tercetak 120000", expectOutput: "Saldo akhir: 120000" },
            { label: "Ada class Dompet", expectCode: "class Dompet" },
          ],
        },
        explain: [
          "Jelaskan dengan suara keras: apa peran __init__ dan self dalam sebuah class?",
          "Jelaskan dengan suara keras: kenapa aturan 'tidak boleh overdraw' ditaruh di dalam metode tarik, bukan di kode pemanggil?",
          "Jelaskan dengan suara keras: bagaimana pola class ini mirip model AI dengan metode fit dan predict?",
        ],
      },
    ],
  },
  {
    id: "ai-fase-2",
    phaseLabel: "Fase 2",
    title: "Matematika dan Data",
    goal: "Memahami vektor, matriks, dan statistik dasar yang menjadi fondasi semua model machine learning.",
    lessons: [
      {
        id: "ai2-l1",
        title: "Vektor dan Dot Product",
        minutes: 25,
        body: [
          "Vektor adalah daftar angka yang mewakili satu data. Misalnya satu rumah bisa diwakili vektor [luas, jumlah_kamar, jarak_ke_pusat]. Di AI, hampir semua data diubah menjadi vektor: teks menjadi embedding, gambar menjadi deretan piksel, pengguna menjadi vektor preferensi.",
          "Dot product adalah operasi terpenting: kalikan elemen yang bersesuaian lalu jumlahkan semuanya. Saat model linear menghitung prediksi, yang sebenarnya terjadi adalah dot product antara vektor fitur dan vektor bobot, ditambah bias. Kemiripan dua vektor juga diukur dari dot product-nya.",
          "Panjang (magnitude) vektor dihitung dengan akar kuadrat dari jumlah kuadrat elemennya, memakai math.sqrt. Ini adalah teorema Pythagoras yang diperluas ke banyak dimensi, dan menjadi dasar perhitungan jarak di fase berikutnya.",
        ],
        example: {
          title: "Menjumlahkan dan mengskalakan vektor",
          code: `import math

a = [1, 2, 3]
b = [10, 20, 30]

jumlah = []
for i in range(len(a)):
    jumlah.append(a[i] + b[i])
print(f"a + b = {jumlah}")

skala = []
for nilai in a:
    skala.append(nilai * 2)
print(f"a * 2 = {skala}")
print(f"Akar 25 = {math.sqrt(25)}")`,
        },
        exercise: {
          id: "ai2-l1",
          title: "Dot Product dan Panjang Vektor",
          minutes: 20,
          instruction: [
            "Hitung dot product vektor a dan b dengan loop: jumlahkan a[i] * b[i] untuk semua i.",
            "Hitung panjang vektor a: akar kuadrat dari jumlah kuadrat elemennya, memakai math.sqrt.",
            "Cetak dot product dan panjang vektor a yang dibulatkan 2 angka desimal.",
          ],
          starterCode: `import math

a = [1, 2, 3]
b = [4, 5, 6]

# TODO: hitung dot product
dot = 0
for i in range(len(a)):
    dot += ______

# TODO: hitung panjang vektor a
jumlah_kuadrat = 0
for nilai in a:
    jumlah_kuadrat += ______
panjang = math.sqrt(______)

print(f"Dot product: {dot}")
print(f"Panjang vektor a: {round(panjang, 2)}")`,
          hints: [
            "Dot product: tiap pasangan elemen dikalikan, hasilnya diakumulasi ke variabel dot. Pasangannya adalah a[i] dengan b[i].",
            "Untuk panjang vektor, akumulasikan kuadrat tiap elemen (nilai * nilai), baru ambil akar kuadratnya di akhir.",
            "Hitung manual: dot = 1*4 + 2*5 + 3*6 = 32. Panjang a = akar(1 + 4 + 9) = akar(14) ≈ 3.74.",
          ],
          checks: [
            { label: "Dot product tercetak 32", expectOutput: "Dot product: 32" },
            { label: "Panjang vektor tercetak 3.74", expectOutput: "Panjang vektor a: 3.74" },
            { label: "Memakai math.sqrt", expectCode: "sqrt" },
          ],
        },
        explain: [
          "Jelaskan dengan suara keras: apa itu vektor dan kenapa data AI selalu diubah menjadi vektor?",
          "Jelaskan dengan suara keras: langkah demi langkah, bagaimana dot product [1,2,3] dan [4,5,6] menghasilkan 32?",
          "Jelaskan dengan suara keras: kenapa panjang vektor memakai akar dari jumlah kuadrat?",
        ],
      },
      {
        id: "ai2-l2",
        title: "Matriks: Transpose dan Perkalian",
        minutes: 35,
        body: [
          "Matriks adalah tabel angka: list yang berisi list. Satu dataset adalah matriks, di mana tiap baris adalah satu data dan tiap kolom adalah satu fitur. Bobot neural network juga matriks. Memahami cara mengakses elemen matriks[baris][kolom] adalah keterampilan dasar yang tidak bisa ditawar.",
          "Transpose membalik baris menjadi kolom: elemen di posisi [i][j] pindah ke [j][i]. Operasi ini muncul terus di rumus machine learning, misalnya saat menghitung gradien.",
          "Perkalian matriks menggabungkan keduanya: elemen hasil[i][j] adalah dot product baris i dari matriks pertama dengan kolom j dari matriks kedua. Syaratnya, jumlah kolom matriks pertama harus sama dengan jumlah baris matriks kedua. Seluruh neural network pada dasarnya adalah perkalian matriks berulang ditambah fungsi aktivasi.",
        ],
        example: {
          title: "Mengakses elemen dan transpose matriks",
          code: `matriks = [
    [1, 2, 3],
    [4, 5, 6],
]

print(f"Baris pertama: {matriks[0]}")
print(f"Elemen baris 1 kolom 2: {matriks[1][2]}")

transpose = []
for j in range(len(matriks[0])):
    baris_baru = []
    for i in range(len(matriks)):
        baris_baru.append(matriks[i][j])
    transpose.append(baris_baru)

for baris in transpose:
    print(baris)`,
        },
        exercise: {
          id: "ai2-l2",
          title: "Perkalian Matriks 2x3 dengan 3x2",
          minutes: 25,
          instruction: [
            "Kalikan matriks A (2x3) dengan B (3x2) memakai tiga loop bersarang: baris i, kolom j, dan indeks k untuk dot product.",
            "Hasilnya matriks 2x2; cetak tiap baris hasil dalam satu baris.",
          ],
          starterCode: `A = [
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
            # TODO: akumulasikan dot product baris i A dengan kolom j B
            total += ______
        baris_hasil.append(total)
    hasil.append(baris_hasil)

for baris in hasil:
    print(baris)`,
          hints: [
            "Elemen yang dikalikan adalah A[i][k] (baris i, bergerak sepanjang kolom) dengan B[k][j] (kolom j, bergerak sepanjang baris).",
            "Indeks k berjalan sebanyak kolom A, yang sama dengan baris B, yaitu 3. Itulah syarat perkalian matriks.",
            "Cek manual elemen pertama: 1*7 + 2*9 + 3*11 = 58. Baris hasilnya [58, 64] dan [139, 154].",
          ],
          checks: [
            { label: "Baris pertama hasil [58, 64]", expectOutput: "[58, 64]" },
            { label: "Baris kedua hasil [139, 154]", expectOutput: "[139, 154]" },
            { label: "Memakai loop bersarang dengan range", expectCode: "for i in range" },
          ],
        },
        explain: [
          "Jelaskan dengan suara keras: kenapa dataset bisa dilihat sebagai matriks, dan apa arti baris serta kolomnya?",
          "Jelaskan dengan suara keras: bagaimana elemen hasil[0][0] dihitung dari A dan B?",
          "Jelaskan dengan suara keras: kenapa jumlah kolom matriks pertama harus sama dengan jumlah baris matriks kedua?",
        ],
      },
      {
        id: "ai2-l3",
        title: "Statistik: Mean, Varians, Normalisasi",
        minutes: 30,
        body: [
          "Mean adalah rata-rata: jumlah semua nilai dibagi banyaknya nilai. Varians mengukur seberapa menyebar data dari mean-nya, yaitu rata-rata kuadrat selisih tiap nilai terhadap mean. Standar deviasi adalah akar varians, dan satuannya sama dengan satuan data asli sehingga lebih mudah ditafsirkan.",
          "Masalah nyata di machine learning: fitur punya skala yang jauh berbeda. Luas rumah ratusan, jumlah kamar satuan. Model akan didominasi fitur berskala besar. Solusinya normalisasi z-score: kurangi tiap nilai dengan mean, lalu bagi dengan standar deviasi. Hasilnya data berpusat di 0 dengan sebaran 1.",
          "Normalisasi bukan hiasan; gradient descent yang akan kamu pelajari di fase berikutnya bisa gagal konvergen kalau skala fitur berantakan. Hampir semua pipeline ML serius menormalisasi data sebelum training.",
        ],
        example: {
          title: "Mean dan sebaran data sederhana",
          code: `import math

data = [10, 20, 30, 40]
mean = sum(data) / len(data)
print(f"Mean: {mean}")

selisih_kuadrat = []
for nilai in data:
    selisih_kuadrat.append((nilai - mean) ** 2)
varians = sum(selisih_kuadrat) / len(data)
print(f"Varians: {varians}")
print(f"Standar deviasi: {round(math.sqrt(varians), 2)}")`,
        },
        exercise: {
          id: "ai2-l3",
          title: "Z-Score Normalisasi",
          minutes: 25,
          instruction: [
            "Hitung mean dan standar deviasi dari data yang diberikan (varians = rata-rata kuadrat selisih terhadap mean).",
            "Normalisasi tiap nilai dengan z-score: (nilai - mean) / standar_deviasi, dibulatkan 2 angka desimal.",
            "Cetak mean, standar deviasi, dan list hasil normalisasi.",
          ],
          starterCode: `import math

data = [2, 4, 4, 4, 5, 5, 7, 9]

# TODO: hitung mean
mean = ______

# TODO: hitung varians lalu standar deviasi
jumlah_kuadrat = 0
for nilai in data:
    jumlah_kuadrat += ______
varians = jumlah_kuadrat / len(data)
std = math.sqrt(______)

# TODO: normalisasi tiap nilai
z_scores = []
for nilai in data:
    z = ______
    z_scores.append(round(z, 2))

print(f"Mean: {round(mean, 2)}")
print(f"Std: {round(std, 2)}")
print(f"Z-score: {z_scores}")`,
          hints: [
            "Mean adalah sum(data) dibagi len(data). Untuk data ini hasilnya tepat 5.",
            "Selisih kuadrat tiap nilai adalah (nilai - mean) ** 2. Jumlahnya 32, dibagi 8 menghasilkan varians 4, jadi std = 2.",
            "Z-score nilai terkecil: (2 - 5) / 2 = -1.5. Nilai terbesar: (9 - 5) / 2 = 2.0.",
          ],
          checks: [
            { label: "Mean tercetak 5.0", expectOutput: "Mean: 5.0" },
            { label: "Standar deviasi tercetak 2.0", expectOutput: "Std: 2.0" },
            { label: "Z-score pertama -1.5 dan terakhir 2.0", expectOutput: "[-1.5, -0.5, -0.5, -0.5, 0.0, 0.0, 1.0, 2.0]" },
          ],
        },
        explain: [
          "Jelaskan dengan suara keras: apa bedanya mean, varians, dan standar deviasi?",
          "Jelaskan dengan suara keras: kenapa fitur dengan skala berbeda harus dinormalisasi sebelum training?",
          "Jelaskan dengan suara keras: apa arti z-score -1.5 untuk nilai pertama pada data latihan?",
        ],
      },
    ],
  },
  {
    id: "ai-fase-3",
    phaseLabel: "Fase 3",
    title: "Machine Learning Klasik dari Nol",
    goal: "Membangun model ML pertama dari nol: regresi, klasifikasi logistik, k-NN, dan evaluasi model.",
    lessons: [
      {
        id: "ai3-l1",
        title: "Regresi Linear dengan Gradient Descent",
        minutes: 40,
        body: [
          "Regresi linear memprediksi angka dengan rumus y = w * x + b. Tugas training adalah mencari w (bobot) dan b (bias) yang membuat prediksi sedekat mungkin dengan data asli. Kedekatan itu diukur dengan loss: rata-rata kuadrat error antara prediksi dan nilai sebenarnya.",
          "Gradient descent adalah cara mencarinya: mulai dari w dan b sembarang, hitung gradien (arah yang membuat loss naik paling curam), lalu melangkah ke arah sebaliknya sejauh learning rate. Ulangi ribuan kali. Turunan loss terhadap w adalah rata-rata 2 * error * x, dan terhadap b adalah rata-rata 2 * error.",
          "Learning rate menentukan ukuran langkah. Terlalu besar, model melompat-lompat dan loss meledak. Terlalu kecil, training lambat. Menyetel learning rate adalah keterampilan inti AI engineer, dan mekanisme yang sama persis dipakai melatih neural network raksasa, hanya skalanya yang berbeda.",
        ],
        example: {
          title: "Menghitung loss untuk satu tebakan w dan b",
          code: `x_data = [1, 2, 3]
y_data = [3, 5, 7]

w = 1.0
b = 0.0

total_error = 0
for i in range(len(x_data)):
    prediksi = w * x_data[i] + b
    error = prediksi - y_data[i]
    total_error += error * error
    print(f"x={x_data[i]} prediksi={prediksi} asli={y_data[i]}")

loss = total_error / len(x_data)
print(f"Loss: {round(loss, 2)}")`,
        },
        exercise: {
          id: "ai3-l1",
          title: "Latih Regresi y = 2x + 1",
          minutes: 30,
          instruction: [
            "Data mengikuti pola y = 2x + 1. Latih w dan b mulai dari 0 dengan gradient descent, learning rate 0.01, selama 1000 epoch.",
            "Di tiap epoch, hitung gradien dw dan db dari seluruh data, lalu perbarui w dan b berlawanan arah gradien.",
            "Cetak w dan b dibulatkan 1 angka desimal, plus prediksi untuk x = 6.",
          ],
          starterCode: `x_data = [1, 2, 3, 4, 5]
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
        # TODO: akumulasikan gradien dw dan db
        dw += ______
        db += ______
    # TODO: perbarui w dan b berlawanan arah gradien
    w -= ______
    b -= ______

print(f"w: {round(w, 1)}")
print(f"b: {round(b, 1)}")
print(f"Prediksi x=6: {round(w * 6 + b, 1)}")`,
          hints: [
            "Gradien terhadap w: 2 * error * x / n. Gradien terhadap b: 2 * error / n, dengan n = len(x_data).",
            "Pembaruan selalu mengurangi: w dikurangi learning_rate * dw, begitu juga b. Tanda minus inilah yang membuat loss turun.",
            "Kalau benar, setelah 1000 epoch w mendekati 2.0, b mendekati 1.0, dan prediksi x=6 adalah 13.0.",
          ],
          checks: [
            { label: "w hasil training 2.0", expectOutput: "w: 2.0" },
            { label: "b hasil training 1.0", expectOutput: "b: 1.0" },
            { label: "Prediksi x=6 adalah 13.0", expectOutput: "Prediksi x=6: 13.0" },
          ],
        },
        explain: [
          "Jelaskan dengan suara keras: apa yang sebenarnya dicari saat model 'training' pada regresi linear?",
          "Jelaskan dengan suara keras: kenapa w diperbarui dengan dikurangi gradien, bukan ditambah?",
          "Jelaskan dengan suara keras: apa yang terjadi kalau learning rate dibuat 100 kali lebih besar?",
        ],
      },
      {
        id: "ai3-l2",
        title: "Klasifikasi Logistik dan Sigmoid",
        minutes: 40,
        body: [
          "Klasifikasi menjawab pertanyaan ya/tidak: spam atau bukan, lolos atau tidak. Regresi logistik mengambil skor linear w * x + b lalu melewatkannya ke fungsi sigmoid, yang memampatkan angka berapa pun menjadi probabilitas antara 0 dan 1. Sigmoid(0) = 0.5, skor besar positif mendekati 1, skor besar negatif mendekati 0.",
          "Training-nya memakai gradient descent yang sama seperti regresi linear. Bedanya, error dihitung dari selisih probabilitas prediksi dengan label asli (0 atau 1): gradien dw adalah rata-rata (prediksi - y) * x, dan db adalah rata-rata (prediksi - y).",
          "Untuk mengambil keputusan akhir, probabilitas dibandingkan dengan ambang 0.5: di atasnya kelas 1, di bawahnya kelas 0. Ambang ini bisa digeser sesuai kebutuhan bisnis, misalnya deteksi penipuan lebih takut melewatkan penipuan daripada salah alarm.",
        ],
        example: {
          title: "Perilaku fungsi sigmoid",
          code: `import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

for z in [-4, -1, 0, 1, 4]:
    print(f"sigmoid({z}) = {round(sigmoid(z), 3)}")`,
        },
        exercise: {
          id: "ai3-l2",
          title: "Latih Klasifikasi Logistik Sederhana",
          minutes: 30,
          instruction: [
            "Lengkapi fungsi sigmoid(z) = 1 / (1 + exp(-z)) memakai math.exp.",
            "Latih w dan b mulai dari 0 pada data yang diberikan, learning rate 0.5, selama 1000 epoch, dengan gradien (prediksi - y).",
            "Cetak sigmoid(0) dibulatkan 2 desimal, lalu prediksi kelas untuk x = -2 dan x = 2 memakai ambang 0.5.",
          ],
          starterCode: `import math

def sigmoid(z):
    # TODO: lengkapi rumus sigmoid
    return ______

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
        # TODO: akumulasikan gradien dw dan db
        dw += ______
        db += ______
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
          hints: [
            "Rumus sigmoid persis seperti di instruksi: 1 dibagi (1 + math.exp(-z)). Perhatikan tanda minus pada -z.",
            "Gradien dw: error * x / n. Gradien db: error / n. Di sini error adalah probabilitas prediksi dikurangi label asli.",
            "Data terpisah bersih: x negatif kelas 0, x positif kelas 1. Model yang benar memprediksi -2 sebagai 0 dan 2 sebagai 1.",
          ],
          checks: [
            { label: "sigmoid(0) tercetak 0.5", expectOutput: "sigmoid(0): 0.5" },
            { label: "Prediksi x=-2 adalah kelas 0", expectOutput: "Prediksi -2: 0" },
            { label: "Prediksi x=2 adalah kelas 1", expectOutput: "Prediksi 2: 1" },
          ],
        },
        explain: [
          "Jelaskan dengan suara keras: kenapa klasifikasi butuh sigmoid, tidak cukup skor linear mentah?",
          "Jelaskan dengan suara keras: apa beda gradien regresi logistik dibanding regresi linear?",
          "Jelaskan dengan suara keras: bagaimana ambang 0.5 mengubah probabilitas menjadi keputusan kelas?",
        ],
      },
      {
        id: "ai3-l3",
        title: "k-Nearest Neighbors",
        minutes: 30,
        body: [
          "k-Nearest Neighbors (k-NN) adalah algoritma klasifikasi paling intuitif: untuk mengklasifikasikan data baru, cari k data lama yang paling dekat dengannya, lalu ambil suara mayoritas label mereka. Tidak ada training sama sekali; modelnya adalah data itu sendiri.",
          "Kedekatan diukur dengan jarak Euclidean: akar kuadrat dari jumlah kuadrat selisih tiap koordinat. Ini persis panjang vektor selisih yang kamu pelajari di fase 2. Karena jarak sangat sensitif terhadap skala, k-NN adalah contoh nyata kenapa normalisasi z-score itu wajib.",
          "Nilai k menentukan kehalusan keputusan: k kecil membuat model sensitif terhadap noise, k besar membuat batas kelas terlalu kasar. Memilih k adalah contoh hyperparameter, yaitu pengaturan yang dipilih manusia, bukan dipelajari model.",
        ],
        example: {
          title: "Jarak Euclidean antara dua titik",
          code: `import math

def jarak(titik_a, titik_b):
    total = 0
    for i in range(len(titik_a)):
        selisih = titik_a[i] - titik_b[i]
        total += selisih * selisih
    return math.sqrt(total)

print(f"Jarak (0,0) ke (3,4): {jarak((0, 0), (3, 4))}")
print(f"Jarak (1,1) ke (1,2): {jarak((1, 1), (1, 2))}")`,
        },
        exercise: {
          id: "ai3-l3",
          title: "Klasifikasi dengan k-NN",
          minutes: 25,
          instruction: [
            "Data berisi titik berlabel A di sekitar (1,1) dan B di sekitar (8,8). Lengkapi fungsi knn yang menghitung jarak query ke semua titik.",
            "Urutkan berdasarkan jarak, ambil k = 3 tetangga terdekat, dan kembalikan label mayoritasnya.",
            "Cetak prediksi untuk query (2, 2) dan (8, 7).",
          ],
          starterCode: `import math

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
        # TODO: simpan pasangan (jarak, label)
        jarak_list.append(______)
    jarak_list.sort()
    tetangga = jarak_list[:k]

    suara = {}
    for _, label in tetangga:
        suara[label] = suara.get(label, 0) + 1

    # TODO: kembalikan label dengan suara terbanyak
    label_terbaik = ""
    suara_terbanyak = 0
    for label in suara:
        if suara[label] > ______:
            label_terbaik = label
            suara_terbanyak = ______
    return label_terbaik

for query in [(2, 2), (8, 7)]:
    print(f"Prediksi {query}: {knn(query, 3)}")`,
          hints: [
            "Pasangan yang disimpan adalah tuple (jarak(query, titik), label). Karena jarak di posisi pertama, sort() otomatis mengurutkan dari yang terdekat.",
            "Pola mencari label mayoritas sama seperti mencari kata terbanyak di fase 1: bandingkan suara[label] dengan suara terbanyak sejauh ini.",
            "Query (2,2) dekat gugusan A sehingga prediksinya A; query (8,7) dekat gugusan B sehingga prediksinya B.",
          ],
          checks: [
            { label: "Query (2, 2) diprediksi A", expectOutput: "Prediksi (2, 2): A" },
            { label: "Query (8, 7) diprediksi B", expectOutput: "Prediksi (8, 7): B" },
            { label: "Mengurutkan tetangga dengan sort", expectCode: "\\.sort\\(" },
          ],
        },
        explain: [
          "Jelaskan dengan suara keras: kenapa k-NN disebut tidak punya proses training?",
          "Jelaskan dengan suara keras: bagaimana jarak Euclidean menentukan siapa tetangga terdekat?",
          "Jelaskan dengan suara keras: apa risiko memilih k = 1 dibanding k = 15?",
        ],
      },
      {
        id: "ai3-l4",
        title: "Evaluasi: Akurasi dan Confusion Matrix",
        minutes: 30,
        body: [
          "Model yang tidak dievaluasi tidak bisa dipercaya. Akurasi adalah ukuran paling dasar: jumlah prediksi benar dibagi total data. Tetapi akurasi saja bisa menipu, terutama kalau kelasnya timpang, misalnya 99% transaksi bukan penipuan sehingga model yang selalu menjawab 'bukan penipuan' terlihat akurat 99%.",
          "Confusion matrix membedah kesalahan menjadi empat angka. TP (true positive): diprediksi positif dan memang positif. FP (false positive): diprediksi positif padahal negatif, alias alarm palsu. TN (true negative): diprediksi negatif dan memang negatif. FN (false negative): diprediksi negatif padahal positif, alias kasus yang terlewat.",
          "Dari empat angka ini lahir precision dan recall, yang akan kamu pelajari lebih dalam nanti. Untuk sekarang, biasakan menghitung keempatnya dari pasangan y_true dan y_pred, karena ini fondasi semua evaluasi klasifikasi.",
        ],
        example: {
          title: "Akurasi sederhana dengan zip",
          code: `y_true = [1, 0, 1, 0]
y_pred = [1, 0, 0, 0]

benar = 0
for asli, prediksi in zip(y_true, y_pred):
    if asli == prediksi:
        benar += 1

akurasi = benar / len(y_true)
print(f"Benar: {benar} dari {len(y_true)}")
print(f"Akurasi: {round(akurasi, 2)}")`,
        },
        exercise: {
          id: "ai3-l4",
          title: "Hitung Akurasi dan Confusion Matrix",
          minutes: 25,
          instruction: [
            "Dari y_true dan y_pred yang diberikan, hitung TP, FP, TN, dan FN dengan satu loop memakai zip().",
            "Hitung akurasi sebagai (TP + TN) / total data.",
            "Cetak akurasi dibulatkan 2 desimal dan keempat angka confusion matrix.",
          ],
          starterCode: `y_true = [1, 0, 1, 1, 0, 0, 1, 0]
y_pred = [1, 0, 0, 1, 0, 1, 1, 0]

tp = 0
fp = 0
tn = 0
fn = 0

for asli, prediksi in zip(y_true, y_pred):
    # TODO: tentukan masuk kategori mana pasangan ini
    if asli == 1 and prediksi == ______:
        tp += 1
    elif asli == 0 and prediksi == ______:
        fp += 1
    elif asli == 0 and prediksi == ______:
        tn += 1
    else:
        fn += 1

akurasi = ______
print(f"Akurasi: {round(akurasi, 2)}")
print(f"TP: {tp}")
print(f"FP: {fp}")
print(f"TN: {tn}")
print(f"FN: {fn}")`,
          hints: [
            "TP: asli 1 dan prediksi 1. FP: asli 0 tapi prediksi 1. TN: asli 0 dan prediksi 0. Sisanya, asli 1 tapi prediksi 0, adalah FN.",
            "Akurasi adalah prediksi benar (TP + TN) dibagi total data len(y_true).",
            "Hitung manual: 6 dari 8 prediksi benar, jadi akurasi 0.75, dengan TP 3, FP 1, TN 3, FN 1.",
          ],
          checks: [
            { label: "Akurasi tercetak 0.75", expectOutput: "Akurasi: 0.75" },
            { label: "TP tercetak 3", expectOutput: "TP: 3" },
            { label: "FN tercetak 1", expectOutput: "FN: 1" },
          ],
        },
        explain: [
          "Jelaskan dengan suara keras: apa beda FP dan FN, dan mana yang lebih berbahaya untuk deteksi penipuan?",
          "Jelaskan dengan suara keras: kenapa akurasi 99% bisa tetap berarti model yang tidak berguna?",
          "Jelaskan dengan suara keras: bagaimana zip() memasangkan y_true dan y_pred elemen demi elemen?",
        ],
      },
    ],
  },
];
