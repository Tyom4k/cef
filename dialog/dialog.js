let currentDialog = null
let isDragging = false
let dragOffsetX = 0
let dragOffsetY = 0
let selectedListItem = -1
let inputText = ""
let currentDialogStyle = -1
let timerInterval = null
let dialogID = -1

const DIALOG_STYLE_MSGBOX = 0
const DIALOG_STYLE_INPUT = 1
const DIALOG_STYLE_LIST = 2
const DIALOG_STYLE_PASSWORD = 3
const DIALOG_STYLE_TABLIST = 4
const DIALOG_STYLE_TABLIST_HEADERS = 5
const DIALOG_STYLE_MSGBOX_PICTURE = 6
const DIALOG_STYLE_LIST_TEXT = 7
const DIALOG_STYLE_FRISK = 8

function showDialog(dialogid, style, title, text, button1, button2, middleButtonText = "", timerSeconds = 0, picture1Url = "", picture2Url = "") {
    if (currentDialog) {
        try {
            document.getElementById("dialog-container").removeChild(currentDialog)
        } catch (e) {
            console.log("Dialog was already removed")
        }
    }
    if (timerInterval) {
        clearInterval(timerInterval)
        timerInterval = null
    }
    selectedListItem = -1
    inputText = ""
    currentDialogStyle = style
    dialogID = dialogid

    const dialog = document.createElement("div")
    dialog.className = "dialog"
    dialog.setAttribute("tabindex", "0")

    if (style === DIALOG_STYLE_TABLIST || style === DIALOG_STYLE_TABLIST_HEADERS || style === DIALOG_STYLE_FRISK) {
        dialog.classList.add("dialog-wide")
    }

    if (timerSeconds > 0) {
        dialog.classList.add("timer-dialog")
    }

    const header = document.createElement("div")
    header.className = "dialog-header"

    const titleElement = document.createElement("div")
    titleElement.className = "dialog-title"
    titleElement.textContent = title
    header.appendChild(titleElement)

    header.onmousedown = (e) => {
        isDragging = true
        const rect = dialog.getBoundingClientRect()
        dragOffsetX = e.clientX - rect.left
        dragOffsetY = e.clientY - rect.top
    }

    document.onmousemove = (e) => {
        if (isDragging) {
            dialog.style.left = e.clientX - dragOffsetX + "px"
            dialog.style.top = e.clientY - dragOffsetY + "px"
        }
    }

    document.onmouseup = () => {
        isDragging = false
    }

    dialog.appendChild(header)

    const content = document.createElement("div")
    content.className = "dialog-content"
    dialog.appendChild(content)

    const processedText = processColorEmbedding(text)

    switch (style) {
        case DIALOG_STYLE_MSGBOX:
            createMsgBoxDialog(content, processedText)
            break
        case DIALOG_STYLE_INPUT:
            createInputDialog(content, processedText)
            break
        case DIALOG_STYLE_LIST:
            createListDialog(content, processedText)
            break
        case DIALOG_STYLE_PASSWORD:
            createPasswordDialog(content, processedText)
            break
        case DIALOG_STYLE_TABLIST:
            createTablistDialog(content, processedText, false)
            break
        case DIALOG_STYLE_TABLIST_HEADERS:
            createTablistDialog(content, processedText, true)
            break
        case DIALOG_STYLE_MSGBOX_PICTURE:
            createMsgBoxPictureDialog(content, processedText, picture1Url, picture2Url)
            break
        case DIALOG_STYLE_LIST_TEXT:
            createListTextDialog(content, processedText)
            break
        case DIALOG_STYLE_FRISK:
            createFriskDialog(content, processedText)
            break
    }

    const buttons = document.createElement("div")
    buttons.className = "dialog-buttons"

    if (button1 && button1.length > 0) {
        const btn1 = document.createElement("button")
        btn1.className = "dialog-button dialog-button-primary"
        let cleanText = button1.replace(/^ENTER\s*/i, "")
        btn1.innerHTML = `<span class="badge">ENTER</span> <span>${cleanText}</span>`

        if (timerSeconds > 0) {
            btn1.disabled = true
            let remainingTime = timerSeconds

            const updateButtonTimer = () => {
                if (remainingTime > 0) {
                    btn1.innerHTML = `<span class="badge">(${remainingTime.toFixed(1)}s)</span> <span>${cleanText}</span>`
                } else {
                    btn1.innerHTML = `<span class="badge">ENTER</span> <span>${cleanText}</span>`
                    btn1.disabled = false
                    if (timerInterval) {
                        clearInterval(timerInterval)
                        timerInterval = null
                    }
                }
            }

            updateButtonTimer()
            timerInterval = setInterval(() => {
                remainingTime -= 0.1
                if (remainingTime <= 0) remainingTime = 0
                updateButtonTimer()
            }, 100)
        }

        btn1.onclick = () => {
            if (!btn1.disabled) closeDialog(1)
        }
        buttons.appendChild(btn1)
    }

    if (middleButtonText && middleButtonText.length > 0) {
        const midBtn = document.createElement("button")
        midBtn.className = "dialog-button dialog-button-middle"
        let cleanText = middleButtonText.replace(/^SPACE\s*/i, "")
        midBtn.innerHTML = `<span class="badge">SPACE</span> <span>${cleanText}</span>`
        midBtn.onclick = () => closeDialog(2)
        buttons.appendChild(midBtn)
    }

    if (button2 && button2.length > 0) {
        const btn2 = document.createElement("button")
        btn2.className = "dialog-button dialog-button-secondary"
        let cleanText = button2.replace(/^ESC\s*/i, "")
        btn2.innerHTML = `<span class="badge">ESC</span> <span>${cleanText}</span>`
        btn2.onclick = () => closeDialog(0)
        buttons.appendChild(btn2)
    }

    dialog.appendChild(buttons)

    document.getElementById("dialog-container").appendChild(dialog)
    currentDialog = dialog

    const input = dialog.querySelector(".dialog-input")
    if (input) {
        input.focus()
    } else {
        dialog.focus()
    }

    dialog.addEventListener("keydown", handleKeyboardNavigation)
}

