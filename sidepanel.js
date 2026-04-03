// State Management
let state = {
  theme: 'light',
  customColors: ['#ff4d4f', '#52c41a', '#1890ff'], // Default Red, Green, Blue
  selectedGroupId: 'default-group',
  lastSelectedNoteId: null, // Track for coloring
  savedSnapshots: [], // Array of {id, date, groups}
  pendingFocusId: null, // New field for auto-focus
  groups: [
    {
      id: 'default-group',
      title: 'General Notes',
      notes: []
    }
  ]
};

// Initialize
document.addEventListener('DOMContentLoaded', async () => {
  const savedState = await chrome.storage.local.get('studyNotesState');
  if (savedState.studyNotesState) {
    // Merge saved state with default state to ensure new properties exist
    state = { ...state, ...savedState.studyNotesState };
  }
  applyTheme();
  updateFABColors();
  render();
});

// Save State
async function saveState() {
  await chrome.storage.local.set({ studyNotesState: state });
}

// Rendering
function render() {
  const container = document.getElementById('groups-container');
  container.innerHTML = '';

  // Ensure selectedGroupId is valid, otherwise default to first group
  const groupExists = state.groups.some(g => g.id === state.selectedGroupId);
  if (!groupExists && state.groups.length > 0) {
    state.selectedGroupId = state.groups[0].id;
  }

  // Render each group
  state.groups.forEach((group) => {
    const groupEl = document.createElement('section');
    groupEl.className = `group ${state.selectedGroupId === group.id ? 'selected' : ''}`;
    groupEl.dataset.id = group.id;

    // Handlers for selection
    groupEl.addEventListener('click', (e) => {
      // Don't deselect if clicking a note
      if (e.target.closest('.note')) return;

      // Reset note selection when clicking group background
      state.lastSelectedNoteId = null;
      document.querySelectorAll('.note.active-selection').forEach(el => el.classList.remove('active-selection'));

      if (e.target.closest('button') || e.target.closest('input')) return;
      if (state.selectedGroupId === group.id) return;

      // Update selection in state
      state.selectedGroupId = group.id;
      saveState();

      // Update UI selection without full re-render
      document.querySelectorAll('.group.selected').forEach(el => el.classList.remove('selected'));
      groupEl.classList.add('selected');
    });

    groupEl.innerHTML = `
      <div class="group-header">
        <input class="group-title" value="${group.title}" data-id="${group.id}">
        <div class="group-actions">
          <button class="add-note-to-group" title="Add Note">+</button>
          <button class="delete-group" title="Delete Group">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
          </button>
        </div>
      </div>
      <div class="notes-list" data-group-id="${group.id}">
        <!-- Notes here -->
      </div>
    `;

    const notesList = groupEl.querySelector('.notes-list');
    group.notes.forEach((note) => {
      const noteEl = document.createElement('div');
      noteEl.className = 'note';
      if (note.color) {
        noteEl.style.backgroundColor = `${note.color}15`; // 15 is ~8% opacity hex
        noteEl.style.borderLeft = `4px solid ${note.color}`;
      }
      noteEl.innerHTML = `
        <div class="note-content" contenteditable="true" data-id="${note.id}">${note.content}</div>
        <div class="note-actions">
          <button class="delete-note" title="Delete Note">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
          </button>
        </div>
      `;

      // Visual feedback for selected note
      if (state.lastSelectedNoteId === note.id) {
        noteEl.classList.add('active-selection');
      }

      noteEl.addEventListener('click', (e) => {
        e.stopPropagation(); // Avoid triggering group selection logic twice
        state.lastSelectedNoteId = note.id;
        document.querySelectorAll('.note.active-selection').forEach(el => el.classList.remove('active-selection'));
        noteEl.classList.add('active-selection');
        
        // Also ensure group is selected
        if (state.selectedGroupId !== group.id) {
          state.selectedGroupId = group.id;
          saveState();
          document.querySelectorAll('.group.selected').forEach(el => el.classList.remove('selected'));
          groupEl.classList.add('selected');
        }
      });

      // Note content change (ID-based)
      const contentEl = noteEl.querySelector('.note-content');
      contentEl.addEventListener('input', (e) => {
        // Find current note in fresh state
        const g = state.groups.find(g => g.notes.some(n => n.id === note.id));
        const n = g?.notes.find(n => n.id === note.id);
        if (n) {
          n.content = e.target.innerText;
          saveState();
        }
      });

      // Delete note (ID-based)
      noteEl.querySelector('.delete-note').addEventListener('click', (e) => {
        e.stopPropagation();
        const g = state.groups.find(g => g.notes.some(n => n.id === note.id));
        if (g) {
          g.notes = g.notes.filter(n => n.id !== note.id);
          saveState();
          render();
        }
      });

      notesList.appendChild(noteEl);
    });

    // Group Title change (ID-based)
    const titleInput = groupEl.querySelector('.group-title');
    titleInput.addEventListener('change', (e) => {
      const g = state.groups.find(g => g.id === group.id);
      if (g) {
        g.title = e.target.value;
        saveState();
      }
    });

    // Add note to group
    groupEl.querySelector('.add-note-to-group').addEventListener('click', (e) => {
      e.stopPropagation();
      addNote(group.id);
    });

    // Delete group (ID-based)
    groupEl.querySelector('.delete-group').addEventListener('click', (e) => {
      e.stopPropagation(); 
      const wasSelected = state.selectedGroupId === group.id;
      state.groups = state.groups.filter(g => g.id !== group.id);
      
      if (wasSelected && state.groups.length > 0) {
        state.selectedGroupId = state.groups[0].id;
      }
      
      saveState();
      render();
    });

    container.appendChild(groupEl);
  });

  // Re-initialize Drag & Drop
  initSortable();

  // Auto-focus logic
  if (state.pendingFocusId) {
    // Specifically target the focusable element (input for groups, contenteditable for notes)
    const focusEl = document.querySelector(`.group-title[data-id="${state.pendingFocusId}"], .note-content[data-id="${state.pendingFocusId}"]`);
    if (focusEl) {
      focusEl.focus();
      // For contenteditable, place cursor at end
      if (focusEl.classList.contains('note-content')) {
        const range = document.createRange();
        const sel = window.getSelection();
        range.selectNodeContents(focusEl);
        range.collapse(false);
        sel.removeAllRanges();
        sel.addRange(range);
      } else if (typeof focusEl.select === 'function') {
        // For inputs, select text
        focusEl.select();
      }
    }
    state.pendingFocusId = null; // Reset
  }
}

