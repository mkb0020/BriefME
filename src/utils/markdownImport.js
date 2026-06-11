export function parseMarkdownToProject(markdown, fallbackProject) {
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
    name: extractedName || fallbackProject.name,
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