function handleKeyboardNavigation(e) {
    if (!currentDialog) return

    switch (e.key) {
        case "ArrowUp":
            e.preventDefault()
            navigateUp()
            break
        case "ArrowDown":
            e.preventDefault()
            navigateDown()
            break
        case "Enter":
            e.preventDefault()
            const primaryButton = currentDialog.querySelector(".dialog-button-primary")
            if (primaryButton && !primaryButton.disabled) {
                primaryButton.click()
            }
            break
        case "Escape":
            e.preventDefault()
            const secondaryButton = currentDialog.querySelector(".dialog-button-secondary")
            if (secondaryButton) {
                secondaryButton.click()
            }
            break
    }
}

function navigateUp() {
    switch (currentDialogStyle) {
        case DIALOG_STYLE_LIST:
        case DIALOG_STYLE_LIST_TEXT:
            navigateListUp(".dialog-list-item")
            break
        case DIALOG_STYLE_TABLIST:
        case DIALOG_STYLE_TABLIST_HEADERS:
            navigateListUp(".dialog-tablist .row:not(.header)")
            break
        case DIALOG_STYLE_FRISK:
            navigateListUp(".dialog-tablist .selectable-row")
            break
    }
}

function navigateDown() {
    switch (currentDialogStyle) {
        case DIALOG_STYLE_LIST:
        case DIALOG_STYLE_LIST_TEXT:
            navigateListDown(".dialog-list-item")
            break
        case DIALOG_STYLE_TABLIST:
        case DIALOG_STYLE_TABLIST_HEADERS:
            navigateListDown(".dialog-tablist .row:not(.header)")
            break
        case DIALOG_STYLE_FRISK:
            navigateListDown(".dialog-tablist .selectable-row")
            break
    }
}

function navigateListUp(selector) {
    if (!currentDialog) return
    const items = currentDialog.querySelectorAll(selector)
    if (items.length === 0) return

    let selectedIndex = -1
    for (let i = 0; i < items.length; i++) {
        if (items[i].classList.contains("selected")) {
            selectedIndex = i
            break
        }
    }

    if (selectedIndex > 0) {
        items[selectedIndex].classList.remove("selected")
        selectedIndex--
        items[selectedIndex].classList.add("selected")
        selectedListItem = selectedIndex
        inputText = items[selectedIndex].textContent
        items[selectedIndex].scrollIntoView({ block: "nearest" })
    }
}

function navigateListDown(selector) {
    if (!currentDialog) return
    const items = currentDialog.querySelectorAll(selector)
    if (items.length === 0) return

    let selectedIndex = -1
    for (let i = 0; i < items.length; i++) {
        if (items[i].classList.contains("selected")) {
            selectedIndex = i
            break
        }
    }

    if (selectedIndex < items.length - 1) {
        if (selectedIndex !== -1) items[selectedIndex].classList.remove("selected")
        selectedIndex++
        items[selectedIndex].classList.add("selected")
        selectedListItem = selectedIndex
        inputText = items[selectedIndex].textContent
        items[selectedIndex].scrollIntoView({ block: "nearest" })
    }
}

