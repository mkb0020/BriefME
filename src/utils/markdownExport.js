export function generateMarkdown(p) {
  let md = `# ${p.name || 'Untitled Project'}\n\n`;
  md += `## Project Overview\n`;
  md += `- **Type:** ${p.type || '—'}\n`;
  md += `- **Status:** ${p.status || 'Idea'}\n`;
  md += `- **Short Description:** ${p.shortDesc || '—'}\n`;
  md += `- **Long Description:** ${p.longDesc || '—'}\n\n`;
  
  md += `## Goals\n`;
  md += `**Primary Goal:** ${p.primaryGoal || '—'}\n\n`;
  md += `**Secondary Goals:**\n${p.secondaryGoals ? bulletList(p.secondaryGoals) : '—'}\n\n`;
  md += `**Success Criteria:**\n${p.successCriteria ? bulletList(p.successCriteria) : '—'}\n\n`;
  
  md += `## Completed Work\n${p.completedWork || '—'}\n\n`;
  md += `## Current Focus\n${p.currentWork || '—'}\n\n`;
  md += `## Next Steps\n${p.nextSteps || '—'}\n\n`;
  
  md += `## Todo Items\n`;
  if (p.todos && p.todos.length) {
    md += p.todos.map(t => `- [${t.completed ? 'x' : ' '}] ${t.title}${t.notes ? ` – ${t.notes}` : ''}`).join('\n') + '\n\n';
  } else {
    md += '—\n\n';
  }
  
  md += `## Nice To Have Ideas\n`;
  if (p.niceToHave && p.niceToHave.length) {
    md += p.niceToHave.map(n => `- ${n.text}`).join('\n') + '\n\n';
  } else {
    md += '—\n\n';
  }
  
  md += `## Folder Structure\n\`\`\`\n${p.folderStructure || '—'}\n\`\`\`\n\n`;
  md += `## Notes\n${p.notes || '—'}\n`;
  return md;
}

function bulletList(str) {
  return str.split('\n').filter(l => l.trim()).map(l => `- ${l}`).join('\n');
}