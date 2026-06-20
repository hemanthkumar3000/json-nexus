# JSON Nexus - Premium JSON Formatter & Converter

JSON Nexus is a premium, feature-rich online JSON utility designed to format, validate, query, and convert JSON data in real-time. Built as a single-page web app with rich aesthetics, it features an interactive tree view, responsive layouts, syntax error location, and file-based exports.

## Core Features
1. **Interactive Collapsible Tree View**: Navigate nested JSON objects and arrays with a responsive folder structure and color-coded node values.
2. **Real-time Syntax Linting & Validation**: Highlights the exact line, column, and token of errors in malformed JSON files.
3. **Advanced Formatting Utilities**:
   - Customize indent spacing (2 Spaces, 4 Spaces, or Tab Indentation).
   - Minify JSON to a single compact line.
   - Escape (convert JSON object to a stringified escaped representation).
   - Unescape (reverse-engineer escaped JSON strings back to structures).
4. **Multi-Format Converter**: Export JSON data instantly to YAML, XML, or CSV.
5. **Interactive Filter Search**: Instantly query keys or values inside the interactive tree. Matching elements are highlighted, and parent nodes automatically expand.
6. **File Operations**: Drag-and-drop file uploads, copy-to-clipboard, and download formatted exports.
7. **Premium Styling**: Sleek deep-space dark theme, neon gradients, subtle micro-animations, glassmorphism containers, and custom typography.

---

## File Structure
- `index.html` - Semantic HTML5 layout, custom font references, and dependencies.
- `style.css` - Custom styling tokens, layout grids, syntax colors, responsive queries, and animations.
- `app.js` - Validation engines, tree view builders, parsing algorithms, and event handlers.

---

## Local Verification
To run and test the application locally:
1. Double-click `index.html` or open it with any web browser (Chrome, Edge, Firefox, Safari).
2. Alternatively, if you have VS Code, you can run it using the **Live Server** extension.

---

## Pushing to GitHub & Deploying to Vercel

To host this tool for free on Vercel:

### 1. Initialize Git and Push to GitHub
1. Open a terminal/command prompt.
2. Run the following commands:
   ```bash
   git init
   git add .
   git commit -m "Initial commit - JSON Nexus"
   ```
3. Create a **public** repository on your GitHub account (e.g. `json-nexus`).
4. Link it to your local git directory and push:
   ```bash
   git remote add origin https://github.com/YOUR_GITHUB_USERNAME/YOUR_REPO_NAME.git
   git branch -M main
   git push -u origin main
   ```

### 2. Deploy to Vercel
1. Log in to your [Vercel account](https://vercel.com/) (free Hobby tier).
2. Click **Add New** > **Project**.
3. Import the repository you just pushed to GitHub.
4. Click **Deploy**. Vercel will automatically detect the static project and deploy it.
5. Copy the live URL and submit it.

---

## Developer Contact
- **Name**: KOTA HEMANTH KUMAR
- **Email**: kotahemanth1430@gmail.com
- **Built for**: Digital Heroes Co (Trial Task)
