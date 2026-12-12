// Wordmill landing (/wordmill/), league join page (/wordmill/j/?c=CODE) and duel page (/wordmill/d/?c=ID, ?g=ID, ?daily=xx, ?live=ID, ?team=ID): texts in the app's 15 languages
// and the store links. Plain script, no build step; both pages load it with <script src>.
(function () {
  "use strict";

  var APP_STORE_ID = "6829465408";
  // App Store Connect → Apps → Wordmill → App Analytics → Acquisition → Campaigns → "Generate a Campaign Link"
  // shows the provider token (pt=…). Without it Apple ignores the ct= campaign token.
  var APP_STORE_PROVIDER = "";
  var PACKAGE = "com.mugilabs.wordmill";
  var ALPHABET = /[^ABCDEFGHJKLMNPQRSTUVWXYZ23456789]/g;

  var T = {
    en: { play: "Play in your browser", title: "Wordmill: daily word puzzles", invited: "You're invited to a Wordmill league!",
      lead: "Daily word puzzles in 15 languages: a word ladder, a word wheel and a proverb cipher.",
      joinLead: "Solve the five daily puzzles and compare scores with your friends every week.",
      code: "League code", copy: "Copy code", copied: "Copied!", open: "Already have Wordmill? Open the league",
      steps: "Install Wordmill and open it: you'll go straight to the league. If not, tap Leagues → Join with a code.",
      stepsIos: "Tap Copy code first, then install Wordmill. When you open it, tap Paste to join.",
      noCode: "This invite link is missing its code. Ask your friend to send it again.", duelInvited: "You've been challenged to a Wordmill Duel!", duelLead: "Same 16 letters for both of you, 60 seconds a round. Find more words than your friend.", duelOpen: "Already have Wordmill? Open the duel", duelSteps: "Install Wordmill and open it: the duel starts right away.", duelStepsIos: "Tap Copy link first, then install Wordmill. When you open it, tap Paste to start the duel.", copyLink: "Copy link", duelNoCode: "This challenge link is missing its code. Ask your friend to send it again.",
      gTitle: "Group duel", gLead: "Join the group duel: same letters for everyone, 24 hours.", gHost: "Started by {name}", gLeft: "{h} h {m} min left", gClosed: "This group is closed", gFull: "This group is full", gPlayers: "{n} players", gStand: "Standings", gSteps: "Install Wordmill and open it: the group duel opens right away.", gStepsIos: "Tap Copy link first, then install Wordmill. When you open it, tap Paste to join the group.", dTitle: "Daily Duel", dLead: "Same letters for everyone today. One ranked try: how many players can you beat?", dSteps: "Install Wordmill and open it: today's Daily Duel starts right away.", dStepsIos: "Tap Copy link first, then install Wordmill. When you open it, tap Paste to play the Daily Duel.", openApp: "Open in Wordmill",
      lTitle: "Live duel", lLead: "Your friend is waiting to play live — code {code}", lSteps: "Install Wordmill and open it: you'll join the live duel right away.", lStepsIos: "Tap Copy link first, then install Wordmill. When you open it, tap Paste to join the live duel.",
      tTitle: "Team duel", tLead: "Two teams, same letters, everyone at once — code {code}", tSteps: "Install Wordmill and open it: you'll join the team duel right away.", tStepsIos: "Tap Copy link first, then install Wordmill. When you open it, tap Paste to join the team duel." },
    tr: { play: "Tarayıcıda oyna", title: "Wordmill: günlük kelime bulmacaları", invited: "Bir Wordmill ligine davet edildin!",
      lead: "15 dilde günlük kelime bulmacaları: kelime merdiveni, kelime değirmeni ve atasözü şifresi.",
      joinLead: "Her gün beş bulmacayı çöz, puanlarını her hafta arkadaşlarınla karşılaştır.",
      code: "Lig kodu", copy: "Kodu kopyala", copied: "Kopyalandı!", open: "Wordmill yüklü mü? Ligi aç",
      steps: "Wordmill’i yükleyip aç: doğrudan lige gideceksin. Gitmezsen Ligler → Kodla katıl’a dokun.",
      stepsIos: "Önce Kodu kopyala’ya dokun, sonra Wordmill’i yükle. Açınca katılmak için Yapıştır’a dokun.",
      noCode: "Bu davet bağlantısında kod yok. Arkadaşından tekrar göndermesini iste.", duelInvited: "Wordmill Düellosu'na davet edildin!", duelLead: "İkinize de aynı 16 harf, tur başına 60 saniye. Arkadaşından çok kelime bul.", duelOpen: "Wordmill yüklü mü? Düelloyu aç", duelSteps: "Wordmill'i yükleyip aç: düello hemen başlar.", duelStepsIos: "Önce Bağlantıyı kopyala'ya dokun, sonra Wordmill'i yükle. Açınca düelloyu başlatmak için Yapıştır'a dokun.", copyLink: "Bağlantıyı kopyala", duelNoCode: "Bu düello bağlantısında kod yok. Arkadaşından tekrar göndermesini iste.",
      gTitle: "Grup düellosu", gLead: "Grup düellosuna katıl: herkese aynı harfler, 24 saat.", gHost: "Kuran: {name}", gLeft: "{h} sa {m} dk kaldı", gClosed: "Bu grup kapandı", gFull: "Bu grup dolu", gPlayers: "{n} oyuncu", gStand: "Sıralama", gSteps: "Wordmill'i yükleyip aç: grup düellosu hemen açılır.", gStepsIos: "Önce Bağlantıyı kopyala'ya dokun, sonra Wordmill'i yükle. Açınca gruba katılmak için Yapıştır'a dokun.", dTitle: "Günün Düellosu", dLead: "Bugün herkese aynı harfler. Tek sıralamalı hak: kaç oyuncuyu geçebilirsin?", dSteps: "Wordmill'i yükleyip aç: Günün Düellosu hemen başlar.", dStepsIos: "Önce Bağlantıyı kopyala'ya dokun, sonra Wordmill'i yükle. Açınca Günün Düellosu'nu oynamak için Yapıştır'a dokun.", openApp: "Wordmill'de aç",
      lTitle: "Canlı düello", lLead: "Arkadaşın canlı oynamak için bekliyor — kod {code}", lSteps: "Wordmill'i yükleyip aç: canlı düelloya hemen katılırsın.", lStepsIos: "Önce Bağlantıyı kopyala'ya dokun, sonra Wordmill'i yükle. Açınca canlı düelloya katılmak için Yapıştır'a dokun.",
      tTitle: "Takım düellosu", tLead: "İki takım, aynı harfler, herkes aynı anda — kod {code}", tSteps: "Wordmill'i yükleyip aç: takım düellosuna hemen katılırsın.", tStepsIos: "Önce Bağlantıyı kopyala'ya dokun, sonra Wordmill'i yükle. Açınca Yapıştır'a dokunarak takım düellosuna katıl." },
    de: { play: "Im Browser spielen", title: "Wordmill: tägliche Worträtsel", invited: "Du bist zu einer Wordmill-Liga eingeladen!",
      lead: "Tägliche Worträtsel in 15 Sprachen: Wortleiter, Wortrad und Sprichwort-Code.",
      joinLead: "Löse die fünf Tagesrätsel und vergleiche jede Woche deine Punkte mit Freunden.",
      code: "Liga-Code", copy: "Code kopieren", copied: "Kopiert!", open: "Hast du Wordmill schon? Liga öffnen",
      steps: "Installiere Wordmill und öffne es: Du landest direkt in der Liga. Sonst tippe auf Ligen → Mit Code beitreten.",
      stepsIos: "Tippe zuerst auf Code kopieren und installiere dann Wordmill. Tippe beim Öffnen auf Einsetzen, um beizutreten.",
      noCode: "In diesem Einladungslink fehlt der Code. Bitte deinen Freund, ihn noch einmal zu schicken.", duelInvited: "Du wurdest zu einem Wordmill-Duell herausgefordert!", duelLead: "Für euch beide dieselben 16 Buchstaben, 60 Sekunden pro Runde. Finde mehr Wörter als dein Freund.", duelOpen: "Hast du Wordmill schon? Duell öffnen", duelSteps: "Installiere Wordmill und öffne es: Das Duell startet sofort.", duelStepsIos: "Tippe zuerst auf Link kopieren und installiere dann Wordmill. Tippe beim Öffnen auf Einsetzen, um das Duell zu starten.", copyLink: "Link kopieren", duelNoCode: "In diesem Duell-Link fehlt der Code. Bitte deinen Freund, ihn noch einmal zu senden.",
      gTitle: "Gruppenduell", gLead: "Mach beim Gruppenduell mit: gleiche Buchstaben für alle, 24 Stunden.", gHost: "Gestartet von {name}", gLeft: "Noch {h} Std. {m} Min.", gClosed: "Diese Gruppe ist beendet", gFull: "Diese Gruppe ist voll", gPlayers: "{n} Spieler", gStand: "Rangliste", gSteps: "Installiere Wordmill und öffne es: Das Gruppenduell öffnet sich sofort.", gStepsIos: "Tippe zuerst auf Link kopieren und installiere dann Wordmill. Tippe beim Öffnen auf Einsetzen, um der Gruppe beizutreten.", dTitle: "Tagesduell", dLead: "Heute dieselben Buchstaben für alle. Ein gewerteter Versuch: Wie viele Spieler schlägst du?", dSteps: "Installiere Wordmill und öffne es: Das Tagesduell startet sofort.", dStepsIos: "Tippe zuerst auf Link kopieren und installiere dann Wordmill. Tippe beim Öffnen auf Einsetzen, um das Tagesduell zu spielen.", openApp: "In Wordmill öffnen",
      lTitle: "Live-Duell", lLead: "Dein Freund wartet auf ein Live-Spiel – Code {code}", lSteps: "Installiere Wordmill und öffne es: Du trittst dem Live-Duell sofort bei.", lStepsIos: "Tippe zuerst auf Link kopieren und installiere dann Wordmill. Tippe beim Öffnen auf Einsetzen, um dem Live-Duell beizutreten.",
      tTitle: "Teamduell", tLead: "Zwei Teams, gleiche Buchstaben, alle gleichzeitig – Code {code}", tSteps: "Installiere Wordmill und öffne es: Du bist sofort im Teamduell dabei.", tStepsIos: "Tippe zuerst auf Link kopieren und installiere dann Wordmill. Tippe beim Öffnen auf Einfügen, um dem Teamduell beizutreten." },
    fr: { play: "Jouer dans le navigateur", title: "Wordmill : énigmes de mots quotidiennes", invited: "Tu es invité dans une ligue Wordmill !",
      lead: "Des énigmes de mots chaque jour en 15 langues : échelle de mots, roue de lettres et proverbe codé.",
      joinLead: "Résous les cinq énigmes du jour et compare tes points avec tes amis chaque semaine.",
      code: "Code de la ligue", copy: "Copier le code", copied: "Copié !", open: "Tu as déjà Wordmill ? Ouvrir la ligue",
      steps: "Installe Wordmill et ouvre-le : tu arriveras directement dans la ligue. Sinon, touche Ligues → Rejoindre avec un code.",
      stepsIos: "Touche d’abord Copier le code, puis installe Wordmill. À l’ouverture, touche Coller pour rejoindre.",
      noCode: "Il manque le code dans ce lien d’invitation. Demande à ton ami de le renvoyer.", duelInvited: "On te défie en duel sur Wordmill !", duelLead: "Les mêmes 16 lettres pour vous deux, 60 secondes par manche. Trouve plus de mots que ton ami.", duelOpen: "Tu as déjà Wordmill ? Ouvrir le duel", duelSteps: "Installe Wordmill et ouvre-le : le duel commence tout de suite.", duelStepsIos: "Touche d’abord Copier le lien, puis installe Wordmill. À l’ouverture, touche Coller pour lancer le duel.", copyLink: "Copier le lien", duelNoCode: "Ce lien de duel n’a pas de code. Demande à ton ami de le renvoyer.",
      gTitle: "Duel de groupe", gLead: "Rejoins le duel de groupe : mêmes lettres pour tous, 24 heures.", gHost: "Lancé par {name}", gLeft: "Encore {h} h {m} min", gClosed: "Ce groupe est terminé", gFull: "Ce groupe est complet", gPlayers: "{n} joueurs", gStand: "Classement", gSteps: "Installe Wordmill et ouvre-le : le duel de groupe s’ouvre tout de suite.", gStepsIos: "Touche d’abord Copier le lien, puis installe Wordmill. À l’ouverture, touche Coller pour rejoindre le groupe.", dTitle: "Duel du jour", dLead: "Les mêmes lettres pour tous aujourd’hui. Un essai classé : combien de joueurs peux-tu battre ?", dSteps: "Installe Wordmill et ouvre-le : le Duel du jour commence tout de suite.", dStepsIos: "Touche d’abord Copier le lien, puis installe Wordmill. À l’ouverture, touche Coller pour jouer le Duel du jour.", openApp: "Ouvrir dans Wordmill",
      lTitle: "Duel en direct", lLead: "Ton ami t’attend pour jouer en direct — code {code}", lSteps: "Installe Wordmill et ouvre-le : tu rejoins le duel en direct tout de suite.", lStepsIos: "Touche d’abord Copier le lien, puis installe Wordmill. À l’ouverture, touche Coller pour rejoindre le duel en direct.",
      tTitle: "Duel d'équipes", tLead: "Deux équipes, les mêmes lettres, tous ensemble — code {code}", tSteps: "Installe Wordmill et ouvre-le : tu rejoins tout de suite le duel d'équipes.", tStepsIos: "Touche d'abord Copier le lien, puis installe Wordmill. À l'ouverture, touche Coller pour rejoindre le duel d'équipes." },
    es: { play: "Jugar en el navegador", title: "Wordmill: pasatiempos de palabras diarios", invited: "¡Te han invitado a una liga de Wordmill!",
      lead: "Pasatiempos de palabras diarios en 15 idiomas: escalera de palabras, rueda de letras y refrán cifrado.",
      joinLead: "Resuelve los cinco retos del día y compara tus puntos con tus amigos cada semana.",
      code: "Código de la liga", copy: "Copiar código", copied: "¡Copiado!", open: "¿Ya tienes Wordmill? Abrir la liga",
      steps: "Instala Wordmill y ábrelo: irás directo a la liga. Si no, toca Ligas → Unirse con un código.",
      stepsIos: "Toca primero Copiar código y luego instala Wordmill. Al abrirlo, toca Pegar para unirte.",
      noCode: "A este enlace de invitación le falta el código. Pide a tu amigo que lo envíe de nuevo.", duelInvited: "¡Te han retado a un duelo de Wordmill!", duelLead: "Las mismas 16 letras para los dos, 60 segundos por ronda. Encuentra más palabras que tu amigo.", duelOpen: "¿Ya tienes Wordmill? Abrir el duelo", duelSteps: "Instala Wordmill y ábrelo: el duelo empieza enseguida.", duelStepsIos: "Toca primero Copiar enlace y luego instala Wordmill. Al abrirlo, toca Pegar para empezar el duelo.", copyLink: "Copiar enlace", duelNoCode: "A este enlace de duelo le falta el código. Pide a tu amigo que lo envíe de nuevo.",
      gTitle: "Duelo en grupo", gLead: "Únete al duelo en grupo: mismas letras para todos, 24 horas.", gHost: "Creado por {name}", gLeft: "Quedan {h} h {m} min", gClosed: "Este grupo está cerrado", gFull: "Este grupo está lleno", gPlayers: "{n} jugadores", gStand: "Clasificación", gSteps: "Instala Wordmill y ábrelo: el duelo en grupo se abre enseguida.", gStepsIos: "Toca primero Copiar enlace y luego instala Wordmill. Al abrirlo, toca Pegar para unirte al grupo.", dTitle: "Duelo del día", dLead: "Hoy, las mismas letras para todos. Un intento clasificatorio: ¿a cuántos jugadores puedes superar?", dSteps: "Instala Wordmill y ábrelo: el Duelo del día empieza enseguida.", dStepsIos: "Toca primero Copiar enlace y luego instala Wordmill. Al abrirlo, toca Pegar para jugar el Duelo del día.", openApp: "Abrir en Wordmill",
      lTitle: "Duelo en vivo", lLead: "Tu amigo te espera para jugar en vivo: código {code}", lSteps: "Instala Wordmill y ábrelo: entrarás en el duelo en vivo enseguida.", lStepsIos: "Toca primero Copiar enlace y luego instala Wordmill. Al abrirlo, toca Pegar para unirte al duelo en vivo.",
      tTitle: "Duelo por equipos", tLead: "Dos equipos, las mismas letras, todos a la vez — código {code}", tSteps: "Instala Wordmill y ábrelo: te unirás al duelo por equipos enseguida.", tStepsIos: "Toca primero Copiar enlace y luego instala Wordmill. Al abrirlo, toca Pegar para unirte al duelo por equipos." },
    it: { play: "Gioca nel browser", title: "Wordmill: giochi di parole quotidiani", invited: "Sei stato invitato in una lega di Wordmill!",
      lead: "Giochi di parole ogni giorno in 15 lingue: scala di parole, ruota di lettere e proverbio cifrato.",
      joinLead: "Risolvi i cinque giochi del giorno e confronta i punti con i tuoi amici ogni settimana.",
      code: "Codice della lega", copy: "Copia codice", copied: "Copiato!", open: "Hai già Wordmill? Apri la lega",
      steps: "Installa Wordmill e aprilo: entrerai subito nella lega. Altrimenti tocca Leghe → Entra con un codice.",
      stepsIos: "Tocca prima Copia codice, poi installa Wordmill. Quando lo apri, tocca Incolla per entrare.",
      noCode: "In questo link d’invito manca il codice. Chiedi al tuo amico di rimandarlo.", duelInvited: "Sei stato sfidato a un duello di Wordmill!", duelLead: "Le stesse 16 lettere per entrambi, 60 secondi a round. Trova più parole del tuo amico.", duelOpen: "Hai già Wordmill? Apri il duello", duelSteps: "Installa Wordmill e aprilo: il duello parte subito.", duelStepsIos: "Tocca prima Copia link, poi installa Wordmill. Quando lo apri, tocca Incolla per iniziare il duello.", copyLink: "Copia link", duelNoCode: "In questo link del duello manca il codice. Chiedi al tuo amico di inviarlo di nuovo.",
      gTitle: "Duello di gruppo", gLead: "Unisciti al duello di gruppo: stesse lettere per tutti, 24 ore.", gHost: "Creato da {name}", gLeft: "Mancano {h} h {m} min", gClosed: "Questo gruppo è chiuso", gFull: "Questo gruppo è pieno", gPlayers: "{n} giocatori", gStand: "Classifica", gSteps: "Installa Wordmill e aprilo: il duello di gruppo si apre subito.", gStepsIos: "Tocca prima Copia link, poi installa Wordmill. Quando lo apri, tocca Incolla per entrare nel gruppo.", dTitle: "Duello del giorno", dLead: "Oggi stesse lettere per tutti. Un tentativo in classifica: quanti giocatori riesci a battere?", dSteps: "Installa Wordmill e aprilo: il Duello del giorno parte subito.", dStepsIos: "Tocca prima Copia link, poi installa Wordmill. Quando lo apri, tocca Incolla per giocare il Duello del giorno.", openApp: "Apri in Wordmill",
      lTitle: "Duello dal vivo", lLead: "Il tuo amico ti aspetta per giocare dal vivo — codice {code}", lSteps: "Installa Wordmill e aprilo: entri subito nel duello dal vivo.", lStepsIos: "Tocca prima Copia link, poi installa Wordmill. Quando lo apri, tocca Incolla per entrare nel duello dal vivo.",
      tTitle: "Duello a squadre", tLead: "Due squadre, le stesse lettere, tutti insieme — codice {code}", tSteps: "Installa Wordmill e aprilo: entrerai subito nel duello a squadre.", tStepsIos: "Tocca prima Copia link, poi installa Wordmill. Quando lo apri, tocca Incolla per entrare nel duello a squadre." },
    pt: { play: "Jogar no navegador", title: "Wordmill: jogos de palavras diários", invited: "Você foi convidado para uma liga do Wordmill!",
      lead: "Jogos de palavras diários em 15 idiomas: escada de palavras, roda de letras e provérbio cifrado.",
      joinLead: "Resolva os cinco desafios do dia e compare seus pontos com os amigos toda semana.",
      code: "Código da liga", copy: "Copiar código", copied: "Copiado!", open: "Já tem o Wordmill? Abrir a liga",
      steps: "Instale o Wordmill e abra: você vai direto para a liga. Se não for, toque em Ligas → Entrar com um código.",
      stepsIos: "Toque primeiro em Copiar código e depois instale o Wordmill. Ao abrir, toque em Colar para entrar.",
      noCode: "Falta o código neste link de convite. Peça ao seu amigo para enviá-lo de novo.", duelInvited: "Você foi desafiado para um duelo no Wordmill!", duelLead: "As mesmas 16 letras para os dois, 60 segundos por rodada. Encontre mais palavras que seu amigo.", duelOpen: "Já tem o Wordmill? Abrir o duelo", duelSteps: "Instale o Wordmill e abra: o duelo começa na hora.", duelStepsIos: "Toque primeiro em Copiar link e depois instale o Wordmill. Ao abrir, toque em Colar para começar o duelo.", copyLink: "Copiar link", duelNoCode: "Este link de duelo está sem código. Peça ao seu amigo para enviar de novo.",
      gTitle: "Duelo em grupo", gLead: "Entre no duelo em grupo: mesmas letras para todos, 24 horas.", gHost: "Criado por {name}", gLeft: "Faltam {h} h {m} min", gClosed: "Este grupo está encerrado", gFull: "Este grupo está cheio", gPlayers: "{n} jogadores", gStand: "Classificação", gSteps: "Instale o Wordmill e abra: o duelo em grupo abre na hora.", gStepsIos: "Toque primeiro em Copiar link e depois instale o Wordmill. Ao abrir, toque em Colar para entrar no grupo.", dTitle: "Duelo do dia", dLead: "Hoje, as mesmas letras para todos. Uma tentativa valendo ranking: quantos jogadores você consegue superar?", dSteps: "Instale o Wordmill e abra: o Duelo do dia começa na hora.", dStepsIos: "Toque primeiro em Copiar link e depois instale o Wordmill. Ao abrir, toque em Colar para jogar o Duelo do dia.", openApp: "Abrir no Wordmill",
      lTitle: "Duelo ao vivo", lLead: "Seu amigo está esperando para jogar ao vivo — código {code}", lSteps: "Instale o Wordmill e abra: você entra no duelo ao vivo na hora.", lStepsIos: "Toque primeiro em Copiar link e depois instale o Wordmill. Ao abrir, toque em Colar para entrar no duelo ao vivo.",
      tTitle: "Duelo em equipe", tLead: "Duas equipes, as mesmas letras, todos juntos — código {code}", tSteps: "Instale o Wordmill e abra: você entra no duelo em equipe na hora.", tStepsIos: "Toque primeiro em Copiar link e depois instale o Wordmill. Ao abrir, toque em Colar para entrar no duelo em equipe." },
    nl: { play: "Speel in je browser", title: "Wordmill: dagelijkse woordpuzzels", invited: "Je bent uitgenodigd voor een Wordmill-competitie!",
      lead: "Dagelijkse woordpuzzels in 15 talen: woordladder, letterrad en spreekwoordcode.",
      joinLead: "Los elke dag de vijf puzzels op en vergelijk elke week je punten met vrienden.",
      code: "Competitiecode", copy: "Code kopiëren", copied: "Gekopieerd!", open: "Heb je Wordmill al? Open de competitie",
      steps: "Installeer Wordmill en open het: je komt meteen in de competitie. Zo niet, tik op Competities → Meedoen met code.",
      stepsIos: "Tik eerst op Code kopiëren en installeer dan Wordmill. Tik bij het openen op Plak om mee te doen.",
      noCode: "Deze uitnodigingslink mist de code. Vraag je vriend om hem opnieuw te sturen.", duelInvited: "Je bent uitgedaagd voor een Wordmill-duel!", duelLead: "Dezelfde 16 letters voor jullie allebei, 60 seconden per ronde. Vind meer woorden dan je vriend.", duelOpen: "Heb je Wordmill al? Open het duel", duelSteps: "Installeer Wordmill en open het: het duel begint meteen.", duelStepsIos: "Tik eerst op Link kopiëren en installeer dan Wordmill. Tik bij het openen op Plak om het duel te starten.", copyLink: "Link kopiëren", duelNoCode: "Deze duellink mist de code. Vraag je vriend om hem opnieuw te sturen.",
      gTitle: "Groepsduel", gLead: "Doe mee aan het groepsduel: dezelfde letters voor iedereen, 24 uur.", gHost: "Gestart door {name}", gLeft: "Nog {h} u {m} min", gClosed: "Deze groep is gesloten", gFull: "Deze groep is vol", gPlayers: "{n} spelers", gStand: "Stand", gSteps: "Installeer Wordmill en open het: het groepsduel opent meteen.", gStepsIos: "Tik eerst op Link kopiëren en installeer dan Wordmill. Tik bij het openen op Plak om mee te doen met de groep.", dTitle: "Dagduel", dLead: "Vandaag dezelfde letters voor iedereen. Eén telbare poging: hoeveel spelers versla jij?", dSteps: "Installeer Wordmill en open het: het Dagduel begint meteen.", dStepsIos: "Tik eerst op Link kopiëren en installeer dan Wordmill. Tik bij het openen op Plak om het Dagduel te spelen.", openApp: "Openen in Wordmill",
      lTitle: "Live duel", lLead: "Je vriend wacht om live te spelen — code {code}", lSteps: "Installeer Wordmill en open het: je doet meteen mee aan het live duel.", lStepsIos: "Tik eerst op Link kopiëren en installeer dan Wordmill. Tik bij het openen op Plak om mee te doen aan het live duel.",
      tTitle: "Teamduel", tLead: "Twee teams, dezelfde letters, iedereen tegelijk — code {code}", tSteps: "Installeer Wordmill en open het: je doet meteen mee aan het teamduel.", tStepsIos: "Tik eerst op Link kopiëren en installeer dan Wordmill. Tik bij het openen op Plak om mee te doen aan het teamduel." },
    pl: { play: "Graj w przeglądarce", title: "Wordmill: codzienne łamigłówki słowne", invited: "Zaproszono cię do ligi Wordmill!",
      lead: "Codzienne łamigłówki słowne w 15 językach: drabina słów, koło liter i szyfr przysłów.",
      joinLead: "Rozwiązuj pięć codziennych łamigłówek i co tydzień porównuj wyniki ze znajomymi.",
      code: "Kod ligi", copy: "Kopiuj kod", copied: "Skopiowano!", open: "Masz już Wordmill? Otwórz ligę",
      steps: "Zainstaluj Wordmill i otwórz: trafisz prosto do ligi. Jeśli nie, stuknij Ligi → Dołącz z kodem.",
      stepsIos: "Najpierw stuknij Kopiuj kod, potem zainstaluj Wordmill. Po otwarciu stuknij Wklej, aby dołączyć.",
      noCode: "W tym linku z zaproszeniem brakuje kodu. Poproś znajomego, by wysłał go ponownie.", duelInvited: "Wyzwano cię na pojedynek w Wordmill!", duelLead: "Te same 16 liter dla was obojga, 60 sekund na rundę. Znajdź więcej słów niż twój znajomy.", duelOpen: "Masz już Wordmill? Otwórz pojedynek", duelSteps: "Zainstaluj Wordmill i otwórz go: pojedynek zacznie się od razu.", duelStepsIos: "Najpierw dotknij Kopiuj link, potem zainstaluj Wordmill. Po otwarciu dotknij Wklej, aby zacząć pojedynek.", copyLink: "Kopiuj link", duelNoCode: "W tym linku do pojedynku brakuje kodu. Poproś znajomego, żeby wysłał go jeszcze raz.",
      gTitle: "Pojedynek grupowy", gLead: "Dołącz do pojedynku grupowego: te same litery dla wszystkich, 24 godziny.", gHost: "Założyciel: {name}", gLeft: "Zostało: {h} godz. {m} min", gClosed: "Ta grupa jest zamknięta", gFull: "Ta grupa jest pełna", gPlayers: "Gracze: {n}", gStand: "Ranking", gSteps: "Zainstaluj Wordmill i otwórz go: pojedynek grupowy otworzy się od razu.", gStepsIos: "Najpierw dotknij Kopiuj link, potem zainstaluj Wordmill. Po otwarciu dotknij Wklej, aby dołączyć do grupy.", dTitle: "Pojedynek dnia", dLead: "Dziś te same litery dla wszystkich. Jedna rankingowa próba: ilu graczy pokonasz?", dSteps: "Zainstaluj Wordmill i otwórz go: Pojedynek dnia zacznie się od razu.", dStepsIos: "Najpierw dotknij Kopiuj link, potem zainstaluj Wordmill. Po otwarciu dotknij Wklej, aby zagrać w Pojedynek dnia.", openApp: "Otwórz w Wordmill",
      lTitle: "Pojedynek na żywo", lLead: "Znajomy czeka na grę na żywo — kod {code}", lSteps: "Zainstaluj Wordmill i otwórz go: od razu dołączysz do pojedynku na żywo.", lStepsIos: "Najpierw dotknij Kopiuj link, potem zainstaluj Wordmill. Po otwarciu dotknij Wklej, aby dołączyć do pojedynku na żywo.",
      tTitle: "Pojedynek drużynowy", tLead: "Dwie drużyny, te same litery, wszyscy naraz — kod {code}", tSteps: "Zainstaluj Wordmill i otwórz: od razu dołączysz do pojedynku drużynowego.", tStepsIos: "Najpierw dotknij Kopiuj link, a potem zainstaluj Wordmill. Po otwarciu dotknij Wklej, aby dołączyć do pojedynku drużynowego." },
    sv: { play: "Spela i webbläsaren", title: "Wordmill: dagliga ordpussel", invited: "Du är inbjuden till en Wordmill-liga!",
      lead: "Dagliga ordpussel på 15 språk: ordstege, bokstavshjul och ordspråkskod.",
      joinLead: "Lös dagens fem pussel och jämför poängen med dina vänner varje vecka.",
      code: "Ligakod", copy: "Kopiera kod", copied: "Kopierat!", open: "Har du redan Wordmill? Öppna ligan",
      steps: "Installera Wordmill och öppna appen: du kommer direkt till ligan. Annars trycker du på Ligor → Gå med med kod.",
      stepsIos: "Tryck först på Kopiera kod och installera sedan Wordmill. Tryck på Klistra in när du öppnar appen.",
      noCode: "Den här inbjudningslänken saknar kod. Be din vän att skicka den igen.", duelInvited: "Du har utmanats på duell i Wordmill!", duelLead: "Samma 16 bokstäver för er båda, 60 sekunder per runda. Hitta fler ord än din vän.", duelOpen: "Har du redan Wordmill? Öppna duellen", duelSteps: "Installera Wordmill och öppna det: duellen börjar direkt.", duelStepsIos: "Tryck först på Kopiera länk och installera sedan Wordmill. Tryck på Klistra in när du öppnar det för att starta duellen.", copyLink: "Kopiera länk", duelNoCode: "Den här duellänken saknar kod. Be din vän skicka den igen.",
      gTitle: "Gruppduell", gLead: "Var med i gruppduellen: samma bokstäver för alla, 24 timmar.", gHost: "Startad av {name}", gLeft: "{h} tim {m} min kvar", gClosed: "Den här gruppen är stängd", gFull: "Den här gruppen är full", gPlayers: "{n} spelare", gStand: "Ställning", gSteps: "Installera Wordmill och öppna det: gruppduellen öppnas direkt.", gStepsIos: "Tryck först på Kopiera länk och installera sedan Wordmill. Tryck på Klistra in när du öppnar det för att gå med i gruppen.", dTitle: "Dagens duell", dLead: "Samma bokstäver för alla i dag. Ett rankat försök: hur många spelare slår du?", dSteps: "Installera Wordmill och öppna det: Dagens duell börjar direkt.", dStepsIos: "Tryck först på Kopiera länk och installera sedan Wordmill. Tryck på Klistra in när du öppnar det för att spela Dagens duell.", openApp: "Öppna i Wordmill",
      lTitle: "Liveduell", lLead: "Din vän väntar på att spela live – kod {code}", lSteps: "Installera Wordmill och öppna det: du går direkt med i liveduellen.", lStepsIos: "Tryck först på Kopiera länk och installera sedan Wordmill. Tryck på Klistra in när du öppnar det för att gå med i liveduellen.",
      tTitle: "Lagduell", tLead: "Två lag, samma bokstäver, alla samtidigt – kod {code}", tSteps: "Installera Wordmill och öppna det: du går direkt med i lagduellen.", tStepsIos: "Tryck först på Kopiera länk och installera sedan Wordmill. Tryck på Klistra in när du öppnar det för att gå med i lagduellen." },
    da: { play: "Spil i browseren", title: "Wordmill: daglige ordgåder", invited: "Du er inviteret til en Wordmill-liga!",
      lead: "Daglige ordgåder på 15 sprog: ordstige, bogstavhjul og ordsprogskode.",
      joinLead: "Løs dagens fem opgaver, og sammenlign point med dine venner hver uge.",
      code: "Ligakode", copy: "Kopiér kode", copied: "Kopieret!", open: "Har du allerede Wordmill? Åbn ligaen",
      steps: "Installer Wordmill, og åbn appen: du kommer direkte ind i ligaen. Ellers tryk på Ligaer → Deltag med kode.",
      stepsIos: "Tryk først på Kopiér kode, og installer så Wordmill. Tryk på Indsæt, når du åbner appen.",
      noCode: "Dette invitationslink mangler koden. Bed din ven om at sende det igen.", duelInvited: "Du er blevet udfordret til en Wordmill-duel!", duelLead: "De samme 16 bogstaver til jer begge, 60 sekunder pr. runde. Find flere ord end din ven.", duelOpen: "Har du allerede Wordmill? Åbn duellen", duelSteps: "Installer Wordmill, og åbn det: duellen starter med det samme.", duelStepsIos: "Tryk først på Kopiér link, og installer så Wordmill. Tryk på Indsæt, når du åbner det, for at starte duellen.", copyLink: "Kopiér link", duelNoCode: "Dette duellink mangler koden. Bed din ven om at sende det igen.",
      gTitle: "Gruppeduel", gLead: "Vær med i gruppeduellen: samme bogstaver for alle, 24 timer.", gHost: "Startet af {name}", gLeft: "{h} t {m} min tilbage", gClosed: "Denne gruppe er lukket", gFull: "Denne gruppe er fuld", gPlayers: "{n} spillere", gStand: "Stilling", gSteps: "Installer Wordmill, og åbn det: gruppeduellen åbner med det samme.", gStepsIos: "Tryk først på Kopiér link, og installer så Wordmill. Tryk på Indsæt, når du åbner det, for at deltage i gruppen.", dTitle: "Dagens duel", dLead: "Samme bogstaver for alle i dag. Ét rangeret forsøg: hvor mange spillere kan du slå?", dSteps: "Installer Wordmill, og åbn det: Dagens duel starter med det samme.", dStepsIos: "Tryk først på Kopiér link, og installer så Wordmill. Tryk på Indsæt, når du åbner det, for at spille Dagens duel.", openApp: "Åbn i Wordmill",
      lTitle: "Liveduel", lLead: "Din ven venter på at spille live – kode {code}", lSteps: "Installer Wordmill, og åbn det: du deltager i liveduellen med det samme.", lStepsIos: "Tryk først på Kopiér link, og installer så Wordmill. Tryk på Indsæt, når du åbner det, for at deltage i liveduellen.",
      tTitle: "Holdduel", tLead: "To hold, de samme bogstaver, alle på én gang – kode {code}", tSteps: "Installer Wordmill, og åbn det: du deltager i holdduellen med det samme.", tStepsIos: "Tryk først på Kopiér link, og installer så Wordmill. Tryk på Indsæt, når du åbner det, for at deltage i holdduellen." },
    no: { play: "Spill i nettleseren", title: "Wordmill: daglige ordgåter", invited: "Du er invitert til en Wordmill-liga!",
      lead: "Daglige ordgåter på 15 språk: ordstige, bokstavhjul og ordtakskode.",
      joinLead: "Løs dagens fem oppgaver, og sammenlign poengene med vennene dine hver uke.",
      code: "Ligakode", copy: "Kopier kode", copied: "Kopiert!", open: "Har du allerede Wordmill? Åpne ligaen",
      steps: "Installer Wordmill og åpne appen: du kommer rett inn i ligaen. Hvis ikke, trykk på Ligaer → Bli med med kode.",
      stepsIos: "Trykk først på Kopier kode, og installer så Wordmill. Trykk på Lim inn når du åpner appen.",
      noCode: "Denne invitasjonslenken mangler koden. Be vennen din sende den på nytt.", duelInvited: "Du er utfordret til en Wordmill-duell!", duelLead: "De samme 16 bokstavene til dere begge, 60 sekunder per runde. Finn flere ord enn vennen din.", duelOpen: "Har du allerede Wordmill? Åpne duellen", duelSteps: "Installer Wordmill og åpne det: duellen starter med en gang.", duelStepsIos: "Trykk først på Kopier lenke, og installer så Wordmill. Trykk på Lim inn når du åpner det, for å starte duellen.", copyLink: "Kopier lenke", duelNoCode: "Denne duellenken mangler koden. Be vennen din sende den på nytt.",
      gTitle: "Gruppeduell", gLead: "Bli med i gruppeduellen: samme bokstaver for alle, 24 timer.", gHost: "Startet av {name}", gLeft: "{h} t {m} min igjen", gClosed: "Denne gruppen er stengt", gFull: "Denne gruppen er full", gPlayers: "{n} spillere", gStand: "Stilling", gSteps: "Installer Wordmill og åpne det: gruppeduellen åpnes med en gang.", gStepsIos: "Trykk først på Kopier lenke, og installer så Wordmill. Trykk på Lim inn når du åpner det, for å bli med i gruppen.", dTitle: "Dagens duell", dLead: "Samme bokstaver for alle i dag. Ett rangert forsøk: hvor mange spillere kan du slå?", dSteps: "Installer Wordmill og åpne det: Dagens duell starter med en gang.", dStepsIos: "Trykk først på Kopier lenke, og installer så Wordmill. Trykk på Lim inn når du åpner det, for å spille Dagens duell.", openApp: "Åpne i Wordmill",
      lTitle: "Liveduell", lLead: "Vennen din venter på å spille live – kode {code}", lSteps: "Installer Wordmill og åpne det: du blir med i liveduellen med en gang.", lStepsIos: "Trykk først på Kopier lenke, og installer så Wordmill. Trykk på Lim inn når du åpner det, for å bli med i liveduellen.",
      tTitle: "Lagduell", tLead: "To lag, de samme bokstavene, alle samtidig – kode {code}", tSteps: "Installer Wordmill og åpne det: du blir med i lagduellen med en gang.", tStepsIos: "Trykk først på Kopier lenke, og installer så Wordmill. Trykk på Lim inn når du åpner det, for å bli med i lagduellen." },
    cs: { play: "Hrát v prohlížeči", title: "Wordmill: denní slovní hádanky", invited: "Máš pozvánku do ligy Wordmill!",
      lead: "Denní slovní hádanky v 15 jazycích: slovní žebřík, kolo písmen a šifra přísloví.",
      joinLead: "Vyřeš pět denních hádanek a každý týden porovnávej body s přáteli.",
      code: "Kód ligy", copy: "Kopírovat kód", copied: "Zkopírováno!", open: "Už máš Wordmill? Otevřít ligu",
      steps: "Nainstaluj Wordmill a otevři ho: dostaneš se rovnou do ligy. Když ne, klepni na Ligy → Připojit se kódem.",
      stepsIos: "Nejdřív klepni na Kopírovat kód a pak nainstaluj Wordmill. Po otevření klepni na Vložit.",
      noCode: "V tomhle odkazu s pozvánkou chybí kód. Popros kamaráda, ať ho pošle znovu.", duelInvited: "Byl jsi vyzván na souboj ve Wordmillu!", duelLead: "Stejných 16 písmen pro oba, 60 sekund na kolo. Najdi víc slov než tvůj kamarád.", duelOpen: "Už máš Wordmill? Otevřít souboj", duelSteps: "Nainstaluj Wordmill a otevři ho: souboj hned začne.", duelStepsIos: "Nejdřív klepni na Kopírovat odkaz, pak nainstaluj Wordmill. Po otevření klepni na Vložit a souboj začne.", copyLink: "Kopírovat odkaz", duelNoCode: "V tomto odkazu na souboj chybí kód. Požádej kamaráda, ať ho pošle znovu.",
      gTitle: "Skupinový souboj", gLead: "Přidej se ke skupinovému souboji: stejná písmena pro všechny, 24 hodin.", gHost: "Založil(a): {name}", gLeft: "Zbývá {h} h {m} min", gClosed: "Tato skupina je uzavřená", gFull: "Tato skupina je plná", gPlayers: "Hráči: {n}", gStand: "Pořadí", gSteps: "Nainstaluj Wordmill a otevři ho: skupinový souboj se hned otevře.", gStepsIos: "Nejdřív klepni na Kopírovat odkaz, pak nainstaluj Wordmill. Po otevření klepni na Vložit a přidáš se ke skupině.", dTitle: "Souboj dne", dLead: "Dnes stejná písmena pro všechny. Jeden hodnocený pokus: kolik hráčů porazíš?", dSteps: "Nainstaluj Wordmill a otevři ho: Souboj dne hned začne.", dStepsIos: "Nejdřív klepni na Kopírovat odkaz, pak nainstaluj Wordmill. Po otevření klepni na Vložit a zahraješ si Souboj dne.", openApp: "Otevřít ve Wordmillu",
      lTitle: "Souboj naživo", lLead: "Kamarád čeká na hru naživo — kód {code}", lSteps: "Nainstaluj Wordmill a otevři ho: hned se připojíš k souboji naživo.", lStepsIos: "Nejdřív klepni na Kopírovat odkaz, pak nainstaluj Wordmill. Po otevření klepni na Vložit a připojíš se k souboji naživo.",
      tTitle: "Týmový souboj", tLead: "Dva týmy, stejná písmena, všichni najednou — kód {code}", tSteps: "Nainstaluj Wordmill a otevři ho: hned se připojíš k týmovému souboji.", tStepsIos: "Nejdřív klepni na Kopírovat odkaz a pak nainstaluj Wordmill. Po otevření klepni na Vložit a připoj se k týmovému souboji." },
    ro: { play: "Joacă în browser", title: "Wordmill: jocuri de cuvinte zilnice", invited: "Ai fost invitat într-o ligă Wordmill!",
      lead: "Jocuri de cuvinte zilnice în 15 limbi: scara cuvintelor, roata literelor și proverbul cifrat.",
      joinLead: "Rezolvă cele cinci jocuri ale zilei și compară punctele cu prietenii în fiecare săptămână.",
      code: "Codul ligii", copy: "Copiază codul", copied: "Copiat!", open: "Ai deja Wordmill? Deschide liga",
      steps: "Instalează Wordmill și deschide-l: ajungi direct în ligă. Dacă nu, atinge Ligi → Intră cu un cod.",
      stepsIos: "Atinge întâi Copiază codul, apoi instalează Wordmill. Când îl deschizi, atinge Lipește ca să intri.",
      noCode: "Acestui link de invitație îi lipsește codul. Roagă-ți prietenul să-l trimită din nou.", duelInvited: "Ai fost provocat la un duel Wordmill!", duelLead: "Aceleași 16 litere pentru amândoi, 60 de secunde pe rundă. Găsește mai multe cuvinte decât prietenul tău.", duelOpen: "Ai deja Wordmill? Deschide duelul", duelSteps: "Instalează Wordmill și deschide-l: duelul începe imediat.", duelStepsIos: "Atinge mai întâi Copiază linkul, apoi instalează Wordmill. Când îl deschizi, atinge Lipește ca să începi duelul.", copyLink: "Copiază linkul", duelNoCode: "Acestui link de duel îi lipsește codul. Roagă-ți prietenul să-l trimită din nou.",
      gTitle: "Duel de grup", gLead: "Intră în duelul de grup: aceleași litere pentru toți, 24 de ore.", gHost: "Creat de {name}", gLeft: "Mai sunt {h} h {m} min", gClosed: "Acest grup s-a închis", gFull: "Acest grup e plin", gPlayers: "Jucători: {n}", gStand: "Clasament", gSteps: "Instalează Wordmill și deschide-l: duelul de grup se deschide imediat.", gStepsIos: "Atinge mai întâi Copiază linkul, apoi instalează Wordmill. Când îl deschizi, atinge Lipește ca să intri în grup.", dTitle: "Duelul zilei", dLead: "Azi aceleași litere pentru toți. O încercare clasată: pe câți jucători poți depăși?", dSteps: "Instalează Wordmill și deschide-l: Duelul zilei începe imediat.", dStepsIos: "Atinge mai întâi Copiază linkul, apoi instalează Wordmill. Când îl deschizi, atinge Lipește ca să joci Duelul zilei.", openApp: "Deschide în Wordmill",
      lTitle: "Duel live", lLead: "Prietenul tău te așteaptă să jucați live — cod {code}", lSteps: "Instalează Wordmill și deschide-l: intri imediat în duelul live.", lStepsIos: "Atinge mai întâi Copiază linkul, apoi instalează Wordmill. Când îl deschizi, atinge Lipește ca să intri în duelul live.",
      tTitle: "Duel pe echipe", tLead: "Două echipe, aceleași litere, toți deodată — cod {code}", tSteps: "Instalează Wordmill și deschide-l: intri imediat în duelul pe echipe.", tStepsIos: "Atinge mai întâi Copiază linkul, apoi instalează Wordmill. Când îl deschizi, atinge Lipește ca să intri în duelul pe echipe." },
    id: { play: "Main di browser", title: "Wordmill: teka-teki kata harian", invited: "Kamu diundang ke liga Wordmill!",
      lead: "Teka-teki kata harian dalam 15 bahasa: tangga kata, roda huruf, dan sandi peribahasa.",
      joinLead: "Selesaikan lima teka-teki harian dan bandingkan skormu dengan teman setiap minggu.",
      code: "Kode liga", copy: "Salin kode", copied: "Tersalin!", open: "Sudah punya Wordmill? Buka liganya",
      steps: "Pasang Wordmill lalu buka: kamu langsung masuk ke liga. Kalau tidak, ketuk Liga → Gabung dengan kode.",
      stepsIos: "Ketuk Salin kode dulu, lalu pasang Wordmill. Saat membukanya, ketuk Tempel untuk bergabung.",
      noCode: "Tautan undangan ini tidak berisi kode. Minta temanmu mengirimkannya lagi.", duelInvited: "Kamu ditantang duel Wordmill!", duelLead: "16 huruf yang sama untuk kalian berdua, 60 detik per ronde. Temukan lebih banyak kata dari temanmu.", duelOpen: "Sudah punya Wordmill? Buka duelnya", duelSteps: "Pasang Wordmill lalu buka: duel langsung dimulai.", duelStepsIos: "Ketuk Salin tautan dulu, lalu pasang Wordmill. Saat dibuka, ketuk Tempel untuk memulai duel.", copyLink: "Salin tautan", duelNoCode: "Tautan duel ini tidak berisi kode. Minta temanmu mengirimkannya lagi.",
      gTitle: "Duel Grup", gLead: "Ikut duel grup: huruf sama untuk semua, 24 jam.", gHost: "Dibuat oleh {name}", gLeft: "Sisa {h} j {m} mnt", gClosed: "Grup ini sudah ditutup", gFull: "Grup ini sudah penuh", gPlayers: "{n} pemain", gStand: "Klasemen", gSteps: "Pasang Wordmill lalu buka: duel grup langsung terbuka.", gStepsIos: "Ketuk Salin tautan dulu, lalu pasang Wordmill. Saat dibuka, ketuk Tempel untuk bergabung ke grup.", dTitle: "Duel Harian", dLead: "Huruf sama untuk semua hari ini. Satu kesempatan berperingkat: berapa banyak pemain yang bisa kamu kalahkan?", dSteps: "Pasang Wordmill lalu buka: Duel Harian langsung dimulai.", dStepsIos: "Ketuk Salin tautan dulu, lalu pasang Wordmill. Saat dibuka, ketuk Tempel untuk main Duel Harian.", openApp: "Buka di Wordmill",
      lTitle: "Duel Langsung", lLead: "Temanmu menunggu untuk main langsung — kode {code}", lSteps: "Pasang Wordmill lalu buka: kamu langsung masuk ke duel langsung.", lStepsIos: "Ketuk Salin tautan dulu, lalu pasang Wordmill. Saat dibuka, ketuk Tempel untuk bergabung ke duel langsung.",
      tTitle: "Duel Tim", tLead: "Dua tim, huruf yang sama, semua bersamaan — kode {code}", tSteps: "Pasang Wordmill lalu buka: kamu langsung bergabung ke Duel Tim.", tStepsIos: "Ketuk Salin tautan dulu, lalu pasang Wordmill. Saat membukanya, ketuk Tempel untuk bergabung ke Duel Tim." }
  };
  // Google Play badge files per language (Apple's badge is the English one, img/app-store.svg).
  var PLAY_BADGE = { en: "en", tr: "tr", de: "de", fr: "fr", es: "es", it: "it", pt: "pt-br", nl: "nl", pl: "pl",
    sv: "sv", da: "da", no: "no", cs: "cs", ro: "ro", id: "id" };

  function pick(code) {
    code = (code || "").toLowerCase();
    if (code === "nb" || code === "nn") code = "no";
    if (code === "in") code = "id";
    return T[code] ? code : null;
  }

  /** ?l= (the sharer's puzzle language) or `fallback` (a Daily Duel link's language) first, then the browser's languages, then English. */
  function language(params, fallback) {
    var fromLink = pick(params.get("l")) || pick(fallback);
    if (fromLink) return fromLink;
    var list = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || "en"];
    for (var i = 0; i < list.length; i++) {
      var lang = pick(String(list[i]).split("-")[0]);
      if (lang) return lang;
    }
    return "en";
  }

  var ua = navigator.userAgent || "";
  var ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var android = /Android/.test(ua);

  function appStore(campaign) {
    return "https://apps.apple.com/app/apple-store/id" + APP_STORE_ID + "?" +
      (APP_STORE_PROVIDER ? "pt=" + APP_STORE_PROVIDER + "&" : "") + "ct=" + encodeURIComponent(campaign) + "&mt=8";
  }

  /** Play hands `referrer` back to the app on first launch (Install Referrer API, core/InstallReferrer.kt). */
  function googlePlay(referrer) {
    return "https://play.google.com/store/apps/details?id=" + PACKAGE + "&referrer=" + encodeURIComponent(referrer);
  }

  /** `base` leads from the page to /wordmill/ ("" or "../"). */
  function badges(el, lang, apple, play, base) {
    var g = PLAY_BADGE[lang];
    el.innerHTML =
      '<a class="badge apple" id="appstore" href="' + apple + '"><img alt="Download on the App Store" src="' + base + 'img/app-store.svg"></a>' +
      '<a class="badge play" id="play" href="' + play + '"><img alt="Get it on Google Play" src="https://play.google.com/intl/en_us/badges/static/images/badges/' + g + '_badge_web_generic.png"' +
      ' onerror="this.onerror=null;this.src=\'https://play.google.com/intl/en_us/badges/static/images/badges/en_badge_web_generic.png\'"></a>';
    // Phones see their own store first; computers see both.
    if (android) el.insertBefore(el.lastChild, el.firstChild);
    if (ios || android) el.children[1].classList.add("other");
  }

  function texts(lang) {
    var t = T[lang];
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-t]").forEach(function (el) { el.textContent = t[el.getAttribute("data-t")]; });
    return t;
  }

  function copy(text, done) {
    function fallback() {
      var area = document.createElement("textarea");
      area.value = text; area.setAttribute("readonly", ""); area.style.position = "fixed"; area.style.opacity = "0";
      document.body.appendChild(area); area.select();
      try { document.execCommand("copy"); } catch (e) { /* nothing more to try */ }
      document.body.removeChild(area);
      if (done) done();
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback);
    else fallback();
  }

  // Live group standings (1.6): the browser signs in anonymously (Firebase Auth REST, the apps' public web key) and
  // reads groups/{id} and its runs like the apps do (rules: signed in, list limit <= 50). The refresh token is kept, so
  // a returning visitor reuses one anonymous account. Anything failing just leaves the standings hidden.
  var FIREBASE_KEY = "AIzaSyDfSM6ooovR8S2sPbaF4bycShwj3W8KI0o";
  var FIRESTORE = "https://firestore.googleapis.com/v1/projects/word-3198c/databases/(default)/documents";

  function json(res) { if (!res.ok) throw new Error(res.status); return res.json(); }

  function post(url, body, type) {
    return fetch(url, { method: "POST", headers: { "Content-Type": type || "application/json" }, body: body }).then(json);
  }

  function idToken() {
    var saved = null;
    try { saved = localStorage.getItem("wordmill.rt"); } catch (e) { /* private mode */ }
    function keep(refresh) { try { localStorage.setItem("wordmill.rt", refresh); } catch (e) { /* private mode */ } }
    function signUp() {
      return post("https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=" + FIREBASE_KEY,
        JSON.stringify({ returnSecureToken: true })).then(function (r) { keep(r.refreshToken); return r.idToken; });
    }
    if (!saved) return signUp();
    return post("https://securetoken.googleapis.com/v1/token?key=" + FIREBASE_KEY,
      "grant_type=refresh_token&refresh_token=" + encodeURIComponent(saved), "application/x-www-form-urlencoded")
      .then(function (r) { keep(r.refresh_token); return r.id_token; }, signUp);
  }

  function field(fields, name) {
    var v = fields && fields[name];
    if (!v) return null;
    if ("integerValue" in v) return Number(v.integerValue);
    if ("doubleValue" in v) return v.doubleValue;
    return v.stringValue || v.timestampValue || (v.mapValue && v.mapValue.fields) || null;
  }

  function fill(text, values) {
    return text.replace(/\{(\w+)\}/g, function (all, k) { return k in values ? values[k] : all; });
  }

  function standings(id, t) {
    if (!window.fetch || !window.Promise) return;
    idToken().then(function (token) {
      var auth = { Authorization: "Bearer " + token };
      // Only the host and the start time: the page never needs (or shows) the letters.
      var doc = fetch(FIRESTORE + "/groups/" + id + "?mask.fieldPaths=host&mask.fieldPaths=createdAt&key=" + FIREBASE_KEY,
        { headers: auth }).then(json);
      var runs = fetch(FIRESTORE + "/groups/" + id + ":runQuery?key=" + FIREBASE_KEY, {
        method: "POST", headers: { Authorization: auth.Authorization, "Content-Type": "application/json" },
        body: JSON.stringify({ structuredQuery: {
          select: { fields: [{ fieldPath: "name" }, { fieldPath: "avatar" }, { fieldPath: "score" }] },
          from: [{ collectionId: "runs" }],
          orderBy: [{ field: { fieldPath: "score" }, direction: "DESCENDING" }], limit: 50 } })
      }).then(json);
      return Promise.all([doc, runs]);
    }).then(function (r) {
      var g = r[0].fields || {};
      var list = r[1].filter(function (x) { return x.document; }).map(function (x) {
        var f = x.document.fields || {};
        return { name: field(f, "name") || "?", avatar: field(f, "avatar") || "", score: field(f, "score") || 0 };
      });
      var host = field(g, "host") || {};
      var left = Date.parse(field(g, "createdAt")) + 24 * 3600 * 1000 - Date.now();
      var meta = [];
      if (field(host, "name")) meta.push(fill(t.gHost, { name: field(host, "name") }));
      if (!(left > 0)) document.getElementById("lead").textContent = t.gClosed;
      else if (list.length >= 20) meta.push(t.gFull);
      else meta.push(fill(t.gLeft, { h: Math.floor(left / 3600000), m: Math.floor(left / 60000) % 60 }));
      meta.push(fill(t.gPlayers, { n: list.length }));
      var box = document.getElementById("group");
      document.getElementById("groupMeta").textContent = meta.join(" · ");
      document.getElementById("groupTitle").textContent = t.gStand;
      var ol = document.getElementById("standings");
      var place = 0;
      list.forEach(function (p, i) {
        if (i === 0 || p.score !== list[i - 1].score) place = i + 1;
        var li = document.createElement("li");
        [["place", place], ["avatar", p.avatar], ["name", p.name], ["score", p.score]].forEach(function (c) {
          var span = document.createElement("span");
          span.className = c[0]; span.textContent = c[1];
          li.appendChild(span);
        });
        ol.appendChild(li);
      });
      document.getElementById("groupTitle").hidden = !list.length;
      box.hidden = false;
    }).catch(function () { /* no standings: the invitation still works */ });
  }

  window.Wordmill = {
    /** The join page: /wordmill/j/?c=CODE (also reached from /wordmill/j/CODE through the site's 404.html). */
    join: function () {
      var params = new URLSearchParams(location.search);
      var lang = language(params);
      var t = texts(lang);
      document.title = t.invited + " · Wordmill";
      var code = (params.get("c") || params.get("join") || "").toUpperCase().replace(ALPHABET, "").slice(0, 6);
      if (code.length !== 6) {
        document.getElementById("invite").hidden = true;
        document.getElementById("nocode").hidden = false;
        badges(document.getElementById("stores"), lang, appStore("league"), googlePlay("utm_source=join"), "../");
        return;
      }
      var link = "https://labsmugi.github.io/wordmill/j/?c=" + code;
      document.getElementById("code").textContent = code;
      document.getElementById("steps").textContent = ios ? t.stepsIos : t.steps;
      var button = document.getElementById("copy");
      // The whole link, not just the code: on iPhone the app offers to paste it on its first launch.
      button.addEventListener("click", function () {
        copy(link, function () { button.textContent = t.copied; button.classList.add("done"); });
      });
      badges(document.getElementById("stores"), lang, appStore("league"), googlePlay("league=" + code), "../");
      // Going to the App Store from here also copies the link, so the paste offer finds it after installing.
      document.getElementById("appstore").addEventListener("click", function () { copy(link); });
      var open = document.getElementById("open");
      var scheme = "wordmill://join/" + code;
      if (android) {
        // Chrome opens the app when installed; otherwise it comes back here (noapp=1, so it isn't tried twice).
        var back = location.href + (location.search ? "&" : "?") + "noapp=1";
        scheme = "intent://join/" + code + "#Intent;scheme=wordmill;package=" + PACKAGE +
          ";S.browser_fallback_url=" + encodeURIComponent(back) + ";end";
        if (!params.get("noapp")) location.replace(scheme);
      }
      // iPhone: Universal Links already open the app before this page loads. Trying wordmill:// unasked
      // would show Safari's "address is invalid" alert to everyone without the app, so it's a link here.
      open.href = scheme;
    },

    /**
     * The duel page, three kinds of links (with the app installed they are Universal Links / App Links and never load):
     * ?c=ID a friend's challenge (also /wordmill/d/ID through 404.html), ?g=ID a group duel (1.6), ?daily=<lang> the
     * Daily Duel of a puzzle language (1.6), ?live=ID a friend waiting in a live room (1.6, 6-character code), ?team=ID a
     * team duel lobby (1.6, 6-character code).
     * Group links also show the standings when Firestore can be read; live links show no live data.
     */
    duel: function () {
      var params = new URLSearchParams(location.search);
      var mode = params.has("team") ? "team" : params.has("live") ? "live" : params.has("g") ? "group" : params.has("daily") ? "daily" : "challenge";
      var live = (params.get("live") || "").toUpperCase().replace(ALPHABET, "").slice(0, 6);
      var team = (params.get("team") || "").toUpperCase().replace(ALPHABET, "").slice(0, 6);
      var group = (params.get("g") || "").toUpperCase().replace(ALPHABET, "").slice(0, 8);
      var daily = (params.get("daily") || "").toLowerCase();
      if (!/^[a-z]{2,3}(-debug)?$/.test(daily)) daily = "";
      var lang = language(params, daily.split("-")[0]);
      var t = texts(lang);
      var id = (params.get("c") || "").toUpperCase().replace(ALPHABET, "").slice(0, 8);
      var path, link, campaign, referrer, steps;
      if (mode === "team") {
        path = "duel?team=" + team; link = "https://labsmugi.github.io/wordmill/d/?team=" + team;
        campaign = "team"; referrer = "team=" + team; steps = ios ? t.tStepsIos : t.tSteps;
        heading(t.tTitle, t.tLead.replace("{code}", team.slice(0, 3) + "\u00a0" + team.slice(3)));
      } else if (mode === "live") {
        path = "duel?live=" + live; link = "https://labsmugi.github.io/wordmill/d/?live=" + live;
        campaign = "live"; referrer = "live=" + live; steps = ios ? t.lStepsIos : t.lSteps;
        heading(t.lTitle, t.lLead.replace("{code}", live.slice(0, 3) + "\u00a0" + live.slice(3)));
      } else if (mode === "group") {
        path = "duel?g=" + group; link = "https://labsmugi.github.io/wordmill/d/?g=" + group;
        campaign = "group"; referrer = "group=" + group; steps = ios ? t.gStepsIos : t.gSteps;
        heading(t.gTitle, t.gLead);
      } else if (mode === "daily") {
        path = "duel?daily=" + daily; link = "https://labsmugi.github.io/wordmill/d/?daily=" + daily;
        campaign = "daily"; referrer = "daily=" + daily; steps = ios ? t.dStepsIos : t.dSteps;
        heading(t.dTitle, t.dLead);
      } else {
        path = "duel/" + id; link = "https://labsmugi.github.io/wordmill/d/?c=" + id;
        campaign = "duel"; referrer = "duel=" + id; steps = ios ? t.duelStepsIos : t.duelSteps;
        document.title = t.duelInvited + " · Wordmill";
      }
      if ((mode === "team" && team.length !== 6) || (mode === "live" && live.length !== 6) || (mode === "group" && group.length !== 8) || (mode === "daily" && !daily) || (mode === "challenge" && id.length !== 8)) {
        document.getElementById("invite").hidden = true;
        document.getElementById("nocode").hidden = false;
        badges(document.getElementById("stores"), lang, appStore(campaign), googlePlay("utm_source=" + campaign), "../");
        return;
      }
      document.getElementById("steps").textContent = steps;
      var button = document.getElementById("copy");
      button.addEventListener("click", function () {
        copy(link, function () { button.textContent = t.copied; button.classList.add("done"); });
      });
      badges(document.getElementById("stores"), lang, appStore(campaign), googlePlay(referrer), "../");
      document.getElementById("appstore").addEventListener("click", function () { copy(link); });
      var open = document.getElementById("open");
      var scheme = "wordmill://" + path;
      if (android) {
        var back = location.href + (location.search ? "&" : "?") + "noapp=1";
        scheme = "intent://" + path + "#Intent;scheme=wordmill;package=" + PACKAGE +
          ";S.browser_fallback_url=" + encodeURIComponent(back) + ";end";
        if (!params.get("noapp")) location.replace(scheme);
      }
      open.href = scheme;
      if (mode !== "challenge") {
        // 1.6 links: a real "Open in Wordmill" button on top of the card; copying becomes the second choice.
        open.textContent = t.openApp;
        open.classList.add("btn");
        button.classList.add("alt");
        button.parentNode.insertBefore(open, button);
      }
      if (mode === "group") standings(group, t);

      function heading(title, lead) {
        document.title = title + " · Wordmill";
        document.getElementById("heading").textContent = title;
        document.getElementById("lead").textContent = lead;
      }
    },

    /** The landing page: /wordmill/ (?l=xx from shares). Phones go to their store; 1.1 beta invitations to the join page. */
    landing: function () {
      var params = new URLSearchParams(location.search);
      var code = (params.get("join") || params.get("c") || "").toUpperCase().replace(ALPHABET, "").slice(0, 6);
      if (code.length === 6) { location.replace("j/?c=" + code); return; }
      var lang = language(params);
      texts(lang);
      var campaign = "share" + (pick(params.get("l")) ? "-" + pick(params.get("l")) : "");
      var apple = appStore(campaign), play = googlePlay("utm_source=share&utm_campaign=" + campaign);
      badges(document.getElementById("stores"), lang, apple, play, "");
      if (ios) location.replace(apple);
      else if (android) location.replace(play);
    }
  };
})();
