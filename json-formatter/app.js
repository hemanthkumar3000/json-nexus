// -------------------------------------------------------------
// App State
// -------------------------------------------------------------
let parsedData = null;
let rawText = '';
let activeTab = 'tree'; // 'tree' or 'raw'
let lineCount = 1;

// -------------------------------------------------------------
// DOM Elements
// -------------------------------------------------------------
const jsonInput = document.getElementById('jsonInput');
const lineNumbers = document.getElementById('lineNumbers');
const validationBanner = document.getElementById('validationBanner');
const validationMsg = document.getElementById('validationMsg');

// Stats Elements
const statSize = document.getElementById('statSize');
const statDepth = document.getElementById('statDepth');
const statKeys = document.getElementById('statKeys');
const statLines = document.getElementById('statLines');

// Control Buttons
const indentSelect = document.getElementById('indentSelect');
const btnFormat = document.getElementById('btnFormat');
const btnMinify = document.getElementById('btnMinify');
const btnEscape = document.getElementById('btnEscape');
const btnUnescape = document.getElementById('btnUnescape');
const btnSample = document.getElementById('btnSample');
const btnClear = document.getElementById('btnClear');
const fileUpload = document.getElementById('fileUpload');
const dropZone = document.getElementById('dropZone');
const dragOverlay = document.getElementById('dragOverlay');

// Viewer Elements
const tabTree = document.getElementById('tabTree');
const tabRaw = document.getElementById('tabRaw');
const treeContainer = document.getElementById('treeContainer');
const rawContainer = document.getElementById('rawContainer');
const rawOutput = document.getElementById('rawOutput');
const btnCopy = document.getElementById('btnCopy');
const copyIcon = document.getElementById('copyIcon');
const btnDownload = document.getElementById('btnDownload');
const convertSelect = document.getElementById('convertSelect');
const treeSearch = document.getElementById('treeSearch');
const searchResultsCount = document.getElementById('searchResultsCount');

// Toast
const toast = document.getElementById('toast');

// Sample JSON Data
const SAMPLE_JSON = {
    "appName": "JSON Nexus",
    "version": "1.0.0",
    "releaseDate": "2026-06-20",
    "active": true,
    "developer": {
        "name": "KOTA HEMANTH KUMAR",
        "email": "kotahemanth1430@gmail.com",
        "role": "Custom Software Developer",
        "skills": ["HTML5", "CSS3", "JavaScript", "Vercel", "Git"]
    },
    "features": [
        {
            "name": "Real-time Validation",
            "description": "Locate syntax errors instantly with precise line numbers",
            "complexity": 2
        },
        {
            "name": "Interactive Tree View",
            "description": "Navigate large files with collapsible elements and structure highlights",
            "complexity": 4
        },
        {
            "name": "Multi-Format Conversions",
            "description": "Export JSON data to YAML, XML, or CSV formats",
            "complexity": 3
        }
    ],
    "statistics": {
        "supportedFormats": ["JSON", "YAML", "XML", "CSV"],
        "maxFileSizeMb": 10,
        "performanceScore": 9.9,
        "notes": null
    }
};

// -------------------------------------------------------------
// App Initialization
// -------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
    // Initialize Lucide Icons
    if (window.lucide) {
        window.lucide.createIcons();
    }
    
    // Add Event Listeners
    setupEventListeners();
    
    // Load Line Numbers & Stats
    updateLineNumbers();
    updateStats('', null);
});

// -------------------------------------------------------------
// Event Listeners Setup
// -------------------------------------------------------------
function setupEventListeners() {
    // Input Input/Scroll sync
    jsonInput.addEventListener('input', handleInput);
    jsonInput.addEventListener('scroll', syncScroll);
    
    // Core Actions
    btnFormat.addEventListener('click', () => triggerFormat(false));
    btnMinify.addEventListener('click', triggerMinify);
    btnEscape.addEventListener('click', triggerEscape);
    btnUnescape.addEventListener('click', triggerUnescape);
    
    // Utility Actions
    btnSample.addEventListener('click', loadSample);
    btnClear.addEventListener('click', clearAll);
    fileUpload.addEventListener('change', handleFileUpload);
    
    // Drag & Drop
    dropZone.addEventListener('dragover', handleDragOver);
    dropZone.addEventListener('dragleave', handleDragLeave);
    dropZone.addEventListener('drop', handleDrop);
    
    // Tabs
    tabTree.addEventListener('click', () => switchTab('tree'));
    tabRaw.addEventListener('click', () => switchTab('raw'));
    
    // Search
    treeSearch.addEventListener('input', handleSearch);
    
    // Clipboard & Download
    btnCopy.addEventListener('click', copyToClipboard);
    btnDownload.addEventListener('click', downloadOutputFile);
    
    // Conversion Selection
    convertSelect.addEventListener('change', handleConversion);
}

