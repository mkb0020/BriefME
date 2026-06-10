import { el } from '../utils/domHelpers.js';
import TodoList from './TodoList.js';
import { open, save } from '@tauri-apps/plugin-dialog';
import { readTextFile, writeTextFile } from '@tauri-apps/plugin-fs';
import { generateMarkdown } from '../utils/markdownExport.js';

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
  }

  saveAndStay() {
    const updated = this.collect();
    this.onSave(updated);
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
      alert(`Brief exported to ${filePath}`);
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
      const parsed = this.parseMarkdownToProject(content);
      Object.assign(this.project, parsed);
      this.render();
      this.autoSave();
      alert('Import successful!');
    } catch (err) {
      console.error('Import failed:', err);
      alert('Failed to import: ' + err.message);
    }
  }

  parseMarkdownToProject(markdown) {
    function extractSection(md, heading) {
      const regex = new RegExp(`## ${heading}\\s*\\n([\\s\\S]*?)(?=## |$)`, 'i');
      const match = md.match(regex);
      return match ? match[1].trim() : '';
    }
    function getFieldFromSection(section, key) {
      const regex = new RegExp(`\\*\\*${key}:\\*\\*\\s*(.*)`, 'i');
      const match = section.match(regex);
      return match ? match[1].replace(/^-/, '').trim() : '';
    }
    const titleMatch = markdown.match(/^#\s+(.*)$/m);
    const extractedName = titleMatch ? titleMatch[1].trim() : '';
    const overviewSection = extractSection(markdown, 'Project Overview');
    const goalsSection = extractSection(markdown, 'Goals');
    function getSecondaryGoals() {
      const secMatch = goalsSection.match(/Secondary Goals:\s*\n((?:- .*\n?)+)/);
      return secMatch ? secMatch[1].split('\n').filter(l => l.trim().startsWith('-')).map(l => l.replace(/^-\s*/, '').trim()).join('\n') : '';
    }
    function getSuccessCriteria() {
      const secMatch = goalsSection.match(/Success Criteria:\s*\n((?:- .*\n?)+)/);
      return secMatch ? secMatch[1].split('\n').filter(l => l.trim().startsWith('-')).map(l => l.replace(/^-\s*/, '').trim()).join('\n') : '';
    }
    function extractTodos(md) {
      const section = extractSection(md, 'Todo Items');
      const todos = [];
      for (const line of section.split('\n')) {
        const match = line.match(/^-\s*\[(x| )\]\s*(.*?)(?:\s*–\s*(.*))?$/);
        if (match) todos.push({ id: crypto.randomUUID(), title: match[2].trim(), notes: match[3] ? match[3].trim() : '', completed: match[1] === 'x' });
      }
      return todos;
    }
    function extractNiceToHave(md) {
      const section = extractSection(md, 'Nice To Have Ideas');
      const nice = [];
      for (const line of section.split('\n')) {
        const match = line.match(/^-\s*(.*)$/);
        if (match && !match[1].startsWith('[')) nice.push({ id: crypto.randomUUID(), text: match[1].trim() });
      }
      return nice;
    }
    function getFolderStructure(md) {
      const section = extractSection(md, 'Folder Structure');
      return section.replace(/^```\s*\n?/, '').replace(/\n?```$/, '').trim();
    }
    function getPlainText(md, heading) {
      const section = extractSection(md, heading);
      return section.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\*\*|__|`/g, '').trim();
    }
    return {
      name: extractedName || this.project.name,
      type: getFieldFromSection(overviewSection, 'Type'),
      shortDesc: getFieldFromSection(overviewSection, 'Short Description'),
      longDesc: getFieldFromSection(overviewSection, 'Long Description'),
      status: getFieldFromSection(overviewSection, 'Status') || 'Idea',
      primaryGoal: getPlainText(markdown, 'Goals').match(/Primary Goal:\s*(.*)/)?.[1] || '',
      secondaryGoals: getSecondaryGoals(),
      successCriteria: getSuccessCriteria(),
      completedWork: getPlainText(markdown, 'Completed Work'),
      currentWork: getPlainText(markdown, 'Current Focus'),
      nextSteps: getPlainText(markdown, 'Next Steps'),
      todos: extractTodos(markdown),
      niceToHave: extractNiceToHave(markdown),
      folderStructure: getFolderStructure(markdown),
      notes: getPlainText(markdown, 'Notes')
    };
  }
}

function escapeHtml(str) { return (str || '').replace(/[&<>]/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;' }[m])); }