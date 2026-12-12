# Farid Nurulu - Personal Portfolio

A responsive, static portfolio website built with HTML, CSS, and JavaScript. It is prepared for GitHub Pages and includes a home page, about page, projects page, and a small browser game.

## Pages

- `index.html` - Home
- `about.html` - About
- `projects.html` - Projects
- `game.html` - Game

## Development

Open `index.html` directly in a browser or serve the repository with a local static server:

```powershell
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Structure

- `css/style.css` - Shared layout and component styles
- `js/main.js` - Shared navigation behavior
- `js/animations.js` - Typing, scramble, reveal, and progress animations
- `js/game.js` - Game page logic
- `images/` - Image assets

## Placeholder edits

Bracketed placeholders in the HTML files are ready to replace directly.

- `index.html` contains the introduction, profile image reference, and hero content.
- `projects.html` contains repeated project cards for `images/project1.png`, `images/project2.png`, and `images/project3.png`.
- `about.html` contains biography, education, skill, activity, interest, goals, and resume placeholders.

Edit the phrase list at the top of `js/animations.js` to change the hero typing animation.