// -------------------------------------------------------------
// Input Handling & Verification
// -------------------------------------------------------------
function handleInput() {
    rawText = jsonInput.value;
    updateLineNumbers();
    validateAndProcess(rawText);
}

function syncScroll() {
    lineNumbers.scrollTop = jsonInput.scrollTop;
}

function updateLineNumbers() {
    const lines = jsonInput.value.split('\n');
    const count = Math.max(lines.length, 1);
    
    if (count !== lineCount) {
        lineCount = count;
        let numbersHtml = '';
        for (let i = 1; i <= lineCount; i++) {
            numbersHtml += `<div>${i}</div>`;
        }
        lineNumbers.innerHTML = numbersHtml;
    }
    syncScroll();
}

function validateAndProcess(text) {
    if (!text.trim()) {
        updateStats('', null);
        setValidationState('waiting', 'Waiting for input...');
        renderEmptyViewer();
        parsedData = null;
        return;
    }

    try {
        parsedData = JSON.parse(text);
        
        // Success
        setValidationState('success', 'Valid JSON Structure');
        updateStats(text, parsedData);
        renderOutput();
    } catch (e) {
        parsedData = null;
        updateStats(text, null);
        
        // Error extraction
        const errorMsg = e.message;
        let line = 1;
        let col = 1;
        
        // Try parsing line and column from modern browser error messages
        // e.g., "Unexpected token } in JSON at position 132" or "Expected ',' ... at line 5 column 12"
        const lineColMatch = errorMsg.match(/line (\d+) column (\d+)/i);
        if (lineColMatch) {
            line = parseInt(lineColMatch[1], 10);
            col = parseInt(lineColMatch[2], 10);
        } else {
            const posMatch = errorMsg.match(/position (\d+)/i);
            if (posMatch) {
                const pos = parseInt(posMatch[1], 10);
                const beforeError = text.slice(0, pos);
                const linesBefore = beforeError.split('\n');
                line = linesBefore.length;
                col = linesBefore[linesBefore.length - 1].length + 1;
            }
        }
        
        setValidationState('error', `Error: ${errorMsg} (Line ${line}, Col ${col})`);
        
        // Highlight raw view since it's invalid JSON, but leave tree container with error message
        renderInvalidViewer(`Syntax Error at Line ${line}, Col ${col}: ${errorMsg}`);
    }
}

function setValidationState(state, message) {
    validationBanner.className = 'validation-banner';
    
    const icon = validationBanner.querySelector('.banner-icon');
    
    if (state === 'success') {
        validationBanner.classList.add('success');
        icon.setAttribute('data-lucide', 'check-circle');
        validationMsg.textContent = message;
    } else if (state === 'error') {
        validationBanner.classList.add('error');
        icon.setAttribute('data-lucide', 'alert-circle');
        validationMsg.textContent = message;
    } else {
        validationBanner.classList.add('warning');
        icon.setAttribute('data-lucide', 'clock');
        validationMsg.textContent = message;
    }
    
    if (window.lucide) {
        window.lucide.createIcons();
    }
}

// -------------------------------------------------------------
// Format Actions
// -------------------------------------------------------------
function triggerFormat(force = false) {
    if (!jsonInput.value.trim()) return;
    
    validateAndProcess(jsonInput.value);
    
    if (parsedData !== null) {
        const indentVal = indentSelect.value;
        const indentSpace = indentVal === 'tab' ? '\t' : parseInt(indentVal, 10);
        const formatted = JSON.stringify(parsedData, null, indentSpace);
        
        jsonInput.value = formatted;
        updateLineNumbers();
        validateAndProcess(formatted);
        showToast('Formatted JSON Successfully!');
    } else if (force) {
        showToast('Cannot format: Invalid JSON structure', 'error');
    }
}

