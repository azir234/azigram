// ===== AZIGRAM - SCRIPT.JS =====
// Application de messagerie sociale professionnelle

// ===== ÉTAT GLOBAL =====
let currentUser = null;
let currentChat = null;
let verificationCode = '';
let selectedDownloadFormat = null;
let currentContentType = 'reel';
let userSubscription = 'free'; // free, premium, creator

// ===== DONNÉES SIMULÉES =====
const mockUsers = [
    { id: 1, name: 'Bosto Samir', avatar: 'https://i.pravatar.cc/150?img=1', status: 'En ligne', bio: 'Développeur passionné 💻', followers: 1200, following: 890, posts: 156 },
    { id: 2, name: 'Said Ahmed', avatar: 'https://i.pravatar.cc/150?img=13', status: 'Actif il y a 5 min', bio: 'Photographe professionnel 📸', followers: 2500, following: 450, posts: 234 },
    { id: 3, name: 'Claire Dubois', avatar: 'https://i.pravatar.cc/150?img=45', status: 'En ligne', bio: 'Voyageuse dans l\'âme 🌍', followers: 980, following: 1200, posts: 89 },
    { id: 4, name: 'Mohamed Ali', avatar: 'https://i.pravatar.cc/150?img=12', status: 'Hors ligne', bio: 'Entrepreneur 🚀', followers: 3400, following: 670, posts: 445 }
];

// ===== AUTHENTIFICATION =====

/**
 * Demande l'envoi d'un code de vérification
 */
function requestVerificationCode() {
    const phone = document.getElementById('phoneInput').value;
    
    if (phone.trim() === '') {
        showNotification('Veuillez entrer votre numéro de téléphone', 'error');
        return;
    }
    
    // Validation du format du numéro
    if (!validatePhoneNumber(phone)) {
        showNotification('Numéro de téléphone invalide', 'error');
        return;
    }
    
    // Générer un code aléatoire à 6 chiffres
    verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
    console.log('🔐 Code de vérification:', verificationCode);
    
    // Afficher le numéro masqué
    const maskedPhone = maskPhoneNumber(phone);
    document.getElementById('verifyPhone').textContent = maskedPhone;
    
    // Passer à l'écran de vérification
    showScreen('verificationScreen');
    
    // Focus sur le premier champ
    setTimeout(() => {
        document.getElementById('code1').focus();
    }, 300);
    
    // Simuler l'envoi SMS
    showNotification(`Code envoyé au ${maskedPhone}`, 'success');
    console.log(`📱 Code envoyé (DEV): ${verificationCode}`);
}

/**
 * Validation du format de numéro de téléphone
 */
function validatePhoneNumber(phone) {
    // Format des Comores: +269 XX XX XX XX ou 269XXXXXXXX
    const regex = /^(\+?269|0)?[0-9]{7,9}$/;
    return regex.test(phone.replace(/\s/g, ''));
}

/**
 * Masquer partiellement le numéro de téléphone
 */
function maskPhoneNumber(phone) {
    const cleaned = phone.replace(/\s/g, '');
    if (cleaned.length >= 4) {
        const visible = cleaned.slice(-4);
        const masked = '*'.repeat(cleaned.length - 4);
        return masked + visible;
    }
    return phone;
}

/**
 * Gestion de la navigation entre les champs de code
 */
function moveToNext(current, nextFieldId) {
    if (current.value.length === current.maxLength) {
        if (nextFieldId) {
            document.getElementById(nextFieldId).focus();
        } else {
            // Dernier champ, vérifier automatiquement
            verifyCode();
        }
    }
}

/**
 * Vérification du code entré
 */
function verifyCode() {
    const code = document.getElementById('code1').value +
                document.getElementById('code2').value +
                document.getElementById('code3').value +
                document.getElementById('code4').value +
                document.getElementById('code5').value +
                document.getElementById('code6').value;
    
    if (code.length !== 6) {
        showNotification('Veuillez entrer le code complet', 'warning');
        return;
    }
    
    if (code === verificationCode) {
        // Code valide
        currentUser = {
            id: Date.now(),
            name: 'Utilisateur',
            phone: document.getElementById('phoneInput').value,
            avatar: 'https://i.pravatar.cc/150?img=68',
            email: '',
            bio: 'Nouveau sur AZIGRAM',
            followers: 0,
            following: 0,
            posts: 0,
            subscription: 'free',
            balance: 15000 // Solde Mvola en KMF
        };
        
        // Sauvegarder dans le stockage local (simulation)
        saveUserSession(currentUser);
        
        showNotification('Connexion réussie!', 'success');
        showScreen('mainApp');
        loadReels();
        initializeApp();
    } else {
        // Code invalide
        showNotification('Code incorrect. Veuillez réessayer.', 'error');
        clearVerificationFields();
    }
}