// Add Note
function addNote(groupId = 'default-group', optionalColor = null) {
  const group = state.groups.find(g => g.id === groupId);
  if (group) {
    const newNote = {
      id: 'note-' + Date.now(),
      content: 'New note...',
      color: optionalColor
    };
    group.notes.push(newNote);
    state.pendingFocusId = newNote.id; // Mark for focus
    saveState();
    render();
  }
}

// Add Group
document.getElementById('add-group-btn').addEventListener('click', () => {
  const newGroup = {
    id: 'group-' + Date.now(),
    title: 'New Group',
    notes: []
  };
  state.groups.push(newGroup);
  state.selectedGroupId = newGroup.id; // Switch to the new group
  state.pendingFocusId = newGroup.id; // Mark for focus
  saveState();
  render();
});

// Snapshots Logic
function saveSnapshot() {
  const newSnapshot = {
    id: 'snap-' + Date.now(),
    date: new Date().toLocaleString('vi-VN'),
    groups: JSON.parse(JSON.stringify(state.groups)) // Deep clone
  };
  state.savedSnapshots.unshift(newSnapshot); // Add to beginning
  saveState();
  renderSnapshots();
  
  // Visual feedback
  const btn = document.getElementById('save-snapshot-btn');
  btn.classList.add('saved-success');
  setTimeout(() => btn.classList.remove('saved-success'), 1000);
}

function loadSnapshot(id) {
  const snapshot = state.savedSnapshots.find(s => s.id === id);
  if (snapshot) {
    state.groups = JSON.parse(JSON.stringify(snapshot.groups));
    state.selectedGroupId = state.groups[0]?.id || 'default-group';
    saveState();
    render();
    
    // Switch to main view
    document.getElementById('settings-btn').click();
  }
}

function deleteSnapshot(id) {
  state.savedSnapshots = state.savedSnapshots.filter(s => s.id !== id);
  saveState();
  renderSnapshots();
}