function triggerMinify() {
    if (!jsonInput.value.trim()) return;
    
    validateAndProcess(jsonInput.value);
    
    if (parsedData !== null) {
        const minified = JSON.stringify(parsedData);
        jsonInput.value = minified;
        updateLineNumbers();
        validateAndProcess(minified);
        showToast('Minified JSON Successfully!');
    } else {
        showToast('Cannot minify: Invalid JSON structure', 'error');
    }
}

function triggerEscape() {
    const text = jsonInput.value.trim();
    if (!text) return;
    
    // We escape the string. If it's valid JSON we'll stringify it first, otherwise we escape raw text.
    let escaped = '';
    try {
        const obj = JSON.parse(text);
        escaped = JSON.stringify(JSON.stringify(obj));
        // Remove outer quotes added by double stringify to make it direct string representation
        escaped = escaped.substring(1, escaped.length - 1);
    } catch (e) {
        escaped = text.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n').replace(/\r/g, '\\r').replace(/\t/g, '\\t');
    }
    
    jsonInput.value = escaped;
    updateLineNumbers();
    validateAndProcess(escaped);
    showToast('Escaped JSON Successfully!');
}

function triggerUnescape() {
    const text = jsonInput.value.trim();
    if (!text) return;
    
    let unescaped = text;
    // Handle double-escaped strings
    if (text.startsWith('"') && text.endsWith('"')) {
        try {
            unescaped = JSON.parse(text);
        } catch (e) {
            // fallback
        }
    }
    
    if (unescaped === text) {
        unescaped = text
            .replace(/\\"/g, '"')
            .replace(/\\\\/g, '\\')
            .replace(/\\n/g, '\n')
            .replace(/\\r/g, '\r')
            .replace(/\\t/g, '\t');
    }
    
    jsonInput.value = unescaped;
    updateLineNumbers();
    validateAndProcess(unescaped);
    showToast('Unescaped JSON Successfully!');
}

function loadSample() {
    const sampleStr = JSON.stringify(SAMPLE_JSON, null, 2);
    jsonInput.value = sampleStr;
    updateLineNumbers();
    validateAndProcess(sampleStr);
    showToast('Sample JSON Loaded!');
}

function clearAll() {
    jsonInput.value = '';
    updateLineNumbers();
    validateAndProcess('');
    showToast('Cleared Workspace');
}

// -------------------------------------------------------------
// Drag & Drop / File Upload
// -------------------------------------------------------------
function handleFileUpload(e) {
    const file = e.target.files[0];
    if (file) {
        readFile(file);
    }
}

function handleDragOver(e) {
    e.preventDefault();
    dropZone.classList.add('drag-over');
}

function handleDragLeave(e) {
    e.preventDefault();
    dropZone.classList.remove('drag-over');
}

function handleDrop(e) {
    e.preventDefault();
    dropZone.classList.remove('drag-over');
    
    const file = e.dataTransfer.files[0];
    if (file) {
        readFile(file);
    }
}

function readFile(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
        const text = e.target.result;
        jsonInput.value = text;
        updateLineNumbers();
        validateAndProcess(text);
        showToast(`Loaded: ${file.name}`);
    };
    reader.onerror = () => {
        showToast('Error reading file', 'error');
    };
    reader.readAsText(file);
}

// -------------------------------------------------------------
// Rendering Outputs
// -------------------------------------------------------------
function renderOutput() {
    if (parsedData === null) return;

    // 1. Raw text tab
    const indentVal = indentSelect.value;
    const indentSpace = indentVal === 'tab' ? '\t' : parseInt(indentVal, 10);
    const formattedText = JSON.stringify(parsedData, null, indentSpace);
    rawOutput.textContent = formattedText;
    
    // 2. Interactive tree view tab
    treeContainer.innerHTML = '';
    const treeRoot = document.createElement('div');
    treeRoot.className = 'json-tree';
    treeRoot.appendChild(buildTreeDOM(parsedData, null, true, true));
    treeContainer.appendChild(treeRoot);
    
    // Enable search bar
    treeSearch.disabled = false;
    
    // Refresh search matches if query is already present
    if (treeSearch.value.trim()) {
        handleSearch();
    }
}

