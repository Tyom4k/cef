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

  function showDialog(dialogid, style, title, text, button1, button2, middleButtonText = "", timerSeconds = 0, picture1Url = "", picture2Url = "", picture3Url = "") {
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
      dialog.style.transform = "translate(-50%, -50%)"
      dialog.style.transformOrigin = "center"

      if (timerSeconds > 0) {
          dialog.classList.add("timer-dialog")
      }
      dialog.setAttribute("tabindex", "0")

      const header = document.createElement("div")
      header.className = "dialog-header"

      const titleElement = document.createElement("div")
      titleElement.className = "dialog-title"
      titleElement.textContent = title

      header.appendChild(titleElement)

      let dialogScale = 1.5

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
              dialog.style.transform = `scale(${dialogScale})`
              dialog.style.transformOrigin = "top left"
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
              createMsgBoxPictureDialog(content, processedText, picture1Url, picture2Url, picture3Url)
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

      let button1Element = null
      if (button1 && button1.length > 0) {
          button1Element = document.createElement("button")
          button1Element.className = "dialog-button dialog-button-primary"

          if (timerSeconds > 0) {
              button1Element.disabled = true
              let remainingTime = timerSeconds

              const updateButtonText = () => {
                  if (remainingTime > 0) {
                      button1Element.innerHTML = `<span class="timer-text">(${remainingTime.toFixed(1)}s)</span>`
                  } else {
                      button1Element.innerHTML = button1
                      button1Element.disabled = false
                      button1Element.classList.add("timer-active")
                      if (timerInterval) {
                          clearInterval(timerInterval)
                          timerInterval = null
                      }
                  }
              }

              updateButtonText()

              timerInterval = setInterval(() => {
                  remainingTime -= 0.1
                  if (remainingTime <= 0) remainingTime = 0
                  updateButtonText()
              }, 100)
          } else {
              button1Element.textContent = button1
          }

          button1Element.onclick = () => {
              if (!button1Element.disabled) {
                  closeDialog(1)
              }
          }
      }

      let button2Element = null
      if (button2 && button2.length > 0) {
          button2Element = document.createElement("button")
          button2Element.className = "dialog-button dialog-button-secondary"
          button2Element.textContent = button2
          button2Element.onclick = () => closeDialog(0)
      }

      let middleButtonElement = null
      if (middleButtonText && middleButtonText.length > 0) {
          middleButtonElement = document.createElement("button")
          middleButtonElement.className = "dialog-button dialog-button-middle"
          middleButtonElement.textContent = middleButtonText
          middleButtonElement.onclick = () => closeDialog(2)
      }

      if (button1Element) buttons.appendChild(button1Element)
      if (middleButtonElement) buttons.appendChild(middleButtonElement)
      if (button2Element) buttons.appendChild(button2Element)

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
        navigateListUp(".dialog-tablist tr")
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
        navigateListDown(".dialog-tablist tr")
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
      if (selectedIndex !== -1) {
        items[selectedIndex].classList.remove("selected")
      }

      selectedIndex--
      items[selectedIndex].classList.add("selected")
      selectedListItem = selectedIndex

      if (selector === ".dialog-list-item") {
        inputText = items[selectedIndex].textContent
      } else if (selector === ".dialog-tablist tr" || selector.includes(".selectable-row")) {
        inputText = items[selectedIndex].children[0] ? items[selectedIndex].children[0].textContent : items[selectedIndex].textContent
      }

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
      if (selectedIndex !== -1) {
        items[selectedIndex].classList.remove("selected")
      } else {
        selectedIndex = -1
      }

      selectedIndex++
      items[selectedIndex].classList.add("selected")
      selectedListItem = selectedIndex

      if (selector === ".dialog-list-item") {
        inputText = items[selectedIndex].textContent
      } else if (selector === ".dialog-tablist tr" || selector.includes(".selectable-row")) {
        inputText = items[selectedIndex].children[0] ? items[selectedIndex].children[0].textContent : items[selectedIndex].textContent
      }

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
    const lines = text.split("\n");
    if (lines.length === 0) return;

    const list = document.createElement("div");
    list.className = "dialog-list";
    container.appendChild(list);

    const dialogContent = container.closest(".dialog-content");
    if (dialogContent) {
      dialogContent.style.paddingBottom = "0";
    }

    const items = lines.map((line, i) => {
      const item = document.createElement("div");
      item.className = "dialog-list-item";
      item.dataset.index = i;
      item.innerHTML = processColorEmbedding(line);
      item.dataset.originalHTML = item.innerHTML;
      item.addEventListener("click", () => select(i));
      item.addEventListener("dblclick", () => {
        select(i);
        closeDialog(1);
      });
      list.appendChild(item);
      return item;
    });

    function select(index) {
      items.forEach((itm, i) => {
        if (itm.innerHTML !== itm.dataset.originalHTML) {
          itm.innerHTML = itm.dataset.originalHTML;
        }
        itm.classList.toggle("selected", i === index);
        if (i === index) {
          itm.querySelectorAll("span").forEach((s) => (s.style.color = "#000"));
          
          const listRect = list.getBoundingClientRect();
          const itemRect = itm.getBoundingClientRect();
          
          if (itemRect.top < listRect.top) {
            list.scrollTop -= (listRect.top - itemRect.top);
          } else if (itemRect.bottom > listRect.bottom) {
            list.scrollTop += (itemRect.bottom - listRect.bottom);
          }
        }
      });

      selectedListItem = index;
      inputText = items[index].textContent;
    }

    select(0);

    const dialogEl = container.closest(".dialog") || document;
    dialogEl.addEventListener(
      "keydown",
      (e) => {
        if (["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) {
          e.preventDefault();
          e.stopPropagation();
          if (e.stopImmediatePropagation) e.stopImmediatePropagation();

          const max = items.length - 1;
          let idx = typeof selectedListItem === "number" ? selectedListItem : 0;

          switch (e.key) {
            case "ArrowDown": idx = Math.min(max, idx + 1); break;
            case "ArrowUp": idx = Math.max(0, idx - 1); break;
            case "Home": idx = 0; break;
            case "End": idx = max; break;
          }
          select(idx);
        } else if (e.key === "Enter") {
          e.preventDefault();
          e.stopPropagation();
          if (typeof closeDialog === "function") closeDialog(1);
        }
      },
      { capture: true }
    );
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
    const lines = text.split("\n");
    const wrapper = document.createElement("div");
    wrapper.className = "dialog-tablist";
    container.appendChild(wrapper);

    const dialogContent = container.closest(".dialog-content");
    if (dialogContent) dialogContent.style.paddingBottom = "0";

    let startIndex = 0;
    if (hasHeaders && lines.length > 1) {
      const headerRow = document.createElement("div");
      headerRow.className = "row header";
      lines[0].split("\t").forEach((header) => {
        const cell = document.createElement("div");
        cell.className = "cell";
        cell.innerHTML = processColorEmbedding(header);
        headerRow.appendChild(cell);
      });
      wrapper.appendChild(headerRow);
      startIndex = 1;
    }

    const rows = lines.slice(startIndex).map((line, i) => {
      const row = document.createElement("div");
      row.className = "row";
      row.dataset.index = i;
      row.innerHTML = line
        .split("\t")
        .map((c) => `<div class="cell">${processColorEmbedding(c)}</div>`)
        .join("");
      row.dataset.originalHTML = row.innerHTML;
      row.addEventListener("click", () => select(i));
      row.addEventListener("dblclick", () => {
        select(i);
        closeDialog(1);
      });
      wrapper.appendChild(row);
      return row;
    });

    function select(index) {
      rows.forEach((r, i) => {
        if (r.innerHTML !== r.dataset.originalHTML) r.innerHTML = r.dataset.originalHTML;
        r.classList.toggle("selected", i === index);
        if (i === index) {
          r.querySelectorAll("span, .cell").forEach((s) => (s.style.color = "#000"));

          const wrapperRect = wrapper.getBoundingClientRect();
          const rowRect = r.getBoundingClientRect();
          if (rowRect.top < wrapperRect.top) wrapper.scrollTop -= (wrapperRect.top - rowRect.top);
          else if (rowRect.bottom > wrapperRect.bottom) wrapper.scrollTop += (rowRect.bottom - wrapperRect.bottom);
        }
      });
      selectedListItem = index;
      inputText = rows[index].textContent;
    }

    select(0);

    const dialogEl = container.closest(".dialog") || document;
    dialogEl.addEventListener(
      "keydown",
      (e) => {
        if (["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) {
          e.preventDefault();
          e.stopPropagation();
          if (e.stopImmediatePropagation) e.stopImmediatePropagation();
          let idx = typeof selectedListItem === "number" ? selectedListItem : 0;
          const max = rows.length - 1;
          switch (e.key) {
            case "ArrowDown": idx = Math.min(max, idx + 1); break;
            case "ArrowUp": idx = Math.max(0, idx - 1); break;
            case "Home": idx = 0; break;
            case "End": idx = max; break;
          }
          select(idx);
        } else if (e.key === "Enter") {
          e.preventDefault();
          e.stopPropagation();
          if (typeof closeDialog === "function") closeDialog(1);
        }
      },
      { capture: true }
    );
  }

  function createFriskDialog(container, text) {
    const lines = text.split("\n");
    if (lines.length === 0) return;

    const wrapper = document.createElement("div");
    wrapper.className = "dialog-tablist";
    container.appendChild(wrapper);

    const dialogContent = container.closest(".dialog-content");
    if (dialogContent) dialogContent.style.paddingBottom = "0";

    let startIndex = 0;

    if (lines[0].includes("\t")) {
      const headerRow = document.createElement("div");
      headerRow.className = "row header";
      lines[0].split("\t").forEach((header) => {
        const cell = document.createElement("div");
        cell.className = "cell";
        cell.innerHTML = processColorEmbedding(header);
        headerRow.appendChild(cell);
      });
      wrapper.appendChild(headerRow);
      startIndex = 1;
    }

    const selectableRows = [];

    lines.slice(startIndex).forEach((line) => {
      if (!line.trim()) return;

      if (line.includes("\t")) {
        const row = document.createElement("div");
        row.className = "row selectable-row";
        row.innerHTML = line
          .split("\t")
          .map((c) => `<div class="cell">${processColorEmbedding(c)}</div>`)
          .join("");
        row.dataset.originalHTML = row.innerHTML;

        const itemIndex = selectableRows.length;
        row.addEventListener("click", () => select(itemIndex));
        row.addEventListener("dblclick", () => {
          select(itemIndex);
          closeDialog(1);
        });
        wrapper.appendChild(row);
        selectableRows.push(row);
      } else {
        const catTitle = document.createElement("div");
        catTitle.className = "dialog-category-title";
        catTitle.innerHTML = processColorEmbedding(line);
        wrapper.appendChild(catTitle);
      }
    });

    function select(index) {
      if (selectableRows.length === 0) return;

      selectableRows.forEach((r, i) => {
        if (r.innerHTML !== r.dataset.originalHTML) r.innerHTML = r.dataset.originalHTML;
        const isSelected = i === index;
        r.classList.toggle("selected", isSelected);
        
        if (isSelected) {
          r.querySelectorAll("span, .cell").forEach((s) => (s.style.color = "#000"));

          const wrapperRect = wrapper.getBoundingClientRect();
          const rowRect = r.getBoundingClientRect();
          if (rowRect.top < wrapperRect.top) {
            wrapper.scrollTop -= (wrapperRect.top - rowRect.top);
          } else if (rowRect.bottom > wrapperRect.bottom) {
            wrapper.scrollTop += (rowRect.bottom - wrapperRect.bottom);
          }
        }
      });

      selectedListItem = index;
      inputText = selectableRows[index] ? selectableRows[index].textContent : "";
    }

    if (selectableRows.length > 0) {
      select(0);
    }

    const dialogEl = container.closest(".dialog") || document;

    const handleKeyDown = (e) => {
      if (selectableRows.length === 0) return;

      if (["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) {
        e.preventDefault();
        e.stopPropagation();
        if (e.stopImmediatePropagation) e.stopImmediatePropagation();

        let idx = typeof selectedListItem === "number" ? selectedListItem : 0;
        const max = selectableRows.length - 1;

        switch (e.key) {
          case "ArrowDown": idx = Math.min(max, idx + 1); break;
          case "ArrowUp": idx = Math.max(0, idx - 1); break;
          case "Home": idx = 0; break;
          case "End": idx = max; break;
        }
        select(idx);
      } else if (e.key === "Enter") {
        e.preventDefault();
        e.stopPropagation();
        if (typeof closeDialog === "function") {
          dialogEl.removeEventListener("keydown", handleKeyDown, { capture: true });
          closeDialog(1);
        }
      }
    };

    dialogEl.addEventListener("keydown", handleKeyDown, { capture: true });
  }

  function createMsgBoxPictureDialog(container, text, picture1Url, picture2Url, picture3Url) {
    const textElement = document.createElement("div")
    textElement.className = "dialog-text"
    textElement.innerHTML = text
    container.appendChild(textElement)

    const picturesContainer = document.createElement("div")
    picturesContainer.className = "dialog-pictures"

    const imageUrls = [
      "./images/dialog-insertions/" + picture1Url,
      "./images/dialog-insertions/" + picture2Url,
      "./images/dialog-insertions/" + picture3Url
    ]

    for (const url of imageUrls) {
      const image = document.createElement("img")
      image.src = url
      image.alt = "Dialog Image"
      picturesContainer.appendChild(image)
    }

    container.appendChild(picturesContainer)
  }

  function createListTextDialog(container, text) {
    const lines = text.split("\n");
    if (lines.length === 0) return;

    const instructionDiv = document.createElement("div");
    instructionDiv.className = "dialog-list-text";
    const firstLineProcessed = lines[0].replace(/\t/g, "<br>");
    instructionDiv.innerHTML = processColorEmbedding(firstLineProcessed);
    container.appendChild(instructionDiv);

    const remainingLines = lines.slice(1);
    if (remainingLines.length === 0) return;

    const list = document.createElement("div");
    list.className = "dialog-list";
    container.appendChild(list);

    const dialogContent = container.closest(".dialog-content");
    if (dialogContent) {
      dialogContent.style.paddingBottom = "0";
    }

    const makeItemHTML = (line) =>
      line
        .split("\t")
        .map((cellText) => `<span class="cell">${processColorEmbedding(cellText)}</span>`)
        .join("");

    const items = remainingLines.map((line, i) => {
      const item = document.createElement("div");
      item.className = "dialog-list-item";
      item.dataset.index = i;
      item.innerHTML = makeItemHTML(line);
      item.dataset.originalHTML = item.innerHTML;
      item.addEventListener("click", () => select(i));
      item.addEventListener("dblclick", () => {
        select(i);
        closeDialog(1);
      });
      list.appendChild(item);
      return item;
    });

    function select(index) {
      items.forEach((itm, i) => {
        if (itm.innerHTML !== itm.dataset.originalHTML) {
          itm.innerHTML = itm.dataset.originalHTML;
        }
        itm.classList.toggle("selected", i === index);
        if (i === index) {
          itm.querySelectorAll("span").forEach((s) => (s.style.color = "#000"));
          
          const listRect = list.getBoundingClientRect();
          const itemRect = itm.getBoundingClientRect();
          
          if (itemRect.top < listRect.top) {
            list.scrollTop -= (listRect.top - itemRect.top);
          } else if (itemRect.bottom > listRect.bottom) {
            list.scrollTop += (itemRect.bottom - listRect.bottom);
          }
        }
      });

      selectedListItem = index;
      inputText = items[index].textContent;
    }

    select(0);

    const dialogEl = container.closest(".dialog") || document;
    const keyHandler = (e) => {
      if (["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) {
        e.preventDefault();
        e.stopPropagation();
        if (e.stopImmediatePropagation) e.stopImmediatePropagation();

        const max = items.length - 1;
        let idx = typeof selectedListItem === "number" ? selectedListItem : 0;

        switch (e.key) {
          case "ArrowDown": idx = Math.min(max, idx + 1); break;
          case "ArrowUp": idx = Math.max(0, idx - 1); break;
          case "Home": idx = 0; break;
          case "End": idx = max; break;
        }
        select(idx);
      } else if (e.key === "Enter") {
        e.preventDefault();
        e.stopPropagation();
        if (typeof closeDialog === "function") closeDialog(1);
      }
    };
    dialogEl.addEventListener("keydown", keyHandler, { capture: true });
  }

  function processColorEmbedding(text) {
    let processedText = text;

    processedText = processedText.replace(/\{([0-9A-Fa-f]{6})\}/g, (match, color) => {
      return `<span style="color: #${color}; font-family: 'Proxima Nova Bold', 'Gotham-Medium', sans-serif; font-size: inherit; font-weight: inherit;">`;
    });

    let openSpans = 0;
    processedText = processedText.replace(/<span style="color: #[0-9A-Fa-f]{6}.*?">/g, (match) => {
      openSpans++;
      return match;
    });

    for (let i = 0; i < openSpans; i++) {
      processedText += '</span>';
    }

    processedText = processedText.replace(/\\n/g, "<br>");
    processedText = processedText.replace(/\\t/g, "&nbsp;&nbsp;&nbsp;&nbsp;");

    return processedText;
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

      console.log("Dialog Response:", {
        dialogid: dialogID,
        response: response,
        listitem: selectedListItem,
        inputtext: inputText,
      })

      cef.emit("game:CallbackDialogResponse", dialogID, response, selectedListItem, inputText)
      cef.set_focus(false)
    }
  }
  cef.on("game:showDialog", (dialogid, style, title, text, button1, button2, middleButtonText = "", timerSeconds = 0, picture1Url = "", picture2Url = "", picture3Url = "") => {
      cef.set_focus(true);
      showDialog(dialogid, style, title, text, button1, button2, middleButtonText, timerSeconds, picture1Url, picture2Url, picture3Url)
  })