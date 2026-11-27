const db = require("../config/db");

exports.create = async (req, res, next) => {
  try {
    const { companyName, cin, address, directors, documentType, meetingDate, meetingTime, meetingVenue, documentContent } = req.body;
    if (!companyName || !cin || !address || !documentType || !meetingDate || !meetingVenue || !Array.isArray(directors) || !directors.length)
      return res.status(400).json({ message: "Please complete all required fields and add at least one director." });
    const conn = await db.getConnection();
    try {
      await conn.beginTransaction();
      const [existing] = await conn.execute("SELECT id FROM companies WHERE cin=? LIMIT 1", [cin]);
      let companyId;
      if (existing.length) {
        companyId = existing[0].id;
        await conn.execute("UPDATE companies SET company_name=?, address=? WHERE id=?", [companyName, address, companyId]);
        await conn.execute("DELETE FROM directors WHERE company_id=?", [companyId]);
      } else {
        const [result] = await conn.execute("INSERT INTO companies(company_name,cin,address) VALUES(?,?,?)", [companyName, cin, address]);
        companyId = result.insertId;
      }
      for (const d of directors) {
        if (d.name && d.din) await conn.execute("INSERT INTO directors(company_id,director_name,din) VALUES(?,?,?)", [companyId, d.name, d.din]);
      }
      const [result] = await conn.execute(
        `INSERT INTO documents(company_id,document_type,meeting_date,meeting_time,meeting_venue,document_content)
         VALUES(?,?,?,?,?,?)`,
        [companyId, documentType, meetingDate, meetingTime || null, meetingVenue, documentContent || ""]
      );
      await conn.commit();
      res.status(201).json({ id: result.insertId, message: "Document saved successfully" });
    } catch (e) { await conn.rollback(); throw e; } finally { conn.release(); }
  } catch (e) { next(e); }
};



exports.list = async (_req, res, next) => {
  try {
    const [rows] = await db.execute(`SELECT d.id,d.document_type,d.meeting_date,d.created_at,c.company_name,c.cin
      FROM documents d JOIN companies c ON c.id=d.company_id ORDER BY d.created_at DESC`);
    res.json(rows);
  } catch (e) { next(e); }
};

exports.search = async (req, res, next) => {
  try {
    const q = `%${(req.query.query || "").trim()}%`;
    const [rows] = await db.execute(`SELECT d.id,d.document_type,d.meeting_date,d.created_at,c.company_name,c.cin
      FROM documents d JOIN companies c ON c.id=d.company_id
      WHERE c.company_name LIKE ? OR c.cin LIKE ? ORDER BY d.created_at DESC`, [q, q]);
    res.json(rows);
  } catch (e) { next(e); }
};

exports.getOne = async (req, res, next) => {
  try {
    const [rows] = await db.execute(`SELECT d.*,c.company_name,c.cin,c.address
      FROM documents d JOIN companies c ON c.id=d.company_id WHERE d.id=?`, [req.params.id]);
    if (!rows.length) return res.status(404).json({ message: "Document not found" });
    const doc = rows[0];
    const [directors] = await db.execute("SELECT director_name AS name,din FROM directors WHERE company_id=?", [doc.company_id]);
    res.json({ ...doc, directors });
  } catch (e) { next(e); }
};

exports.remove = async (req, res, next) => {
  try {
    const [result] = await db.execute("DELETE FROM documents WHERE id=?", [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ message: "Document not found" });
    res.json({ message: "Document deleted" });
  } catch (e) { next(e); }
};
