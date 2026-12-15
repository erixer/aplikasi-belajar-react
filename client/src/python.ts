// Runner Python di browser memakai Skulpt (interpreter Python
// murni JavaScript) yang di-vendor lokal di client/public/ —
// dimuat malas (lazy) hanya saat jalur AI Engineer dibuka, supaya
// jalur React tetap ringan. Tidak ada API key, tidak ada biaya,
// dan setelah termuat bisa jalan offline.
//
// Kode peserta dijalankan sungguhan; output print ditangkap.
// Error diterjemahkan ringkas ke Bahasa Indonesia dengan nomor
// baris, supaya peserta tahu baris mana yang bermasalah.

export interface PyRunResult {
  output: string;
  error: string | null;
}

interface SkulptGlobal {
  configure: (opts: Record<string, unknown>) => void;
  builtinFiles?: { files: Record<string, string> };
  python3: unknown;
  misceval: {
    asyncToPromise: (fn: () => unknown) => Promise<unknown>;
  };
  importMainWithBody: (name: string, dumpJS: boolean, body: string, canSuspend: boolean) => unknown;
}

declare global {
  interface Window {
    Sk?: SkulptGlobal;
  }
}

let loadPromise: Promise<SkulptGlobal> | null = null;

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const el = document.createElement("script");
    el.src = src;
    el.onload = () => resolve();
    el.onerror = () => reject(new Error(`Gagal memuat ${src}`));
    document.head.appendChild(el);
  });
}

export function loadPython(): Promise<SkulptGlobal> {
  if (window.Sk) return Promise.resolve(window.Sk);
  if (!loadPromise) {
    loadPromise = (async () => {
      const base = "./";
      await loadScript(`${base}skulpt.min.js`);
      await loadScript(`${base}skulpt-stdlib.js`);
      if (!window.Sk) throw new Error("Interpreter Python tidak termuat.");
      return window.Sk;
    })();
    loadPromise.catch(() => {
      loadPromise = null;
    });
  }
  return loadPromise;
}

const ERROR_ID: Record<string, string> = {
  NameError: "Nama variabel/fungsi belum didefinisikan",
  SyntaxError: "Kesalahan penulisan (sintaks)",
  IndentationError: "Indentasi tidak rapi — Python sensitif spasi di awal baris",
  TypeError: "Tipe data tidak cocok untuk operasi ini",
  ValueError: "Nilai tidak valid untuk operasi ini",
  IndexError: "Indeks list di luar jangkauan",
  KeyError: "Kunci tidak ada di dictionary",
  ZeroDivisionError: "Pembagian dengan nol",
  AttributeError: "Objek tidak punya atribut/metode itu",
  ImportError: "Modul tidak tersedia di interpreter browser ini",
  ModuleNotFoundError: "Modul tidak tersedia di interpreter browser ini",
};

export function translatePythonError(raw: string): string {
  // Bentuk umum Skulpt: "NameError: name 'x' is not defined on line 3"
  const match = raw.match(/^([A-Za-z]+Error):\s*(.*?)(?:\s+on line (\d+))?\.?$/s);
  if (!match) return raw;
  const [, type, detail, line] = match;
  const friendly = ERROR_ID[type ?? ""] ?? type;
  const where = line ? ` (baris ${line})` : "";
  return `${friendly}${where}: ${detail}`;
}

export async function runPython(code: string): Promise<PyRunResult> {
  let output = "";
  try {
    const Sk = await loadPython();
    Sk.configure({
      output: (text: string) => {
        output += text;
      },
      read: (filename: string) => {
        const files = Sk.builtinFiles?.files;
        if (!files || files[filename] === undefined) {
          throw new Error(`File not found: ${filename}`);
        }
        return files[filename];
      },
      __future__: Sk.python3,
      execLimit: 8000,
      killableWhile: true,
      killableFor: true,
    });
    await Sk.misceval.asyncToPromise(() => Sk.importMainWithBody("<stdin>", false, code, true));
    return { output, error: null };
  } catch (err) {
    const raw = err instanceof Error ? err.message : String(err);
    return { output, error: translatePythonError(raw) };
  }
}

export interface PyCheckOutcome {
  label: string;
  status: "pass" | "fail";
}

export function evaluatePyChecks(
  checks: { label: string; expectOutput?: string; expectOutputPattern?: string; expectCode?: string }[],
  code: string,
  result: PyRunResult,
): PyCheckOutcome[] {
  return checks.map((check) => {
    let pass = true;
    if (check.expectOutput !== undefined) {
      pass = pass && result.output.includes(check.expectOutput);
    }
    if (check.expectOutputPattern !== undefined) {
      pass = pass && new RegExp(check.expectOutputPattern).test(result.output);
    }
    if (check.expectCode !== undefined) {
      pass = pass && new RegExp(check.expectCode).test(code);
    }
    if (result.error) pass = false;
    return { label: check.label, status: pass ? "pass" : "fail" };
  });
}
