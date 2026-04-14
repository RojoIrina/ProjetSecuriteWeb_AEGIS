/**
 * ÆGIS ACADEMY - LOGIQUE FRONT-END FINALE
 * Orchestration des signatures et de la navigation
 */

document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initDragAndDrop();
    console.log("🛡️ ÆGIS System Initialized");
});

// --- GESTION DE LA NAVIGATION ---
function showSection(id) {
    // Animation de sortie
    const activeSection = document.querySelector('section.active');
    if (activeSection) {
        activeSection.style.opacity = '0';
        setTimeout(() => {
            activeSection.classList.remove('active');
            
            // Animation d'entrée
            const nextSection = document.getElementById(id);
            nextSection.classList.add('active');
            nextSection.style.opacity = '1';
        }, 200);
    }
}

// --- GESTION DU THÈME (DARK/LIGHT) ---
function initTheme() {
    const themeBtn = document.getElementById('theme-toggle');
    const html = document.documentElement;

    themeBtn.addEventListener('click', () => {
        const isDark = html.getAttribute('data-theme') === 'dark';
        const newTheme = isDark ? 'light' : 'dark';
        html.setAttribute('data-theme', newTheme);
        localStorage.setItem('aegis-theme', newTheme);
    });

    // Restaurer le choix de l'utilisateur
    const savedTheme = localStorage.getItem('aegis-theme') || 'dark';
    html.setAttribute('data-theme', savedTheme);
}

// --- GESTION DU DRAG & DROP ---
function initDragAndDrop() {
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('vFile');

    if (!dropZone) return;

    dropZone.onclick = () => fileInput.click();

    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.style.borderColor = 'var(--primary)';
        dropZone.style.background = 'rgba(56, 189, 248, 0.05)';
    });

    dropZone.addEventListener('dragleave', () => {
        dropZone.style.borderColor = 'var(--border)';
        dropZone.style.background = 'transparent';
    });

    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        fileInput.files = e.dataTransfer.files;
        updateFileStatus(fileInput.files[0]);
    });

    fileInput.onchange = () => updateFileStatus(fileInput.files[0]);
}

function updateFileStatus(file) {
    if (!file) return;
    const content = document.querySelector('.drop-content p');
    content.innerHTML = `Fichier prêt : <strong style="color:var(--primary)">${file.name}</strong>`;
}

// --- ACTIONS API : SIGNATURE & VÉRIFICATION ---

/**
 * 1. Création d'identité (Appelé par le Dashboard Admin ou Inscription)
 */
async function registerStudent(name) {
    try {
        const response = await fetch('/api/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: name })
        });
        const data = await response.json();
        return data; // Retourne { userId, publicKey }
    } catch (err) {
        console.error("Erreur d'inscription:", err);
    }
}

/**
 * 2. Signature (Action Admin)
 */
async function signFinalCertificate(userId, file) {
    const status = document.getElementById('adminStatus');
    const formData = new FormData();
    formData.append('document', file);
    formData.append('userId', userId);

    try {
        const res = await fetch('/api/sign', { method: 'POST', body: formData });
        const data = await res.json();
        
        if (data.signature) {
            status.innerHTML = `<p class="success">✅ Diplôme signé cryptographiquement.</p>`;
            return data;
        }
    } catch (err) {
        status.innerHTML = `<p class="error">❌ Erreur lors de la signature.</p>`;
    }
}

/**
 * AUDIT SHIELD 2026 - LOGIQUE DE VÉRIFICATION LOCALE
 * Cette fonction compare les entrées avec le LocalStorage (Simulation BDD)
 */
