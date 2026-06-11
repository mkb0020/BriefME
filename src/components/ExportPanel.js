import { el } from '../utils/domHelpers.js';
import { flashStatus } from '../utils/domHelpers.js';
import { generateMarkdown } from '../utils/markdownExport.js';
import { writeTextFile } from '@tauri-apps/plugin-fs';
import { save } from '@tauri-apps/plugin-dialog';
import { marked } from 'marked';

export default class ExportPanel {
  constructor({ project, onBack }) {
    this.project = project;
    this.onBack = onBack;
    this.el = el('div', { class: 'export-panel' });
    this.render();
  }

  render() {
    const markdown = generateMarkdown(this.project);
    const htmlPreview = marked.parse(markdown);
    
    this.el.innerHTML = `
      <div class="export-header">
        <div class="export-actions" style="display: flex; gap: 8px; margin-bottom: 10px;">
          <button class="holo-btn" id="back-btn">← Back</button>
          <button class="holo-btn" id="copy-btn">📋 Copy </button>
          <button class="holo-btn holo-btn--success" id="save-btn">💾 Export</button>
        </div>
      </div>
      <div class="export-preview markdown-body" id="markdown-preview"></div>
    `;
    
    const previewContainer = this.el.querySelector('#markdown-preview');
    previewContainer.innerHTML = htmlPreview;
    
    this.el.querySelector('#back-btn').addEventListener('click', this.onBack);
    this.el.querySelector('#copy-btn').addEventListener('click', () => this.copyToClipboard(markdown));
    this.el.querySelector('#save-btn').addEventListener('click', () => this.saveToFile(markdown));
  }

  async copyToClipboard(text) {
    await navigator.clipboard.writeText(text);
    flashStatus('📋 Copied to clipboard!');
  }

  async saveToFile(text) {
    const filePath = await save({
      filters: [{ name: 'Markdown', extensions: ['md'] }],
      defaultPath: `${this.project.name.replace(/[^a-z0-9]/gi, '_')}_brief.md`
    });
    if (filePath) {
      await writeTextFile(filePath, text);
      flashStatus('💾 Brief exported!');
    }
  }
}