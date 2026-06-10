import { el } from '../utils/domHelpers.js';
import { confirm } from '@tauri-apps/plugin-dialog';

export default class IdeaSidebar {
  constructor({ ideas, currentId, onSelect, onNew, onDelete }) {
    this.el = el('div', { class: 'project-sidebar' });
    this.render(ideas, currentId, onSelect, onNew, onDelete);
  }

  render(ideas, currentId, onSelect, onNew, onDelete) {
    this.el.innerHTML = `
      <div class="sidebar-header">
        <h3>Ideas</h3>
        <button class="holo-btn holo-btn--sm" id="new-idea-btn">+ New Idea</button>
      </div>
      <div class="project-list"></div>
    `;
    const listContainer = this.el.querySelector('.project-list');
    ideas.forEach(idea => {
      const item = el('div', { class: `project-item ${idea.id === currentId ? 'active' : ''}` });
      item.innerHTML = `
        <span class="project-name">${escapeHtml(idea.title || 'Untitled Idea')}</span>
        <button class="delete-project" data-id="${idea.id}" title="Delete">✕</button>
      `;
      item.addEventListener('click', (e) => {
        if (e.target.classList.contains('delete-project')) return;
        onSelect(idea.id);
      });
      const delBtn = item.querySelector('.delete-project');
      delBtn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const userConfirmed = await confirm(`Delete idea "${idea.title || 'Untitled'}"? This cannot be undone.`, {
          title: 'Delete Idea',
          type: 'warning'
        });
        if (userConfirmed) onDelete(idea.id);
      });
      listContainer.appendChild(item);
    });
    this.el.querySelector('#new-idea-btn').addEventListener('click', onNew);
  }
}

function escapeHtml(str) { return (str || '').replace(/[&<>]/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;' }[m])); }