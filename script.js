let notes = JSON.parse(localStorage.getItem("notes")) || [];

const notesContainer = document.getElementById("notesContainer");
const noteInput = document.getElementById("noteInput");
const addBtn = document.getElementById("addBtn");
const searchInput = document.getElementById("search");
const sortSelect = document.getElementById("sort");
const themeToggle = document.getElementById("themeToggle");

function saveNotes() {
  localStorage.setItem("notes", JSON.stringify(notes));
}

function mockAI(content) {
  return {
    summary: content.split(" ").slice(0, 5).join(" ") + "...",
    tags: ["personal", "quick"],
    mood: ["😊", "😐", "😔"][Math.floor(Math.random() * 3)]
  };
}

function highlight(text, query) {
  if (!query) return text;
  const regex = new RegExp(`(${query})`, "gi");
  return text.replace(regex, `<span class="highlight">$1</span>`);
}

function renderNotes() {
  const query = searchInput.value.toLowerCase();
  const sorted = [...notes].sort((a, b) => {
    if (a.pinned !== b.pinned) return b.pinned - a.pinned;
    return sortSelect.value === "new"
      ? b.time - a.time
      : a.time - b.time;
  });

  notesContainer.innerHTML = "";

  sorted.forEach(note => {
    if (!note.text.toLowerCase().includes(query)) return;

    const div = document.createElement("div");
    div.className = "note";

    div.innerHTML = `
      <div class="pin" onclick="togglePin(${note.id})">${note.pinned ? "📌" : "📍"}</div>
      <p>${highlight(note.text, query)}</p>
      <small>${note.ai.summary} | ${note.ai.tags.join(", ")} | ${note.ai.mood}</small>
      <div class="note-actions">
        <button onclick="editNote(${note.id})">Edit</button>
        <button onclick="deleteNote(${note.id})">Delete</button>
      </div>
    `;

    notesContainer.appendChild(div);
  });
}

addBtn.onclick = () => {
  if (!noteInput.value.trim()) return;

  const aiData = mockAI(noteInput.value);

  notes.push({
    id: Date.now(),
    text: noteInput.value,
    time: Date.now(),
    pinned: false,
    ai: aiData
  });

  noteInput.value = "";
  saveNotes();
  renderNotes();
};

function deleteNote(id) {
  notes = notes.filter(n => n.id !== id);
  saveNotes();
  renderNotes();
}

function editNote(id) {
  const note = notes.find(n => n.id === id);
  const updated = prompt("Edit note:", note.text);
  if (updated !== null) {
    note.text = updated;
    note.ai = mockAI(updated);
    saveNotes();
    renderNotes();
  }
}

function togglePin(id) {
  const note = notes.find(n => n.id === id);
  note.pinned = !note.pinned;
  saveNotes();
  renderNotes();
}

searchInput.oninput = renderNotes;
sortSelect.onchange = renderNotes;

themeToggle.onclick = () => {
  document.body.classList.toggle("dark");
  document.body.classList.toggle("light");
};

renderNotes();
