// SOCIETY MANAGEMENT SYSTEM

const modules = [
    {name:"Residents", icon:"👥", desc:"Manage all society residents", fields:["Resident Name","Mobile Number","Email","Flat Number"]},
    {name:"Registration", icon:"📝", desc:"Register new society members", fields:["Resident Name","Mobile Number","Email","Flat Number"]},
    {name:"Flats", icon:"🏢", desc:"Manage flat information", fields:["Flat Number","Owner Name","Floor","Status"]},
    {name:"Maintenance", icon:"💰", desc:"Manage monthly maintenance", fields:["Flat Number","Amount","Month","Payment Status"]},
    {name:"Complaints", icon:"🛠️", desc:"Manage resident complaints", fields:["Resident Name","Flat Number","Complaint","Status"]},
    {name:"Notices", icon:"📢", desc:"Publish society notices", fields:["Notice Title","Description","Date"]},
    {name:"Visitors", icon:"🚶", desc:"Manage visitor entries", fields:["Visitor Name","Mobile Number","Flat Number","Visit Purpose"]},
    {name:"Payments", icon:"💳", desc:"Manage society payments", fields:["Resident Name","Amount","Payment Date","Payment Method"]},
    {name:"Reports", icon:"📊", desc:"View society records", fields:[]},
    {name:"Settings", icon:"⚙️", desc:"Society application settings", fields:[]}
];

let currentModule = "";
let currentUser = null;

// SAFE TEXT DISPLAY
function safeText(value) {
    return String(value ?? "");
}

// FLASH SCREEN
function showLogin() {
    hideAllScreens();
    document.getElementById("loginScreen").classList.remove("hidden");
}

function hideAllScreens() {
    ["splashScreen","loginScreen","registerScreen","dashboardScreen"]
    .forEach(id => document.getElementById(id).classList.add("hidden"));
}

function showRegister() {
    document.getElementById("loginScreen").classList.add("hidden");
    document.getElementById("registerScreen").classList.remove("hidden");
}

function loginScreen() {
    showLogin();
}

// USER DATABASE
function getUsers() {
    return JSON.parse(localStorage.getItem("societyUsers") || "[]");
}

// REGISTRATION
function register() {
    const name = document.getElementById("regName").value.trim();
    const email = document.getElementById("regEmail").value.trim().toLowerCase();
    const mobile = document.getElementById("regMobile").value.trim();
    const flat = document.getElementById("regFlat").value.trim();
    const password = document.getElementById("regPassword").value;

    const msg = document.getElementById("registerMessage");

    if (!name || !email || !mobile || !flat || !password) {
        msg.textContent = "Please fill all fields.";
        return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        msg.textContent = "Please enter a valid email.";
        return;
    }

    if (!/^\d{10}$/.test(mobile)) {
        msg.textContent = "Enter a valid 10-digit mobile number.";
        return;
    }

    if (password.length < 6) {
        msg.textContent = "Password must have at least 6 characters.";
        return;
    }

    const users = getUsers();

    if (users.some(u => u.email === email)) {
        msg.textContent = "This email is already registered.";
        return;
    }

    users.push({
        id: Date.now(),
        name,
        email,
        mobile,
        flat,
        password
    });

    localStorage.setItem("societyUsers", JSON.stringify(users));

    msg.textContent = "Registration successful! Please login.";

    ["regName","regEmail","regMobile","regFlat","regPassword"]
    .forEach(id => document.getElementById(id).value = "");

    setTimeout(showLogin, 1300);
}

// LOGIN
function login() {
    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;
    const msg = document.getElementById("loginMessage");

    const user = getUsers().find(u => u.email === email && u.password === password);

    if (!user) {
        msg.textContent = "Incorrect email or password.";
        return;
    }

    currentUser = {
        id: user.id,
        name: user.name,
        email: user.email,
        flat: user.flat
    };

    sessionStorage.setItem("societyLoggedIn", JSON.stringify(currentUser));
    openDashboard();
}

// DASHBOARD
function openDashboard() {
    hideAllScreens();

    document.getElementById("dashboardScreen").classList.remove("hidden");

    document.getElementById("topUser").textContent = "Hi, " + currentUser.name;
    document.getElementById("sideUser").textContent = currentUser.name;

    renderModules();
    updateStats();
    openModule("Home");
}

// MODULE CARDS
function renderModules() {
    const grid = document.getElementById("modulesGrid");
    grid.innerHTML = "";

    modules.forEach(module => {
        const card = document.createElement("div");
        card.className = "module-card";

        const icon = document.createElement("div");
        icon.className = "icon";
        icon.textContent = module.icon;

        const title = document.createElement("h3");
        title.textContent = module.name;

        card.append(icon, title);
        card.addEventListener("click", () => openModule(module.name));
        grid.appendChild(card);
    });
}

// SIDEBAR
function toggleSidebar() {
    document.getElementById("sidebar").classList.toggle("closed");
}

