export function generateTemplate() {
  return `<!--
Hi [LLM Name] — please help me draft a BriefME project summary in Markdown using the headers below.

Here's some context to get you started:
- Project name: [Your project name]
- Current status: [Idea / Planning / In Progress / On Hold / Complete]
- Current focus: [What you're actively working on right now]
- Future plans / next steps: [What comes after the current focus]
- Optional notes: [Any important architectural, design, or technical notes]
- Rough project summary: [Write a few sentences describing what the project is and what it does]

Please fill in each section below using the context above.
Note: Leave the Folder Structure section blank — that can be generated separately using TreeME.
-->

# [Project Name]

## Project Overview
- **Type:** [e.g. Desktop App / Web App / Game / CLI Tool / Library]
- **Status:** [Idea / Planning / In Progress / On Hold / Complete]
- **Short Description:** [One sentence describing what the project is]
- **Long Description:** [2-4 sentences — what it does, who it's for, what makes it interesting]

## Goals
**Primary Goal:** [The single most important outcome for this project]

**Secondary Goals:**
- [Secondary goal 1]
- [Secondary goal 2]

**Success Criteria:**
- [How will you know this project is successful?]

## Completed Work
- [Thing already done]
- [Thing already done]

## Current Focus
- [What you are actively working on right now]

## Next Steps
- [Next thing to do after current focus]
- [Following step]
- [Following step]

## Todo Items
- [ ] [Task]
- [ ] [Task]
- [ ] [Task]

## Nice To Have Ideas
- [Feature or idea that would be cool but isn't required]
- [Another nice-to-have]

## Folder Structure
*(Leave blank — generate this section using TreeME)*

## Notes
[Any free-form notes — architectural decisions, design constraints, things to remember]`;
}