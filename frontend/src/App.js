import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { jsPDF } from "jspdf";
// https://legal-document-generator-j5jv.onrender.com/

const API = "https://legal-document-generator-j5jv.onrender.com/api/documents";
const emptyDirector = { name: "", din: "" };
export default function App() {
    const [page, setPage] = useState("create"), [type, setType] = useState("Board Resolution");
    const [form, setForm] = useState({ companyName: "", cin: "", address: "", meetingDate: "", meetingTime: "", meetingVenue: "", directors: [{ ...emptyDirector }] });
    const [preview, setPreview] = useState(false), [records, setRecords] = useState([]), [query, setQuery] = useState(""), [message, setMessage] = useState("");
    const [selected, setSelected] = useState(null);
    const update = (k, v) => setForm(p => ({ ...p, [k]: v }));
    const changeDirector = (i, k, v) => setForm(p => ({ ...p, directors: p.directors.map((d, n) => n === i ? { ...d, [k]: v } : d) }));
    const documentText = useMemo(() => buildDocument(form, type), [form, type]);
    async function load(q = "") { try { const r = await axios.get(q ? `${API}/search` : API, q ? { params: { query: q } } : {}); setRecords(r.data); } catch (e) { setMessage("Cannot load records. Check that the backend and MySQL are running."); } }
    useEffect(() => { if (page === "history") load(query); }, [page, query]);
    async function save() {
        try { const r = await axios.post(API, { ...form, documentType: type, documentContent: documentText }); setMessage(`Saved successfully. Document ID: ${r.data.id}`); setPreview(false); setPage("history"); }
        catch (e) { setMessage(e.response?.data?.message || "Unable to save document."); }
    }
    function download(text = documentText, name = "legal-document") {
        const pdf = new jsPDF({ unit: "mm", format: "a4" }); pdf.setFont("times", "normal"); pdf.setFontSize(11);
        const lines = pdf.splitTextToSize(text, 175); let y = 20;
        lines.forEach(line => { if (y > 275) { pdf.addPage(); y = 20; } pdf.text(line, 18, y); y += 6; });
        pdf.save(`${name}.pdf`);
    }
    async function openRecord(id) { try { const r = await axios.get(`${API}/${id}`); setSelected(r.data); setPage("detail"); } catch (e) { setMessage("Could not open document."); } }
    async function remove(id) { if (!window.confirm("Delete this document?")) return; try { await axios.delete(`${API}/${id}`); load(query); } catch (e) { setMessage("Delete failed."); } }
    return <div className="app-shell">
        <aside className="sidebar"><div className="brand">⚖ Xchange Docs</div><button className={page === "create" ? "active" : ""} onClick={() => { setPage("create"); setMessage(""); }}>＋ Create document</button><button className={page === "history" ? "active" : ""} onClick={() => { setPage("history"); setMessage(""); }}>▤ Document history</button></aside>
        <main className="main"><header><div><small className="text-muted">LEGAL WORKSPACE</small><h3>{page === "create" ? "Create legal document" : page === "history" ? "Generated documents" : "Document details"}</h3></div><span className="avatar">XD</span></header>
            {message && <div className="alert alert-info">{message}</div>}
            {page === "create" && <><div className="panel">
                <div className="section-heading"><div><h5>Company information</h5><p>Enter registered company details</p></div><span className="step">01</span></div>
                <div className="row g-3">
                    <Field label="Company name" value={form.companyName} onChange={v => update("companyName", v)} placeholder="ABC Private Limited" />
                    <Field label="CIN" value={form.cin} onChange={v => update("cin", v)} placeholder="U12345MH2020PTC123456" />
                    <div className="col-12"><label className="form-label">Registered address *</label><textarea className="form-control" rows="2" value={form.address} onChange={e => update("address", e.target.value)} /></div>
                </div>
            </div>
                <div className="panel">
                    <div className="section-heading"><div><h5>Director details</h5><p>Add the directors who are part of the document</p></div><span className="step">02</span></div>
                    {form.directors.map((d, i) => <div className="row g-3 mb-2" key={i}><Field label={`Director ${i + 1} name`} value={d.name} onChange={v => changeDirector(i, "name", v)} placeholder="Director full name" /><Field label="DIN" value={d.din} onChange={v => changeDirector(i, "din", v)} placeholder="8 digit DIN" /><div className="col-12 text-end">{form.directors.length > 1 && <button className="btn btn-sm btn-outline-danger" onClick={() => update("directors", form.directors.filter((_, n) => n !== i))}>Remove</button>}</div></div>)}
                    <button className="btn btn-outline-primary btn-sm" onClick={() => update("directors", [...form.directors, { ...emptyDirector }])}>＋ Add director</button>
                </div>
                <div className="panel">
                    <div className="section-heading"><div><h5>Meeting information</h5><p>Choose the document type and meeting details</p></div><span className="step">03</span></div>
                    <div className="row g-3">
                        <div className="col-md-6"><label className="form-label">Document type *</label><select className="form-select" value={type} onChange={e => setType(e.target.value)}><option>Board Resolution</option><option>EGM Notice</option></select></div>
                        <Field label="Meeting date" type="date" value={form.meetingDate} onChange={v => update("meetingDate", v)} />
                        <Field label="Meeting time" type="time" value={form.meetingTime} onChange={v => update("meetingTime", v)} />
                        <div className="col-12"><label className="form-label">Meeting venue *</label><textarea className="form-control" rows="2" value={form.meetingVenue} onChange={e => update("meetingVenue", e.target.value)} placeholder="Meeting address / video conference details" /></div>
                    </div>
                </div>
                <div className="actions"><button className="btn btn-light border" onClick={() => { setForm({ companyName: "", cin: "", address: "", meetingDate: "", meetingTime: "", meetingVenue: "", directors: [{ ...emptyDirector }] }); setMessage(""); }}>Reset</button><button className="btn btn-primary" onClick={() => setPreview(true)}>Preview document →</button></div>
                {preview && <div className="modal-backdrop-custom"><div className="preview-modal"><div className="d-flex justify-content-between align-items-center mb-3"><div><h5>Document preview</h5><small className="text-muted">Review the generated content before saving</small></div><button className="btn-close" onClick={() => setPreview(false)} /></div><pre className="document-preview">{documentText}</pre><div className="d-flex justify-content-end gap-2"><button className="btn btn-light border" onClick={() => setPreview(false)}>Edit</button><button className="btn btn-outline-primary" onClick={() => download()}>Download PDF</button><button className="btn btn-primary" onClick={save}>Save document</button></div></div></div>}
            </>}
            {page === "history" && <div className="panel"><div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-3"><div><h5>Document history</h5><p className="text-muted mb-0">Search by company name or CIN</p></div><input className="form-control search" placeholder="Search company or CIN..." value={query} onChange={e => setQuery(e.target.value)} /></div><div className="table-responsive"><table className="table align-middle"><thead><tr><th>Company</th><th>CIN</th><th>Document type</th><th>Meeting date</th><th>Actions</th></tr></thead><tbody>{records.map(r => <tr key={r.id}><td className="fw-semibold">{r.company_name}</td><td>{r.cin}</td><td><span className="type-pill">{r.document_type}</span></td><td>{String(r.meeting_date).slice(0, 10)}</td><td><button className="btn btn-sm btn-outline-primary me-2" onClick={() => openRecord(r.id)}>View</button><button className="btn btn-sm btn-outline-danger" onClick={() => remove(r.id)}>Delete</button></td></tr>)}{!records.length && <tr><td colSpan="5" className="text-center text-muted py-4">No documents found.</td></tr>}</tbody></table></div></div>}
            {page === "detail" && selected && <div className="panel"><div className="d-flex justify-content-between mb-3"><div><h5>{selected.document_type}</h5><p className="text-muted">{selected.company_name} · {selected.cin}</p></div><button className="btn btn-outline-primary" onClick={() => download(selected.document_content || buildDocument({ ...selected, directors: selected.directors }, selected.document_type), `document-${selected.id}`)}>Download PDF</button></div><pre className="document-preview">{selected.document_content || buildDocument({ ...selected, directors: selected.directors }, selected.document_type)}</pre><button className="btn btn-light border mt-3" onClick={() => setPage("history")}>Back to history</button></div>}
        </main>
    </div>
}
function Field({ label, value, onChange, placeholder = "", type = "text" }) { return <div className="col-md-6"><label className="form-label">{label} *</label><input className="form-control" type={type} value={value} placeholder={placeholder} onChange={e => onChange(e.target.value)} /></div> }
function buildDocument(f, type) {
    const date = f.meetingDate ? new Date(`${f.meetingDate}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : "[Meeting date]";
    const directors = (f.directors || []).map(d => `${d.name || "[Director name]"} (DIN: ${d.din || "[DIN]"})`).join("\n");
    const common = `${f.companyName || "[COMPANY NAME]"}\nCIN: ${f.cin || "[CIN]"}\nRegistered Office: ${f.address || "[Registered address]"}\n\n`;
    if (type === "EGM Notice") return `${common}NOTICE OF EXTRAORDINARY GENERAL MEETING\n\nNotice is hereby given that an Extraordinary General Meeting of the members of ${f.companyName || "[Company]"} will be held on ${date} at ${f.meetingTime || "[time]"} at ${f.meetingVenue || "[venue]"} to transact the following business:\n\nSPECIAL BUSINESS\n\nTo consider and, if thought fit, pass the proposed resolution placed before the meeting in accordance with applicable law.\n\nBy Order of the Board\nFor ${f.companyName || "[Company]"}\n\n${directors}\nDate: ${date}\nPlace: ${f.meetingVenue || "[venue]"}\n\nNote: This is a sample draft. Insert the legally reviewed agenda, explanatory statement and statutory disclosures before issuing.`;
    return `${common}CERTIFIED TRUE COPY OF THE RESOLUTION PASSED AT THE MEETING OF THE BOARD OF DIRECTORS\n\nA meeting of the Board of Directors of ${f.companyName || "[Company]"} was held on ${date} at ${f.meetingTime || "[time]"} at ${f.meetingVenue || "[venue]"}.\n\n“RESOLVED THAT the Board hereby considers and approves the matter placed before it, subject to the provisions of the Companies Act, 2013, applicable rules and the Company's constitutional documents.\n\nRESOLVED FURTHER THAT the authorised director(s) of the Company be and are hereby authorised to take necessary actions and complete required filings and documentation in connection with this resolution.”\n\nDirectors present:\n${directors}\n\nFor ${f.companyName || "[Company]"}\n\n________________________\nAuthorised Signatory\nDate: ${date}\nPlace: ${f.meetingVenue || "[venue]"}\n\nNote: This is a sample template and must be reviewed and completed for the specific corporate action before execution.`;
}