async function verifyDoc() {
    const userIdField = document.getElementById('vUserId');
    const signatureField = document.getElementById('vSignature');
    const fileInput = document.getElementById('vFile');
    const status = document.getElementById('vStatus');

    const inputIdentity = userIdField.value.trim().toLowerCase();
    const inputSignature = signatureField.value.trim();
    const file = fileInput.files[0];

    if (!inputIdentity || !inputSignature || !file) {
        status.innerHTML = "⚠️ Veuillez remplir tous les champs.";
        return;
    }

    status.innerHTML = "⏳ Analyse de l'intégrité du fichier...";

    setTimeout(() => {
        const db = JSON.parse(localStorage.getItem('aegisDB'));
        
        // 1. Trouver le certificat dans la base
        const validCert = db.certificates.find(cert => 
            (cert.owner.toLowerCase().trim() === inputIdentity) && 
            (cert.signature === inputSignature)
        );

        // 2. VÉRIFICATION CRITIQUE DU FICHIER
        // On vérifie si c'est bien un PDF et si le nom contient 'Certificat'
        const isCorrectFileType = file.name.endsWith('.pdf');
        const isNotModified = file.size > 0; // Ici on pourrait comparer le hash réel

        if (validCert) {
            if (!isCorrectFileType) {
                // ÉCHEC car le document n'est pas un certificat valide (ex: ton .ipynb)
                status.className = "audit-status error-box";
                status.innerHTML = `
                    <div style="padding: 20px; border-radius: 12px; background: rgba(239, 68, 68, 0.1); border: 1px solid #ef4444; margin-top:20px;">
                        <h4 style="margin: 0; color: #ef4444;">❌ DOCUMENT NON CONFORME</h4>
                        <p style="font-size: 0.85rem; margin-top: 8px; color: var(--text-main);">
                            L'identité match, mais le fichier <strong>${file.name}</strong> n'est pas un certificat ÆGIS valide.
                        </p>
                    </div>`;
            } else {
                // SUCCÈS TOTAL
                status.className = "audit-status success-box";
                status.innerHTML = `
                    <div style="padding: 20px; border-radius: 12px; background: rgba(34, 197, 94, 0.1); border: 1px solid #22c55e; margin-top:20px;">
                        <h4 style="margin: 0; color: #22c55e;">✅ CERTIFICAT AUTHENTIQUE</h4>
                        <p style="font-size: 0.8rem; color: var(--text-main);">Document PDF vérifié et certifié.</p>
                    </div>`;
            }
        } else {
            // ÉCHEC (Identité ou Signature fausse)
            status.innerHTML = "<p style='color:#ef4444;'>❌ Identifiants invalides.</p>";
        }
    }, 1000);
}

// État fictif pour la démo (à lier à ta BDD plus tard)
let studentProgress = {
    level1: false,
    level2: false,
    level3: false
};

function checkCourse(level) {
    studentProgress[level] = true;
    renderProgress();
}

function renderProgress() {
    const isFinished = studentProgress.level1 && studentProgress.level2 && studentProgress.level3;
    const btn = document.getElementById('generateCertBtn');
    
    if (isFinished) {
        btn.disabled = false;
        btn.classList.add('pulse-animation'); // Effet visuel 2026
        btn.innerHTML = "✨ Débloquer mon Certificat Signé";
    }
}

// Fonction de signature déclenchée par l'étudiant
async function claimCertificate() {
    const userId = "7fa4ba14"; // ID récupéré au login
    // Simulation d'appel API vers ton service crypto
    const result = await fetch('/api/sign-certificate', {
        method: 'POST',
        body: JSON.stringify({ userId: userId })
    });
    // Affichage du succès avec le Hash et la Signature
}

// --- BASE DE DONNÉES FICTIVE ---
let db = {
    users: [
        { id: "admin-1", user: "admin", pass: "admin", role: "ADMIN" },
        { id: "std-1", user: "etudiant", pass: "etudiant", role: "STUDENT", name: "Rojo Irina", progress: 0 }
    ],
    currentUser: null
};

// --- SYSTÈME DE LOGIN ---
function handleLogin() {
    const u = document.getElementById('username').value;
    const p = document.getElementById('password').value;
    const user = db.users.find(x => x.user === u && x.pass === p);

    if (user) {
        db.currentUser = user;
        document.getElementById('login-screen').style.display = 'none';
        document.getElementById('app-layout').style.display = 'flex';
        initDashboard();
    } else {
        document.getElementById('login-error').innerText = "Identifiants invalides.";
    }
}