function renderEmptyViewer() {
    treeContainer.innerHTML = `
        <div class="empty-viewer-message">
            <svg class="empty-icon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path><polyline points="14 2 14 8 20 8"></polyline><path d="M8 13h8"></path><path d="M8 17h8"></path><path d="M10 9H8"></path></svg>
            <h3>Formatted View</h3>
            <p>Your interactive formatted JSON tree will appear here after parsing.</p>
        </div>
    `;
    rawOutput.textContent = '';
    treeSearch.value = '';
    treeSearch.disabled = true;
    searchResultsCount.style.display = 'none';
}

function renderInvalidViewer(errorMsg) {
    treeContainer.innerHTML = `
        <div class="empty-viewer-message" style="color: var(--color-error)">
            <svg class="empty-icon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
            <h3 style="color: var(--color-error)">Invalid JSON</h3>
            <p style="color: var(--text-muted); max-width: 80%; font-family: var(--font-mono); margin-top: 8px;">${errorMsg}</p>
        </div>
    `;
    rawOutput.textContent = jsonInput.value;
    treeSearch.value = '';
    treeSearch.disabled = true;
    searchResultsCount.style.display = 'none';
}

// -------------------------------------------------------------
// Interactive Tree Builder (DOM nodes)
// -------------------------------------------------------------
function buildTreeDOM(val, key = null, isLast = true, isRoot = false) {
    const nodeEl = document.createElement('div');
    nodeEl.className = 'tree-node';
    
    const lineEl = document.createElement('div');
    lineEl.className = 'tree-line';
    nodeEl.appendChild(lineEl);
    
    // Key component if exists
    if (key !== null) {
        const keyEl = document.createElement('span');
        keyEl.className = 't-key';
        keyEl.textContent = `"${key}": `;
        lineEl.appendChild(keyEl);
    }
    
    const type = typeof val;
    
    if (val === null) {
        // Null
        const valEl = document.createElement('span');
        valEl.className = 't-null';
        valEl.textContent = 'null' + (isLast ? '' : ',');
        lineEl.appendChild(valEl);
    } else if (type === 'string') {
        // String
        const valEl = document.createElement('span');
        valEl.className = 't-string';
        valEl.textContent = `"${val}"` + (isLast ? '' : ',');
        lineEl.appendChild(valEl);
    } else if (type === 'number') {
        // Number
        const valEl = document.createElement('span');
        valEl.className = 't-number';
        valEl.textContent = val.toString() + (isLast ? '' : ',');
        lineEl.appendChild(valEl);
    } else if (type === 'boolean') {
        // Boolean
        const valEl = document.createElement('span');
        valEl.className = 't-boolean';
        valEl.textContent = val.toString() + (isLast ? '' : ',');
        lineEl.appendChild(valEl);
    } else if (type === 'object') {
        const isArray = Array.isArray(val);
        const startBracket = isArray ? '[' : '{';
        const endBracket = isArray ? ']' : '}';
        const keys = Object.keys(val);
        const length = keys.length;
        
        // Chevron folding toggle
        if (length > 0) {
            const toggleEl = document.createElement('span');
            toggleEl.className = 'tree-toggle';
            toggleEl.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>`;
            lineEl.insertBefore(toggleEl, lineEl.firstChild);
            
            // Expand/Collapse event listeners
            toggleEl.addEventListener('click', (e) => {
                e.stopPropagation();
                nodeEl.classList.toggle('tree-collapsed');
            });
        }
        
        // Bracket start
        const openBracketEl = document.createElement('span');
        openBracketEl.className = 't-bracket';
        openBracketEl.textContent = startBracket;
        lineEl.appendChild(openBracketEl);
        
        // Length metadata
        if (length > 0) {
            const metaEl = document.createElement('span');
            metaEl.className = 'tree-meta';
            metaEl.textContent = isArray ? `// ${length} items` : `// ${length} keys`;
            lineEl.appendChild(metaEl);
            
            // Collapsed indicator [...]
            const indicatorEl = document.createElement('span');
            indicatorEl.className = 'tree-collapsed-indicator';
            indicatorEl.textContent = '...';
            lineEl.appendChild(indicatorEl);
            
            indicatorEl.addEventListener('click', (e) => {
                e.stopPropagation();
                nodeEl.classList.remove('tree-collapsed');
            });
            
            // Render Child properties
            const childrenContainer = document.createElement('div');
            childrenContainer.className = 'tree-children';
            nodeEl.appendChild(childrenContainer);
            
            keys.forEach((k, idx) => {
                const childLast = idx === length - 1;
                const childNode = buildTreeDOM(val[k], isArray ? null : k, childLast, false);
                childrenContainer.appendChild(childNode);
            });
        }
        
        // Bracket end (appended to child container or tree line)
        const closeLineEl = document.createElement('div');
        closeLineEl.className = 'tree-line close-bracket-line';
        
        const closeBracketEl = document.createElement('span');
        closeBracketEl.className = 't-bracket';
        closeBracketEl.textContent = (length > 0 ? '' : ' ') + endBracket + (isLast ? '' : ',');
        closeLineEl.appendChild(closeBracketEl);
        
        nodeEl.appendChild(closeLineEl);
    }
    
    // Remove margin for root level to keep align
    if (isRoot) {
        nodeEl.style.marginLeft = '0px';
    }
    
    return nodeEl;
}

