import { el } from '../utils/domHelpers.js';
import { uuid } from '../utils/uuid.js';

export default class TodoList {
  constructor({ items, isNice = false, onChange }) {
    this.items = items.map(item => ({ ...item })); 
    this.isNice = isNice;
    this.onChange = onChange;
    this.el = el('div', { class: 'todo-list' });
    this.render();
  }

  render() {
    this.el.innerHTML = `
      <div class="todo-items"></div>
      <button class="holo-btn holo-btn--sm add-todo">+ Add ${this.isNice ? 'idea' : 'todo'}</button>
    `;
    const container = this.el.querySelector('.todo-items');
    this.items.forEach((item, idx) => {
      const row = el('div', { class: 'todo-row' });
      if (!this.isNice) {
        const checkbox = el('input', { type: 'checkbox', class: 'todo-checkbox' });
        checkbox.checked = item.completed || false;
        checkbox.addEventListener('change', (e) => {
          this.items[idx].completed = e.target.checked;
          this.emitChange();
        });
        row.appendChild(checkbox);
      }
      const titleInput = el('input', { type: 'text', class: 'todo-title', value: item.title || '' });
      titleInput.addEventListener('change', (e) => {
        this.items[idx].title = e.target.value;
        this.emitChange();
      });
      row.appendChild(titleInput);

      if (!this.isNice) {
        const notesInput = el('textarea', { class: 'todo-notes', placeholder: 'Notes' });
        notesInput.value = item.notes || '';
        notesInput.addEventListener('change', (e) => {
          this.items[idx].notes = e.target.value;
          this.emitChange();
        });
        row.appendChild(notesInput);
      }

      const deleteBtn = el('button', { class: 'delete-todo' }, '✕');
      deleteBtn.addEventListener('click', () => {
        this.items.splice(idx, 1);
        this.render();
        this.emitChange();
      });
      row.appendChild(deleteBtn);
      container.appendChild(row);
    });

    const addBtn = this.el.querySelector('.add-todo');
    addBtn.addEventListener('click', () => {
      if (this.isNice) {
        this.items.push({ id: uuid(), title: '', text: '' });
      } else {
        this.items.push({ id: uuid(), title: '', notes: '', completed: false });
      }
      this.render();
      this.emitChange();
    });
  }

  emitChange() {
    const copy = this.items.map(item => ({ ...item }));
    this.onChange(copy);
  }
}