/**
 * Effacer les champs de vérification
 */
function clearVerificationFields() {
    for (let i = 1; i <= 6; i++) {
        document.getElementById(`code${i}`).value = '';
    }
    document.getElementById('code1').focus();
}

/**
 * Renvoyer le code de vérification
 */
function resendCode() {
    verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
    console.log('🔐 Nouveau code:', verificationCode);
    showNotification('Nouveau code envoyé!', 'success');
    clearVerificationFields();
}

/**
 * Connexion avec Google
 */
function loginWithGoogle() {
    currentUser = {
        id: Date.now(),
        name: 'Utilisateur Google',
        email: 'user@gmail.com',
        phone: '',
        avatar: 'https://i.pravatar.cc/150?img=68',
        bio: 'Connecté via Google',
        followers: 0,
        following: 0,
        posts: 0,
        subscription: 'free',
        balance: 15000
    };
    
    saveUserSession(currentUser);
    showNotification('Connexion Google réussie!', 'success');
    showScreen('mainApp');
    loadReels();
    initializeApp();
}

/**
 * Inscription d'un nouvel utilisateur
 */
function signup() {
    const name = document.getElementById('nameInput').value;
    const phone = document.getElementById('signupPhoneInput').value;
    const email = document.getElementById('emailInput').value;
    
    if (name.trim() === '' || phone.trim() === '') {
        showNotification('Veuillez remplir tous les champs obligatoires', 'error');
        return;
    }
    
    if (!validatePhoneNumber(phone)) {
        showNotification('Numéro de téléphone invalide', 'error');
        return;
    }
    
    // Générer et envoyer le code
    verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
    console.log('🔐 Code de vérification:', verificationCode);
    
    const maskedPhone = maskPhoneNumber(phone);
    document.getElementById('verifyPhone').textContent = maskedPhone;
    document.getElementById('phoneInput').value = phone; // Pour utilisation après vérification
    
    showScreen('verificationScreen');
    showNotification(`Code envoyé au ${maskedPhone}`, 'success');
}

/**
 * Inscription avec Google
 */
function signupWithGoogle() {
    loginWithGoogle();
}

/**
 * Afficher l'écran de connexion
 */
function showLogin() {
    showScreen('loginScreen');
}

/**
 * Afficher l'écran d'inscription
 */
function showSignup() {
    showScreen('signupScreen');
}

/**
 * Déconnexion
 */
function logout() {
    if (confirm('Voulez-vous vraiment vous déconnecter ?')) {
        currentUser = null;
        currentChat = null;
        clearUserSession();
        showScreen('loginScreen');
        closeMenu();
        showNotification('Déconnexion réussie', 'success');
    }
}

/**
 * Sauvegarder la session utilisateur (simulation)
 */
function saveUserSession(user) {
    // Dans une vraie app, utiliser localStorage ou backend
    console.log('💾 Session sauvegardée:', user);
}

/**
 * Effacer la session utilisateur
 */
function clearUserSession() {
    console.log('🗑️ Session effacée');
}

// ===== GESTION DES ÉCRANS =====

/**
 * Afficher un écran spécifique
 */
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    const targetScreen = document.getElementById(screenId);
    if (targetScreen) {
        targetScreen.classList.add('active');
        
        // Scroll en haut
        window.scrollTo(0, 0);
    }
}

// ===== MENU DROPDOWN =====

/**
 * Basculer le menu dropdown
 */
function toggleMenu() {
    const menu = document.getElementById('dropdownMenu');
    menu.classList.toggle('active');
}

/**
 * Fermer le menu dropdown
 */
function closeMenu() {
    const menu = document.getElementById('dropdownMenu');
    if (menu) {
        menu.classList.remove('active');
    }
}

// ===== ONGLETS =====

/**
 * Changer d'onglet
 */
function switchTab(tabName) {
    // Mettre à jour les boutons
    document.querySelectorAll('.tab').forEach(tab => {
        tab.classList.remove('active');
    });
    event.target.closest('.tab').classList.add('active');
    
    // Mettre à jour le contenu
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    
    const tabContents = {
        'stories': 'storiesTab',
        'chats': 'chatsTab',
        'reels': 'reelsTab',
        'calls': 'callsTab',
        'subscriptions': 'subscriptionsTab'
    };
    
    const targetTab = document.getElementById(tabContents[tabName]);
    if (targetTab) {
        targetTab.classList.add('active');
    }
}

