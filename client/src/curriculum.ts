// Kurikulum Aplikasi Belajar React.
//
// Isi mengikuti rencana belajar 1 minggu yang disepakati Ahmad:
// mulai Jumat malam ini (fondasi form), lalu Sabtu–Jumat sesuai jadwal
// 09.00–11.00 (akhir pekan) dan 22.00–00.00 (hari kerja). Semua materi
// dalam Bahasa Indonesia, gaya latihan isi-titik-titik seperti latihan
// pertamanya, dan setiap latihan diperiksa dengan menjalankan kodenya
// sungguhan — bukan mencocokkan teks.

export type CheckStep =
  | { type: "type"; target: string; value: string }
  | { type: "click"; target: string }
  | { type: "wait"; ms: number }
  | { type: "expectText"; text: string; label: string; soft?: boolean }
  | { type: "expectCount"; target: string; count: number; label: string; soft?: boolean }
  | { type: "expectValue"; target: string; value: string; label: string; soft?: boolean }
  | { type: "expectCode"; pattern: string; label: string };

export interface Exercise {
  id: string;
  title: string;
  minutes: number;
  instruction: string[];
  starterCode: string;
  hints: string[];
  checks: CheckStep[];
}

export interface Lesson {
  id: string;
  title: string;
  minutes: number;
  body: string[];
  example?: { title: string; code: string };
  exercise?: Exercise;
  explain?: string[];
}

export interface Session {
  id: string;
  dayLabel: string;
  dateLabel: string;
  timeLabel: string;
  title: string;
  goal: string;
  timerMinutes?: number;
  lessons: Lesson[];
}