function createMsgBoxDialog(container, text) {
    const textElement = document.createElement("div")
    textElement.className = "dialog-text"
    textElement.innerHTML = text
    container.appendChild(textElement)
}

function createInputDialog(container, text) {
    const textElement = document.createElement("div")
    textElement.className = "dialog-text"
    textElement.innerHTML = text

    const input = document.createElement("input")
    input.className = "dialog-input"
    input.type = "text"
    input.placeholder = "Нажмите для ввода"
    input.oninput = (e) => {
        inputText = e.target.value
    }

    container.appendChild(textElement)
    container.appendChild(input)
    input.focus()
}

function createListDialog(container, text) {
    const lines = text.split("\n")
    if (lines.length === 0) return

    const list = document.createElement("div")
    list.className = "dialog-list"
    container.appendChild(list)

    const items = lines.map((line, i) => {
        const item = document.createElement("div")
        item.className = "dialog-list-item"
        item.dataset.index = i

        const parts = line.split("\t")
        if (parts.length > 1) {
            item.innerHTML = `
                <span class="item-title">${processColorEmbedding(parts[0])}</span>
                <span class="item-value">${processColorEmbedding(parts[1])}</span>
            `
        } else {
            item.innerHTML = `<span class="item-title">${processColorEmbedding(line)}</span>`
        }

        item.addEventListener("click", () => select(i))
        item.addEventListener("dblclick", () => {
            select(i)
            closeDialog(1)
        })

        list.appendChild(item)
        return item
    })

    function select(index) {
        items.forEach((itm, i) => {
            itm.classList.toggle("selected", i === index)
        })
        selectedListItem = index
        inputText = items[index].textContent
    }

    select(0)
}

function createPasswordDialog(container, text) {
    const textElement = document.createElement("div")
    textElement.className = "dialog-text"
    textElement.innerHTML = text

    const input = document.createElement("input")
    input.className = "dialog-input dialog-password"
    input.type = "password"
    input.placeholder = "Нажмите для ввода"
    input.oninput = (e) => {
        inputText = e.target.value
    }

    container.appendChild(textElement)
    container.appendChild(input)
}

function createTablistDialog(container, text, hasHeaders) {
    const lines = text.split("\n")
    const wrapper = document.createElement("div")
    wrapper.className = "dialog-tablist"
    container.appendChild(wrapper)

    let startIndex = 0
    if (hasHeaders && lines.length > 1) {
        const headerRow = document.createElement("div")
        headerRow.className = "row header"
        lines[0].split("\t").forEach((header) => {
            const cell = document.createElement("div")
            cell.className = "cell"
            cell.innerHTML = processColorEmbedding(header)
            headerRow.appendChild(cell)
        })
        wrapper.appendChild(headerRow)
        startIndex = 1
    }

    const rows = lines.slice(startIndex).map((line, i) => {
        const row = document.createElement("div")
        row.className = "row"
        row.dataset.index = i

        row.innerHTML = line
            .split("\t")
            .map((c) => `<div class="cell">${processColorEmbedding(c)}</div>`)
            .join("")

        row.addEventListener("click", () => select(i))
        row.addEventListener("dblclick", () => {
            select(i)
            closeDialog(1)
        })

        wrapper.appendChild(row)
        return row
    })

    function select(index) {
        rows.forEach((r, i) => {
            r.classList.toggle("selected", i === index)
        })
        selectedListItem = index
        inputText = rows[index] ? rows[index].textContent : ""
    }

    if (rows.length > 0) select(0)
}

function createFriskDialog(container, text) {
    const lines = text.split("\n")
    if (lines.length === 0) return

    const wrapper = document.createElement("div")
    wrapper.className = "dialog-tablist"
    container.appendChild(wrapper)

    let startIndex = 0
    if (lines[0] && lines[0].includes("\t")) {
        const headerRow = document.createElement("div")
        headerRow.className = "row header"
        lines[0].split("\t").forEach((header) => {
            const cell = document.createElement("div")
            cell.className = "cell"
            cell.innerHTML = processColorEmbedding(header)
            headerRow.appendChild(cell)
        })
        wrapper.appendChild(headerRow)
        startIndex = 1
    }

    const selectableRows = []

    lines.slice(startIndex).forEach((line) => {
        if (!line.trim()) return

        if (line.includes("\t")) {
            const row = document.createElement("div")
            row.className = "row selectable-row"
            row.innerHTML = line
                .split("\t")
                .map((c) => `<div class="cell">${processColorEmbedding(c)}</div>`)
                .join("")

            const itemIndex = selectableRows.length
            row.addEventListener("click", () => select(itemIndex))
            row.addEventListener("dblclick", () => {
                select(itemIndex)
                closeDialog(1)
            })

            wrapper.appendChild(row)
            selectableRows.push(row)
        } else {
            const catTitle = document.createElement("div")
            catTitle.className = "dialog-category-title"
            catTitle.innerHTML = processColorEmbedding(line)
            wrapper.appendChild(catTitle)
        }
    })

    function select(index) {
        if (selectableRows.length === 0) return
        selectableRows.forEach((r, i) => {
            r.classList.toggle("selected", i === index)
        })
        selectedListItem = index
        inputText = selectableRows[index] ? selectableRows[index].textContent : ""
    }

    if (selectableRows.length > 0) select(0)
}

