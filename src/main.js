import Store from './store.js';
import ProjectSidebar from './components/ProjectSidebar.js';
import ProjectEditor from './components/ProjectEditor.js';
import ExportPanel from './components/ExportPanel.js';
import IdeaSidebar from './components/IdeaSidebar.js';
import IdeaEditor from './components/IdeaEditor.js';
import { uuid } from './utils/uuid.js';
import { flashStatus } from './utils/domHelpers.js';

class BriefMEApp {
  constructor() {
    this.store = new Store();
    this.currentProjectId = null;
    this.currentIdeaId = null;
    this.activeTab = 'projects';
    this.currentEditor = null; 
    this.init();
    this.setupGlobalShortcuts();
  }

  setupGlobalShortcuts() {
    window.addEventListener('keydown', (e) => {
      if (this.activeTab !== 'projects' || !this.currentEditor) return;
      
      if (e.ctrlKey && e.shiftKey) {
        const key = e.key.toLowerCase();
        if (key === 's') {
          e.preventDefault();
          this.currentEditor.saveAndStay();
        } else if (key === 'a') {
          e.preventDefault();
          this.currentEditor.saveAndPreview();
        } else if (key === 'd') {
          e.preventDefault();
          this.currentEditor.importFromMarkdown();
        }
      }
    });
  }

  async init() {
    await this.store.load();
    this.renderTabs();
    if (this.activeTab === 'projects') {
      this.renderProjectSidebar();
      if (this.store.projects.length > 0) {
        this.selectProject(this.store.projects[0].id);
      } else {
        await this.createNewProject();
      }
    } else {
      this.renderIdeaSidebar();
      if (this.store.ideas.length > 0) {
        this.selectIdea(this.store.ideas[0].id);
      } else {
        await this.createNewIdea();
      }
    }
  }

