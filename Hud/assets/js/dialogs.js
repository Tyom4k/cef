let currentDialog = null;
function formatColorText(str) {
    str = String(str == null ? '' : str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    let out = '', open = false;
    const re = /\{([0-9a-fA-F]{6})\}/g; let last = 0, m;
    while ((m = re.exec(str))) { out += str.slice(last, m.index); if (open) out += '</span>'; out += `<span style="color:#${m[1]}">`; open = true; last = re.lastIndex; }
    out += str.slice(last); if (open) out += '</span>';
    return out.replace(/\n/g, '<br>');
}
function removeDialogEventListeners() { window.removeEventListener('keydown', dialogKeyHandler); }
function dialogKeyHandler(e) {
    if (!currentDialog) return;
    if (e.key === 'Escape' || e.keyCode === 27) { e.preventDefault(); currentDialog.response = 0; return callDialogResponse(); }
    if (e.key === 'Enter' || e.keyCode === 13) { e.preventDefault(); readInput(); currentDialog.response = 1; return callDialogResponse(); }
    if (currentDialog.type === 2 || currentDialog.type === 4 || currentDialog.type === 5) {
        if (e.key === 'ArrowDown') { e.preventDefault(); moveList(1); }
        if (e.key === 'ArrowUp') { e.preventDefault(); moveList(-1); }
    }
}
function readInput() { if (currentDialog && (currentDialog.type === 1 || currentDialog.type === 3)) { const i = document.getElementById('dialogInput'); currentDialog.inputText = i ? i.value : ''; } }
function moveList(dir) {
    let n = currentDialog.listItem + dir;
    if (n < 0) n = currentDialog.maxListItem; if (n > currentDialog.maxListItem) n = 0;
    currentDialog.listItem = n; updateList(true);
}
function updateList(scroll) {
    const items = document.querySelectorAll('#dialog_container .dialogItem');
    items.forEach(el => el.classList.remove('white_back'));
    if(currentDialog.id===4201)return;
    const a = items[currentDialog.listItem];
    if (a) { a.classList.add('white_back'); if (scroll) a.scrollIntoView({ block: 'nearest' }); }
}
function callDialogResponse() {
    if (!currentDialog) return;
    removeDialogEventListeners();
    const d = currentDialog; currentDialog = null;
    cef.emit('callback_dialog_response', d.id, d.response, d.listItem, d.inputText || '');
    const c = document.getElementById('dialog_container'); if (c) c.remove();
    try { cef.set_focus(false); } catch (e) {}
}
function createDialog(id, type, header, text, btn1, btn2) {
    type = +type; id = +id;
    const old = document.getElementById('dialog_container'); if (old) old.remove();
    removeDialogEventListeners();
    currentDialog = { id, type, listItem: 0, maxListItem: 0, response: 1, inputText: '' };
    const c = document.createElement('div'); c.id = 'dialog_container'; c.dataset.readonly=String(id===4201);
    if (type === 5) c.className = 'dlgTable';
    c.innerHTML = `<div class="dlgGrip"></div><div class="dialogHeader">${formatColorText(header)}</div><div class="dialogText"></div>
      <div class="buttons"><div class="clickBtn clickBtn1"><span class="dlgKey">ENTER</span><span>${formatColorText(btn1)}</span></div>
      ${btn2 ? `<div class="clickBtn clickBtn2"><span class="dlgKey">ESC</span><span>${formatColorText(btn2)}</span></div>` : ''}</div>`;
    document.body.appendChild(c);
    const content = c.querySelector('.dialogText');
    text = String(text == null ? '' : text).replace(/\r/g, '');
    if (type === 0 || type === 1 || type === 3) {
        content.innerHTML = text.trim() ? `<div class="dlgMsg">${formatColorText(text)}</div>` : '';
        if (type !== 0) {
            const inp = document.createElement('input'); inp.id = 'dialogInput'; inp.className = 'dialog_input';
            inp.type = type === 3 ? 'password' : 'text'; inp.autocomplete = 'off'; content.appendChild(inp);
            setTimeout(() => inp.focus(), 30);
        }
    } else {
        let lines = text.split('\n'); while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
        const box = document.createElement('div'); box.className = type === 2 ? 'dlgList' : 'dlgTbl'; content.appendChild(box);
        if (type === 5 && lines.length) {
            const h = lines.shift().split('\t').map(x => `<div>${formatColorText(x)}</div>`).join('');
            box.insertAdjacentHTML('beforeend', `<div class="tablist_headers dialogHeadRow">${h}</div>`);
        }
        lines.forEach((line, i) => {
            const inner = type === 2 ? formatColorText(line) : line.split('\t').map(x => `<div>${formatColorText(x)}</div>`).join('');
            box.insertAdjacentHTML('beforeend', `<div class="dialogItem${type === 2 ? '' : ' tablist_headers'}" data-value="${i}">${inner}</div>`);
        });
        currentDialog.maxListItem = Math.max(0, lines.length - 1);
        box.addEventListener('click', e => { const it = e.target.closest('.dialogItem'); if (!it || !currentDialog || currentDialog.id===4201) return; currentDialog.listItem = +it.dataset.value; updateList(); });
        box.addEventListener('dblclick', e => { const it = e.target.closest('.dialogItem'); if (!it || !currentDialog || currentDialog.id===4201) return; currentDialog.listItem = +it.dataset.value; currentDialog.response = 1; callDialogResponse(); });
        updateList();
    }
    c.querySelector('.clickBtn1').onclick = () => { readInput(); currentDialog.response = 1; callDialogResponse(); };
    const b2 = c.querySelector('.clickBtn2'); if (b2) b2.onclick = () => { currentDialog.response = 0; callDialogResponse(); };
    window.addEventListener('keydown', dialogKeyHandler);
    try { cef.set_focus(true); } catch (e) {}
}
cef.on('show_dialog', (id, type, header, text, b1, b2) => createDialog(id, type, header, text, b1, b2));