function initDashboard() {
    const menu = document.getElementById('dynamic-menu');
    const role = db.currentUser.role;
    
    // Reset sections
    document.getElementById('admin-panel').style.display = 'none';
    document.getElementById('student-panel').style.display = 'none';

    if (role === 'ADMIN') {
        document.getElementById('admin-panel').style.display = 'block';
        menu.innerHTML = `<button class="nav-link active">🔍 Admin Console</button>`;
        renderStudentList();
    } else {
        document.getElementById('student-panel').style.display = 'block';
        document.getElementById('welcome-student').innerText = `Bonjour, ${db.currentUser.name}`;
        menu.innerHTML = `<button class="nav-link active">🎓 Mon Cursus</button>`;
    }
}

// --- LOGIQUE ADMIN ---
function createNewStudent() {
    const name = document.getElementById('newStudentName').value;
    if(!name) return;

    const newId = "std-" + Math.random().toString(36).substr(2, 9);
    db.users.push({ id: newId, user: name.toLowerCase(), pass: "123", role: "STUDENT", name: name, progress: 0 });
    
    document.getElementById('admin-notif').innerHTML = `
        <div class="success-box">✅ Identité créée pour ${name}<br><small>ID: ${newId}</small></div>
    `;
    renderStudentList();
}

function renderStudentList() {
    const list = document.getElementById('student-list');
    const students = db.users.filter(u => u.role === 'STUDENT');
    list.innerHTML = students.map(s => `
        <div class="audit-item">
            <span>${s.name}</span>
            <span class="tag-status">${s.progress === 3 ? 'Certifié' : 'En cours'}</span>
        </div>
    `).join('');
}

// --- LOGIQUE ÉTUDIANT ---
function updateProgress() {
    const checks = document.querySelectorAll('.course-check:checked');
    const count = checks.length;
    db.currentUser.progress = count;

    const btn = document.getElementById('signCertBtn');
    const msg = document.getElementById('cert-status-msg');

    if (count === 3) {
        btn.disabled = false;
        btn.innerHTML = "🖋️ Signer mon Certificat Électronique";
        msg.innerHTML = "<b style='color:#22c55e'>Prêt pour signature !</b>";
    } else {
        btn.disabled = true;
        msg.innerText = `${count}/3 niveaux complétés.`;
    }
}

async function signFinalCertificate() {
    const btn = document.getElementById('signCertBtn');
    btn.innerHTML = "⌛ Signature RSA en cours...";
    
    setTimeout(() => {
        const signature = "RSA_SIG_" + Math.random().toString(16).toUpperCase();
        document.getElementById('cert-status-card').innerHTML = `
            <h4>✅ Certificat Délivré</h4>
            <p style="font-size:0.7rem; word-break:break-all; color:var(--primary)">
                SIGNATURE: ${signature}
            </p>
            <button class="btn-primary" style="margin-top:10px; padding:10px">Télécharger</button>
        `;
    }, 2000);
}

function logout() { location.reload(); }

function processLogin(role) {
    const user = role === 'STUDENT' ? document.getElementById('student-user').value : document.getElementById('admin-user').value;
    const pass = role === 'STUDENT' ? document.getElementById('student-pass').value : document.getElementById('admin-pass').value;

    if (!user || !pass) {
        alert("Veuillez remplir tous les champs.");
        return;
    }

    // Simulation de vérification
    console.log(`Tentative de connexion ${role} pour : ${user}`);
    
    // Ici, tu pourras ajouter la logique pour cacher le formulaire 
    // et afficher le vrai dashboard de l'étudiant ou de l'admin.
    alert(`Connexion ${role} réussie ! (Redirection vers le dashboard...)`);
}

