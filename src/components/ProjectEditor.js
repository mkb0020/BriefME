// ProjectEditor.js

import { el, escapeHtml } from '../utils/domHelpers.js';
import { flashStatus } from '../utils/domHelpers.js';
import TodoList from './TodoList.js';
import { open, save } from '@tauri-apps/plugin-dialog';
import { readTextFile, writeTextFile } from '@tauri-apps/plugin-fs';
import { generateMarkdown } from '../utils/markdownExport.js';
import { parseMarkdownToProject } from '../utils/markdownImport.js';

export default class ProjectEditor {
  constructor({ project, onSave, onPreview }) {
    this.project = project;
    this.onSave = onSave;
    this.onPreview = onPreview;
    this.el = el('div', { class: 'project-editor' });
    this.render();
  }

  render() {
    const p = this.project;
    this.el.innerHTML = `
      <div class="editor-top-bar">
        <div class="shortcuts-hint">
          Shortcuts: Ctrl+Shift+S Save | Ctrl+Shift+A Preview | Ctrl+Shift+D Import
        </div>
        <div class="editor-actions">
          <button class="holo-btn" id="import-btn">📂 Import MD</button>
          <button class="holo-btn" id="template-btn">📋 Template</button>
          <button class="holo-btn" id="save-btn">💾 Save</button>
          <button class="holo-btn holo-btn--success" id="preview-btn">👁️ Preview</button>
          <button class="holo-btn" id="export-btn">📄 Export MD</button>
        </div>
      </div>
      <div class="editor-header">
        <input type="text" class="project-name-input" value="${escapeHtml(p.name)}" placeholder="Project Name">
      </div>
      <div class="editor-scroll">
        <div class="form-section"><h4>Project Info</h4>
          <label>Type</label><input type="text" data-field="type" value="${escapeHtml(p.type)}">
          <label>Short Description</label><textarea data-field="shortDesc">${escapeHtml(p.shortDesc)}</textarea>
          <label>Long Description</label><textarea data-field="longDesc" rows="3">${escapeHtml(p.longDesc)}</textarea>
          <label>Status</label><select data-field="status">${['Idea','Planning','In Progress','On Hold','Complete'].map(s => `<option ${p.status===s?'selected':''}>${s}</option>`).join('')}</select>
        </div>
        <div class="form-section"><h4>Goals</h4>
          <label>Primary Goal</label><textarea data-field="primaryGoal">${escapeHtml(p.primaryGoal)}</textarea>
          <label>Secondary Goals</label><textarea data-field="secondaryGoals">${escapeHtml(p.secondaryGoals)}</textarea>
          <label>Success Criteria</label><textarea data-field="successCriteria">${escapeHtml(p.successCriteria)}</textarea>
        </div>
        <div class="form-section"><h4>Current Progress</h4>
          <label>Completed Work</label><textarea data-field="completedWork">${escapeHtml(p.completedWork)}</textarea>
          <label>Current Focus</label><textarea data-field="currentWork">${escapeHtml(p.currentWork)}</textarea>
          <label>Next Steps</label><textarea data-field="nextSteps">${escapeHtml(p.nextSteps)}</textarea>
        </div>
        <div class="form-section"><h4>Todo List</h4><div id="todo-container"></div></div>
        <div class="form-section"><h4>Nice to Have</h4><div id="nice-container"></div></div>
        <div class="form-section"><h4>Folder Structure</h4><textarea data-field="folderStructure" rows="6">${escapeHtml(p.folderStructure)}</textarea></div>
        <div class="form-section"><h4>Notes</h4><textarea data-field="notes" rows="5">${escapeHtml(p.notes)}</textarea></div>
      </div>
    `;

    const todoContainer = this.el.querySelector('#todo-container');
    const todoComponent = new TodoList({ items: p.todos, onChange: (newTodos) => { p.todos = newTodos; this.autoSave(); } });
    todoContainer.appendChild(todoComponent.el);

    const niceContainer = this.el.querySelector('#nice-container');
    const niceComponent = new TodoList({
      items: p.niceToHave.map(item => ({ id: item.id, title: item.text, notes: '' })),
      isNice: true,
      onChange: (newNiceItems) => {
        p.niceToHave = newNiceItems.map(item => ({ id: item.id, text: item.title }));
        this.autoSave();
      }
    });
    niceContainer.appendChild(niceComponent.el);

    this.el.querySelector('#import-btn').addEventListener('click', () => this.importFromMarkdown());
    this.el.querySelector('#template-btn').addEventListener('click', () => this.downloadTemplate());
    this.el.querySelector('#save-btn').addEventListener('click', () => this.saveAndStay());
    this.el.querySelector('#preview-btn').addEventListener('click', () => this.saveAndPreview());
    this.el.querySelector('#export-btn').addEventListener('click', () => this.exportToFile());

    const fields = this.el.querySelectorAll('[data-field]');
    fields.forEach(f => f.addEventListener('change', () => this.autoSave()));
    this.el.querySelector('.project-name-input').addEventListener('change', () => this.autoSave());
  }

  collect() {
    const p = this.project;
    p.name = this.el.querySelector('.project-name-input').value;
    const fields = ['type','shortDesc','longDesc','status','primaryGoal','secondaryGoals','successCriteria','completedWork','currentWork','nextSteps','folderStructure','notes'];
    fields.forEach(f => { p[f] = this.el.querySelector(`[data-field="${f}"]`).value; });
    return p;
  }

  autoSave() {
    const updated = this.collect();
    this.onSave(updated);
    flashStatus('✓ Saved');
  }

  saveAndStay() {
    this.autoSave();
  }

  saveAndPreview() {
    const updated = this.collect();
    this.onSave(updated);
    this.onPreview(updated);
  }

  async exportToFile() {
    const updated = this.collect();
    this.onSave(updated); 
    const markdown = generateMarkdown(updated);
    const defaultName = `${updated.name.replace(/[^a-z0-9]/gi, '_')}_brief.md`;
    const filePath = await save({
      filters: [{ name: 'Markdown', extensions: ['md'] }],
      defaultPath: defaultName
    });
    if (filePath) {
      await writeTextFile(filePath, markdown);
      flashStatus('💾 Exported!');
    }
  }

  async importFromMarkdown() {
    try {
      const filePath = await open({
        filters: [{ name: 'Markdown', extensions: ['md'] }],
        multiple: false,
        title: 'Select a Markdown brief'
      });
      if (!filePath) return;
      const content = await readTextFile(filePath);
      const parsed = parseMarkdownToProject(content, this.project);
      Object.assign(this.project, parsed);
      this.render();
      this.autoSave();
      flashStatus('📂 Import successful!');
    } catch (err) {
      console.error('Import failed:', err);
      flashStatus('❌ Import failed: ' + err.message);
    }
  }

  async downloadTemplate() {
    const { generateTemplate } = await import('../utils/templateExport.js');
    const filePath = await save({
      filters: [{ name: 'Markdown', extensions: ['md'] }],
      defaultPath: 'briefme_template.md'
    });
    if (!filePath) return;
    await writeTextFile(filePath, generateTemplate());
    flashStatus('📋 Template downloaded!');
  }
}