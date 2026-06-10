import { el } from '../utils/domHelpers.js';
import { confirm } from '@tauri-apps/plugin-dialog';

export default class ProjectSidebar {
  constructor({ projects, currentId, onSelect, onNew, onDelete }) {
    this.el = el('div', { class: 'project-sidebar' });
    this.render(projects, currentId, onSelect, onNew, onDelete);
  }

  render(projects, currentId, onSelect, onNew, onDelete) {
    this.el.innerHTML = `
      <div class="sidebar-header">
        <h3>Projects</h3>
        <button class="holo-btn holo-btn--sm" id="new-project-btn">+ New</button>
      </div>
      <div class="project-list"></div>
    `;
    const listContainer = this.el.querySelector('.project-list');
    projects.forEach(proj => {
      const item = el('div', { class: `project-item ${proj.id === currentId ? 'active' : ''}` });
      item.innerHTML = `
        <span class="project-name">${escapeHtml(proj.name)}</span>
        <button class="delete-project" data-id="${proj.id}" title="Delete">✕</button>
      `;
      item.addEventListener('click', (e) => {
        if (e.target.classList.contains('delete-project')) return;
        onSelect(proj.id);
      });
      const delBtn = item.querySelector('.delete-project');
      delBtn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const userConfirmed = await confirm(`Are you sure you want to delete "${proj.name}"? This action cannot be undone.`, {
          title: 'Delete Project',
          type: 'warning'
        });
        if (userConfirmed) {
          onDelete(proj.id);
        }
      });
      listContainer.appendChild(item);
    });
    this.el.querySelector('#new-project-btn').addEventListener('click', onNew);
  }
}

function escapeHtml(str) { return str.replace(/[&<>]/g, function(m) { if (m === '&') return '&amp;'; if (m === '<') return '&lt;'; if (m === '>') return '&gt;'; return m; }); }