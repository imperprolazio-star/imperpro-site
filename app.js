/* ImperPro - Premium Waterproofing Website Logic */

document.addEventListener('DOMContentLoaded', () => {
    
    // 1. Header scroll effect
    const header = document.querySelector('.header');
    const handleScroll = () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    };
    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Check on init

    // 2. Mobile Navigation Menu Toggle
    const hamburger = document.querySelector('.hamburger');
    const nav = document.querySelector('.nav');
    const navLinks = document.querySelectorAll('.nav-link');

    const toggleMenu = () => {
        hamburger.classList.toggle('active');
        nav.classList.toggle('active');
        document.body.classList.toggle('no-scroll');
    };

    hamburger.addEventListener('click', toggleMenu);

    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (nav.classList.contains('active')) {
                toggleMenu();
            }
            // Update active link
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
        });
    });

    // 3. Scroll Reveal Animations (Intersection Observer)
    const reveals = document.querySelectorAll('.reveal');
    const revealOnScroll = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target); // Reveal once
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    });

    reveals.forEach(reveal => {
        revealOnScroll.observe(reveal);
    });

    // 4. Portfolio Filter System
    const filterButtons = document.querySelectorAll('.filter-btn');
    const portfolioItems = document.querySelectorAll('.portfolio-item');

    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Update active filter button
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');

            const filterValue = button.getAttribute('data-filter');

            portfolioItems.forEach(item => {
                const category = item.getAttribute('data-category');
                
                if (filterValue === 'all' || category === filterValue) {
                    item.classList.remove('hidden');
                    // Retrigger reveal logic slightly delayed to make it feel smooth
                    setTimeout(() => {
                        item.style.opacity = '1';
                        item.style.transform = 'translateY(0)';
                    }, 50);
                } else {
                    item.style.opacity = '0';
                    item.style.transform = 'translateY(20px)';
                    setTimeout(() => {
                        item.classList.add('hidden');
                    }, 300);
                }
            });
        });
    });

    // 5. FAQ Accordion Logic
    const faqItems = document.querySelectorAll('.faq-item');

    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        question.addEventListener('click', () => {
            const isActive = item.classList.contains('active');
            
            // Close all items
            faqItems.forEach(i => {
                i.classList.remove('active');
                i.querySelector('.faq-answer').style.maxHeight = null;
            });

            // Open clicked item if it wasn't active
            if (!isActive) {
                item.classList.add('active');
                const answer = item.querySelector('.faq-answer');
                answer.style.maxHeight = answer.scrollHeight + 'px';
            }
        });
    });

    // ─── ImperPro Lead API endpoint (Modal.com) ───────────────────────────────
    // Endpoint Modal.com — imperpro-leads
    const MODAL_URL = 'https://imperpro-lazio--imperpro-leads-fastapi-app.modal.run';

    /**
     * Invia un lead al backend Modal e gestisce la risposta.
     * @param {object} payload  - { nome, email, telefono?, messaggio?, tipo, fonte? }
     * @param {function} onSuccess - callback(responseJson)
     * @param {function} onError   - callback(errorMsg)
     */
    function submitLead(payload, onSuccess, onError) {
        fetch(`${MODAL_URL}/lead`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ fonte: 'sito-imperpro', ...payload })
        })
        .then(async res => {
            const data = await res.json();
            if (res.ok && data.status === 'ok') {
                onSuccess(data);
            } else {
                onError(data.detail || 'Errore sconosciuto');
            }
        })
        .catch(() => onError('Errore di rete. Controlla la connessione.'));
    }

    // ─── 6a. Form Contatto ────────────────────────────────────────────────────
    const contactForm = document.getElementById('contactForm');
    const formStatus = document.getElementById('formStatus');

    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();

            formStatus.className = 'form-status';
            formStatus.style.display = 'none';

            const name    = document.getElementById('name').value.trim();
            const email   = document.getElementById('email').value.trim();
            const phone   = document.getElementById('phone').value.trim();
            const message = document.getElementById('message').value.trim();

            if (!name || !email || !message) {
                showFormStatus('Inserisci tutti i campi obbligatori (*).', 'error');
                return;
            }
            if (!validateEmail(email)) {
                showFormStatus('Inserisci un indirizzo email valido.', 'error');
                return;
            }
            if (phone && !validatePhone(phone)) {
                showFormStatus('Inserisci un numero di telefono valido.', 'error');
                return;
            }

            const submitBtn = contactForm.querySelector('button[type="submit"]');
            const originalBtnText = submitBtn.innerHTML;
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<span style="display:inline-block;animation:spin 1s linear infinite;margin-right:8px;">⏳</span> Invio in corso...';

            submitLead(
                { nome: name, email, telefono: phone, messaggio: message, tipo: 'contatto' },
                () => {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = originalBtnText;
                    showFormStatus('Grazie! La tua richiesta è stata inviata. Riceverai una email di conferma a breve.', 'success');
                    contactForm.reset();
                },
                (err) => {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = originalBtnText;
                    showFormStatus('Si è verificato un errore. Riprova più tardi.', 'error');
                    console.error('Contact form error:', err);
                }
            );
        });
    }

    // ─── 6b. Form Newsletter (footer) ────────────────────────────────────────
    const newsletterForm = document.getElementById('newsletterForm');
    const newsletterStatus = document.getElementById('newsletterStatus');

    if (newsletterForm) {
        newsletterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const emailInput = newsletterForm.querySelector('input[type="email"]');
            const email = emailInput ? emailInput.value.trim() : '';

            if (!email || !validateEmail(email)) {
                if (newsletterStatus) {
                    newsletterStatus.textContent = 'Inserisci un\'email valida.';
                    newsletterStatus.style.display = 'block';
                }
                return;
            }

            const btn = newsletterForm.querySelector('button');
            const origText = btn ? btn.innerHTML : '';
            if (btn) { btn.disabled = true; btn.innerHTML = '⏳'; }

            submitLead(
                { email, tipo: 'newsletter' },
                () => {
                    if (btn) { btn.disabled = false; btn.innerHTML = origText; }
                    newsletterForm.reset();
                    if (newsletterStatus) {
                        newsletterStatus.textContent = 'Iscritto! Controlla la tua email.';
                        newsletterStatus.style.color = '#4ade80';
                        newsletterStatus.style.display = 'block';
                    }
                },
                (err) => {
                    if (btn) { btn.disabled = false; btn.innerHTML = origText; }
                    if (newsletterStatus) {
                        newsletterStatus.textContent = 'Errore. Riprova più tardi.';
                        newsletterStatus.style.display = 'block';
                    }
                    console.error('Newsletter form error:', err);
                }
            );
        });
    }

    // ─── 6c. Form Lead Magnet ─────────────────────────────────────────────────
    const leadMagnetForm = document.getElementById('leadMagnetForm');
    const leadMagnetStatus = document.getElementById('leadMagnetStatus');

    if (leadMagnetForm) {
        leadMagnetForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const nome  = (leadMagnetForm.querySelector('#lm-name')?.value || '').trim();
            const email = (leadMagnetForm.querySelector('#lm-email')?.value || '').trim();

            if (!email || !validateEmail(email)) {
                if (leadMagnetStatus) {
                    leadMagnetStatus.textContent = 'Inserisci un\'email valida.';
                    leadMagnetStatus.style.display = 'block';
                }
                return;
            }

            const btn = leadMagnetForm.querySelector('button[type="submit"]');
            const origText = btn ? btn.innerHTML : '';
            if (btn) { btn.disabled = true; btn.innerHTML = '⏳ Invio...'; }

            submitLead(
                { nome, email, tipo: 'lead_magnet' },
                () => {
                    if (btn) { btn.disabled = false; btn.innerHTML = origText; }
                    leadMagnetForm.reset();
                    if (leadMagnetStatus) {
                        leadMagnetStatus.textContent = 'Controlla la tua email: ti abbiamo inviato la guida!';
                        leadMagnetStatus.style.color = '#4ade80';
                        leadMagnetStatus.style.display = 'block';
                    }
                },
                (err) => {
                    if (btn) { btn.disabled = false; btn.innerHTML = origText; }
                    if (leadMagnetStatus) {
                        leadMagnetStatus.textContent = 'Errore. Riprova più tardi.';
                        leadMagnetStatus.style.display = 'block';
                    }
                    console.error('Lead magnet form error:', err);
                }
            );
        });
    }

    // Helper: Email validation
    function validateEmail(email) {
        const re = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        return re.test(String(email).toLowerCase());
    }

    // Helper: Phone validation
    function validatePhone(phone) {
        const re = /^[+]?[0-9\s\-()]{7,15}$/;
        return re.test(String(phone).toLowerCase());
    }

    // Helper: Show Form Status Message (form contatto)
    function showFormStatus(msg, type) {
        formStatus.textContent = msg;
        formStatus.classList.add(type);
        formStatus.style.display = 'block';
        formStatus.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    // 7. Brand Tab Switcher
    const brandTabs = document.querySelectorAll('.brand-tab');
    const brandPanels = document.querySelectorAll('.brand-panel');

    brandTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const targetBrand = tab.getAttribute('data-brand');

            // Set active tab
            brandTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            // Toggle active panel with smooth animation trigger
            brandPanels.forEach(panel => {
                panel.classList.remove('active');
                if (panel.id === `brand-${targetBrand}`) {
                    panel.style.display = 'block';
                    panel.offsetHeight; // Force reflow
                    panel.classList.add('active');
                } else {
                    panel.style.display = 'none';
                }
            });
        });
    });

    // Initialize display state of inactive brand panels
    brandPanels.forEach(panel => {
        if (!panel.classList.contains('active')) {
            panel.style.display = 'none';
        }
    });

    // 8. Smart CTA Product buttons
    const requestProductButtons = document.querySelectorAll('.request-product-btn');
    const contactMessage = document.getElementById('message');
    const contactServiceSelect = document.getElementById('service-type');

    requestProductButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const productName = btn.getAttribute('data-product');
            const serviceCategory = btn.getAttribute('data-service');

            // Scroll to contact form smoothly
            const contactSection = document.getElementById('contatti');
            if (contactSection) {
                contactSection.scrollIntoView({ behavior: 'smooth' });
            }

            // Pre-fill message
            if (contactMessage) {
                contactMessage.value = `Salve, desidero maggiori informazioni e un preventivo personalizzato per l'applicazione del sistema impermeabilizzante "${productName}" per il mio progetto.`;
            }

            // Pre-select service dropdown category
            if (contactServiceSelect && serviceCategory) {
                contactServiceSelect.value = serviceCategory;
            }

        });
    });

    // ==========================================
    // 9. FLOATING CHATBOT & WHATSAPP WIDGET LOGIC
    // ==========================================
    const chatTrigger = document.getElementById('chatTrigger');
    const chatWindow = document.getElementById('chatWindow');
    const chatCloseBtn = document.getElementById('chatCloseBtn');
    const chatPopover = document.getElementById('chatPopover');
    const popoverClose = document.getElementById('popoverClose');
    const chatBadge = document.getElementById('chatBadge');
    const chatMessages = document.getElementById('chatMessages');
    const chatInputForm = document.getElementById('chatInputForm');
    const chatInputField = document.getElementById('chatInputField');
    const chatChipsContainer = document.getElementById('chatChipsContainer');
    
    const iconChat = chatTrigger.querySelector('.icon-chat');
    const iconClose = chatTrigger.querySelector('.icon-close');

    let hasOpenedChat = false;

    // Toggle Chat Window
    const toggleChat = () => {
        const isActive = chatWindow.classList.contains('active');
        
        if (isActive) {
            chatWindow.classList.remove('active');
            iconChat.style.display = 'block';
            iconClose.style.display = 'none';
        } else {
            chatWindow.classList.add('active');
            iconChat.style.display = 'none';
            iconClose.style.display = 'block';
            
            // Hide popover and badge on first open
            if (chatPopover) chatPopover.style.display = 'none';
            if (chatBadge) chatBadge.style.display = 'none';
            
            hasOpenedChat = true;
            
            // Scroll to bottom
            setTimeout(() => {
                chatMessages.scrollTop = chatMessages.scrollHeight;
            }, 100);
        }
    };

    if (chatTrigger) chatTrigger.addEventListener('click', toggleChat);
    if (chatCloseBtn) chatCloseBtn.addEventListener('click', toggleChat);

    // Close popover bubble
    if (popoverClose) {
        popoverClose.addEventListener('click', (e) => {
            e.stopPropagation(); // Avoid triggering chat open
            chatPopover.style.display = 'none';
            if (chatBadge) chatBadge.style.display = 'none';
        });
    }

    // Auto-trigger welcome popover after 5 seconds if chat not opened
    setTimeout(() => {
        if (!hasOpenedChat && chatPopover) {
            chatPopover.style.display = 'block';
            if (chatBadge) chatBadge.style.display = 'flex';
        }
    }, 5000);

    // Initial popover hidden state
    if (chatPopover) chatPopover.style.display = 'none';

    // Helper: Open WhatsApp
    function startWhatsAppChat(text) {
        const formattedText = encodeURIComponent(text);
        window.open(`https://wa.me/393490837861?text=${formattedText}`, '_blank');
    }

    // Helper: Get Current Time string
    function getCurrentTimeString() {
        const now = new Date();
        return now.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
    }

    // Helper: Add Message to Chat
    function addMessage(text, isUser = false) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${isUser ? 'user-message' : 'bot-message'}`;
        
        messageDiv.innerHTML = `
            <div class="message-content">${text}</div>
            <span class="message-time">${getCurrentTimeString()}</span>
        `;
        
        chatMessages.appendChild(messageDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    // Helper: Show/Hide Typing Indicator
    let typingIndicatorElement = null;
    function showTypingIndicator() {
        if (typingIndicatorElement) return;
        
        typingIndicatorElement = document.createElement('div');
        typingIndicatorElement.className = 'typing-indicator message bot-message';
        typingIndicatorElement.innerHTML = `
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
        `;
        
        chatMessages.appendChild(typingIndicatorElement);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    function removeTypingIndicator() {
        if (typingIndicatorElement) {
            typingIndicatorElement.remove();
            typingIndicatorElement = null;
        }
    }

    // Simulated Bot Reply with Typing Effect
    function botReply(responseText, delayMs = 1200) {
        showTypingIndicator();
        setTimeout(() => {
            removeTypingIndicator();
            addMessage(responseText, false);
        }, delayMs);
    }

    // Quick Replies Logic
    if (chatChipsContainer) {
        chatChipsContainer.addEventListener('click', (e) => {
            const chip = e.target.closest('.chat-chip');
            if (!chip) return;

            const action = chip.getAttribute('data-action');
            const chipText = chip.textContent;

            // Add user message
            addMessage(chipText, true);

            // Handle actions
            if (action === 'preventivo') {
                botReply("Certamente! Offriamo sopralluoghi gratuiti in tutto il Lazio per analizzare lo stato delle impermeabilizzazioni. Che tipo di struttura devi impermeabilizzare? (Terrazzo, Tetto, Fondazioni o altro?)");
                // Update chips to show sub-options
                setTimeout(() => {
                    chatChipsContainer.innerHTML = `
                        <button class="chat-chip" data-action="prev-terrazzo">Terrazzo/Balcone</button>
                        <button class="chat-chip" data-action="prev-tetto">Copertura/Tetto</button>
                        <button class="chat-chip" data-action="prev-interrati">Fondazioni/Interrati</button>
                        <button class="chat-chip" data-action="whatsapp-prev">🟢 WhatsApp Preventivi</button>
                    `;
                }, 1000);
            } 
            else if (action === 'infiltrazione') {
                botReply("Le infiltrazioni vanno trattate rapidamente per evitare danni strutturali! I nostri tecnici usano termocamere e igrometri per individuare la causa senza demolire. Vuoi pianificare un sopralluogo diagnostico gratuito?");
                setTimeout(() => {
                    chatChipsContainer.innerHTML = `
                        <button class="chat-chip" data-action="infil-sopralluogo">Pianifica Sopralluogo</button>
                        <button class="chat-chip" data-action="whatsapp-infil">🟢 Emergenza Infiltrazioni</button>
                        <button class="chat-chip" data-action="menu-principale">↩️ Menu Principale</button>
                    `;
                }, 1000);
            } 
            else if (action === 'resina') {
                botReply("La resina liquida poliuretanica (come il Sikalastic-612 o la Betonguaina di Nord Resine) è fantastica: crea un manto continuo elastico e calpestabile sopra le vecchie mattonelle, senza demolire nulla! Desideri maggiori dettagli sui materiali?");
                setTimeout(() => {
                    chatChipsContainer.innerHTML = `
                        <button class="chat-chip" data-action="resina-durata">Quanto dura?</button>
                        <button class="chat-chip" data-action="resina-costo">Quanto costa al mq?</button>
                        <button class="chat-chip" data-action="menu-principale">↩️ Menu Principale</button>
                    `;
                }, 1000);
            } 
            else if (action === 'whatsapp') {
                botReply("Ti sto collegando con un nostro operatore tecnico su WhatsApp...");
                setTimeout(() => {
                    startWhatsAppChat("Ciao ImperPro, ho aperto la chat sul vostro sito e desidero mettermi in contatto per un'assistenza tecnica.");
                }, 1200);
            }
            // Sub-actions
            else if (action === 'prev-terrazzo') {
                botReply("Ottimo. Per terrazzi e balconi usiamo sistemi liquidi in resina armata (Sikalastic o Betonguaina) che evitano le demolizioni. Posso collegarti su WhatsApp per calcolare una stima preliminare del prezzo?");
                showWhatsAppOption("Desidero un preventivo per l'impermeabilizzazione di un terrazzo/balcone.");
            }
            else if (action === 'prev-tetto') {
                botReply("Per le coperture e i tetti piani applichiamo membrane elastomeriche o poliurea a spruzzo ad asciugatura istantanea, ideale per capannoni e grandi metrature. Ti collego su WhatsApp per parlarne con un tecnico?");
                showWhatsAppOption("Desidero informazioni per l'impermeabilizzazione di un tetto/copertura industriale.");
            }
            else if (action === 'prev-interrati') {
                botReply("Per locali interrati, garage e cantine interveniamo dall'interno con malte osmotiche controspinta (come Nord Resine Osmocem) o iniezioni di resine idroattive bloccanti. Ti collego su WhatsApp per una consulenza?");
                showWhatsAppOption("Ho infiltrazioni in cantina/locali interrati e vorrei un preventivo.");
            }
            else if (action === 'whatsapp-prev') {
                startWhatsAppChat("Salve, vorrei richiedere un preventivo gratuito per un lavoro di impermeabilizzazione nel Lazio.");
            }
            else if (action === 'infil-sopralluogo') {
                botReply("Perfetto, organizziamo un sopralluogo tecnico gratuito con termocamera. Clicca sul link WhatsApp qui sotto per inviarci il tuo indirizzo o numero per concordare il giorno!");
                showWhatsAppOption("Vorrei prenotare un sopralluogo diagnostico gratuito per verificare un'infiltrazione d'acqua.");
            }
            else if (action === 'whatsapp-infil') {
                startWhatsAppChat("EMERGENZA INFILTRAZIONE: Salve, ho un'infiltrazione d'acqua in corso e vorrei essere contattato urgentemente da un tecnico.");
            }
            else if (action === 'resina-durata') {
                botReply("Questi sistemi in resina hanno una durata certificata eccezionale (fino a 25 anni a seconda del ciclo applicativo) e utilizzano materiali con marcatura CE dei principali produttori europei come Sika, Nord Resine e Index.");
                showMainMenuOption();
            }
            else if (action === 'resina-costo') {
                botReply("Il costo varia a seconda dello stato della pavimentazione, dei mq totali e dei dettagli tecnici (scarichi, giunti, ecc.). In media, l'impermeabilizzazione in resina senza demolire costa molto meno del rifacimento tradizionale con demolizione! Ti collego su WhatsApp per un preventivo di massima?");
                showWhatsAppOption("Vorrei conoscere orientativamente il costo al mq per un'impermeabilizzazione in resina.");
            }
            else if (action === 'menu-principale') {
                botReply("Ecco le opzioni principali. Come posso aiutarti?");
                showMainMenu();
            }
        });
    }

    function showWhatsAppOption(prefilledText) {
        setTimeout(() => {
            chatChipsContainer.innerHTML = `
                <button class="chat-chip" data-action="action-custom-wa" data-text="${prefilledText}">🟢 Procedi su WhatsApp</button>
                <button class="chat-chip" data-action="menu-principale">↩️ Menu Principale</button>
            `;
        }, 1000);
    }

    function showMainMenuOption() {
        setTimeout(() => {
            chatChipsContainer.innerHTML = `
                <button class="chat-chip" data-action="menu-principale">↩️ Menu Principale</button>
                <button class="chat-chip" data-action="whatsapp">🟢 Parla con un Tecnico</button>
            `;
        }, 1000);
    }

    function showMainMenu() {
        chatChipsContainer.innerHTML = `
            <button class="chat-chip" data-action="preventivo">💬 Richiedi Preventivo</button>
            <button class="chat-chip" data-action="infiltrazione">🔍 Problema Infiltrazione</button>
            <button class="chat-chip" data-action="resina">🧪 Sistemi in Resina</button>
            <button class="chat-chip" data-action="whatsapp">🟢 Parla su WhatsApp</button>
        `;
    }

    // Handle Custom Action from generated chips
    if (chatChipsContainer) {
        chatChipsContainer.addEventListener('click', (e) => {
            const chip = e.target.closest('.chat-chip');
            if (chip && chip.getAttribute('data-action') === 'action-custom-wa') {
                const text = chip.getAttribute('data-text');
                startWhatsAppChat(text);
            }
        });
    }

    // Input form text submission (Basic keyword bot)
    if (chatInputForm) {
        chatInputForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const query = chatInputField.value.trim();
            if (!query) return;

            // Add user message
            addMessage(query, true);
            chatInputField.value = '';

            const lowerQuery = query.toLowerCase();

            // Match keywords
            if (lowerQuery.includes('prezzo') || lowerQuery.includes('costo') || lowerQuery.includes('preventiv') || lowerQuery.includes('quanto cost') || lowerQuery.includes('cifra') || lowerQuery.includes('spesa')) {
                botReply("I nostri preventivi sono gratuiti e preceduti da un sopralluogo diagnostico. I prezzi variano in base alla metratura e allo stato dei supporti. Clicca su 'Preventivi WhatsApp' nei chip in basso per parlarne subito con noi!");
                showWhatsAppOption("Richiesta preventivo da chatbot del sito.");
            }
            else if (lowerQuery.includes('resina') || lowerQuery.includes('resine') || lowerQuery.includes('betonguaina') || lowerQuery.includes('sika') || lowerQuery.includes('sikalastic') || lowerQuery.includes('material')) {
                botReply("Utilizziamo membrane liquide poliuretaniche elastiche (Sika, Nord Resine, Index, Polymerbit) armate con tessuto speciale. Sono impermeabili al 100%, resistono al gelo/sole e sono calpestabili. Vuoi un preventivo per applicarle a casa tua?");
                showWhatsAppOption("Vorrei maggiori dettagli tecnici sui sistemi in resina.");
            }
            else if (lowerQuery.includes('infiltrazion') || lowerQuery.includes('acqua') || lowerQuery.includes('umid') || lowerQuery.includes('perdita') || lowerQuery.includes('risalita') || lowerQuery.includes('muffa')) {
                botReply("Purtroppo le infiltrazioni degradano rapidamente l'immobile. Risolviamo infiltrazioni su terrazzi, tetti, garage e cantine interrate con diagnosi strumentale gratuita (termocamera). Ti collego a WhatsApp per fissare un sopralluogo?");
                showWhatsAppOption("Ho un problema di infiltrazione/umidità e desidero un sopralluogo gratuito.");
            }
            else if (lowerQuery.includes('garanzia') || lowerQuery.includes('garant') || lowerQuery.includes('assicur') || lowerQuery.includes('postum')) {
                botReply("Tutti i nostri interventi sono coperti da una garanzia contrattuale scritta. Utilizziamo materiali certificati CE di Sika, Index, Nord Resine e Polymerbit, con copertura RC Professionale su ogni cantiere.");
                showMainMenuOption();
            }
            else if (lowerQuery.includes('lazio') || lowerQuery.includes('roma') || lowerQuery.includes('latina') || lowerQuery.includes('frosinone') || lowerQuery.includes('viterbo') || lowerQuery.includes('rieti') || lowerQuery.includes('dove')) {
                botReply("Operiamo in tutto il territorio del Lazio: Roma, Frosinone, Latina, Rieti e Viterbo. Il sopralluogo a casa o cantiere è sempre gratuito e senza impegno.");
                showMainMenuOption();
            }
            else if (lowerQuery.includes('contatt') || lowerQuery.includes('telefon') || lowerQuery.includes('chiama') || lowerQuery.includes('cellular') || lowerQuery.includes('recapit') || lowerQuery.includes('mail')) {
                botReply("Puoi chiamarci o scriverci su WhatsApp al numero +39 349 083 7861, oppure inviarci una mail a imperpro.lazio@gmail.com. Vuoi che avvii subito la chiamata WhatsApp?");
                showWhatsAppOption("Contatto diretto da chatbot.");
            }
            else {
                botReply("Grazie per la domanda! Non ho capito del tutto, ma puoi parlare direttamente con il nostro ufficio tecnico su WhatsApp cliccando sul pulsante qui sotto per ottenere una risposta immediata e precisa.");
                showWhatsAppOption(`Richiesta informazioni: ${query}`);
            }
        });
    }
});

// Spin animation rule injection dynamically for the button loader
const style = document.createElement('style');
style.textContent = `
    @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
    }
    .no-scroll {
        overflow: hidden;
    }
`;
document.head.appendChild(style);