// -------------------------------------------------------------
// Tabs Switer
// -------------------------------------------------------------
function switchTab(tab) {
    activeTab = tab;
    
    tabTree.classList.toggle('active', tab === 'tree');
    tabRaw.classList.toggle('active', tab === 'raw');
    
    treeContainer.classList.toggle('active', tab === 'tree');
    rawContainer.classList.toggle('active', tab === 'raw');
    
    // Hide search box if raw tab is selected
    const searchContainer = document.getElementById('searchBoxContainer');
    if (tab === 'raw') {
        searchContainer.style.opacity = '0';
        searchContainer.style.pointerEvents = 'none';
    } else {
        searchContainer.style.opacity = '1';
        searchContainer.style.pointerEvents = 'auto';
    }
}

// -------------------------------------------------------------
// Search in JSON Tree View
// -------------------------------------------------------------
function handleSearch() {
    const query = treeSearch.value.trim().toLowerCase();
    
    // Remove old highlights
    const oldHighlights = treeContainer.querySelectorAll('.tree-highlight');
    oldHighlights.forEach(el => {
        el.outerHTML = el.innerHTML; // Unwrap elements
    });
    
    if (!query) {
        searchResultsCount.style.display = 'none';
        return;
    }
    
    // Rebuild tree if DOM state is modified or search hits
    let count = 0;
    
    // Find matching leaves/keys
    const textNodes = [];
    const elementsToSearch = treeContainer.querySelectorAll('.t-key, .t-string, .t-number, .t-boolean, .t-null');
    
    elementsToSearch.forEach(el => {
        const text = el.textContent.toLowerCase();
        if (text.includes(query)) {
            textNodes.push(el);
            count++;
        }
    });
    
    // Highlight matched text
    textNodes.forEach(el => {
        const originalHtml = el.innerHTML;
        const regex = new RegExp(`(${escapeRegExp(query)})`, 'gi');
        el.innerHTML = originalHtml.replace(regex, `<mark class="tree-highlight">$1</mark>`);
        
        // Auto-expand parents
        let parent = el.closest('.tree-node');
        while (parent) {
            parent.classList.remove('tree-collapsed');
            parent = parent.parentElement.closest('.tree-node');
        }
    });
    
    // Show results count
    searchResultsCount.textContent = `${count} result${count === 1 ? '' : 's'}`;
    searchResultsCount.style.display = 'inline-block';
}