function renderSnapshots() {
  const container = document.getElementById('snapshots-list');
  if (!container) return;
  
  if (state.savedSnapshots.length === 0) {
    container.innerHTML = '<div class="empty-state">Chưa có bản lưu nào</div>';
    return;
  }
  
  container.innerHTML = state.savedSnapshots.map(snap => `
    <div class="snapshot-item">
      <div class="snapshot-info">
        <span class="snapshot-icon">📅</span>
        <span class="snapshot-date">${snap.date}</span>
        <span class="snapshot-count">(${snap.groups.reduce((acc, g) => acc + g.notes.length, 0)} ghi chú)</span>
      </div>
      <div class="snapshot-actions">
        <button class="load-snap" data-id="${snap.id}" title="Khôi phục">↩️</button>
        <button class="delete-snap" data-id="${snap.id}" title="Xóa bản lưu">🗑️</button>
      </div>
    </div>
  `).join('');
  
  // Add Event Listeners
  container.querySelectorAll('.load-snap').forEach(btn => {
    btn.addEventListener('click', () => loadSnapshot(btn.dataset.id));
  });
  container.querySelectorAll('.delete-snap').forEach(btn => {
    btn.addEventListener('click', () => deleteSnapshot(btn.dataset.id));
  });
}

// FAB (Add Note to selected group)
document.getElementById('add-note-btn').addEventListener('click', () => {
  if (state.groups.length === 0) {
    document.getElementById('add-group-btn').click();
    return;
  }
  
  // Try to add to selected group, if it exists
  const selectedExists = state.groups.some(g => g.id === state.selectedGroupId);
  if (selectedExists) {
    addNote(state.selectedGroupId);
  } else {
    // Fallback to first group
    state.selectedGroupId = state.groups[0].id;
    addNote(state.selectedGroupId);
  }
});

// Settings & Theme Logic
const viewMain = document.getElementById('view-main');
const viewSettings = document.getElementById('view-settings');
const settingsBtn = document.getElementById('settings-btn');
const themeToggleBtn = document.getElementById('theme-toggle-btn');

settingsBtn.addEventListener('click', () => {
  const isSettingsActive = viewSettings.classList.contains('active');
  if (isSettingsActive) {
    viewSettings.classList.remove('active');
    viewMain.classList.add('active');
    document.body.classList.remove('settings-active');
    settingsBtn.style.transform = 'rotate(0deg)';
  } else {
    viewMain.classList.remove('active');
    viewSettings.classList.add('active');
    document.body.classList.add('settings-active');
    settingsBtn.style.transform = 'rotate(90deg)';
    renderSnapshots(); // Render library when opening settings
  }
});

document.getElementById('save-snapshot-btn').addEventListener('click', saveSnapshot);

// Import JSON Logic
const importBtn = document.getElementById('import-json-btn');
const importInput = document.getElementById('import-json-input');

if (importBtn && importInput) {
  importBtn.addEventListener('click', () => importInput.click());
  
  importInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const importedData = JSON.parse(event.target.result);
        
        // Basic Validation
        if (!importedData.groups || !Array.isArray(importedData.groups)) {
          throw new Error('Định dạng file không hợp lệ.');
        }
        
        state.groups = importedData.groups;
        
        // Also import theme/colors if available in the JSON
        if (importedData.theme) state.theme = importedData.theme;
        if (importedData.customColors) state.customColors = importedData.customColors;
        
        saveState();
        applyTheme();
        updateFABColors();
        render();
        
        // Switch to main view
        document.getElementById('settings-btn').click();
      } catch (err) {
        console.error('Lỗi: ' + err.message);
      }
      // Reset input
      e.target.value = '';
    };
    reader.readAsText(file);
  });
}

themeToggleBtn.addEventListener('click', () => {
  state.theme = (state.theme === 'light') ? 'dark' : 'light';
  applyTheme();
  saveState();
});

// Clear All Logic
document.getElementById('clear-all-btn').addEventListener('click', () => {
  state.groups = [{
    id: 'default-group-' + Date.now(),
    title: 'General Notes',
    notes: []
  }];
  state.selectedGroupId = state.groups[0].id;
  saveState();
  render();
});

// Custom Colors Settings
const colorPickers = [
  document.getElementById('color-1'),
  document.getElementById('color-2'),
  document.getElementById('color-3')
];