export const SESSIONS: Session[] = [
  {
    id: "malam-ini",
    dayLabel: "Malam Ini",
    dateLabel: "Jumat, 11 Des 2026",
    timeLabel: "22.00–00.00",
    title: "Fondasi Form",
    goal: "Target malam ini: form nama + email selesai tanpa AI, dan kamu bisa menjelaskan useState, handleChange, handleSubmit, dan htmlFor dengan kata-katamu sendiri.",
    lessons: [
      {
        id: "m0-l1",
        title: "Satu Input Nama dengan useState",
        minutes: 30,
        body: [
          "useState adalah cara React mengingat nilai yang bisa berubah. Setiap useState mengembalikan pasangan: [nilai, fungsiPengubah]. Kalau nilainya name, fungsi pengubahnya setName.",
          "Input yang nilainya diambil dari state disebut controlled input: yang tampil selalu mengikuti state, dan setiap ketikan memperbarui state lewat onChange.",
          "Polanya selalu sama: ketik → onChange memanggil setter → state berubah → tampilan dirender ulang dengan nilai baru.",
        ],
        example: {
          title: "Contoh: input kota",
          code: `import { useState } from "react";

export default function App() {
  const [kota, setKota] = useState("");

  return (
    <div>
      <input
        value={kota}
        onChange={(e) => setKota(e.target.value)}
        placeholder="Ketik kotamu"
      />
      <p>Kamu tinggal di {kota}</p>
    </div>
  );
}`,
        },
        exercise: {
          id: "m0-l1",
          title: "Isi titik-titik: input nama",
          minutes: 30,
          instruction: [
            "Ini latihan yang sama seperti latihan pertamamu. Isi 5 bagian ______ sampai aplikasi berjalan.",
            "Setelah jalan, pemeriksa akan mengetik \"Ahmad\" ke input dan memastikan muncul \"Halo, Ahmad\".",
          ],
          starterCode: `import { ______ } from "react";

export default function App() {
  const [name, ______] = useState("");

  return (
    <div>
      <input
        value={______}
        onChange={(e) => ______(e.target.value)}
        placeholder="Ketik namamu"
      />
      <p>Halo, {______}</p>
    </div>
  );
}`,
          hints: [
            "Yang diimpor dari \"react\" adalah hook untuk membuat state.",
            "Pasangan useState selalu [nilai, setNilai]: nilai name pasangannya setName.",
            "value dan isi { } di paragraf memakai variabel nilai yang sama.",
            "Yang dipanggil di onChange adalah fungsi pengubahnya, bukan nilainya.",
          ],
          checks: [
            { type: "expectCode", pattern: "useState", label: "Memakai useState" },
            { type: "type", target: "input", value: "Ahmad" },
            { type: "expectText", text: "Halo, Ahmad", label: "Menampilkan \"Halo, Ahmad\" setelah mengetik" },
          ],
        },
        explain: [
          "useState mengembalikan apa saja?",
          "Kenapa input di atas disebut controlled input?",
        ],
      },
      {
        id: "m0-l2",
        title: "Input Umur + Tombol Reset",
        minutes: 40,
        body: [
          "Satu komponen boleh punya banyak state. Nama dan umur disimpan terpisah karena berubah sendiri-sendiri.",
          "Input type=\"number\" tetap memberikan string di e.target.value — React tidak mengubahnya jadi angka. Untuk latihan ini itu tidak masalah.",
          "Tombol reset tidak spesial: panggil saja semua setter kembali ke nilai awalnya.",
        ],
        example: {
          title: "Contoh: dua state + reset",
          code: `import { useState } from "react";

export default function App() {
  const [judul, setJudul] = useState("");
  const [penulis, setPenulis] = useState("");

  function handleReset() {
    setJudul("");
    setPenulis("");
  }

  return (
    <div>
      <input value={judul} onChange={(e) => setJudul(e.target.value)} placeholder="Judul buku" />
      <input value={penulis} onChange={(e) => setPenulis(e.target.value)} placeholder="Penulis" />
      <p>{judul} oleh {penulis}</p>
      <button onClick={handleReset}>Reset</button>
    </div>
  );
}`,
        },
        exercise: {
          id: "m0-l2",
          title: "Lengkapi: nama, umur, dan reset",
          minutes: 40,
          instruction: [
            "Isi badan handleReset supaya kedua state kembali kosong.",
            "Tampilkan kalimat persis seperti ini di bawah input: Halo, saya Ahmad, umur 21 tahun. (nama dan umur mengikuti yang diketik).",
            "Tambahkan tombol bertuliskan Reset yang memanggil handleReset.",
          ],
          starterCode: `import { useState } from "react";

export default function App() {
  const [name, setName] = useState("");
  const [age, setAge] = useState("");

  function handleReset() {
    // kosongkan kedua state di sini
  }

  return (
    <div>
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama" />
      <input value={age} onChange={(e) => setAge(e.target.value)} placeholder="Umur" type="number" />
      {/* tampilkan kalimat perkenalan di sini */}
      {/* tambahkan tombol Reset di sini */}
    </div>
  );
}`,
          hints: [
            "handleReset cukup memanggil setName(\"\") dan setAge(\"\").",
            "Kalimatnya dirender dengan <p>Halo, saya {name}, umur {age} tahun.</p>",
            "Tombol: <button onClick={handleReset}>Reset</button> — tanpa tanda kurung di handleReset.",
          ],
          checks: [
            { type: "type", target: "input>>0", value: "Ahmad" },
            { type: "type", target: "input>>1", value: "21" },
            { type: "expectText", text: "Halo, saya Ahmad, umur 21 tahun.", label: "Kalimat perkenalan tampil dengan benar" },
            { type: "click", target: "text:Reset" },
            { type: "expectValue", target: "input>>0", value: "", label: "Nama kosong setelah Reset" },
            { type: "expectValue", target: "input>>1", value: "", label: "Umur kosong setelah Reset" },
          ],
        },
        explain: [
          "Kenapa nama dan umur disimpan di dua useState terpisah?",
          "Apa yang terjadi kalau handleReset ditulis onClick={handleReset()}?",
        ],
      },
      {
        id: "m0-l3",
        title: "Form Object, handleChange, Submit, htmlFor",
        minutes: 30,
        body: [
          "Kalau field form banyak, simpan semuanya dalam satu object state: { fullName: \"\", email: \"\" }. Satu state untuk seluruh form.",
          "Satu handleChange bisa melayani semua input, asal setiap input punya atribut name yang sama dengan key di object. e.target.name memberi tahu field mana yang berubah, e.target.value isinya. Polanya: setForm({ ...form, [e.target.name]: e.target.value }).",
          "handleSubmit wajib memanggil e.preventDefault() supaya halaman tidak reload saat form dikirim. Setelah itu data form bisa dipakai, misalnya disimpan ke state lain untuk ditampilkan.",
          "htmlFor menghubungkan <label> ke <input> lewat id: label htmlFor=\"fullName\" adalah pasangan input id=\"fullName\". Kalau label diklik, inputnya langsung fokus — ini juga membantu aksesibilitas. Di HTML biasa atributnya bernama for; di JSX diganti htmlFor karena for adalah kata kunci JavaScript.",
        ],
        example: {
          title: "Contoh: form satu field dengan object",
          code: `import { useState } from "react";

export default function App() {
  const [form, setForm] = useState({ kota: "" });
  const [saved, setSaved] = useState(null);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  }

  function handleSubmit(e) {
    e.preventDefault();
    setSaved(form);
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="kota">Kota</label>
      <input id="kota" name="kota" value={form.kota} onChange={handleChange} />
      <button type="submit">Simpan</button>
      {saved && <p>Tersimpan: {saved.kota}</p>}
    </form>
  );
}`,
        },
        exercise: {
          id: "m0-l3",
          title: "Isi titik-titik: form nama + email",
          minutes: 30,
          instruction: [
            "Lengkapi 3 bagian ______: key dinamis di handleChange, pencegah reload di handleSubmit, dan atribut label untuk Full Name.",
            "Pemeriksa akan mengisi form, menekan Simpan, dan memastikan data tersimpan tampil.",
          ],
          starterCode: `import { useState } from "react";

export default function App() {
  const [form, setForm] = useState({ fullName: "", email: "" });
  const [saved, setSaved] = useState(null);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm({ ...form, [______]: value });
  }

  function handleSubmit(e) {
    ______
    setSaved(form);
  }

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label ______="fullName">Full Name</label>
        <input id="fullName" name="fullName" value={form.fullName} onChange={handleChange} />
      </div>
      <div>
        <label htmlFor="email">Email</label>
        <input id="email" name="email" value={form.email} onChange={handleChange} />
      </div>
      <button type="submit">Simpan</button>
      {saved && <p>Tersimpan: {saved.fullName} — {saved.email}</p>}
    </form>
  );
}`,
          hints: [
            "Di handleChange, yang jadi key adalah variabel name hasil destructuring dari e.target.",
            "Baris pertama handleSubmit selalu e.preventDefault().",
            "Atribut label di JSX adalah htmlFor, pasangannya id pada input.",
          ],
          checks: [
            { type: "expectCode", pattern: "htmlFor", label: "Memakai htmlFor pada label" },
            { type: "expectCode", pattern: "preventDefault", label: "handleSubmit memanggil preventDefault" },
            { type: "type", target: "input[name='fullName']", value: "Ahmad Khoiri" },
            { type: "type", target: "input[name='email']", value: "ahmad@mail.com" },
            { type: "click", target: "text:Simpan" },
            { type: "expectText", text: "Tersimpan: Ahmad Khoiri", label: "Nama tersimpan tampil setelah submit" },
            { type: "expectText", text: "ahmad@mail.com", label: "Email tersimpan tampil setelah submit" },
          ],
        },
        explain: [
          "Apa fungsi htmlFor? (Jawaban satu kalimat.)",
          "Dari mana handleChange tahu field mana yang sedang berubah?",
          "Apa yang terjadi kalau e.preventDefault() dihapus?",
        ],
      },
      {
        id: "m0-l4",
        title: "Tulis Ulang dari Nol + Jelaskan",
        minutes: 20,
        body: [
          "Sekarang tutup semua contoh. Tulis ulang form nama + email dari nol, hanya dari ingatan dan pola yang sudah kamu latih.",
          "Selesai berjalan, jelaskan dengan suara keras: useState, handleChange, handleSubmit, htmlFor. Kalau ada yang belum bisa dijelaskan, itu materi yang diulang besok — bukan kegagalan.",
        ],
        exercise: {
          id: "m0-l4",
          title: "Dari nol: form nama + email",
          minutes: 20,
          instruction: [
            "Syaratnya persis: label \"Full Name\" dan \"Email\" (dengan htmlFor), input dengan name fullName dan email, tombol bertuliskan Simpan.",
            "Pakai satu object state, satu handleChange, dan handleSubmit dengan preventDefault.",
            "Setelah submit tampilkan teks yang diawali \"Tersimpan:\" berisi nama dan email yang diisi.",
          ],
          starterCode: `// Tulis dari nol di bawah ini.
// Hapus komentar ini dan mulai dari import.

`,
          hints: [
            "Mulai dari tulangnya: import useState, komponen App, state form object.",
            "Urutan menulis: state → handleChange → handleSubmit → JSX form.",
            "Setiap label: htmlFor sama dengan id input pasangannya.",
          ],
          checks: [
            { type: "expectCode", pattern: "htmlFor", label: "Memakai htmlFor" },
            { type: "expectCode", pattern: "preventDefault", label: "Memakai preventDefault" },
            { type: "expectCode", pattern: "useState", label: "Memakai useState" },
            { type: "type", target: "input>>0", value: "Ahmad Khoiri" },
            { type: "type", target: "input>>1", value: "ahmad@mail.com" },
            { type: "click", target: "text:Simpan" },
            { type: "expectText", text: "Tersimpan:", label: "Hasil submit diawali \"Tersimpan:\"" },
            { type: "expectText", text: "Ahmad Khoiri", label: "Nama tampil setelah submit" },
            { type: "expectText", text: "ahmad@mail.com", label: "Email tampil setelah submit" },
          ],
        },
        explain: [
          "useState — untuk apa?",
          "handleChange — bagaimana cara kerjanya?",
          "handleSubmit — kenapa perlu preventDefault?",
          "htmlFor — menghubungkan apa ke apa?",
        ],
      },
    ],
  },
  {
    id: "sabtu",
    dayLabel: "Sabtu",
    dateLabel: "Sabtu, 12 Des 2026",
    timeLabel: "09.00–11.00",
    title: "JSX, Komponen, Props, useState",
    goal: "Fondasi tampilan: menulis JSX dengan benar, memecah UI jadi komponen, mengirim data lewat props, dan mengubah tampilan lewat state.",
    lessons: [
      {
        id: "s1-l1",
        title: "JSX & Ekspresi { }",
        minutes: 30,
        body: [
          "JSX adalah cara menulis tampilan mirip HTML di dalam JavaScript. Bedanya: atribut class menjadi className, dan semua tag harus ditutup.",
          "Kurung kurawal { } menyisipkan ekspresi JavaScript ke tampilan: variabel, hitungan, bahkan pemanggilan fungsi. {2026 - tahunLahir} akan menampilkan hasilnya, bukan teksnya.",
        ],
        example: {
          title: "Contoh: profil dari variabel",
          code: `export default function App() {
  const produk = "Kopi Susu";
  const harga = 18000;
  const jumlah = 3;

  return (
    <div>
      <p>Produk: {produk}</p>
      <p>Total: Rp{harga * jumlah}</p>
    </div>
  );
}`,
        },
        exercise: {
          id: "s1-l1",
          title: "Isi titik-titik: kalimat perkenalan",
          minutes: 30,
          instruction: [
            "Lengkapi JSX-nya supaya tampil persis: \"Halo, saya Ahmad dari Tangerang. Umur saya 26 tahun.\"",
            "Umur harus dihitung di dalam { } dari variabel tahunLahir, bukan ditulis langsung.",
          ],
          starterCode: `export default function App() {
  const nama = "Ahmad";
  const kota = "Tangerang";
  const tahunLahir = 2000;

  return (
    <div ______="profil">
      <p>
        Halo, saya {______} dari {______}. Umur saya {______ - tahunLahir} tahun.
      </p>
    </div>
  );
}`,
          hints: [
            "Atribut pengganti class di JSX adalah className.",
            "Dua blank pertama adalah variabel nama dan kota.",
            "Blank terakhir adalah tahun sekarang: 2026.",
          ],
          checks: [
            { type: "expectCode", pattern: "className", label: "Memakai className (bukan class)" },
            { type: "expectText", text: "Halo, saya Ahmad dari Tangerang. Umur saya 26 tahun.", label: "Kalimat perkenalan tampil persis" },
          ],
        },
        explain: ["Apa beda {nama} dengan \"nama\" di dalam JSX?"],
      },
      {
        id: "s1-l2",
        title: "Komponen & Props",
        minutes: 30,
        body: [
          "Komponen adalah fungsi yang mengembalikan JSX. Komponen yang sama bisa dipakai berkali-kali dengan data berbeda.",
          "Data dikirim dari komponen induk lewat props: <Kartu nama=\"Budi\" /> diterima sebagai parameter props, lalu dibaca props.nama — atau langsung di-destructuring { nama }.",
        ],
        example: {
          title: "Contoh: komponen Sapaan",
          code: `function Sapaan({ nama }) {
  return <p>Selamat pagi, {nama}!</p>;
}

export default function App() {
  return (
    <div>
      <Sapaan nama="Dina" />
      <Sapaan nama="Raka" />
    </div>
  );
}`,
        },
        exercise: {
          id: "s1-l2",
          title: "Lengkapi: komponen Kartu",
          minutes: 30,
          instruction: [
            "Lengkapi komponen Kartu supaya menampilkan props nama dan peran.",
            "Lalu panggil Kartu tiga kali di App: Ahmad — Web Developer, Budi — Desainer, Citra — Data Analyst.",
          ],
          starterCode: `function Kartu(______) {
  return (
    <div>
      <h3>{______}</h3>
      <p>{______}</p>
    </div>
  );
}

export default function App() {
  return (
    <div>
      {/* panggil Kartu tiga kali di sini */}
    </div>
  );
}`,
          hints: [
            "Parameter Kartu bisa ditulis (props) lalu dibaca props.nama, atau langsung ({ nama, peran }).",
            "Pemanggilan komponen seperti tag HTML: <Kartu nama=\"Ahmad\" peran=\"Web Developer\" />",
          ],
          checks: [
            { type: "expectText", text: "Ahmad", label: "Kartu Ahmad tampil" },
            { type: "expectText", text: "Web Developer", label: "Peran Ahmad tampil" },
            { type: "expectText", text: "Budi", label: "Kartu Budi tampil" },
            { type: "expectText", text: "Desainer", label: "Peran Budi tampil" },
            { type: "expectText", text: "Citra", label: "Kartu Citra tampil" },
            { type: "expectText", text: "Data Analyst", label: "Peran Citra tampil" },
          ],
        },
        explain: ["Apa itu props, dan siapa yang menentukan isinya?"],
      },
      {
        id: "s1-l3",
        title: "Counter: State yang Berubah",
        minutes: 30,
        body: [
          "State berubah hanya lewat setter-nya. onClick menerima fungsi: onClick={() => setCount(count + 1)}.",
          "Menulis onClick={setCount(count + 1)} adalah kesalahan klasik: fungsi itu langsung dipanggil saat render, bukan saat diklik.",
          "Untuk membatasi nilai, hitung dulu sebelum disimpan: setCount(Math.max(0, count - 1)) membuat counter tidak bisa minus.",
        ],
        example: {
          title: "Contoh: jumlah tamu",
          code: `import { useState } from "react";

export default function App() {
  const [tamu, setTamu] = useState(1);

  return (
    <div>
      <p>Jumlah tamu: {tamu}</p>
      <button onClick={() => setTamu(tamu + 1)}>Tambah Tamu</button>
    </div>
  );
}`,
        },
        exercise: {
          id: "s1-l3",
          title: "Lengkapi: counter dengan batas bawah",
          minutes: 30,
          instruction: [
            "Tampilkan teks \"Angka: 0\" di awal (angka mengikuti state).",
            "Tombol Tambah menaikkan 1, Kurang menurunkan 1 tapi tidak boleh di bawah 0, Reset mengembalikan ke 0.",
          ],
          starterCode: `import { useState } from "react";

export default function App() {
  const [count, setCount] = useState(0);

  return (
    <div>
      <p>Angka: {______}</p>
      <button onClick={______}>Tambah</button>
      <button onClick={______}>Kurang</button>
      <button onClick={______}>Reset</button>
    </div>
  );
}`,
          hints: [
            "onClick diisi arrow function: () => setCount(count + 1).",
            "Untuk Kurang pakai Math.max(0, count - 1).",
            "Reset: () => setCount(0).",
          ],
          checks: [
            { type: "expectText", text: "Angka: 0", label: "Awal menampilkan \"Angka: 0\"" },
            { type: "click", target: "text:Tambah" },
            { type: "click", target: "text:Tambah" },
            { type: "expectText", text: "Angka: 2", label: "Dua kali Tambah → Angka: 2" },
            { type: "click", target: "text:Kurang" },
            { type: "expectText", text: "Angka: 1", label: "Kurang sekali → Angka: 1" },
            { type: "click", target: "text:Reset" },
            { type: "expectText", text: "Angka: 0", label: "Reset → Angka: 0" },
            { type: "click", target: "text:Kurang" },
            { type: "expectText", text: "Angka: 0", label: "Kurang di 0 tetap 0 (tidak minus)" },
          ],
        },
        explain: ["Kenapa onClick ditulis () => setCount(...) dan bukan setCount(...) langsung?"],
      },
      {
        id: "s1-l4",
        title: "Conditional Rendering",
        minutes: 30,
        body: [
          "Tampilan sering harus berubah mengikuti kondisi. Dua pola utama: ternary {kondisi ? <A/> : <B/>} untuk dua pilihan, dan {kondisi && <A/>} untuk tampil/sembunyi.",
          "Kondisinya biasanya berasal dari state boolean, misalnya isLogin.",
        ],
        example: {
          title: "Contoh: status langganan",
          code: `import { useState } from "react";

export default function App() {
  const [aktif, setAktif] = useState(false);

  return (
    <div>
      <p>{aktif ? "Langganan aktif" : "Langganan nonaktif"}</p>
      <button onClick={() => setAktif(!aktif)}>Ubah Status</button>
    </div>
  );
}`,
        },
        exercise: {
          id: "s1-l4",
          title: "Lengkapi: login / logout",
          minutes: 30,
          instruction: [
            "Awal: tampil \"Kamu belum login\" dan tombol Login.",
            "Setelah Login diklik: tampil \"Selamat datang kembali!\" dan tombol Logout. Logout mengembalikan ke awal.",
          ],
          starterCode: `import { useState } from "react";

export default function App() {
  const [isLogin, setIsLogin] = useState(false);

  return (
    <div>
      {/* tampilkan teks + tombol sesuai isLogin */}
    </div>
  );
}`,
          hints: [
            "Pakai ternary: {isLogin ? (...) : (...)} — setiap sisi boleh berisi lebih dari satu elemen kalau dibungkus <div>.",
            "Tombol Login: onClick={() => setIsLogin(true)}; Logout kebalikannya.",
          ],
          checks: [
            { type: "expectText", text: "Kamu belum login", label: "Awal: \"Kamu belum login\"" },
            { type: "click", target: "text:Login" },
            { type: "expectText", text: "Selamat datang kembali!", label: "Setelah login: sapaan tampil" },
            { type: "click", target: "text:Logout" },
            { type: "expectText", text: "Kamu belum login", label: "Setelah logout: kembali ke awal" },
          ],
        },
        explain: ["Kapan memakai ternary dan kapan memakai &&?"],
      },
    ],
  },
  {
    id: "minggu",
    dayLabel: "Minggu",
    dateLabel: "Minggu, 13 Des 2026",
    timeLabel: "09.00–11.00",
    title: "Form Lengkap & Validasi",
    goal: "Form utuh seperti di pekerjaan nyata: banyak field dalam satu object, validasi dengan pesan error, dan hasil submit yang ditampilkan rapi.",
    lessons: [
      {
        id: "s2-l1",
        title: "Form Object Multi-Field",
        minutes: 35,
        body: [
          "Pola hari Jumat diperluas: field boleh berupa input teks, select, atau textarea — semuanya tetap dilayani satu handleChange yang sama.",
          "Untuk <select>, e.target.value adalah value dari <option> yang dipilih. Atribut name tetap menjadi kunci penghubung ke object state.",
        ],
        example: {
          title: "Contoh: pilih ukuran",
          code: `import { useState } from "react";

export default function App() {
  const [form, setForm] = useState({ ukuran: "M" });

  function handleChange(e) {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  }

  return (
    <div>
      <label htmlFor="ukuran">Ukuran</label>
      <select id="ukuran" name="ukuran" value={form.ukuran} onChange={handleChange}>
        <option value="S">S</option>
        <option value="M">M</option>
        <option value="L">L</option>
      </select>
      <p>Ukuran dipilih: {form.ukuran}</p>
    </div>
  );
}`,
        },
        exercise: {
          id: "s2-l1",
          title: "Lengkapi: form profil dengan select kota",
          minutes: 35,
          instruction: [
            "Form berisi nama (input) dan kota (select: Tangerang, Jakarta, Bekasi). Keduanya dikendalikan satu object state dan satu handleChange.",
            "Di bawah form tampilkan persis: \"Halo, saya {nama} dari {kota}.\" mengikuti isi form.",
          ],
          starterCode: `import { useState } from "react";

export default function App() {
  const [form, setForm] = useState({ nama: "", kota: "Tangerang" });

  function handleChange(e) {
    // tulis pola handleChange di sini
  }

  return (
    <div>
      <div>
        <label htmlFor="nama">Nama</label>
        <input id="nama" name="nama" value={form.nama} onChange={handleChange} />
      </div>
      <div>
        <label htmlFor="kota">Kota</label>
        <select id="kota" name="kota" value={form.kota} onChange={handleChange}>
          <option value="Tangerang">Tangerang</option>
          <option value="Jakarta">Jakarta</option>
          <option value="Bekasi">Bekasi</option>
        </select>
      </div>
      {/* tampilkan kalimatnya di sini */}
    </div>
  );
}`,
          hints: [
            "handleChange: const { name, value } = e.target; lalu setForm({ ...form, [name]: value }).",
            "Kalimatnya: <p>Halo, saya {form.nama} dari {form.kota}.</p>",
          ],
          checks: [
            { type: "type", target: "input[name='nama']", value: "Ahmad" },
            { type: "expectText", text: "Halo, saya Ahmad dari Tangerang.", label: "Kalimat mengikuti nama + kota default" },
            { type: "type", target: "select[name='kota']", value: "Jakarta" },
            { type: "expectText", text: "Halo, saya Ahmad dari Jakarta.", label: "Kalimat berubah saat kota diganti" },
          ],
        },
        explain: ["Kenapa satu handleChange cukup untuk input dan select sekaligus?"],
      },
      {
        id: "s2-l2",
        title: "Validasi Form",
        minutes: 45,
        body: [
          "Validasi memeriksa isi form sebelum data diterima. Hasil periksa disimpan di state errors, lalu pesan error ditampilkan di bawah field yang bermasalah.",
          "Urutan di handleSubmit: preventDefault → jalankan validasi → kalau ada error, simpan dan berhenti → kalau bersih, lanjutkan proses.",
          "Aturan email sederhana untuk latihan: harus mengandung \"@\" dan \".\". Itu bukan validasi email sempurna, tapi cukup untuk pola berpikirnya.",
        ],
        example: {
          title: "Contoh: validasi satu field",
          code: `import { useState } from "react";

export default function App() {
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");
  const [ok, setOk] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    if (username.trim().length < 4) {
      setError("Username minimal 4 karakter");
      setOk(false);
      return;
    }
    setError("");
    setOk(true);
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="username">Username</label>
      <input id="username" value={username} onChange={(e) => setUsername(e.target.value)} />
      {error && <p>{error}</p>}
      <button type="submit">Daftar</button>
      {ok && <p>Pendaftaran berhasil!</p>}
    </form>
  );
}`,
        },
        exercise: {
          id: "s2-l2",
          title: "Lengkapi: validasi nama + email",
          minutes: 45,
          instruction: [
            "Form nama + email dengan tombol Daftar. Aturannya persis:",
            "Nama kosong → tampil \"Nama wajib diisi\". Email tanpa @ atau tanpa . → tampil \"Email tidak valid\". Keduanya benar → tampil \"Pendaftaran berhasil!\".",
          ],
          starterCode: `import { useState } from "react";

export default function App() {
  const [form, setForm] = useState({ nama: "", email: "" });
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  }

  function handleSubmit(e) {
    e.preventDefault();
    const newErrors = {};
    // periksa form.nama dan form.email, isi newErrors sesuai aturan
    setErrors(newErrors);
    setSuccess(Object.keys(newErrors).length === 0);
  }

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label htmlFor="nama">Nama</label>
        <input id="nama" name="nama" value={form.nama} onChange={handleChange} />
        {errors.nama && <p>{errors.nama}</p>}
      </div>
      <div>
        <label htmlFor="email">Email</label>
        <input id="email" name="email" value={form.email} onChange={handleChange} />
        {errors.email && <p>{errors.email}</p>}
      </div>
      <button type="submit">Daftar</button>
      {success && <p>Pendaftaran berhasil!</p>}
    </form>
  );
}`,
          hints: [
            "Nama: if (form.nama.trim() === \"\") newErrors.nama = \"Nama wajib diisi\";",
            "Email: if (!form.email.includes(\"@\") || !form.email.includes(\".\")) newErrors.email = \"Email tidak valid\";",
          ],
          checks: [
            { type: "click", target: "text:Daftar" },
            { type: "expectText", text: "Nama wajib diisi", label: "Submit kosong → error nama tampil" },
            { type: "expectText", text: "Email tidak valid", label: "Submit kosong → error email tampil" },
            { type: "type", target: "input[name='nama']", value: "Ahmad" },
            { type: "type", target: "input[name='email']", value: "ahmad" },
            { type: "click", target: "text:Daftar" },
            { type: "expectText", text: "Email tidak valid", label: "Email tanpa @ → tetap error" },
            { type: "type", target: "input[name='email']", value: "ahmad@mail.com" },
            { type: "click", target: "text:Daftar" },
            { type: "expectText", text: "Pendaftaran berhasil!", label: "Semua valid → berhasil" },
          ],
        },
        explain: [
          "Kenapa hasil validasi disimpan di state, bukan variabel biasa?",
          "Apa gunanya return/berhenti setelah menemukan error?",
        ],
      },
      {
        id: "s2-l3",
        title: "Submit → Ringkasan + Reset Form",
        minutes: 40,
        body: [
          "Pola aplikasi nyata: setelah submit berhasil, data dipindah ke state terpisah (hasil), lalu form dikosongkan supaya siap untuk entri berikutnya.",
          "Form dan hasil adalah dua state berbeda: mengubah form setelah submit tidak mengubah ringkasan yang sudah tampil.",
        ],
        example: {
          title: "Contoh: catatan tersimpan",
          code: `import { useState } from "react";

export default function App() {
  const [teks, setTeks] = useState("");
  const [catatan, setCatatan] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    setCatatan(teks);
    setTeks("");
  }

  return (
    <div>
      <form onSubmit={handleSubmit}>
        <input value={teks} onChange={(e) => setTeks(e.target.value)} placeholder="Tulis catatan" />
        <button type="submit">Simpan</button>
      </form>
      {catatan && <p>Catatan terakhir: {catatan}</p>}
    </div>
  );
}`,
        },
        exercise: {
          id: "s2-l3",
          title: "Lengkapi: form pesan + ringkasan",
          minutes: 40,
          instruction: [
            "Form berisi nama dan pesan. Setelah submit: tampilkan ringkasan persis berformat \"Dari: {nama}\" dan \"Pesan: {pesan}\", lalu kosongkan kedua field form.",
          ],
          starterCode: `import { useState } from "react";

export default function App() {
  const [form, setForm] = useState({ nama: "", pesan: "" });
  const [hasil, setHasil] = useState(null);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  }

  function handleSubmit(e) {
    e.preventDefault();
    // simpan form ke hasil, lalu kosongkan form
  }

  return (
    <div>
      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="nama">Nama</label>
          <input id="nama" name="nama" value={form.nama} onChange={handleChange} />
        </div>
        <div>
          <label htmlFor="pesan">Pesan</label>
          <input id="pesan" name="pesan" value={form.pesan} onChange={handleChange} />
        </div>
        <button type="submit">Kirim</button>
      </form>
      {/* tampilkan ringkasan dari state hasil di sini */}
    </div>
  );
}`,
          hints: [
            "Di handleSubmit: setHasil(form); lalu setForm({ nama: \"\", pesan: \"\" }).",
            "Ringkasan: {hasil && <div><p>Dari: {hasil.nama}</p><p>Pesan: {hasil.pesan}</p></div>}",
          ],
          checks: [
            { type: "type", target: "input[name='nama']", value: "Ahmad" },
            { type: "type", target: "input[name='pesan']", value: "Halo semua" },
            { type: "click", target: "text:Kirim" },
            { type: "expectText", text: "Dari: Ahmad", label: "Ringkasan nama tampil" },
            { type: "expectText", text: "Pesan: Halo semua", label: "Ringkasan pesan tampil" },
            { type: "expectValue", target: "input[name='nama']", value: "", label: "Form nama kosong setelah submit" },
            { type: "expectValue", target: "input[name='pesan']", value: "", label: "Form pesan kosong setelah submit" },
          ],
        },
        explain: ["Kenapa ringkasan disimpan di state terpisah dari form?"],
      },
    ],
  },
  {
    id: "senin",
    dayLabel: "Senin",
    dateLabel: "Senin, 14 Des 2026",
    timeLabel: "22.00–00.00",
    title: "List: map, key, Tambah & Hapus",
    goal: "Menguasai daftar dinamis: merender array menjadi elemen, menambah dan menghapus item secara immutable, dan memfilter tampilan.",
    lessons: [
      {
        id: "s3-l1",
        title: "Render List dengan map & key",
        minutes: 30,
        body: [
          "Data di aplikasi hampir selalu berbentuk array. Untuk menampilkannya, pakai .map() untuk mengubah setiap item menjadi elemen JSX.",
          "Setiap elemen hasil map wajib punya key yang unik dan stabil (biasanya id item). Key membantu React mengenali item mana yang berubah saat daftar diperbarui — tanpa key, React memberi peringatan dan bisa salah memperbarui tampilan.",
        ],
        example: {
          title: "Contoh: daftar kota",
          code: `export default function App() {
  const kota = [
    { id: 1, nama: "Jakarta" },
    { id: 2, nama: "Tangerang" },
    { id: 3, nama: "Bekasi" },
  ];

  return (
    <ul>
      {kota.map((k) => (
        <li key={k.id}>{k.nama}</li>
      ))}
    </ul>
  );
}`,
        },
        exercise: {
          id: "s3-l1",
          title: "Lengkapi: daftar hobi",
          minutes: 30,
          instruction: [
            "Render array hobi menjadi <li> di dalam <ul> dengan map dan key dari id. Harus tampil 5 item.",
          ],
          starterCode: `export default function App() {
  const hobi = [
    { id: 1, nama: "Membaca" },
    { id: 2, nama: "Bersepeda" },
    { id: 3, nama: "Memasak" },
    { id: 4, nama: "Fotografi" },
    { id: 5, nama: "Bermain Gitar" },
  ];

  return (
    <ul>
      {/* render hobi di sini dengan map */}
    </ul>
  );
}`,
          hints: ["Polanya: {hobi.map((h) => (<li key={h.id}>{h.nama}</li>))}"],
          checks: [
            { type: "expectCode", pattern: "\\.map\\(", label: "Memakai .map() untuk merender" },
            { type: "expectCode", pattern: "key=", label: "Setiap item memakai key" },
            { type: "expectCount", target: "li", count: 5, label: "Tampil tepat 5 item" },
            { type: "expectText", text: "Fotografi", label: "Item \"Fotografi\" tampil" },
          ],
        },
        explain: ["Apa fungsi key, dan apa yang terjadi kalau key memakai index array?"],
      },
      {
        id: "s3-l2",
        title: "Tambah & Hapus Item",
        minutes: 50,
        body: [
          "State array tidak boleh diubah langsung (jangan push/splice). Tambah item: buat array baru dengan spread — setItems([...items, itemBaru]).",
          "Hapus item: pakai filter untuk membuat array baru tanpa item itu — setItems(items.filter((it) => it.id !== id)).",
          "Item baru butuh id unik. Untuk latihan, Date.now() cukup sebagai id.",
        ],
        example: {
          title: "Contoh: tambah angka",
          code: `import { useState } from "react";

export default function App() {
  const [angka, setAngka] = useState([10, 20]);

  function tambah() {
    setAngka([...angka, angka.length * 10 + 10]);
  }

  return (
    <div>
      <ul>
        {angka.map((a, i) => (
          <li key={i}>{a}</li>
        ))}
      </ul>
      <button onClick={tambah}>Tambah Angka</button>
    </div>
  );
}`,
        },
        exercise: {
          id: "s3-l2",
          title: "Lengkapi: daftar tugas",
          minutes: 50,
          instruction: [
            "Daftar tugas mulai dengan 3 item. Input + tombol Tambah menambahkan tugas baru (id pakai Date.now()).",
            "Setiap item punya tombol Hapus yang menghapus item itu saja.",
          ],
          starterCode: `import { useState } from "react";

export default function App() {
  const [tasks, setTasks] = useState([
    { id: 1, teks: "Belajar JSX" },
    { id: 2, teks: "Belajar useState" },
    { id: 3, teks: "Belajar form" },
  ]);
  const [input, setInput] = useState("");

  function handleAdd() {
    // tambahkan { id: Date.now(), teks: input } lalu kosongkan input
  }

  function handleDelete(id) {
    // hapus item dengan id ini memakai filter
  }

  return (
    <div>
      <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Tugas baru" />
      <button onClick={handleAdd}>Tambah</button>
      <ul>
        {tasks.map((t) => (
          <li key={t.id}>
            {t.teks}
            <button onClick={() => handleDelete(t.id)}>Hapus</button>
          </li>
        ))}
      </ul>
    </div>
  );
}`,
          hints: [
            "Tambah: setTasks([...tasks, { id: Date.now(), teks: input }]); setInput(\"\");",
            "Hapus: setTasks(tasks.filter((t) => t.id !== id));",
          ],
          checks: [
            { type: "expectCount", target: "li", count: 3, label: "Awal: 3 tugas" },
            { type: "type", target: "input", value: "Belajar React" },
            { type: "click", target: "text:Tambah" },
            { type: "expectCount", target: "li", count: 4, label: "Setelah tambah: 4 tugas" },
            { type: "expectText", text: "Belajar React", label: "Tugas baru tampil" },
            { type: "click", target: "text:Hapus" },
            { type: "expectCount", target: "li", count: 3, label: "Setelah hapus satu: kembali 3 tugas" },
          ],
        },
        explain: [
          "Kenapa tidak boleh tasks.push() lalu setTasks(tasks)?",
          "Bagaimana filter menghapus item tanpa mengubah array asli?",
        ],
      },
      {
        id: "s3-l3",
        title: "Filter List (Pencarian Sederhana)",
        minutes: 40,
        body: [
          "Pencarian pada data lokal adalah pola turunan: data asli tidak berubah, yang berubah hanya hasil filter yang ditampilkan.",
          "Pola: const hasil = items.filter((it) => it.nama.toLowerCase().includes(query.toLowerCase())) — lalu render hasil, bukan items.",
        ],
        example: {
          title: "Contoh: filter warna",
          code: `import { useState } from "react";

export default function App() {
  const [query, setQuery] = useState("");
  const warna = ["Merah", "Kuning", "Hijau", "Biru"];
  const hasil = warna.filter((w) => w.toLowerCase().includes(query.toLowerCase()));

  return (
    <div>
      <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari warna" />
      <ul>
        {hasil.map((w) => (
          <li key={w}>{w}</li>
        ))}
      </ul>
    </div>
  );
}`,
        },
        exercise: {
          id: "s3-l3",
          title: "Lengkapi: cari nama teman",
          minutes: 40,
          instruction: [
            "Daftar berisi 6 nama. Input pencarian memfilter daftar: yang tampil hanya nama yang mengandung teks pencarian (tidak peka huruf besar/kecil).",
            "Pemeriksa mengetik \"an\" — harus tersisa tepat 2 nama.",
          ],
          starterCode: `import { useState } from "react";

export default function App() {
  const [query, setQuery] = useState("");
  const teman = ["Andi", "Budi", "Citra", "Dani", "Eka", "Fajar"];

  const hasil = teman.filter((t) => {
    // kembalikan true kalau t mengandung query
  });

  return (
    <div>
      <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari nama" />
      <ul>
        {hasil.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </div>
  );
}`,
          hints: ["Satu baris: return t.toLowerCase().includes(query.toLowerCase());"],
          checks: [
            { type: "expectCode", pattern: "\\.filter\\(", label: "Memakai .filter()" },
            { type: "expectCount", target: "li", count: 6, label: "Awal: semua 6 nama tampil" },
            { type: "type", target: "input", value: "an" },
            { type: "expectCount", target: "li", count: 2, label: "Cari \"an\": tersisa 2 nama" },
            { type: "expectText", text: "Andi", label: "Andi termasuk hasil" },
            { type: "expectText", text: "Dani", label: "Dani termasuk hasil" },
          ],
        },
        explain: ["Kenapa hasil filter tidak disimpan sebagai state terpisah?"],
      },
    ],
  },
  {
    id: "selasa",
    dayLabel: "Selasa",
    dateLabel: "Selasa, 15 Des 2026",
    timeLabel: "22.00–00.00",
    title: "Fetch Data: useEffect, Loading, Search",
    goal: "Mengambil data sungguhan dari internet: useEffect menjalankan fetch sekali saat komponen tampil, lengkap dengan status loading dan error.",
    lessons: [
      {
        id: "s4-l1",
        title: "useEffect + Fetch Data",
        minutes: 40,
        body: [
          "useEffect menjalankan kode setelah komponen tampil di layar. Dengan array dependensi kosong [], efek hanya berjalan sekali — momen yang tepat untuk mengambil data awal.",
          "fetch mengembalikan Promise: fetch(url).then((res) => res.json()).then((data) => setUsers(data)). Dua tahap then karena tahap pertama mengubah response menjadi JSON.",
          "Latihan ini memakai API latihan publik JSONPlaceholder (jsonplaceholder.typicode.com) — datanya nyata: 10 pengguna dengan nama dan email asli dari API itu.",
        ],
        example: {
          title: "Contoh: ambil satu data",
          code: `import { useEffect, useState } from "react";

export default function App() {
  const [judul, setJudul] = useState("");

  useEffect(() => {
    fetch("https://jsonplaceholder.typicode.com/posts/1")
      .then((res) => res.json())
      .then((data) => setJudul(data.title));
  }, []);

  return <p>Judul post pertama: {judul}</p>;
}`,
        },
        exercise: {
          id: "s4-l1",
          title: "Lengkapi: daftar pengguna dari API",
          minutes: 40,
          instruction: [
            "Ambil data dari https://jsonplaceholder.typicode.com/users saat komponen pertama tampil, simpan ke state users.",
            "Render sebagai <li> berisi nama — email. Harus ada 10 pengguna.",
            "Catatan: pemeriksaan nama pengguna bersifat lunak (bertanda \"cek manual\") karena bergantung pada koneksi internetmu.",
          ],
          starterCode: `import { useEffect, useState } from "react";

export default function App() {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    // fetch users di sini, lalu setUsers
  }, []);

  return (
    <ul>
      {users.map((u) => (
        <li key={u.id}>
          {u.name} — {u.email}
        </li>
      ))}
    </ul>
  );
}`,
          hints: [
            "fetch(\"https://jsonplaceholder.typicode.com/users\").then((res) => res.json()).then((data) => setUsers(data));",
            "Array [] setelah useEffect artinya efek hanya berjalan sekali.",
          ],
          checks: [
            { type: "expectCode", pattern: "useEffect", label: "Memakai useEffect" },
            { type: "expectCode", pattern: "fetch\\(", label: "Memakai fetch()" },
            { type: "wait", ms: 3000 },
            { type: "expectText", text: "Leanne Graham", label: "Pengguna pertama dari API tampil (Leanne Graham)", soft: true },
            { type: "expectCount", target: "li", count: 10, label: "10 pengguna tampil", soft: true },
          ],
        },
        explain: [
          "Apa yang terjadi kalau array [] pada useEffect dihapus?",
          "Kenapa fetch tidak ditulis langsung di badan komponen?",
        ],
      },
      {
        id: "s4-l2",
        title: "Loading & Error State",
        minutes: 40,
        body: [
          "Data tidak datang seketika. Aplikasi yang baik punya tiga wajah: sedang memuat (loading), gagal (error), dan berhasil (data).",
          "Polanya: state loading mulai true; di akhir fetch (finally) set false. .catch() menangkap kegagalan jaringan dan mengisi state error.",
        ],
        example: {
          title: "Contoh: loading sederhana",
          code: `import { useEffect, useState } from "react";

export default function App() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("https://jsonplaceholder.typicode.com/posts/2")
      .then((res) => res.json())
      .then((d) => setData(d))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p>Memuat data...</p>;
  return <p>{data.title}</p>;
}`,
        },
        exercise: {
          id: "s4-l2",
          title: "Lengkapi: daftar post dengan status",
          minutes: 40,
          instruction: [
            "Ambil https://jsonplaceholder.typicode.com/posts?_limit=5. Selama menunggu tampilkan \"Memuat data...\".",
            "Kalau gagal, tampilkan \"Gagal memuat data\". Kalau berhasil, tampilkan judul-judul post sebagai <li>.",
          ],
          starterCode: `import { useEffect, useState } from "react";

export default function App() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch("https://jsonplaceholder.typicode.com/posts?_limit=5")
      .then((res) => res.json())
      .then((data) => setPosts(data))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  // tampilkan sesuai urutan: loading → error → daftar posts

  return (
    <ul>
      {posts.map((p) => (
        <li key={p.id}>{p.title}</li>
      ))}
    </ul>
  );
}`,
          hints: [
            "Tambahkan sebelum return utama: if (loading) return <p>Memuat data...</p>; dan if (error) return <p>Gagal memuat data</p>;",
            "Urutan penting: periksa loading dulu, baru error.",
          ],
          checks: [
            { type: "expectCode", pattern: "Memuat data", label: "Ada tampilan loading \"Memuat data...\"" },
            { type: "expectCode", pattern: "catch", label: "Ada penanganan error (.catch)" },
            { type: "wait", ms: 3000 },
            { type: "expectCount", target: "li", count: 5, label: "5 judul post tampil", soft: true },
            { type: "expectText", text: "sunt aut facere", label: "Judul post pertama tampil", soft: true },
          ],
        },
        explain: ["Sebutkan tiga status yang harus ditangani setiap pengambilan data."],
      },
      {
        id: "s4-l3",
        title: "Search pada Data Fetch",
        minutes: 40,
        body: [
          "Setelah data tiba, pencarian tidak perlu fetch ulang — cukup filter data yang sudah ada di state, persis pola filter hari Senin.",
          "Ini pola yang sangat sering keluar di tes livecode: fetch sekali, lalu search/pagination bekerja di sisi klien.",
        ],
        exercise: {
          id: "s4-l3",
          title: "Lengkapi: cari pengguna",
          minutes: 40,
          instruction: [
            "Ambil daftar pengguna seperti latihan pertama, tambahkan input pencarian di atasnya.",
            "Daftar yang tampil adalah hasil filter berdasarkan nama. Pemeriksa mengetik \"ervin\" dan berharap tersisa 1 pengguna.",
          ],
          starterCode: `import { useEffect, useState } from "react";

export default function App() {
  const [users, setUsers] = useState([]);
  const [query, setQuery] = useState("");

  useEffect(() => {
    fetch("https://jsonplaceholder.typicode.com/users")
      .then((res) => res.json())
      .then((data) => setUsers(data));
  }, []);

  const hasil = users.filter((u) => {
    // true kalau nama u mengandung query
  });

  return (
    <div>
      <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari pengguna" />
      <ul>
        {hasil.map((u) => (
          <li key={u.id}>{u.name}</li>
        ))}
      </ul>
    </div>
  );
}`,
          hints: ["Sama seperti filter hari Senin: u.name.toLowerCase().includes(query.toLowerCase())"],
          checks: [
            { type: "expectCode", pattern: "\\.filter\\(", label: "Memakai .filter() untuk pencarian" },
            { type: "wait", ms: 3000 },
            { type: "expectCount", target: "li", count: 10, label: "Awal: 10 pengguna tampil", soft: true },
            { type: "type", target: "input", value: "ervin" },
            { type: "wait", ms: 300 },
            { type: "expectText", text: "Ervin Howell", label: "Ervin Howell ditemukan", soft: true },
            { type: "expectCount", target: "li", count: 1, label: "Tersisa tepat 1 pengguna", soft: true },
          ],
        },
        explain: ["Kenapa pencarian tidak memanggil fetch lagi?"],
      },
    ],
  },
  {
    id: "rabu",
    dayLabel: "Rabu",
    dateLabel: "Rabu, 16 Des 2026",
    timeLabel: "22.00–00.00",
    title: "Pagination & Load More",
    goal: "Menampilkan data panjang per bagian: pagination dengan nomor halaman dan pola load more. Data latihan dibuat lokal supaya fokus ke logikanya.",
    lessons: [
      {
        id: "s5-l1",
        title: "Pagination Angka",
        minutes: 50,
        body: [
          "Pagination = menampilkan data per halaman. Kuncinya tiga hitungan: total halaman = Math.ceil(total / perHalaman); potongan data halaman ini = data.slice((halaman-1)*perHalaman, halaman*perHalaman).",
          "State-nya cukup satu angka: halaman saat ini. Semua tampilan lain adalah turunan dari state itu dan data.",
        ],
        example: {
          title: "Contoh: 3 halaman huruf",
          code: `import { useState } from "react";

export default function App() {
  const data = ["A", "B", "C", "D", "E", "F"];
  const perHalaman = 2;
  const [halaman, setHalaman] = useState(1);
  const totalHalaman = Math.ceil(data.length / perHalaman);
  const tampil = data.slice((halaman - 1) * perHalaman, halaman * perHalaman);

  return (
    <div>
      <ul>
        {tampil.map((d) => (
          <li key={d}>{d}</li>
        ))}
      </ul>
      <p>Halaman {halaman} dari {totalHalaman}</p>
      <button onClick={() => setHalaman(halaman + 1)}>Berikutnya</button>
    </div>
  );
}`,
        },
        exercise: {
          id: "s5-l1",
          title: "Lengkapi: pagination 25 item",
          minutes: 50,
          instruction: [
            "Data: 25 item (\"Item 1\" sampai \"Item 25\"), 5 per halaman. Tampilkan indikator persis \"Halaman {x} dari 5\".",
            "Tombol Sebelumnya dan Berikutnya berpindah halaman. (Menonaktifkan tombol di halaman ujung adalah nilai tambah.)",
          ],
          starterCode: `import { useState } from "react";

export default function App() {
  const data = Array.from({ length: 25 }, (_, i) => "Item " + (i + 1));
  const perHalaman = 5;
  const [halaman, setHalaman] = useState(1);
  const totalHalaman = Math.ceil(data.length / perHalaman);

  const tampil = data.slice(/* hitung potongan halaman ini */);

  return (
    <div>
      <ul>
        {tampil.map((d) => (
          <li key={d}>{d}</li>
        ))}
      </ul>
      <p>Halaman {halaman} dari {totalHalaman}</p>
      {/* dua tombol: Sebelumnya dan Berikutnya */}
    </div>
  );
}`,
          hints: [
            "Potongan: data.slice((halaman - 1) * perHalaman, halaman * perHalaman).",
            "Berikutnya: () => setHalaman(halaman + 1) — jaga jangan melewati totalHalaman dengan Math.min.",
          ],
          checks: [
            { type: "expectCount", target: "li", count: 5, label: "Halaman 1: tampil 5 item" },
            { type: "expectText", text: "Halaman 1 dari 5", label: "Indikator \"Halaman 1 dari 5\"" },
            { type: "expectText", text: "Item 1", label: "Item 1 tampil di halaman 1" },
            { type: "click", target: "text:Berikutnya" },
            { type: "expectText", text: "Halaman 2 dari 5", label: "Pindah ke halaman 2" },
            { type: "expectText", text: "Item 6", label: "Item 6 tampil di halaman 2" },
            { type: "click", target: "text:Sebelumnya" },
            { type: "expectText", text: "Halaman 1 dari 5", label: "Kembali ke halaman 1" },
          ],
        },
        explain: ["Jelaskan rumus slice untuk halaman ke-n dengan kata-katamu."],
      },
      {
        id: "s5-l2",
        title: "Load More",
        minutes: 40,
        body: [
          "Load more adalah pagination yang menumpuk: setiap klik menambah jumlah yang ditampilkan, data lama tetap terlihat.",
          "State-nya jumlah tampil. Selesai saat jumlah tampil >= total data — saat itu tombol disembunyikan atau dinonaktifkan.",
        ],
        exercise: {
          id: "s5-l2",
          title: "Lengkapi: muat bertahap 30 item",
          minutes: 40,
          instruction: [
            "Data 30 item (\"Data 1\"..\"Data 30\"). Awalnya tampil 10, dengan teks persis \"Menampilkan {x} dari 30\".",
            "Tombol \"Muat Lagi\" menambah 10 setiap klik. Setelah semua tampil, teks menjadi \"Menampilkan 30 dari 30\".",
          ],
          starterCode: `import { useState } from "react";

export default function App() {
  const data = Array.from({ length: 30 }, (_, i) => "Data " + (i + 1));
  const [jumlah, setJumlah] = useState(10);

  const tampil = data.slice(0, jumlah);

  return (
    <div>
      <ul>
        {tampil.map((d) => (
          <li key={d}>{d}</li>
        ))}
      </ul>
      <p>Menampilkan {jumlah} dari {data.length}</p>
      {/* tombol Muat Lagi di sini */}
    </div>
  );
}`,
          hints: [
            "Tombol: <button onClick={() => setJumlah(jumlah + 10)}>Muat Lagi</button>",
            "Supaya jumlah tidak melewati 30: setJumlah(Math.min(30, jumlah + 10)) — atau sembunyikan tombol saat jumlah >= 30.",
          ],
          checks: [
            { type: "expectCount", target: "li", count: 10, label: "Awal: 10 item" },
            { type: "expectText", text: "Menampilkan 10 dari 30", label: "Teks \"Menampilkan 10 dari 30\"" },
            { type: "click", target: "text:Muat Lagi" },
            { type: "expectCount", target: "li", count: 20, label: "Klik 1: 20 item" },
            { type: "click", target: "text:Muat Lagi" },
            { type: "expectCount", target: "li", count: 30, label: "Klik 2: 30 item" },
            { type: "expectText", text: "Menampilkan 30 dari 30", label: "Teks \"Menampilkan 30 dari 30\"" },
          ],
        },
        explain: ["Apa beda pagination angka dengan load more dari sisi pengguna?"],
      },
    ],
  },
  {
    id: "kamis",
    dayLabel: "Kamis",
    dateLabel: "Kamis, 17 Des 2026",
    timeLabel: "22.00–00.00",
    title: "Cart: Jumlah & Total Harga",
    goal: "Pola belanja lengkap: daftar produk, keranjang, ubah jumlah per item, dan total harga yang selalu sinkron — pola yang paling sering diminta klien.",
    lessons: [
      {
        id: "s6-l1",
        title: "Daftar Produk + Tambah ke Cart",
        minutes: 50,
        body: [
          "Cart adalah daftar item pilihan pengguna. Pada latihan pertama ini setiap klik Tambah membuat satu baris baru di cart; penggabungan produk yang sama menjadi jumlah (qty) dikerjakan di latihan berikutnya.",
          "Harga ditampilkan dengan format Rupiah: \"Rp\" + harga.toLocaleString(\"id-ID\") menghasilkan Rp18.000.",
        ],
        example: {
          title: "Contoh: format rupiah",
          code: `export default function App() {
  const harga = 25000;
  return <p>Harga: Rp{harga.toLocaleString("id-ID")}</p>;
}`,
        },
        exercise: {
          id: "s6-l1",
          title: "Lengkapi: produk + keranjang",
          minutes: 50,
          instruction: [
            "Produk (tampilkan sebagai kartu/div, bukan <li>): Kopi Susu Rp18.000, Roti Bakar Rp15.000, Nasi Goreng Rp25.000 — masing-masing dengan tombol Tambah.",
            "Keranjang di bawahnya memakai <ul>. Awalnya tampil \"Keranjang masih kosong\". Setelah Tambah diklik, nama produk muncul sebagai <li> di keranjang.",
          ],
          starterCode: `import { useState } from "react";

const PRODUK = [
  { id: 1, nama: "Kopi Susu", harga: 18000 },
  { id: 2, nama: "Roti Bakar", harga: 15000 },
  { id: 3, nama: "Nasi Goreng", harga: 25000 },
];

export default function App() {
  const [cart, setCart] = useState([]);

  function tambah(produk) {
    // tambahkan produk ke cart
  }

  return (
    <div>
      <h3>Produk</h3>
      {PRODUK.map((p) => (
        <div key={p.id}>
          <span>{p.nama} — Rp{p.harga.toLocaleString("id-ID")}</span>
          <button onClick={() => tambah(p)}>Tambah</button>
        </div>
      ))}

      <h3>Keranjang</h3>
      {cart.length === 0 && <p>Keranjang masih kosong</p>}
      <ul>
        {/* render isi cart di sini */}
      </ul>
    </div>
  );
}`,
          hints: [
            "tambah: setCart([...cart, produk]);",
            "Render cart sama seperti daftar tugas: cart.map dengan key — karena produk yang sama bisa masuk dua kali, key gabungan p.id + index boleh untuk latihan ini.",
          ],
          checks: [
            { type: "expectText", text: "Keranjang masih kosong", label: "Awal: keranjang kosong" },
            { type: "click", target: "text:Tambah" },
            { type: "expectCount", target: "ul li", count: 1, label: "Satu item masuk keranjang" },
            { type: "click", target: "div>>2 button" },
            { type: "expectCount", target: "ul li", count: 2, label: "Item kedua masuk keranjang" },
          ],
        },
        explain: ["Kenapa harga disimpan sebagai angka, bukan string \"Rp18.000\"?"],
      },
      {
        id: "s6-l2",
        title: "Jumlah & Total Harga",
        minutes: 50,
        body: [
          "Cart yang benar menyimpan jumlah (qty) per produk. Menambah produk yang sama menaikkan qty-nya.",
          "Total adalah nilai turunan: cart.reduce((sum, item) => sum + item.harga * item.qty, 0). Tidak perlu state terpisah untuk total — hitung saat render.",
          "Mengubah qty satu item memakai map: item yang id-nya cocok dibuat object baru dengan qty baru, sisanya tetap.",
        ],
        example: {
          title: "Contoh: total dari array",
          code: `export default function App() {
  const belanja = [
    { nama: "Susu", harga: 20000, qty: 2 },
    { nama: "Roti", harga: 15000, qty: 1 },
  ];
  const total = belanja.reduce((sum, b) => sum + b.harga * b.qty, 0);

  return <p>Total: Rp{total.toLocaleString("id-ID")}</p>;
}`,
        },
        exercise: {
          id: "s6-l2",
          title: "Lengkapi: cart dengan qty dan total",
          minutes: 50,
          instruction: [
            "Produk sama seperti latihan sebelumnya. Kali ini item cart punya qty: Tambah untuk produk yang sudah ada menaikkan qty.",
            "Setiap baris cart punya tombol + dan − untuk mengubah qty (qty tidak boleh kurang dari 1 pada latihan ini).",
            "Di bawah cart tampilkan persis \"Total: Rp{total}\" dengan format id-ID. Pemeriksa: tambah Kopi Susu → Total: Rp18.000; tekan + → Total: Rp36.000; tekan − → kembali Rp18.000.",
          ],
          starterCode: `import { useState } from "react";

const PRODUK = [
  { id: 1, nama: "Kopi Susu", harga: 18000 },
  { id: 2, nama: "Roti Bakar", harga: 15000 },
  { id: 3, nama: "Nasi Goreng", harga: 25000 },
];

export default function App() {
  const [cart, setCart] = useState([]);

  function tambah(produk) {
    // kalau produk sudah ada di cart, naikkan qty-nya; kalau belum, tambahkan {...produk, qty: 1}
  }

  function ubahQty(id, delta) {
    // pakai map: item dengan id cocok → qty + delta (minimal 1)
  }

  const total = cart.reduce((sum, item) => sum + item.harga * item.qty, 0);

  return (
    <div>
      <h3>Produk</h3>
      {PRODUK.map((p) => (
        <div key={p.id}>
          <span>{p.nama} — Rp{p.harga.toLocaleString("id-ID")}</span>
          <button onClick={() => tambah(p)}>Tambah</button>
        </div>
      ))}

      <h3>Keranjang</h3>
      <ul>
        {cart.map((item) => (
          <li key={item.id}>
            {item.nama} x{item.qty}
            <button onClick={() => ubahQty(item.id, 1)}>+</button>
            <button onClick={() => ubahQty(item.id, -1)}>−</button>
          </li>
        ))}
      </ul>
      <p>Total: Rp{total.toLocaleString("id-ID")}</p>
    </div>
  );
}`,
          hints: [
            "tambah: const ada = cart.find((c) => c.id === produk.id); kalau ada → ubahQty(produk.id, 1); kalau tidak → setCart([...cart, { ...produk, qty: 1 }]).",
            "ubahQty: setCart(cart.map((c) => c.id === id ? { ...c, qty: Math.max(1, c.qty + delta) } : c));",
          ],
          checks: [
            { type: "expectText", text: "Total: Rp0", label: "Awal: Total Rp0" },
            { type: "click", target: "text:Tambah" },
            { type: "expectText", text: "Total: Rp18.000", label: "Tambah Kopi Susu → Total: Rp18.000" },
            { type: "click", target: "text:+" },
            { type: "expectText", text: "Total: Rp36.000", label: "Qty naik → Total: Rp36.000" },
            { type: "click", target: "text:−" },
            { type: "expectText", text: "Total: Rp18.000", label: "Qty turun → Total: Rp18.000" },
          ],
        },
        explain: [
          "Kenapa total dihitung dengan reduce saat render, bukan disimpan di state?",
          "Bagaimana map mengubah qty satu item tanpa menyentuh item lain?",
        ],
      },
    ],
  },
  {
    id: "jumat",
    dayLabel: "Jumat",
    dateLabel: "Jumat, 18 Des 2026",
    timeLabel: "22.00–00.00",
    title: "Simulasi Livecode 60 Menit",
    goal: "Ujian sesungguhnya: satu aplikasi kecil dari nol dalam 60 menit, tanpa AI, tanpa contoh — persis kondisi livecode. Setelah itu, sesi penjelasan lisan.",
    timerMinutes: 60,
    lessons: [
      {
        id: "s7-l1",
        title: "Simulasi: Form Pendaftaran Peserta",
        minutes: 60,
        body: [
          "Aturan simulasi: nyalakan timer 60 menit di atas, matikan Copilot/autocomplete AI, jangan buka materi lain. Stuck lebih dari 15 menit? Kecilkan masalahnya, jangan menyerah.",
          "Soal: aplikasi pendaftaran peserta. Form nama + email dengan label htmlFor; keduanya wajib diisi (kalau kosong, tampilkan pesan error); submit menambahkan peserta ke daftar di bawahnya (render dengan map dan key); setiap peserta bisa dihapus; tampilkan \"Total peserta: N\" yang selalu sinkron.",
          "Ini gabungan semua yang dilatih minggu ini: useState, form object, handleChange, handleSubmit, validasi, map/key, filter untuk hapus.",
        ],
        exercise: {
          id: "s7-l1",
          title: "Dari nol: pendaftaran peserta",
          minutes: 60,
          instruction: [
            "Tombol submit bertuliskan Simpan. Pesan error untuk field kosong: \"Wajib diisi\".",
            "Format hitungan persis: \"Total peserta: {angka}\". Tombol hapus tiap peserta bertuliskan Hapus.",
          ],
          starterCode: `// SIMULASI LIVECODE — tulis semuanya dari nol.
// Form nama + email → validasi → daftar peserta → hapus → total peserta.

`,
          hints: [
            "Susun tulangnya dulu: state form, state errors, state peserta (array).",
            "Tambah peserta = pola daftar tugas hari Senin; hapus = filter; total = peserta.length.",
          ],
          checks: [
            { type: "expectCode", pattern: "htmlFor", label: "Memakai htmlFor" },
            { type: "expectCode", pattern: "\\.map\\(", label: "Daftar dirender dengan map" },
            { type: "expectText", text: "Total peserta: 0", label: "Awal: Total peserta: 0" },
            { type: "click", target: "text:Simpan" },
            { type: "expectText", text: "Wajib diisi", label: "Submit kosong → error tampil" },
            { type: "type", target: "input>>0", value: "Ahmad Khoiri" },
            { type: "type", target: "input>>1", value: "ahmad@mail.com" },
            { type: "click", target: "text:Simpan" },
            { type: "expectText", text: "Total peserta: 1", label: "Peserta pertama masuk: total 1" },
            { type: "expectText", text: "Ahmad Khoiri", label: "Nama peserta tampil di daftar" },
            { type: "click", target: "text:Hapus" },
            { type: "expectText", text: "Total peserta: 0", label: "Setelah hapus: total kembali 0" },
          ],
        },
        explain: [
          "Bagian mana yang paling lama kamu kerjakan? Kenapa?",
          "Kalau disuruh mengulang dari nol sekarang, urutan menulismu apa?",
        ],
      },
      {
        id: "s7-l2",
        title: "Jelaskan dengan Suara Keras",
        minutes: 20,
        body: [
          "Latihan terakhir minggu ini bukan mengetik, tapi menjawab — seperti pewawancara bertanya. Baca tiap pertanyaan, jawab dengan suara keras dalam satu kalimat, lalu bandingkan dengan jawaban acuan.",
          "htmlFor — \"htmlFor menghubungkan label ke input berdasarkan id; label diklik, input fokus.\"",
          "useState — \"useState menyimpan nilai yang bisa berubah; mengubahnya lewat setter membuat komponen dirender ulang.\"",
          "handleChange — \"handleChange membaca e.target.name dan e.target.value untuk memperbarui field yang tepat di object form.\"",
          "handleSubmit — \"handleSubmit memanggil e.preventDefault() agar halaman tidak reload, lalu memproses data form.\"",
          "map & key — \"map mengubah array data menjadi elemen; key yang unik dan stabil membantu React melacak setiap item.\"",
          "useEffect — \"useEffect menjalankan efek samping seperti fetch setelah render; array dependensi mengatur kapan efek diulang.\"",
          "Kalau keenamnya bisa kamu jawab tanpa jeda panjang, kamu sudah jauh dari posisi Jumat lalu. Tandai sesi ini selesai.",
        ],
        explain: [
          "htmlFor", "useState", "handleChange", "handleSubmit", "map & key", "useEffect",
        ],
      },
    ],
  },
];

export const PLAYGROUND_ID = "playground";

export const PLAYGROUND_STARTER = `import { useState } from "react";

// Latihan bebas: tulis apa pun di sini.
// Tekan Jalankan untuk melihat hasilnya.

export default function App() {
  const [teks, setTeks] = useState("");

  return (
    <div>
      <input value={teks} onChange={(e) => setTeks(e.target.value)} placeholder="Ketik sesuatu" />
      <p>{teks}</p>
    </div>
  );
}
`;

export const ALL_LESSONS: { session: Session; lesson: Lesson }[] = SESSIONS.flatMap(
  (session) => session.lessons.map((lesson) => ({ session, lesson })),
);
