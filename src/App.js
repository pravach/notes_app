
import './App.css';

import React, { useState, useEffect } from "react";

const colors = ["bg-yellow-200","bg-green-200","bg-blue-200","bg-red-200","bg-purple-200"];

export default function App() {
  const [notes, setNotes] = useState([]);
  const [form, setForm] = useState({ title: "", content: "", color: colors[0], tags: "", pinned: false });
  const [search, setSearch] = useState("");
  const [editId, setEditId] = useState(null);

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("notes"));
    if (saved) setNotes(saved);
  }, []);

  useEffect(() => {
    localStorage.setItem("notes", JSON.stringify(notes));
  }, [notes]);

  const validate = () => {
    if (!form.content.trim()) return "Content is required";
    if (form.title.length > 100) return "Title too long";
    const duplicate = notes.find(n => n.title === form.title && n.content === form.content && n.id !== editId);
    if (duplicate) return "Duplicate note";
    return null;
  };

  const handleSubmit = () => {
    const error = validate();
    if (error) return alert(error);

    if (editId) {
      setNotes(notes.map(n => n.id === editId ? { ...n, ...form, updated: new Date() } : n));
      setEditId(null);
    } else {
      setNotes([{ ...form, id: Date.now(), created: new Date(), archived: false }, ...notes]);
    }
    setForm({ title: "", content: "", color: colors[0], tags: "", pinned: false });
  };

  const handleDelete = (id) => {
    if (window.confirm("Delete this note?")) {
      setNotes(notes.filter(n => n.id !== id));
    }
  };

  const handleEdit = (note) => {
    setForm(note);
    setEditId(note.id);
  };

  const toggleArchive = (id) => {
    setNotes(notes.map(n => n.id === id ? { ...n, archived: !n.archived } : n));
  };

  const togglePin = (id) => {
    setNotes(notes.map(n => n.id === id ? { ...n, pinned: !n.pinned } : n));
  };

  const filtered = notes
    .filter(n => !n.archived)
    .filter(n => n.title.toLowerCase().includes(search.toLowerCase()) || n.content.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => b.pinned - a.pinned);

  const archivedNotes = notes.filter(n => n.archived);

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <h1 className="text-3xl font-bold mb-4">Notes App</h1>

      <div className="bg-white p-4 rounded-xl shadow mb-6">
        <input
          className="w-full border p-2 mb-2 rounded"
          placeholder="Title"
          value={form.title}
          onChange={e => setForm({ ...form, title: e.target.value })}
        />
        <textarea
          className="w-full border p-2 mb-2 rounded"
          placeholder="Content"
          value={form.content}
          onChange={e => setForm({ ...form, content: e.target.value })}
        />

        <div className="flex gap-2 mb-2">
          {colors.map(c => (
            <div key={c}
              onClick={() => setForm({ ...form, color: c })}
              className={`${c} w-6 h-6 rounded-full cursor-pointer border ${form.color === c ? 'border-black' : ''}`}
            />
          ))}
        </div>

        <input
          className="w-full border p-2 mb-2 rounded"
          placeholder="Tags (comma separated)"
          value={form.tags}
          onChange={e => setForm({ ...form, tags: e.target.value })}
        />

        <button
          onClick={handleSubmit}
          className="bg-blue-500 text-white px-4 py-2 rounded"
        >
          {editId ? "Update" : "Add Note"}
        </button>
      </div>

      <input
        className="w-full border p-2 mb-4 rounded"
        placeholder="Search..."
        value={search}
        onChange={e => setSearch(e.target.value)}
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {filtered.map(note => (
          <div key={note.id} className={`${note.color} p-4 rounded-xl shadow relative`}>
            <h2 className="font-bold">{note.title}</h2>
            <p>{note.content}</p>
            <div className="text-xs mt-2">{note.tags}</div>

            <div className="flex gap-2 mt-2">
              <button onClick={() => handleEdit(note)} className="text-blue-600">Edit</button>
              <button onClick={() => handleDelete(note.id)} className="text-red-600">Delete</button>
              <button onClick={() => toggleArchive(note.id)}>Archive</button>
              <button onClick={() => togglePin(note.id)}>📌</button>
            </div>
          </div>
        ))}
      </div>

      <h2 className="text-xl mt-8 mb-2">Archived</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {archivedNotes.map(note => (
          <div key={note.id} className={`${note.color} p-4 rounded-xl shadow`}>
            <h2 className="font-bold">{note.title}</h2>
            <p>{note.content}</p>
            <button onClick={() => toggleArchive(note.id)}>Unarchive</button>
          </div>
        ))}
      </div>
    </div>
  );
}

