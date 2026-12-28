const express = require("express");
const cors = require("cors");
const db = require("./db");

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(cors());
app.use(express.json());

const ruxsatliKategoriyalar = ["soch", "soqol", "kombo", "bolalar", "parvarish"];

function standartRasm(kategoriya) {
  return `rasmlar/${kategoriya}.svg`;
}

function maydonlarniTekshir(body) {
  const nomi = typeof body.nomi === "string" ? body.nomi.trim() : "";
  const kategoriya = typeof body.kategoriya === "string" ? body.kategoriya.trim() : "";
  const narx = Number(body.narx);
  const davomiylik = body.davomiylik === undefined || body.davomiylik === null || body.davomiylik === ""
    ? 30
    : Number(body.davomiylik);
  const mavjud = body.mavjud === undefined ? true : Boolean(body.mavjud);
  const tavsif = typeof body.tavsif === "string" ? body.tavsif.trim() : "";
  const rasm = typeof body.rasm === "string" && body.rasm.trim() !== ""
    ? body.rasm.trim()
    : standartRasm(kategoriya);
  const teglar = Array.isArray(body.teglar)
    ? body.teglar.map((t) => String(t).trim()).filter(Boolean)
    : [];

  if (!nomi || nomi.length > 150) {
    return { xato: "nomi majburiy va 150 belgidan oshmasligi kerak" };
  }
  if (!ruxsatliKategoriyalar.includes(kategoriya)) {
    return { xato: "kategoriya noto'g'ri" };
  }
  if (!Number.isFinite(narx) || narx <= 0) {
    return { xato: "narx musbat son bo'lishi kerak" };
  }
  if (!Number.isFinite(davomiylik) || davomiylik <= 0) {
    return { xato: "davomiylik musbat son bo'lishi kerak" };
  }
  if (tavsif.length > 300) {
    return { xato: "tavsif 300 belgidan oshmasligi kerak" };
  }

  return {
    qiymat: { nomi, kategoriya, narx, davomiylik, mavjud, rasm, tavsif, teglar }
  };
}

async function xizmatniOlishById(id) {
  const [rows] = await db.query(
    `SELECT x.id, x.nomi, k.nomi AS kategoriya, x.narx, x.davomiylik, x.mavjud, x.rasm, x.tavsif, x.yaratilgan
     FROM xizmatlar x
     INNER JOIN kategoriyalar k ON x.kategoriya_id = k.id
     WHERE x.id = ?`,
    [id]
  );
  if (rows.length === 0) {
    return null;
  }

  const [teglarRows] = await db.query(
    "SELECT teg FROM xizmat_teglari WHERE xizmat_id = ? ORDER BY id ASC",
    [id]
  );

  const row = rows[0];
  return {
    id: row.id,
    nomi: row.nomi,
    kategoriya: row.kategoriya,
    narx: Number(row.narx),
    davomiylik: row.davomiylik,
    mavjud: Boolean(row.mavjud),
    rasm: row.rasm,
    tavsif: row.tavsif || "",
    yaratilgan: row.yaratilgan,
    teglar: teglarRows.map((t) => t.teg)
  };
}

app.get("/api/xizmatlar", async (req, res) => {
  try {
    const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
    let sql = `SELECT x.id, x.nomi, k.nomi AS kategoriya, x.narx, x.davomiylik, x.mavjud, x.rasm, x.tavsif, x.yaratilgan
               FROM xizmatlar x
               INNER JOIN kategoriyalar k ON x.kategoriya_id = k.id`;
    const params = [];

    if (q !== "") {
      sql += " WHERE x.nomi LIKE ? OR x.tavsif LIKE ?";
      params.push(`%${q}%`, `%${q}%`);
    }
    sql += " ORDER BY x.id ASC";

    const [rows] = await db.query(sql, params);
    const [tegRows] = await db.query("SELECT xizmat_id, teg FROM xizmat_teglari ORDER BY id ASC");

    const tegMap = new Map();
    for (const t of tegRows) {
      if (!tegMap.has(t.xizmat_id)) {
        tegMap.set(t.xizmat_id, []);
      }
      tegMap.get(t.xizmat_id).push(t.teg);
    }

    const natija = rows.map((row) => ({
      id: row.id,
      nomi: row.nomi,
      kategoriya: row.kategoriya,
      narx: Number(row.narx),
      davomiylik: row.davomiylik,
      mavjud: Boolean(row.mavjud),
      rasm: row.rasm,
      tavsif: row.tavsif || "",
      yaratilgan: row.yaratilgan,
      teglar: tegMap.get(row.id) || []
    }));

    res.json(natija);
  } catch (err) {
    console.error(err);
    res.status(500).json({ xato: "Server xatosi" });
  }
});