function createMsgBoxPictureDialog(container, text, picture1Url, picture2Url) {
    const textElement = document.createElement("div")
    textElement.className = "dialog-text"
    textElement.innerHTML = text
    container.appendChild(textElement)

    const picturesContainer = document.createElement("div")
    picturesContainer.className = "dialog-pictures"

    const imageUrls = [
        "./images/dialog-insertions/" + picture1Url,
        "./images/dialog-insertions/" + picture2Url
    ].filter(url => !url.endsWith("undefined") && !url.endsWith("null"))

    for (const url of imageUrls) {
        const image = document.createElement("img")
        image.src = url
        image.alt = "Dialog Image"
        picturesContainer.appendChild(image)
    }

    container.appendChild(picturesContainer)
}

function createListTextDialog(container, text) {
    const lines = text.split("\n")
    if (lines.length === 0) return

    const instructionDiv = document.createElement("div")
    instructionDiv.className = "dialog-list-text"
    const firstLineProcessed = lines[0].replace(/\t/g, "<br>")
    instructionDiv.innerHTML = processColorEmbedding(firstLineProcessed)
    container.appendChild(instructionDiv)

    const remainingLines = lines.slice(1)
    if (remainingLines.length === 0) return

    const list = document.createElement("div")
    list.className = "dialog-list"
    container.appendChild(list)

    const items = remainingLines.map((line, i) => {
        const item = document.createElement("div")
        item.className = "dialog-list-item"
        item.dataset.index = i

        const parts = line.split("\t")
        if (parts.length > 1) {
            item.innerHTML = `
                <span class="item-title">${processColorEmbedding(parts[0])}</span>
                <span class="item-value">${processColorEmbedding(parts[1])}</span>
            `
        } else {
            item.innerHTML = `<span class="item-title">${processColorEmbedding(line)}</span>`
        }

        item.addEventListener("click", () => select(i))
        item.addEventListener("dblclick", () => {
            select(i)
            closeDialog(1)
        })

        list.appendChild(item)
        return item
    })

    function select(index) {
        items.forEach((itm, i) => {
            itm.classList.toggle("selected", i === index)
        })
        selectedListItem = index
        inputText = items[index] ? items[index].textContent : ""
    }

    select(0)
}

function processColorEmbedding(text) {
    if (!text) return ""
    let processedText = text
    processedText = processedText.replace(/\{([0-9A-Fa-f]{6})\}/g, (match, color) => {
        return `<span style="color: #${color};">`
    })

    let openSpans = (processedText.match(/<span style="color:/g) || []).length
    for (let i = 0; i < openSpans; i++) {
        processedText += '</span>'
    }

    processedText = processedText.replace(/\\n/g, "<br>")
    processedText = processedText.replace(/\\t/g, "&nbsp;&nbsp;&nbsp;&nbsp;")
    return processedText
}

function closeDialog(response) {
    if (currentDialog) {
        const input = currentDialog.querySelector(".dialog-input")
        if (input) {
            inputText = input.value
        }

        if (timerInterval) {
            clearInterval(timerInterval)
            timerInterval = null
        }

        try {
            document.getElementById("dialog-container").removeChild(currentDialog)
        } catch (e) {
            console.log("Dialog was already removed")
        }

        currentDialog = null

        if (window.cef) {
            cef.emit("game:CallbackDialogResponse", dialogID, response, selectedListItem, inputText)
            cef.set_focus(false)
        }
    }
}

if (window.cef) {
    cef.on("game:showDialog", (dialogid, style, title, text, button1, button2, middleButtonText = "", timerSeconds = 0, picture1Url = "", picture2Url = "") => {
        cef.set_focus(true)
        showDialog(dialogid, style, title, text, button1, button2, middleButtonText, timerSeconds, picture1Url, picture2Url)
    })
}