// ===== REELS =====

/**
 * Charger les reels
 */
function loadReels() {
    const reelsContainer = document.getElementById('reelsContainer');
    if (!reelsContainer) return;
    
    // Effacer le contenu existant
    reelsContainer.innerHTML = '';
    
    const reelsData = [
        { 
            creator: 'Ahmed Said', 
            avatar: 'https://i.pravatar.cc/150?img=12', 
            description: 'Découvrez les plages magnifiques des Comores 🏖️🌴', 
            likes: '1.2K', 
            comments: '89',
            gradient: 'linear-gradient(45deg, #667eea, #764ba2)'
        },
        { 
            creator: 'Sarah Mohamed', 
            avatar: 'https://i.pravatar.cc/150?img=47', 
            description: 'Recette traditionnelle comorienne 🍛 Mataba délicieux!', 
            likes: '856', 
            comments: '45',
            gradient: 'linear-gradient(45deg, #f093fb, #f5576c)'
        },
        { 
            creator: 'Ali Hassan', 
            avatar: 'https://i.pravatar.cc/150?img=33', 
            description: 'Coucher de soleil magique à Moroni 🌅✨', 
            likes: '2.1K', 
            comments: '156',
            gradient: 'linear-gradient(45deg, #4facfe, #00f2fe)'
        },
        { 
            creator: 'Fatima Ibrahim', 
            avatar: 'https://i.pravatar.cc/150?img=25', 
            description: 'Danse traditionnelle comorienne 💃🎵', 
            likes: '1.8K', 
            comments: '112',
            gradient: 'linear-gradient(45deg, #fa709a, #fee140)'
        },
        { 
            creator: 'Youssouf Ali', 
            avatar: 'https://i.pravatar.cc/150?img=52', 
            description: 'Pêche traditionnelle aux Comores 🎣🐟', 
            likes: '945', 
            comments: '67',
            gradient: 'linear-gradient(45deg, #30cfd0, #330867)'
        }
    ];

    reelsData.forEach((reel, index) => {
        const reelElement = document.createElement('div');
        reelElement.className = 'reel-item';
        reelElement.innerHTML = `
            <div style="width: 100%; height: 100%; background: ${reel.gradient}; display: flex; align-items: center; justify-content: center;">
                <i class="fas fa-play" style="font-size: 4rem; color: white; opacity: 0.8;"></i>
            </div>
            <div class="reel-overlay">
                <div class="reel-creator">
                    <img src="${reel.avatar}" alt="${reel.creator}">
                    <div class="reel-creator-info">
                        <h4>${reel.creator}</h4>
                        <p>${reel.description}</p>
                    </div>
                    <button class="follow-btn" onclick="followUser('${reel.creator}')">Suivre</button>
                </div>
            </div>
            <div class="reel-actions">
                <button class="reel-action-btn" onclick="likeReel(${index})">
                    <i class="fas fa-heart"></i>
                    <span id="reel-likes-${index}">${reel.likes}</span>
                </button>
                <button class="reel-action-btn" onclick="commentReel(${index})">
                    <i class="fas fa-comment"></i>
                    <span>${reel.comments}</span>
                </button>
                <button class="reel-action-btn" onclick="shareReel(${index})">
                    <i class="fas fa-share"></i>
                    <span>Partager</span>
                </button>
                <button class="reel-action-btn" onclick="saveReel(${index})">
                    <i class="fas fa-bookmark"></i>
                </button>
            </div>
        `;
        reelsContainer.appendChild(reelElement);
    });
}

/**
 * Suivre un utilisateur
 */
function followUser(username) {
    showNotification(`Vous suivez maintenant ${username}`, 'success');
    event.target.textContent = 'Suivi';
    event.target.style.background = 'var(--card-color)';
}

/**
 * Liker un reel
 */
function likeReel(index) {
    const likesElement = document.getElementById(`reel-likes-${index}`);
    showNotification('Reel liké!', 'success');
    event.target.querySelector('i').style.color = '#FF0000';
}

/**
 * Commenter un reel
 */
function commentReel(index) {
    const comment = prompt('Votre commentaire:');
    if (comment && comment.trim() !== '') {
        showNotification('Commentaire ajouté!', 'success');
    }
}

/**
 * Partager un reel
 */
