let termSelect = document.getElementById("termSelect");
let timetable = document.getElementById("timetable");
let subjectsBox = document.getElementById("subjects");
let addSubject = document.getElementById("addSubject");
let dueList = document.getElementById("dueList");

let emptyTable = timetable.innerHTML;

// Timetable

let currentColor = "#f9ea7c";
let swatches = document.querySelectorAll(".swatch");
let customColor = document.getElementById("customColor");

for (let i = 0; i < swatches.length; i++) {
    swatches[i].onclick = function() {
        currentColor = this.dataset.color;

        for (let j = 0; j < swatches.length; j++) {
            swatches[j].classList.remove("selected");
        }
        this.classList.add("selected");
    };
}

customColor.oninput = function() {
    currentColor = customColor.value;

    for (let j = 0; j < swatches.length; j++) {
        swatches[j].classList.remove("selected");
    }
};

function loadTable() {
    let saved = localStorage.getItem("table_" + termSelect.value);

    if (saved != null) {
        timetable.innerHTML = saved;
    } else {
        timetable.innerHTML = emptyTable;
    }
}

function editCell(cell) {
    let name = prompt("Enter schedule name (empty = clear):", cell.textContent);

    if (name == null) {
        return;
    }

    cell.textContent = name;

    if (name == "") {
        cell.className = "";
        cell.style.backgroundColor = "";
    } else {
        cell.className = "filled";
        cell.style.backgroundColor = currentColor;
    }

    localStorage.setItem("table_" + termSelect.value, timetable.innerHTML);
}

// To-do list

function saveSubjects() {
    localStorage.setItem("subjects", subjectsBox.innerHTML);
    updateDue();
}

function addTask(button) {
    let box = button.parentNode;
    let subjectName = box.querySelector(".subj-name").textContent;

    let text = prompt("Enter your task:");

    if (text == null || text == "") {
        return;
    }

    let due = prompt("Enter due date (YYYY-MM-DD), or leave empty:");

    if (due == null) {
        due = "";
    }

    let item = document.createElement("li");
    item.dataset.subject = subjectName;
    item.dataset.text = text;
    item.dataset.due = due;

    item.innerHTML = "<input type='checkbox' onclick='checkTask(this)'> <span></span> " +
        "<button type='button' onclick='removeTask(this)'>x</button>";

    item.querySelector("span").textContent = text + " " + due;

    box.querySelector("ul").appendChild(item);
    saveSubjects();
}

function checkTask(box) {
    let item = box.parentNode;

    if (box.checked) {
        box.setAttribute("checked", "checked");
        item.style.textDecoration = "line-through";
    } else {
        box.removeAttribute("checked");
        item.style.textDecoration = "none";
    }

    saveSubjects();
}

function removeTask(button) {
    button.parentNode.remove();
    saveSubjects();
}

function removeSubject(button) {
    if (confirm("Delete this subject?")) {
        button.parentNode.parentNode.remove();
        saveSubjects();
    }
}

function paintBar(bar) {
    bar.style.background = currentColor;
    saveSubjects();
}


addSubject.onclick = function() {
    let name = prompt("Enter subject name:");

    if (name == null || name == "") {
        return;
    }

    let div = document.createElement("div");
    div.className = "subj";

    div.innerHTML =
        "<div class='subj-row'>" +
        "<span class='bar' style='background:#aaf5e1' onclick='paintBar(this)'></span>" +
        "<span class='subj-name'></span>" +
        "<button type='button' class='arrow' onclick='removeSubject(this)'>x</button>" +
        "</div>" +
        "<ul class='items'></ul>" +
        "<button type='button' class='add-item' onclick='addTask(this)'>+ Click here to add</button>";

    div.querySelector(".subj-name").textContent = name;

    subjectsBox.appendChild(div);
    saveSubjects();
};

// Due soon (made again from the to-do list every time)

function updateDue() {
    dueList.innerHTML = "";

    let items = document.querySelectorAll("#subjects li");
    let dueItems = [];

    for (let i = 0; i < items.length; i++) {
        let box = items[i].querySelector("input");

        if (items[i].dataset.due != "" && !box.checked) {
            dueItems.push(items[i]);
        }
    }

    dueItems.sort(function(a, b) {
        return a.dataset.due.localeCompare(b.dataset.due);
    });

    if (dueItems.length == 0) {
        dueList.textContent = "Nothing due.";
    }

    for (let i = 0; i < dueItems.length; i++) {
        let line = document.createElement("div");
        line.className = "due-item";
        line.textContent = dueItems[i].dataset.subject + " - " +
            dueItems[i].dataset.text + " (" + dueItems[i].dataset.due + ")";
        dueList.appendChild(line);
    }
}

// Start

let savedSubjects = localStorage.getItem("subjects");

if (savedSubjects != null) {
    subjectsBox.innerHTML = savedSubjects;
}

termSelect.value = "fall";
loadTable();
updateDue();