colorPickers.forEach((picker, idx) => {
  if (picker) {
    picker.value = state.customColors[idx];
    picker.addEventListener('change', (e) => {
      state.customColors[idx] = e.target.value;
      saveState();
      updateFABColors();
      render(); // Refresh colored notes
    });
  }
});

// FAB Color Actions
const colorDots = document.querySelectorAll('.color-dot');
colorDots.forEach((dot, idx) => {
  dot.addEventListener('click', () => {
    // 1. Try to find if a note is currently selected or being hovered
    const activeNoteId = state.lastSelectedNoteId;
    
    if (activeNoteId) {
      // Color existing note
      state.groups.forEach(g => {
        const note = g.notes.find(n => n.id === activeNoteId);
        if (note) {
          note.color = state.customColors[idx];
          saveState();
          render();
        }
      });
    } else {
      // 2. Otherwise, create a new note with that color
      addNote(state.selectedGroupId, state.customColors[idx]);
    }
  });
});

function updateFABColors() {
  colorDots.forEach((dot, idx) => {
    dot.style.backgroundColor = state.customColors[idx];
  });
  
  // Also update settings previews
  const previews = [
    document.getElementById('preview-1'),
    document.getElementById('preview-2'),
    document.getElementById('preview-3')
  ];
  previews.forEach((p, idx) => {
    if (p) p.style.backgroundColor = state.customColors[idx];
  });
}

// Initial FAB update
updateFABColors();

function applyTheme() {
  document.body.setAttribute('data-theme', state.theme);
}

// Drag and Drop Management
let groupSortable = null;
let noteSortables = [];

function initSortable() {
  // Cleanup old instances
  if (groupSortable) groupSortable.destroy();
  noteSortables.forEach(s => s.destroy());
  noteSortables = [];

  // Sortable Groups
  const container = document.getElementById('groups-container');
  groupSortable = new Sortable(container, {
    animation: 250,
    handle: '.group-header',
    filter: '.delete-group, .add-note-to-group, .group-title, button', // Ignore these elements for dragging
    preventOnFilter: false, // Allow normal mouse/touch behavior
    ghostClass: 'sortable-ghost',
    chosenClass: 'sortable-chosen',
    onEnd: (evt) => {
      if (evt.oldIndex === evt.newIndex) return;
      const movedItem = state.groups.splice(evt.oldIndex, 1)[0];
      state.groups.splice(evt.newIndex, 0, movedItem);
      saveState();
      render(); // Sync everything
    }
  });

  // Sortable Notes
  const lists = document.querySelectorAll('.notes-list');
  lists.forEach(list => {
    const s = new Sortable(list, {
      group: 'notes',
      animation: 250,
      ghostClass: 'sortable-ghost',
      chosenClass: 'sortable-chosen',
      dragClass: 'sortable-drag',
      fallbackClass: 'sortable-fallback',
      forceFallback: true, // Crucial for premium CSS lift effects
      filter: '.delete-note, .note-content, button, [contenteditable]', // Ignore these for dragging
      preventOnFilter: false,
      delay: 300,
      delayOnTouchOnly: false,
      touchStartThreshold: 5,
      swapThreshold: 0.65,
      onEnd: (evt) => {
        if (evt.from === evt.to && evt.oldIndex === evt.newIndex) return;
        
        const fromGroupId = evt.from.dataset.groupId;
        const toGroupId = evt.to.dataset.groupId;
        
        const fromGroup = state.groups.find(g => g.id === fromGroupId);
        const toGroup = state.groups.find(g => g.id === toGroupId);
        
        const movedNote = fromGroup.notes.splice(evt.oldIndex, 1)[0];
        toGroup.notes.splice(evt.newIndex, 0, movedNote);
        
        saveState();
        render(); // Sync everything
      }
    });
    noteSortables.push(s);
  });
}

// EXPORT LOGIC
const exportDropdown = document.querySelector('.export-dropdown');
const exportMainBtn = document.getElementById('export-main-btn');

exportMainBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  exportDropdown.classList.toggle('active');
});

// Close dropdown on click outside
document.addEventListener('click', (e) => {
  if (!exportDropdown.contains(e.target)) {
    exportDropdown.classList.remove('active');
  }
});

// Export functions...
document.getElementById('export-json').addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  downloadBlob(blob, 'study-notes.json');
  exportDropdown.classList.remove('active');
});