  renderTabs() {
    const appLayout = document.querySelector('.app-layout');
    const existingTabs = document.querySelector('.tab-bar');
    if (existingTabs) existingTabs.remove();
    
    const tabBar = document.createElement('div');
    tabBar.className = 'tab-bar';
    tabBar.innerHTML = `
      <button class="tab-btn ${this.activeTab === 'projects' ? 'active' : ''}" data-tab="projects">📁 Projects</button>
      <button class="tab-btn ${this.activeTab === 'ideas' ? 'active' : ''}" data-tab="ideas">💡 Ideas</button>
    `;
    
    if (appLayout && appLayout.parentElement) {
      appLayout.parentElement.insertBefore(tabBar, appLayout);
    } else {
      document.body.insertBefore(tabBar, document.body.firstChild);
    }

    tabBar.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const tab = btn.dataset.tab;
        if (tab === this.activeTab) return;
        this.activeTab = tab;
        this.currentEditor = null; 
        await this.switchTab();
      });
    });
  }

  async switchTab() {
    const main = document.getElementById('main-content');
    const sidebar = document.getElementById('sidebar');
    sidebar.innerHTML = '';
    main.innerHTML = '';
    this.renderTabs();
    if (this.activeTab === 'projects') {
      this.renderProjectSidebar();
      const restoreId = this.currentProjectId && this.store.getProject(this.currentProjectId)
        ? this.currentProjectId
        : this.store.projects[0]?.id;
      if (restoreId) this.selectProject(restoreId);
      else await this.createNewProject();
    } else {
      this.renderIdeaSidebar();
      const restoreId = this.currentIdeaId && this.store.getIdea(this.currentIdeaId)
        ? this.currentIdeaId
        : this.store.ideas[0]?.id;
      if (restoreId) this.selectIdea(restoreId);
      else await this.createNewIdea();
    }
  }

  renderProjectSidebar() {
    const sidebar = document.getElementById('sidebar');
    const sidebarComponent = new ProjectSidebar({
      projects: this.store.projects,
      currentId: this.currentProjectId,
      onSelect: (id) => this.selectProject(id),
      onNew: () => this.createNewProject(),
      onDelete: (id) => this.deleteProject(id)
    });
    sidebar.innerHTML = '';
    sidebar.appendChild(sidebarComponent.el);
  }

  renderIdeaSidebar() {
    const sidebar = document.getElementById('sidebar');
    const sidebarComponent = new IdeaSidebar({
      ideas: this.store.ideas,
      currentId: this.currentIdeaId,
      onSelect: (id) => this.selectIdea(id),
      onNew: () => this.createNewIdea(),
      onDelete: (id) => this.deleteIdea(id)
    });
    sidebar.innerHTML = '';
    sidebar.appendChild(sidebarComponent.el);
  }

  async selectProject(id) {
    this.currentProjectId = id;
    const project = this.store.getProject(id);
    if (!project) return;
    this.renderEditor(project);
    this.renderProjectSidebar();
  }

  renderEditor(project) {
    const main = document.getElementById('main-content');
    const editor = new ProjectEditor({
      project,
      onSave: async (updated) => {
        await this.store.updateProject(updated);
        this.renderProjectSidebar();
      },
      onPreview: (updated) => this.renderExportPanel(updated)
    });
    this.currentEditor = editor;
    main.innerHTML = '';
    main.appendChild(editor.el);
  }

  renderExportPanel(project) {
    this.currentEditor = null; 
    const main = document.getElementById('main-content');
    const exportComp = new ExportPanel({
      project,
      onBack: () => this.renderEditor(project)
    });
    main.innerHTML = '';
    main.appendChild(exportComp.el);
  }

  async createNewProject() {
    const newId = uuid();
    const newProject = {
      id: newId,
      name: 'Untitled Project',
      type: '',
      shortDesc: '',
      longDesc: '',
      status: 'Idea',
      primaryGoal: '',
      secondaryGoals: '',
      successCriteria: '',
      completedWork: '',
      currentWork: '',
      nextSteps: '',
      todos: [],
      niceToHave: [],
      folderStructure: '',
      notes: ''
    };
    this.store.projects.push(newProject);
    await this.store.saveProjects();
    await this.selectProject(newId);
  }

  async deleteProject(id) {
    if (this.store.projects.length === 1) {
      flashStatus('⚠️ Cannot delete the last project.');
      return;
    }
    this.store.projects = this.store.projects.filter(p => p.id !== id);
    if (this.currentProjectId === id) {
      this.currentProjectId = this.store.projects[0]?.id || null;
      if (this.currentProjectId) this.selectProject(this.currentProjectId);
      else await this.createNewProject();
    }
    await this.store.saveProjects();
    this.renderProjectSidebar();
  }

  async selectIdea(id) {
    this.currentIdeaId = id;
    const idea = this.store.getIdea(id);
    if (!idea) return;
    this.renderIdeaEditor(idea);
    this.renderIdeaSidebar();
  }

  renderIdeaEditor(idea) {
    if (this._currentIdeaEditor) this._currentIdeaEditor.destroy();
    const main = document.getElementById('main-content');
    const editor = new IdeaEditor({
      idea,
      onSave: async (updated) => {
        await this.store.updateIdea(updated);
        this.renderIdeaSidebar();
      }
    });
    this._currentIdeaEditor = editor;
    main.innerHTML = '';
    main.appendChild(editor.el);
  }

  async createNewIdea() {
    const newId = uuid();
    const newIdea = {
      id: newId,
      title: 'New Idea',
      content: ''
    };
    this.store.ideas.push(newIdea);
    await this.store.saveIdeas();
    await this.selectIdea(newId);
  }

  async deleteIdea(id) {
    if (this.store.ideas.length === 1) {
      flashStatus('⚠️ Cannot delete the last idea.');
      return;
    }
    this.store.ideas = this.store.ideas.filter(i => i.id !== id);
    if (this.currentIdeaId === id) {
      this.currentIdeaId = this.store.ideas[0]?.id || null;
      if (this.currentIdeaId) this.selectIdea(this.currentIdeaId);
      else await this.createNewIdea();
    }
    await this.store.saveIdeas();
    this.renderIdeaSidebar();
  }
}

new BriefMEApp();