app.get("/api/xizmatlar/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ xato: "Noto'g'ri ID" });
    }
    const item = await xizmatniOlishById(id);
    if (!item) {
      return res.status(404).json({ xato: "Topilmadi" });
    }
    res.json(item);
  } catch (err) {
    console.error(err);
    res.status(500).json({ xato: "Server xatosi" });
  }
});

app.post("/api/xizmatlar", async (req, res) => {
  const conn = await db.getConnection();
  try {
    const tekshiruv = maydonlarniTekshir(req.body || {});
    if (tekshiruv.xato) {
      return res.status(400).json({ xato: tekshiruv.xato });
    }
    const v = tekshiruv.qiymat;

    await conn.beginTransaction();

    const [katRows] = await conn.query(
      "SELECT id FROM kategoriyalar WHERE nomi = ?",
      [v.kategoriya]
    );
    if (katRows.length === 0) {
      await conn.rollback();
      return res.status(400).json({ xato: "Kategoriya topilmadi" });
    }
    const kategoriyaId = katRows[0].id;

    const [insertRes] = await conn.query(
      `INSERT INTO xizmatlar (nomi, kategoriya_id, narx, davomiylik, mavjud, rasm, tavsif)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [v.nomi, kategoriyaId, v.narx, v.davomiylik, v.mavjud, v.rasm, v.tavsif]
    );
    const yangiId = insertRes.insertId;

    for (const teg of v.teglar) {
      await conn.query(
        "INSERT INTO xizmat_teglari (xizmat_id, teg) VALUES (?, ?)",
        [yangiId, teg]
      );
    }

    await conn.commit();

    const yaratilgan = await xizmatniOlishById(yangiId);
    res.status(201).json(yaratilgan);
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ xato: "Server xatosi" });
  } finally {
    conn.release();
  }
});

app.put("/api/xizmatlar/:id", async (req, res) => {
  const conn = await db.getConnection();
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ xato: "Noto'g'ri ID" });
    }

    const tekshiruv = maydonlarniTekshir(req.body || {});
    if (tekshiruv.xato) {
      return res.status(400).json({ xato: tekshiruv.xato });
    }
    const v = tekshiruv.qiymat;

    await conn.beginTransaction();

    const [katRows] = await conn.query(
      "SELECT id FROM kategoriyalar WHERE nomi = ?",
      [v.kategoriya]
    );
    if (katRows.length === 0) {
      await conn.rollback();
      return res.status(400).json({ xato: "Kategoriya topilmadi" });
    }
    const kategoriyaId = katRows[0].id;

    const [updRes] = await conn.query(
      `UPDATE xizmatlar
       SET nomi = ?, kategoriya_id = ?, narx = ?, davomiylik = ?, mavjud = ?, rasm = ?, tavsif = ?
       WHERE id = ?`,
      [v.nomi, kategoriyaId, v.narx, v.davomiylik, v.mavjud, v.rasm, v.tavsif, id]
    );

    if (updRes.affectedRows === 0) {
      await conn.rollback();
      return res.status(404).json({ xato: "Topilmadi" });
    }

    await conn.query("DELETE FROM xizmat_teglari WHERE xizmat_id = ?", [id]);
    for (const teg of v.teglar) {
      await conn.query(
        "INSERT INTO xizmat_teglari (xizmat_id, teg) VALUES (?, ?)",
        [id, teg]
      );
    }

    await conn.commit();

    const yangilangan = await xizmatniOlishById(id);
    res.json(yangilangan);
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ xato: "Server xatosi" });
  } finally {
    conn.release();
  }
});

app.delete("/api/xizmatlar/:id", async (req, res) => {
  const conn = await db.getConnection();
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ xato: "Noto'g'ri ID" });
    }

    await conn.beginTransaction();
    await conn.query("DELETE FROM xizmat_teglari WHERE xizmat_id = ?", [id]);
    const [delRes] = await conn.query("DELETE FROM xizmatlar WHERE id = ?", [id]);

    if (delRes.affectedRows === 0) {
      await conn.rollback();
      return res.status(404).json({ xato: "Topilmadi" });
    }

    await conn.commit();
    res.json({ ochirildi: true, id });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ xato: "Server xatosi" });
  } finally {
    conn.release();
  }
});

app.listen(PORT, () => {
  console.log(`http://localhost:${PORT}`);
});