document.getElementById('export-txt').addEventListener('click', () => {
  let text = 'STUDY NOTES\n\n';
  state.groups.forEach(g => {
    text += `=== ${g.title.toUpperCase()} ===\n`;
    g.notes.forEach(n => {
      text += `- ${n.content}\n`;
    });
    text += '\n';
  });
  const blob = new Blob([text], { type: 'text/plain' });
  downloadBlob(blob, 'study-notes.txt');
  exportDropdown.classList.remove('active');
});

document.getElementById('export-pdf').addEventListener('click', async () => {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  let y = 20;

  doc.setFontSize(22);
  doc.text('Study Notes', 20, y);
  y += 15;

  state.groups.forEach(g => {
    if (y > 250) { doc.addPage(); y = 20; }
    doc.setFontSize(16);
    doc.setTextColor(100, 100, 255);
    doc.text(g.title, 20, y);
    y += 10;
    
    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    g.notes.forEach(n => {
      if (y > 270) { doc.addPage(); y = 20; }
      const lines = doc.splitTextToSize(n.content, 170);
      doc.text(lines, 25, y);
      y += (lines.length * 7);
    });
    y += 5;
  });

  doc.save('study-notes.pdf');
  exportDropdown.classList.remove('active');
});

document.getElementById('export-docx').addEventListener('click', () => {
  const { Document, Packer, Paragraph, TextRun, HeadingLevel } = window.docx;

  const sections = state.groups.map(g => {
    const children = [
      new Paragraph({
        text: g.title,
        heading: HeadingLevel.HEADING_1,
      })
    ];

    g.notes.forEach(n => {
      children.push(new Paragraph({
        children: [
          new TextRun({
            text: `• ${n.content}`,
            size: 24,
          }),
        ],
      }));
    });

    return { children };
  });

  const doc = new Document({
    sections: sections
  });
  Packer.toBlob(doc).then(blob => {
    downloadBlob(blob, 'study-notes.docx');
    exportDropdown.classList.remove('active');
  });
});

// Global Keyboard Shortcuts (Ctrl + . for Note, Ctrl + , for Group)
window.addEventListener('keydown', (e) => {
  if (e.ctrlKey && e.key === '.') {
    e.preventDefault();
    const btn = document.getElementById('add-note-btn');
    if (btn) btn.click();
  }
  if (e.ctrlKey && e.key === ',') {
    e.preventDefault();
    const btn = document.getElementById('add-group-btn');
    if (btn) btn.click();
  }

  // Note Navigation (Up/Down Arrows)
  const allNotes = Array.from(document.querySelectorAll('.note-content'));
  const currentIndex = allNotes.indexOf(document.activeElement);

  // Helper to highlight active note and update group selection
  const highlightNote = (noteContentEl) => {
    document.querySelectorAll('.note.active-selection').forEach(el => el.classList.remove('active-selection'));
    document.querySelectorAll('.group.selected').forEach(el => el.classList.remove('selected'));
    
    if (noteContentEl) {
      const noteParent = noteContentEl.closest('.note');
      const groupParent = noteContentEl.closest('.group');
      
      if (noteParent) noteParent.classList.add('active-selection');
      if (groupParent) {
        groupParent.classList.add('selected');
        const groupId = groupParent.getAttribute('data-id') || groupParent.querySelector('.notes-list').getAttribute('data-group-id');
        state.selectedGroupId = groupId;
        saveState();
      }
    }
  };

  if (e.key === 'ArrowUp') {
    if (currentIndex > 0) {
      e.preventDefault();
      const prevNote = allNotes[currentIndex - 1];
      prevNote.focus();
      highlightNote(prevNote);
      // Move cursor to end
      const range = document.createRange();
      const sel = window.getSelection();
      range.selectNodeContents(prevNote);
      range.collapse(false);
      sel.removeAllRanges();
      sel.addRange(range);
    }
  } else if (e.key === 'ArrowDown') {
    if (currentIndex < allNotes.length - 1) {
      e.preventDefault();
      const targetNote = (currentIndex === -1) ? allNotes[0] : allNotes[currentIndex + 1];
      if (targetNote) {
        targetNote.focus();
        highlightNote(targetNote);
        // Move cursor to end
        const range = document.createRange();
        const sel = window.getSelection();
        range.selectNodeContents(targetNote);
        range.collapse(false);
        sel.removeAllRanges();
        sel.addRange(range);
      }
    }
  }
});

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
