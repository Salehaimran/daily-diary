let currentPage = "cover" // 'cover', 'write', or 'entries'
let allEntries = []
let filteredEntries = []
let editingEntryId = null

// Load entries on page load
document.addEventListener("DOMContentLoaded", () => {
  loadEntries()
  updateNavigation()
})

function openDiary() {
  document.getElementById("coverPage").classList.add("opened")
  document.getElementById("closeDiaryBtn").style.display = "block"
  currentPage = "write"
  setTimeout(() => {
    updateNavigation()
  }, 400)
}

function closeDiary() {
  document.getElementById("coverPage").classList.remove("opened")
  document.getElementById("closeDiaryBtn").style.display = "none"
  currentPage = "cover"
  document.getElementById("writePage").classList.remove("flipped")
  document.getElementById("entriesPage").classList.add("flipped")
  setTimeout(() => {
    updateNavigation()
  }, 400)
}

function saveEntry() {
  const diaryText = document.getElementById("diaryText").value.trim()

  if (!diaryText) {
    alert("Please write something before saving!")
    return
  }

  const now = new Date()
  const entry = {
    id: now.getTime(),
    text: diaryText,
    date: now.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    }),
    time: now.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    }),
  }

  // Get existing entries
  const entries = JSON.parse(localStorage.getItem("diaryEntries") || "[]")

  // Add new entry at the beginning
  entries.unshift(entry)

  // Save to localStorage
  localStorage.setItem("diaryEntries", JSON.stringify(entries))

  // Clear the textarea
  document.getElementById("diaryText").value = ""

  // Reload entries display
  loadEntries()

  // Show success message
  alert("Entry saved successfully!")
}

function loadEntries() {
  allEntries = JSON.parse(localStorage.getItem("diaryEntries") || "[]")
  filteredEntries = [...allEntries]
  displayEntries()
}

function displayEntries() {
  const entriesList = document.getElementById("entriesList")

  if (filteredEntries.length === 0) {
    const searchTerm = document.getElementById("searchInput").value.trim()
    if (searchTerm) {
      entriesList.innerHTML = '<div class="no-entries">No entries found matching your search.</div>'
    } else {
      entriesList.innerHTML = '<div class="no-entries">No entries yet. Start writing your first diary entry!</div>'
    }
    return
  }

  let html = ""
  filteredEntries.forEach((entry) => {
    const isEditing = editingEntryId === entry.id
    html += `
            <div class="entry-item ${isEditing ? "editing" : ""}">
                <div class="entry-date">${entry.date} at ${entry.time}</div>
                ${
                  isEditing
                    ? `
                    <textarea class="edit-textarea" id="editText-${entry.id}">${entry.text}</textarea>
                    <div class="entry-actions">
                        <button class="action-btn save" onclick="saveEdit(${entry.id})">Save</button>
                        <button class="action-btn" onclick="cancelEdit()">Cancel</button>
                    </div>
                `
                    : `
                    <div class="entry-text">${highlightSearchTerm(entry.text.replace(/\n/g, "<br>"))}</div>
                    <div class="entry-actions">
                        <button class="action-btn" onclick="editEntry(${entry.id})">Edit</button>
                        <button class="action-btn delete" onclick="deleteEntry(${entry.id})">Delete</button>
                    </div>
                `
                }
            </div>
        `
  })

  entriesList.innerHTML = html
}

function searchEntries() {
  const searchTerm = document.getElementById("searchInput").value.trim().toLowerCase()
  const searchClear = document.getElementById("searchClear")
  const searchInfo = document.getElementById("searchInfo")

  if (searchTerm) {
    searchClear.style.display = "block"
    filteredEntries = allEntries.filter(
      (entry) => entry.text.toLowerCase().includes(searchTerm) || entry.date.toLowerCase().includes(searchTerm),
    )

    if (filteredEntries.length > 0) {
      searchInfo.style.display = "block"
      searchInfo.textContent = `Found ${filteredEntries.length} ${filteredEntries.length === 1 ? "entry" : "entries"} matching "${searchTerm}"`
    } else {
      searchInfo.style.display = "none"
    }
  } else {
    searchClear.style.display = "none"
    searchInfo.style.display = "none"
    filteredEntries = [...allEntries]
  }

  displayEntries()
}

function clearSearch() {
  document.getElementById("searchInput").value = ""
  searchEntries()
}

function highlightSearchTerm(text) {
  const searchTerm = document.getElementById("searchInput").value.trim()
  if (!searchTerm) return text

  const regex = new RegExp(`(${searchTerm})`, "gi")
  return text.replace(regex, '<span class="highlight">$1</span>')
}

function editEntry(entryId) {
  editingEntryId = entryId
  displayEntries()
}

function saveEdit(entryId) {
  const newText = document.getElementById(`editText-${entryId}`).value.trim()

  if (!newText) {
    alert("Entry cannot be empty!")
    return
  }

  // Update the entry in allEntries
  const entryIndex = allEntries.findIndex((entry) => entry.id === entryId)
  if (entryIndex !== -1) {
    allEntries[entryIndex].text = newText
    localStorage.setItem("diaryEntries", JSON.stringify(allEntries))

    // Update filteredEntries as well
    const filteredIndex = filteredEntries.findIndex((entry) => entry.id === entryId)
    if (filteredIndex !== -1) {
      filteredEntries[filteredIndex].text = newText
    }
  }

  editingEntryId = null
  displayEntries()
  alert("Entry updated successfully!")
}

function cancelEdit() {
  editingEntryId = null
  displayEntries()
}

function deleteEntry(entryId) {
  if (confirm("Are you sure you want to delete this entry? This action cannot be undone.")) {
    // Remove from allEntries
    allEntries = allEntries.filter((entry) => entry.id !== entryId)
    localStorage.setItem("diaryEntries", JSON.stringify(allEntries))

    // Remove from filteredEntries
    filteredEntries = filteredEntries.filter((entry) => entry.id !== entryId)

    displayEntries()
    alert("Entry deleted successfully!")
  }
}

function nextPage() {
  if (currentPage === "write") {
    currentPage = "entries"
    document.getElementById("writePage").classList.add("flipped")
    document.getElementById("entriesPage").classList.remove("flipped")  // ✅ show entries
    document.getElementById("entriesPage").style.transform = "rotateY(0deg)" // ✅ make visible
    updateNavigation()
  }
}

function previousPage() {
  if (currentPage === "entries") {
    currentPage = "write"
    document.getElementById("writePage").classList.remove("flipped")
    document.getElementById("entriesPage").style.transform = "rotateY(180deg)" // ✅ hide entries
    updateNavigation()
  }
}


function updateNavigation() {
  const prevBtn = document.getElementById("prevBtn")
  const nextBtn = document.getElementById("nextBtn")

  if (currentPage === "cover") {
    prevBtn.style.display = "none"
    nextBtn.style.display = "none"
  } else {
    prevBtn.style.display = "block"
    nextBtn.style.display = "block"

    if (currentPage === "write") {
      prevBtn.disabled = true
      nextBtn.disabled = false
      prevBtn.textContent = "← Write"
      nextBtn.textContent = "Entries →"
    } else {
      prevBtn.disabled = false
      nextBtn.disabled = true
      prevBtn.textContent = "← Write"
      nextBtn.textContent = "Entries →"
    }
  }
}

// Initialize the page flip state - show write page first, hide entries page
document.getElementById("writePage").classList.remove("flipped")
document.getElementById("entriesPage").classList.add("flipped")
