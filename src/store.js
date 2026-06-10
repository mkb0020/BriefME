import { writeTextFile, readTextFile, BaseDirectory } from '@tauri-apps/plugin-fs';

const PROJECTS_FILE = 'projects.json';
const IDEAS_FILE = 'ideas.json';

export default class Store {
  constructor() {
    this.projects = [];
    this.ideas = [];
  }

  async load() {
    try {
      const content = await readTextFile(PROJECTS_FILE, { baseDir: BaseDirectory.AppLocalData });
      this.projects = JSON.parse(content);
    } catch (err) {
      if (err.message?.includes('NotFound')) {
        this.projects = [];
        await this.saveProjects();
      } else {
        console.error('Failed to load projects:', err);
        this.projects = [];
      }
    }
    try {
      const content = await readTextFile(IDEAS_FILE, { baseDir: BaseDirectory.AppLocalData });
      this.ideas = JSON.parse(content);
    } catch (err) {
      if (err.message?.includes('NotFound')) {
        this.ideas = [];
        await this.saveIdeas();
      } else {
        console.error('Failed to load ideas:', err);
        this.ideas = [];
      }
    }
  }

  async saveProjects() {
    try {
      const data = JSON.stringify(this.projects, null, 2);
      await writeTextFile(PROJECTS_FILE, data, { baseDir: BaseDirectory.AppLocalData });
    } catch (err) {
      console.error('Failed to save projects:', err);
      throw err;
    }
  }

  async saveIdeas() {
    try {
      const data = JSON.stringify(this.ideas, null, 2);
      await writeTextFile(IDEAS_FILE, data, { baseDir: BaseDirectory.AppLocalData });
    } catch (err) {
      console.error('Failed to save ideas:', err);
      throw err;
    }
  }

  getProject(id) {
    return this.projects.find(p => p.id === id);
  }

  async updateProject(updated) {
    const idx = this.projects.findIndex(p => p.id === updated.id);
    if (idx !== -1) this.projects[idx] = updated;
    await this.saveProjects();
  }

  getIdea(id) {
    return this.ideas.find(i => i.id === id);
  }

  async updateIdea(updated) {
    const idx = this.ideas.findIndex(i => i.id === updated.id);
    if (idx !== -1) this.ideas[idx] = updated;
    await this.saveIdeas();
  }
}