function escapeRegExp(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// -------------------------------------------------------------
// Stats Panel Calculator
// -------------------------------------------------------------
function updateStats(text, obj) {
    // 1. File Size
    const bytes = new Blob([text]).size;
    let sizeStr = '0 B';
    if (bytes >= 1024 * 1024) {
        sizeStr = (bytes / (1024 * 1024)).toFixed(2) + ' MB';
    } else if (bytes >= 1024) {
        sizeStr = (bytes / 1024).toFixed(2) + ' KB';
    } else {
        sizeStr = bytes + ' B';
    }
    statSize.textContent = sizeStr;
    
    // 2. Lines
    statLines.textContent = text.split('\n').length;
    
    if (obj === null) {
        statDepth.textContent = '0';
        statKeys.textContent = '0';
        return;
    }
    
    // 3. Depth & Key Count
    let depth = 0;
    let keysCount = 0;
    
    function calculate(o, currentDepth) {
        if (o && typeof o === 'object') {
            keysCount += Object.keys(o).length;
            depth = Math.max(depth, currentDepth);
            for (let k in o) {
                if (o.hasOwnProperty(k)) {
                    calculate(o[k], currentDepth + 1);
                }
            }
        }
    }
    
    calculate(obj, 1);
    statDepth.textContent = depth;
    statKeys.textContent = keysCount;
}

// -------------------------------------------------------------
// Conversions (YAML, XML, CSV)
// -------------------------------------------------------------
function handleConversion() {
    const format = convertSelect.value;
    if (!format || parsedData === null) {
        convertSelect.value = ''; // reset
        return;
    }
    
    let convertedText = '';
    let ext = 'txt';
    let mimeType = 'text/plain';
    
    switch (format) {
        case 'yaml':
            convertedText = jsonToYaml(parsedData);
            ext = 'yaml';
            mimeType = 'text/yaml';
            break;
        case 'xml':
            convertedText = jsonToXml(parsedData);
            ext = 'xml';
            mimeType = 'application/xml';
            break;
        case 'csv':
            try {
                convertedText = jsonToCsv(parsedData);
                ext = 'csv';
                mimeType = 'text/csv';
            } catch (err) {
                showToast(err.message, 'error');
                convertSelect.value = '';
                return;
            }
            break;
    }
    
    // Load into output and select Raw Text tab to view
    rawOutput.textContent = convertedText;
    switchTab('raw');
    showToast(`Converted JSON to ${format.toUpperCase()}!`);
    convertSelect.value = ''; // Reset select value so they can choose again
}

// Custom simple serializers
function jsonToYaml(obj, indent = 0) {
    const padding = '  '.repeat(indent);
    
    if (obj === null) return 'null\n';
    if (typeof obj === 'boolean' || typeof obj === 'number') return `${obj}\n`;
    if (typeof obj === 'string') {
        if (obj.includes('\n') || obj.includes(':') || obj.includes('#')) {
            return `|\n${padding}  ${obj.replace(/\n/g, '\n' + padding + '  ')}\n`;
        }
        return `"${obj.replace(/"/g, '\\"')}"\n`;
    }
    
    let yaml = '';
    
    if (Array.isArray(obj)) {
        if (obj.length === 0) return '[]\n';
        obj.forEach(item => {
            const itemYaml = jsonToYaml(item, indent + 1);
            yaml += `${padding}- ${itemYaml.trimLeft()}`;
        });
    } else {
        const keys = Object.keys(obj);
        if (keys.length === 0) return '{}\n';
        keys.forEach(key => {
            const val = obj[key];
            const cleanKey = /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(key) ? key : `"${key.replace(/"/g, '\\"')}"`;
            
            if (val && typeof val === 'object') {
                const childYaml = jsonToYaml(val, indent + 1);
                // If it's a nested array or object, indent and break line
                if (childYaml.startsWith('-') || Object.keys(val).length > 0) {
                    yaml += `${padding}${cleanKey}:\n${childYaml}`;
                } else {
                    yaml += `${padding}${cleanKey}: ${childYaml}`;
                }
            } else {
                yaml += `${padding}${cleanKey}: ${jsonToYaml(val)}`;
            }
        });
    }
    
    return yaml;
}

function jsonToXml(obj, rootName = 'root') {
    let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
    
    function serialize(o, tagName) {
        let nodeXml = '';
        const safeTag = tagName.replace(/[^a-zA-Z0-9_.-]/g, '_');
        
        if (o === null) {
            nodeXml += `<${safeTag} null="true" />`;
        } else if (Array.isArray(o)) {
            o.forEach(item => {
                nodeXml += serialize(item, 'item');
            });
        } else if (typeof o === 'object') {
            nodeXml += `<${safeTag}>`;
            for (let key in o) {
                if (o.hasOwnProperty(key)) {
                    nodeXml += serialize(o[key], key);
                }
            }
            nodeXml += `</${safeTag}>`;
        } else {
            // Primitive
            const textVal = o.toString()
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&apos;');
            nodeXml += `<${safeTag}>${textVal}</${safeTag}>`;
        }
        return nodeXml;
    }
    
    xml += serialize(obj, rootName);
    return xml;
}

function jsonToCsv(obj) {
    let array = [];
    
    if (Array.isArray(obj)) {
        array = obj;
    } else if (typeof obj === 'object' && obj !== null) {
        // If it's an object of nested objects, flatten slightly
        const keys = Object.keys(obj);
        const firstVal = obj[keys[0]];
        if (typeof firstVal === 'object' && firstVal !== null) {
            array = keys.map(k => {
                const item = typeof obj[k] === 'object' ? { ...obj[k] } : { value: obj[k] };
                if (!item.id && !item.key) item._key = k;
                return item;
            });
        } else {
            array = [obj];
        }
    } else {
        throw new Error('CSV Conversion requires an array of objects or a map object.');
    }
    
    if (array.length === 0) {
        return '';
    }
    
    // Gather all unique keys for headers
    const headersMap = {};
    array.forEach(item => {
        if (item && typeof item === 'object') {
            Object.keys(item).forEach(k => {
                headersMap[k] = true;
            });
        }
    });
    
    const headers = Object.keys(headersMap);
    if (headers.length === 0) {
        throw new Error('No headers/fields found to convert to CSV.');
    }
    
    let csv = headers.map(h => `"${h.replace(/"/g, '""')}"`).join(',') + '\n';
    
    array.forEach(item => {
        const line = headers.map(header => {
            let val = '';
            if (item && item.hasOwnProperty(header)) {
                const cell = item[header];
                if (cell === null || cell === undefined) {
                    val = '';
                } else if (typeof cell === 'object') {
                    val = JSON.stringify(cell);
                } else {
                    val = cell.toString();
                }
            }
            return `"${val.replace(/"/g, '""')}"`;
        });
        csv += line.join(',') + '\n';
    });
    
    return csv;
}

// -------------------------------------------------------------
// Copy & Download File Utilities
// -------------------------------------------------------------
function copyToClipboard() {
    const textToCopy = rawOutput.textContent;
    if (!textToCopy) {
        showToast('Nothing to copy!', 'error');
        return;
    }
    
    navigator.clipboard.writeText(textToCopy)
        .then(() => {
            // Visual check transition
            const originalClass = copyIcon.getAttribute('data-lucide');
            copyIcon.setAttribute('data-lucide', 'check');
            if (window.lucide) window.lucide.createIcons();
            
            showToast('Copied to Clipboard!');
            
            setTimeout(() => {
                copyIcon.setAttribute('data-lucide', originalClass);
                if (window.lucide) window.lucide.createIcons();
            }, 2000);
        })
        .catch(() => {
            showToast('Failed to copy to clipboard', 'error');
        });
}

function downloadOutputFile() {
    const textToSave = rawOutput.textContent;
    if (!textToSave) {
        showToast('Nothing to save!', 'error');
        return;
    }
    
    // Determine extension based on content
    let ext = 'json';
    if (textToSave.trim().startsWith('<?xml')) {
        ext = 'xml';
    } else if (textToSave.trim().includes('---') || (textToSave.trim() && !textToSave.trim().startsWith('{') && !textToSave.trim().startsWith('['))) {
        // Simple heuristic for YAML vs CSV vs JSON
        if (textToSave.includes(',') && !textToSave.includes(':')) {
            ext = 'csv';
        } else {
            ext = 'yaml';
        }
    }
    
    const blob = new Blob([textToSave], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `json-nexus-export.${ext}`;
    document.body.appendChild(a);
    a.click();
    
    setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }, 0);
    
    showToast(`Downloaded: json-nexus-export.${ext}`);
}

// -------------------------------------------------------------
// Toast Messages
// -------------------------------------------------------------
function showToast(msg, type = 'success') {
    const toastIcon = toast.querySelector('.toast-icon');
    const toastMsg = toast.querySelector('.toast-msg');
    
    toastMsg.textContent = msg;
    
    if (type === 'error') {
        toast.style.borderColor = 'var(--color-error)';
        toastIcon.setAttribute('data-lucide', 'alert-triangle');
        toastIcon.style.color = 'var(--color-error)';
    } else {
        toast.style.borderColor = 'var(--accent-cyan)';
        toastIcon.setAttribute('data-lucide', 'info');
        toastIcon.style.color = 'var(--accent-cyan)';
    }
    
    if (window.lucide) window.lucide.createIcons();
    
    toast.classList.add('show');
    
    // Clear old timers
    if (window.toastTimer) {
        clearTimeout(window.toastTimer);
    }
    
    window.toastTimer = setTimeout(() => {
        toast.classList.remove('show');
    }, 2500);
}