// OPEN MODULE
function openModule(name) {
    currentModule = name;

    document.getElementById("homePage").classList.toggle("hidden", name !== "Home");
    document.getElementById("modulePage").classList.toggle("hidden", name === "Home");

    document.querySelectorAll(".nav-link").forEach(btn => {
        btn.classList.toggle(
            "active",
            btn.textContent.trim().includes(name)
        );
    });

    if (name === "Home") {
        updateStats();
        return;
    }

    const module = modules.find(m => m.name === name);
    if (!module) return;

    document.getElementById("moduleIcon").textContent = module.icon;
    document.getElementById("moduleTitle").textContent = module.name;
    document.getElementById("moduleDescription").textContent = module.desc;
    document.getElementById("moduleMessage").textContent = "";

    const form = document.getElementById("moduleForm");
    form.innerHTML = "";

    module.fields.forEach((field, index) => {
        const wrapper = document.createElement("div");
        const label = document.createElement("label");
        const input = document.createElement("input");

        label.textContent = field;
        input.type = "text";
        input.placeholder = "Enter " + field.toLowerCase();
        input.id = "field" + index;
        input.required = true;

        wrapper.append(label, input);
        form.appendChild(wrapper);
    });

    document.getElementById("formTitle").textContent =
        module.fields.length ? "Add New " + name.slice(0, -1) : name + " Information";

    document.getElementById("saveRecordBtn").classList.toggle("hidden", module.fields.length === 0);

    renderRecords();
}

// SAVE MODULE RECORD
function saveRecord() {
    const module = modules.find(m => m.name === currentModule);
    const values = {};

    let valid = true;

    module.fields.forEach((field, index) => {
        const input = document.getElementById("field" + index);
        const value = input.value.trim();

        if (!value) valid = false;
        values[field] = value;
    });

    if (!valid) {
        document.getElementById("moduleMessage").textContent = "Please fill all fields.";
        return;
    }

    const key = "society_" + currentModule.toLowerCase();

    const records = JSON.parse(localStorage.getItem(key) || "[]");

    records.push({
        id: Date.now(),
        ...values,
        createdBy: currentUser.email
    });

    localStorage.setItem(key, JSON.stringify(records));

    document.getElementById("moduleMessage").textContent = "Record saved successfully!";

    module.fields.forEach((field, index) => {
        document.getElementById("field" + index).value = "";
    });

    renderRecords();
    updateStats();
}

// SHOW SAVED RECORDS
function renderRecords() {
    const list = document.getElementById("recordsList");
    list.innerHTML = "";

    if (currentModule === "Reports") {
        modules.forEach(module => {
            const key = "society_" + module.name.toLowerCase();
            const records = JSON.parse(localStorage.getItem(key) || "[]");

            const row = document.createElement("div");
            row.className = "record-item";
            row.textContent = module.icon + " " + module.name + ": " + records.length + " records";
            list.appendChild(row);
        });
        return;
    }

    if (currentModule === "Settings") {
        const info = document.createElement("p");
        info.textContent = "Logged in as: " + currentUser.name + " (" + currentUser.email + ")";
        list.appendChild(info);
        return;
    }

    const key = "society_" + currentModule.toLowerCase();
    const records = JSON.parse(localStorage.getItem(key) || "[]");

    if (records.length === 0) {
        list.textContent = "No records available yet.";
        return;
    }

    records.slice().reverse().forEach(record => {
        const row = document.createElement("div");
        row.className = "record-item";

        const details = document.createElement("span");
        details.textContent = Object.entries(record)
            .filter(([key]) => key !== "id" && key !== "createdBy")
            .map(([key, value]) => key + ": " + value)
            .join(" | ");

        const del = document.createElement("button");
        del.className = "delete-btn";
        del.textContent = "Delete";
        del.addEventListener("click", () => deleteRecord(record.id));

        row.append(details, del);
        list.appendChild(row);
    });
}

// DELETE RECORD
function deleteRecord(id) {
    if (!confirm("Are you sure you want to delete this record?")) return;

    const key = "society_" + currentModule.toLowerCase();
    const records = JSON.parse(localStorage.getItem(key) || "[]");

    localStorage.setItem(
        key,
        JSON.stringify(records.filter(record => record.id !== id))
    );

    renderRecords();
    updateStats();
}

// DASHBOARD COUNTS
function updateStats() {
    const count = key =>
        JSON.parse(localStorage.getItem("society_" + key) || "[]").length;

    document.getElementById("residentCount").textContent = count("residents");
    document.getElementById("flatCount").textContent = count("flats");
    document.getElementById("complaintCount").textContent = count("complaints");
    document.getElementById("noticeCount").textContent = count("notices");
}

// LOGOUT
function logout() {
    sessionStorage.removeItem("societyLoggedIn");
    currentUser = null;
    showLogin();
}

// START APPLICATION
// Splash screen appears first. Click Get Started to continue.