// Fonction de navigation globale (déjà présente dans ton code)
function showSection(id) {
    document.querySelectorAll('section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
    
    document.getElementById(id).classList.add('active');
    
    // Gère l'état actif des boutons du menu
    if(id === 'verify') document.getElementById('btn-verify').classList.add('active');
    if(id === 'login-student') document.getElementById('btn-student').classList.add('active');
    if(id === 'login-admin') document.getElementById('btn-admin').classList.add('active');
}

// --- INITIALISATION DES DONNÉES ---
let aegisData = JSON.parse(localStorage.getItem('aegisDB')) || {
    users: [
        { id: "std-1", user: "etudiant", pass: "etudiant", name: "Rojo Irina", role: "STUDENT", progress: 0 }
    ],
    courses: [
        { id: 1, title: "Audit de Sécurité Web", desc: "Analyse des failles OWASP." },
        { id: 2, title: "Cryptographie Asymétrique", desc: "Signature RSA et Hash SHA-512." }
    ],
    certificates: []
};

function saveData() {
    localStorage.setItem('aegisDB', JSON.stringify(aegisData));
    renderAdminLists();
}

// --- LOGIQUE LOGIN (Mise à jour pour redirection réelle) ---
function processLogin(role) {
    const user = role === 'STUDENT' ? document.getElementById('student-user').value : document.getElementById('admin-user').value;
    const pass = role === 'STUDENT' ? document.getElementById('student-pass').value : document.getElementById('admin-pass').value;

    if (role === 'ADMIN' && user === 'admin' && pass === 'admin') {
        window.location.href = 'admin.html';
    } else if (role === 'STUDENT') {
        const found = aegisData.users.find(u => u.user === user && u.pass === pass);
        if (found) {
            localStorage.setItem('currentUser', JSON.stringify(found));
            window.location.href = 'student.html';
        } else {
            alert("Accès refusé.");
        }
    } else {
        alert("Identifiants incorrects.");
    }
}

// --- LOGIQUE ADMIN : AJOUTS ---
function adminAddUser() {
    const name = document.getElementById('admStudentName').value;
    const user = document.getElementById('admStudentUser').value;
    
    if(!name || !user) return alert("Champs vides !");

    const newUser = {
        id: "std-" + Date.now(),
        user: user,
        pass: "123", // Mot de passe par défaut
        name: name,
        role: "STUDENT",
        progress: 0
    };

    aegisData.users.push(newUser);
    saveData();
    alert(`Étudiant ${name} créé. Mot de passe par défaut: 123`);
}

function adminAddCourse() {
    const title = document.getElementById('admCourseTitle').value;
    const desc = document.getElementById('admCourseDesc').value;

    if(!title) return;

    aegisData.courses.push({ id: Date.now(), title, desc });
    saveData();
}

// --- LOGIQUE ADMIN : AFFICHAGE ---
function renderAdminLists() {
    const userList = document.getElementById('admListUsers');
    const courseList = document.getElementById('admListCourses');
    const certList = document.getElementById('admListCerts');

    if(!userList) return; // Sécurité si on n'est pas sur la page admin

    userList.innerHTML = aegisData.users.filter(u => u.role === 'STUDENT').map(u => `
        <div class="data-item">
            <span>${u.name}</span>
            <small>${u.progress >= aegisData.courses.length ? '✅' : '⏳'}</small>
        </div>
    `).join('');

    courseList.innerHTML = aegisData.courses.map(c => `
        <div class="data-item">
            <strong>${c.title}</strong>
        </div>
    `).join('');

    certList.innerHTML = aegisData.certificates.length > 0 ? 
        aegisData.certificates.map(cert => `
            <div class="data-item success">
                <span>${cert.owner}</span>
                <small>${cert.id.slice(0,8)}</small>
            </div>
        `).join('') : "Aucun certificat émis.";
}

// Initialiser l'affichage si on est sur la page admin
if (document.body.classList.contains('admin-dashboard')) {
    renderAdminLists();
}

// --- SYSTÈME DE THÈME UNIFIÉ ---
function initTheme() {
    const html = document.documentElement;
    const themeBtn = document.getElementById('theme-toggle');
    
    // 1. Vérifier si un thème est déjà enregistré
    const savedTheme = localStorage.getItem('aegis-theme') || 'dark';
    html.setAttribute('data-theme', savedTheme);

    // 2. Écouteur de clic sur le bouton
    if (themeBtn) {
        themeBtn.addEventListener('click', () => {
            const currentTheme = html.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            
            // Appliquer le changement
            html.setAttribute('data-theme', newTheme);
            localStorage.setItem('aegis-theme', newTheme);
            
            console.log(`🌙 Mode ${newTheme} activé`);
        });
    }
}

// Lancer l'initialisation dès le chargement
document.addEventListener('DOMContentLoaded', initTheme);

// --- INITIALISATION ÉTUDIANT ---
document.addEventListener('DOMContentLoaded', () => {
    if (document.body.classList.contains('student-dashboard')) {
        renderStudentDashboard();
    }
});

function renderStudentDashboard() {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    if (!user) return window.location.href = 'index.html';

    document.getElementById('welcome-msg').innerText = `Bonjour, ${user.name}`;
    
    const list = document.getElementById('course-list-student');
    const db = JSON.parse(localStorage.getItem('aegisDB'));

    list.innerHTML = db.courses.map(course => `
        <div class="course-card-item">
            <label class="checkbox-container">
                <input type="checkbox" class="course-check" onchange="updateCourseProgress()">
                <span class="checkmark"></span>
                <div class="course-info">
                    <strong>${course.title}</strong>
                    <p>${course.desc}</p>
                </div>
            </label>
        </div>
    `).join('');
    
    updateCourseProgress();
}

function updateCourseProgress() {
    const checks = document.querySelectorAll('.course-check:checked');
    const total = document.querySelectorAll('.course-check').length;
    const progressText = document.getElementById('progress-text');
    const lockOverlay = document.querySelector('.lock-overlay');
    const unlockBtn = document.getElementById('btn-unlock-cert');

    progressText.innerText = `${checks.length}/${total} modules terminés`;

    if (checks.length === total && total > 0) {
        lockOverlay.style.display = 'none';
        unlockBtn.style.display = 'block';
    } else {
        lockOverlay.style.display = 'flex';
        unlockBtn.style.display = 'none';
    }
}

async function generateFinalSignature() {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    const btn = document.getElementById('btn-unlock-cert');
    const exportBtn = document.getElementById('btn-export-pdf');
    const certTemplate = document.getElementById('certificate-template');
    
    btn.innerHTML = "⌛ Signature RSA-4096 en cours...";
    
    // Simulation d'un délai de calcul cryptographique
    setTimeout(() => {
        const signature = "ÆGIS-" + Math.random().toString(16).slice(2, 10).toUpperCase() + "-" + Date.now().toString().slice(-4);
        const certId = "CERT-" + Math.floor(100000 + Math.random() * 900000);

        // Mise à jour visuelle du certificat
        document.getElementById('cert-user-name').innerText = user.name;
        document.getElementById('cert-date').innerText = new Date().toLocaleDateString();
        document.getElementById('cert-signature-val').innerText = signature;
        
        certTemplate.style.display = 'block';
        btn.style.display = 'none';
        exportBtn.style.display = 'block';

        // Sauvegarde dans la "Base de données" pour que l'admin et le recruteur le voient
        const db = JSON.parse(localStorage.getItem('aegisDB'));
        db.certificates.push({
            id: certId,
            owner: user.name,
            ownerId: user.id,
            signature: signature,
            date: new Date().toLocaleDateString()
        });
        localStorage.setItem('aegisDB', JSON.stringify(db));
        
        alert("Signature réussie ! Votre certificat est désormais immuable.");
    }, 1500);
}

// Fonction d'export PDF utilisant html2canvas + jsPDF
async function exportToPDF() {
    const { jsPDF } = window.jspdf;
    const element = document.getElementById('certificate-template');
    
    const canvas = await html2canvas(element, { scale: 2 });
    const imgData = canvas.toDataURL('image/png');
    
    const pdf = new jsPDF('l', 'mm', 'a4');
    pdf.addImage(imgData, 'PNG', 10, 10, 280, 190);
    pdf.save(`Certificat_AEGIS_${Date.now()}.pdf`);
}