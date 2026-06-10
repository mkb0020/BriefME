import { el } from '../utils/domHelpers.js';

export default class IdeaEditor {
  constructor({ idea, onSave }) {
    this.idea = idea;
    this.onSave = onSave;
    this.el = el('div', { class: 'project-editor' });
    this.render();
  }

  render() {
    const i = this.idea;
    this.el.innerHTML = `
      <div class="editor-header">
        <input type="text" class="idea-title-input" value="${escapeHtml(i.title)}" placeholder="Idea Title">
        <div class="editor-actions">
          <button class="holo-btn holo-btn--success" id="save-idea-btn">💾 SAVE</button>
        </div>
      </div>
      <div class="editor-scroll">
        <div class="form-section">
          <label>Content</label>
          <textarea id="idea-content" rows="15" placeholder="Write your rough idea here...">${escapeHtml(i.content)}</textarea>
        </div>
      </div>
    `;
    this.el.querySelector('#save-idea-btn').addEventListener('click', () => this.save());
  }

  save() {
    const updated = {
      ...this.idea,
      title: this.el.querySelector('.idea-title-input').value,
      content: this.el.querySelector('#idea-content').value
    };
    this.onSave(updated);
  }
}

function escapeHtml(str) { return (str || '').replace(/[&<>]/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;' }[m])); }