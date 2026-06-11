import { el, escapeHtml } from '../utils/domHelpers.js';
import { flashStatus } from '../utils/domHelpers.js';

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

    this._keyHandler = (e) => {
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === 's') {
        e.preventDefault();
        this.save();
        flashStatus('✓ Saved');
      }
    };
    window.addEventListener('keydown', this._keyHandler);
  }

  save() {
    const updated = {
      ...this.idea,
      title: this.el.querySelector('.idea-title-input').value,
      content: this.el.querySelector('#idea-content').value
    };
    this.onSave(updated);
  }

  destroy() {
    window.removeEventListener('keydown', this._keyHandler);
  }
}