function shareReel(index) {
    showNotification('Lien de partage copié!', 'success');
}

/**
 * Sauvegarder un reel
 */
function saveReel(index) {
    showNotification('Reel sauvegardé!', 'success');
    event.target.querySelector('i').classList.add('fas');
    event.target.querySelector('i').classList.remove('far');
}

// ===== STORIES =====

/**
 * Ajouter une story
 */
function addStory() {
    showNotification('Fonctionnalité: Ajouter une story', 'info');
    // Dans une vraie app, ouvrir le sélecteur de fichiers
}

/**
 * Voir une story
 */
function viewStory(name) {
    showNotification(`Affichage de la story de ${name}`, 'info');
    // Dans une vraie app, afficher en plein écran
}

// ===== CHAT =====

/**
 * Ouvrir une conversation
 */
function openChat(name, avatar) {
    currentChat = { name, avatar };
    document.getElementById('chatName').textContent = name;
    document.getElementById('chatAvatar').src = avatar;
    showScreen('chatScreen');
    
    // Charger l'historique des messages
    loadChatHistory(name);
}

/**
 * Charger l'historique de chat (simulation)
 */
function loadChatHistory(name) {
    const container = document.getElementById('messagesContainer');
    // Garder les messages existants ou charger depuis le stockage
}

/**
 * Fermer le chat
 */
function closeChat() {
    currentChat = null;
    showScreen('mainApp');
}

/**
 * Nouveau chat
 */
function newChat() {
    const name = prompt('Entrez le nom du contact:');
    if (name && name.trim() !== '') {
        openChat(name.trim(), 'https://i.pravatar.cc/150?img=' + Math.floor(Math.random() * 70));
    }
}

/**
 * Envoyer un message
 */
function sendMessage() {
    const input = document.getElementById('messageInput');
    const message = input.value.trim();
    
    if (message === '') return;
    
    const messagesContainer = document.getElementById('messagesContainer');
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message sent';
    
    const now = new Date();
    const time = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    
    messageDiv.innerHTML = `
        <p>${escapeHtml(message)}</p>
        <span class="message-time">${time} <i class="fas fa-check"></i></span>
    `;
    
    messagesContainer.appendChild(messageDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
    
    input.value = '';
    
    // Simuler une réponse
    setTimeout(() => simulateResponse(), 2000);
}

/**
 * Simuler une réponse automatique
 */
function simulateResponse() {
    const responses = [
        'C\'est super!',
        'D\'accord, merci!',
        'À bientôt!',
        'Parfait!',
        'Je te confirme ça',
        '👍',
        'Génial!',
        'Ok, compris'
    ];
    
    const messagesContainer = document.getElementById('messagesContainer');
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message received';
    
    const now = new Date();
    const time = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    
    const randomResponse = responses[Math.floor(Math.random() * responses.length)];
    
    messageDiv.innerHTML = `
        <p>${randomResponse}</p>
        <span class="message-time">${time}</span>
    `;
    
    messagesContainer.appendChild(messageDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

/**
 * Gérer l'appui sur Enter
 */
function handleKeyPress(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }
}

/**
 * Basculer le menu des pièces jointes
 */
function toggleAttachMenu() {
    showNotification('Menu des pièces jointes', 'info');
}

/**
 * Basculer le sélecteur d'emojis
 */
function toggleEmojiPicker() {
    showNotification('Sélecteur d\'emojis', 'info');
}

// ===== PROFIL =====

/**
 * Ouvrir le profil de l'utilisateur connecté
 */
function openProfile() {
    if (!currentUser) return;
    
    document.getElementById('profileName').textContent = currentUser.name;
    document.getElementById('profileAvatar').src = currentUser.avatar;
    document.getElementById('profileFullName').value = currentUser.name;
    document.getElementById('profilePhone').value = currentUser.phone || 'Non renseigné';
    document.getElementById('profileEmail').value = currentUser.email || 'Non renseigné';
    document.getElementById('profileBio').value = currentUser.bio || '';
    
    showScreen('profileScreen');
    closeMenu();
}

/**
 * Fermer le profil
 */
function closeProfile() {
    showScreen('mainApp');
}

/**
 * Éditer le profil
 */
function editProfile() {
    const fields = ['profileFullName', 'profilePhone', 'profileEmail', 'profileBio'];
    fields.forEach(id => {
        const input = document.getElementById(id);
        input.readOnly = false;
        input.style.background = 'var(--card-color)';
        input.style.padding = '0.5rem';