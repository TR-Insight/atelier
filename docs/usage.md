# Travailler avec Atelier

[Accueil](../README.md) · [Installation](installation.md) · [Équipes](equipes.md) · [Contexte](#choisir-le-contexte) · [Quotas](#suivre-les-quotas) · [Raccourcis](#raccourcis-windows) · [Mises à jour](mises-a-jour.md)

## Choisir où travailler

Dans le thème Atelier, clique sur **Nouveau chat** sous **Rechercher**. La page de rédaction s’ouvre directement, sans effacer tes brouillons. Pour démarrer dans le projet courant, fais **Maj + clic** sur **Nouveau chat**.

Choisis **Solo** pour un échange classique ou **Équipe** pour [organiser un débat ou répartir des missions](equipes.md). Tu peux choisir le projet avant ou après le mode. Le passage d’un dossier à un autre conserve ce choix.

Si tu n’as encore aucun projet, choisis **Ajouter un projet** ou **Démarrer sans projet** si T3 le permet. Le raccourci **Ctrl + N** peut aussi te demander de choisir un projet.

La machine, le dossier et les options Git disponibles sont réunis en haut du champ de saisie en verre.

![Les choix de destination dans le champ de saisie du nouveau chat](images/nouveau.webp)

1. Vérifie le nom de la **machine**. Si le projet est disponible sur plusieurs machines, choisis celle qui doit exécuter la tâche avec **Ctrl + Maj + H**.
2. Clique sur le nom du **projet** près de l’icône de dossier. Sélectionne un projet connu ou choisis **Ajouter un projet** pour indiquer un autre dossier. Pour une question indépendante, **Ctrl + Alt + N** ouvre un brouillon sans projet.
3. Dans un dépôt Git, vérifie le **mode de travail**. **Local** utilise le dossier actuel sur la machine choisie. Pour essayer une autre piste dans un dossier distinct, choisis un *worktree* si T3 le propose. **Ctrl + Maj + X** affiche les options de l’espace de travail.
4. Si la **branche Git** est disponible, vérifie-la ou ouvre le sélecteur avec **Ctrl + Maj + G**. Pour un nouveau *worktree*, vérifie la branche de départ.

Sur une petite fenêtre, certaines commandes sont regroupées. Le bouton **+**, le menu de branchement et les autorisations sont du côté gauche de la saisie. À droite, vérifie le modèle, dicte ton message ou envoie-le.

### Après le premier envoi

La saisie passe en bas de la conversation. La machine, le dossier, le mode de travail et la branche rejoignent **Détails du fil**. Clique sur l’icône de liste en haut à droite, juste à gauche du terminal. Les raccourcis de la machine, de l’espace de travail et de la branche y mènent aussi. Les choix verrouillés restent consultables. [Transférer un fil existant](#déléguer-et-changer-de-machine) demande une opération distincte.

Quand la fenêtre rétrécit, le module se superpose à la conversation. La largeur du texte reste la même. Fais défiler le module si son contenu est long, puis ferme-le avec **Échap**. Le bouton à droite du terminal ouvre toujours le grand panneau de travail.

Le menu contextuel des détails permet de choisir les rubriques visibles. Selon le projet, tu peux y ouvrir l’éditeur, retrouver les scripts et consulter les changements. Les tâches, le contexte utilisé, la charge de la machine et les quotas dépendent des informations disponibles.

### Lire une réponse

Clique sur la durée près de l’horloge pour revoir les étapes disponibles. Le temps écoulé indique la durée du travail. Pour savoir si les contrôles ont réussi, consulte les [vérifications](#vérifier-le-résultat).

Sous la réponse, utilise l’icône de copie ou marque-la **utile** ou **peu utile**. Clique sur l’autre pouce pour changer d’avis ou sur le même pour retirer la marque. Ce choix reste sur l’appareil, sans envoi au fournisseur.

## Essayer la reprise entre agents

Ouvre un projet de test et demande à ton agent de lister les étapes pour vérifier une interface, sans modifier de fichier. Quand il répond, choisis **Épingler pour la suite** sur le message à garder. Clique sur **Suite du travail**, l’icône de branchement près du **+** du champ de saisie.

<img src="images/actions.png" alt="Menu d’actions de la conversation" width="364">

1. Ouvre **Contexte épinglé**, choisis **Relire les extraits**, puis **Ajouter au brouillon**.
2. Appuie sur **Ctrl + S**. Le texte rejoint la réserve, accessible au-dessus du champ.
3. Sélectionne **Demander un second avis**. Choisis l’agent et le modèle, vérifie le contexte puis crée un brouillon. Tu peux encore le modifier ou l’abandonner.
4. Retourne au premier fil. Tu retrouveras le message d’origine et la réserve.

Les options disponibles dépendent des fournisseurs configurés, de l’état du fil et des droits d’accès. Si l’icône est absente, reviens au fil principal, termine la dictée et traite les demandes en attente. Les noms ci-dessous correspondent à l’interface en français.

## Retrouver une conversation

Dans le thème Atelier, la barre de navigation flotte à gauche. En haut, le premier bouton masque ou affiche le panneau. Les flèches juste à côté permettent de revenir au fil précédent ou d’avancer dans l’historique de navigation. Les conversations sont triées par **dernière activité** et séparées par jour.

Le bouton **Trier les conversations**, à droite de **Rechercher**, propose **Dernière activité**, **Date de création** et **Nom**. Tu peux inverser l’ordre. Le tri est mémorisé sur cet appareil et les sous-chats restent rattachés à leur parent.

<img src="images/tri.webp" alt="Menu de tri, choix du sens et retour au regroupement" width="430">

Le filtre près de **Rechercher** limite la liste de gauche par projet, par machine ou aux fils **Avec sous-chats**. Pour voir les priorités, active **Grouper par statut** dans ce filtre. Désactive cette option pour revenir aux projets. Le menu de tri propose aussi de retrouver le dernier regroupement.

La [recherche globale](#retrouver-lorigine-dune-décision) du thème Atelier garde accès à tous les projets autorisés, même quand tu filtres la liste.

### Lire les fils par priorité

| Groupe | Comment s’en servir |
| --- | --- |
| En attente de toi | Traite d’abord les demandes, les questions ou les erreurs qui bloquent la suite. |
| À revoir | Ouvre les réponses que tu n’as pas encore lues. |
| Terminés | Reprends une conversation que tu as déjà consultée. |
| En cours | Suis les fils en activité et leurs sous-chats. |
| Clos | Retrouve les fils rangés. Quand tout est clos, les dix plus récents restent à portée de clic. |

Survole l’en-tête des demandes ou des résultats pour passer au prochain fil à traiter, y compris dans une branche repliée. Pour une question rhétorique, le menu du fil propose **Aucune réponse attendue**. Cette correction du classement ne donne aucune autorisation à l’agent.

### Répondre sans fenêtre supplémentaire

Clique sur **Décisions en attente**. Regroupe les demandes par projet ou agent, puis déplie une ligne. Pour une autorisation, lis la commande et la portée demandée. Choisis l’action, puis confirme-la à cet endroit. **Échap** annule le choix en cours sans envoyer de réponse.

<table>
<tr>
<td><img src="images/decision.png" alt="Choix initial sur une commande de test" width="288"></td>
<td><img src="images/confirmation.png" alt="Le bouton de confirmation annonce explicitement le refus" width="288"></td>
</tr>
</table>

Une question simple à choix unique peut être traitée sur place. Si la demande est complexe, sensible, indisponible ou déjà traitée, ouvre le fil pour retrouver son état. Les demandes de sécurité de Windows et les confirmations sensibles de l’application conservent leurs propres contrôles. L’icône des autorisations, à gauche dans la barre de saisie, indique le mode actif.

## Choisir le contexte

Dans **Solo**, clique sur **Contexte** près du **+**. Sur une fenêtre étroite, cherche l’icône des calques. Le réglage normal du projet reste actif tant que tu ne modifies rien.

| Ce que tu veux faire | Choix | Ce que reçoit l’agent |
| --- | --- | --- |
| Alléger les prochains échanges | **Ce fil** | L’historique du fil reste disponible. Tes choix d’outils s’appliquent après la reprise de la session du fournisseur. |
| Poser une question sur le même projet sans reprendre la conversation | **Un message** | Un fil séparé reçoit le texte que tu as relu. Le dossier et ses instructions restent accessibles, avec demande d’autorisation. |
| Avoir un avis sur le seul extrait que tu montres | **Vierge** | Un client compatible reçoit le texte visible sans historique du fil, accès au dossier ni outils. |

### Régler les outils

Ouvre **Skills**, **Serveurs MCP** ou **Skills des plugins**. Utilise la recherche et les interrupteurs pour garder par exemple la documentation et couper l’agenda. **Tout couper** désactive les éléments configurables de la vue. **Par défaut** recharge les choix ordinaires du projet. Dans un fil déjà créé, termine par **Appliquer au fil**.

![Le choix des serveurs MCP et les trois modes de contexte](images/contexte.webp)

Si tu es encore dans un brouillon, **Préparer un fil** te permet de relire la saisie avant d’envoyer. Si une réponse est en cours, attends sa fin. Les options dépendent du fournisseur et de la machine. Un bouton grisé ne garantit aucune désactivation. Certains outils sont imposés par le fournisseur. Les réglages de plugins portent sur leurs skills configurables.

### Poser une question séparée

Dans **Un message**, vérifie le nouveau texte et les réglages, puis clique sur **Envoyer à part** si l’action est disponible. La version d’origine du brouillon, ses pièces jointes et ses références restent dans le premier fil. Si l’envoi n’est pas confirmé, ouvre le nouveau fil avant de réessayer.

Dans **Vierge**, choisis un modèle compatible de Claude Code ou Codex sur cet appareil. **Ajouter** permet de choisir ce que tu inclus, par exemple un extrait ou le texte d’un skill local. Relis le texte et son estimation de taille. **Envoyer le texte** n’autorise pas l’agent à exécuter le skill. Pour approfondir une réponse, joins explicitement l’échange précédent. Sans cet ajout, chaque question repart de zéro.

Le fournisseur reçoit les extraits choisis et peut les traiter en ligne. L’estimation ne mesure pas tous les frais du fournisseur. Changer les outils ne supprime pas les informations déjà transmises. [Comprendre ce qui reste local](confidentialite.md).

## Choisir comment intervenir

Dans le thème sombre Atelier, le champ de saisie flotte au-dessus du fil. Quand tu remontes la conversation, le verre déforme les bords du contenu qui défile derrière et adoucit le centre. La dernière réponse reste entièrement lisible au-dessus du champ. En couleurs forcées ou si le navigateur signale une préférence pour moins de transparence, la surface redevient opaque.

| Ton intention | Action |
| --- | --- |
| Demander une explication sans rediriger le travail | **Ouvrir un aparté** prépare une question séparée. |
| Ajouter la tâche suivante | Quand l’agent travaille, appuie sur **Entrée** pour mettre le texte en file. |
| Rectifier maintenant | Pendant un tour, **Ctrl + Entrée** choisit l’action alternative à **Entrée**. Vérifie le libellé de l’action, qui dépend du fournisseur et de tes préférences. |
| Explorer une autre piste | **Fork depuis la dernière réponse** utilise la branche de conversation de T3. Les commandes de message permettent aussi de repartir d’un passage disponible. |
| Faire vérifier une proposition | **Demander un second avis** prépare un brouillon de relecture indépendant avec les extraits choisis. |

Une branche de conversation peut partager le même dossier de travail. Utilise des répertoires Git distincts si tu veux isoler le code. Avant une restauration, lis les options de T3 pour choisir si le code doit aussi revenir en arrière.

### Changer de modèle ou d’agent

Dans le même fil, clique sur le modèle à droite de la saisie. Si plusieurs niveaux de raisonnement sont proposés, fais glisser le curseur. L’intitulé suit le mouvement et le choix s’applique quand tu relâches. Pour annuler le geste en cours, appuie sur **Échap**. Au clavier, **Ctrl + Maj + E** mène à l’effort, puis **←** et **→** changent de niveau.

Déplie le nom du modèle dans le menu ou fais-le glisser vers le haut si la liste s’ouvre au-dessus. **Ctrl + Maj + M** accède directement au catalogue. Tape quelques lettres, utilise **↑** ou **↓** et valide avec **Entrée**. La coche indique le modèle actif. Le menu revient à ses réglages quand il en propose.

![Catalogue des modèles et curseur du niveau d’effort](images/modeles.png)

[Voir le sélecteur en vidéo](https://github.com/TR-Insight/atelier/releases/download/v1.1.0/Atelier-modeles.mp4)

Sur un sélecteur repliable, **Échap** replie le catalogue puis ferme le menu. Le catalogue apparaît directement si le modèle n’a aucun réglage disponible. Les niveaux de réflexion, la taille du contexte et les autres options dépendent du fournisseur.

Avant l’envoi, vérifie le mode d’accès avec le bouclier à gauche du modèle ou **Ctrl + Maj + A**.

### Transmettre seulement les extraits choisis

Dans **Suite du travail**, ouvre **Continuer avec un autre agent**. Choisis le destinataire et précise la prochaine demande. Les coches indiquent les rubriques incluses. Désactive celles qui ne servent plus, puis clique sur **Relire et modifier** pour corriger les extraits. En cas d’oubli, **Rétablir les extraits d’origine** puis **Récupérer mes modifications** permettent de revenir sur le dernier changement.

**Échap** met la reprise de côté. Rouvre la même action dans ce fil pour retrouver ta saisie tant que la demande et les épingles restent identiques. **Annuler** l’efface. Cette pause est temporaire. Elle ne survit pas à un rechargement et ne conserve pas les reprises trop longues ou signalées comme sensibles.

L’estimation indique la taille du texte préparé. **Créer le brouillon** ouvre un nouveau fil dans le même espace de travail. Rien n’est envoyé automatiquement.

[Voir la reprise en vidéo](https://github.com/TR-Insight/atelier/releases/download/v1.1.0/Atelier-reprise.mp4)

![Extraits de contexte et modèle de destination](images/reprise.png)

Ce brouillon reprend le texte affiché. Il peut inclure les messages épinglés, la première demande visible, les dernières consignes et réponses, les difficultés mentionnées et les fichiers associés aux changements connus. Les extraits peuvent être raccourcis. Les pièces jointes, le terminal complet, les instructions internes et l’état privé du fournisseur restent hors de ce texte.

Épingle jusqu’à **20 messages par fil**. Les références restent sur ton appareil et sont résolues à partir des messages accessibles. Réinsère-les volontairement dans un brouillon. Si un message a disparu ou n’est plus disponible, sa référence seule ne permet pas de le recréer.

## Retrouver l’origine d’une décision

Dans le thème Atelier, clique sur **Rechercher** dans la barre de gauche. La fenêtre présente les conversations et les recherches récentes. Commence à saisir un terme. Les résultats s’affichent progressivement dans cette fenêtre, sans remplacer la liste de gauche. La recherche couvre tous les projets accessibles des machines connectées, y compris les archives et les projets masqués par un filtre.

![Fenêtre de recherche dans les conversations](images/recherche.webp)

Pour retrouver un [débat ou une mission](equipes.md), tape le sujet, le rôle ou le nom du projet. Avec un mot de trois caractères ou plus, **Messages** retrouve aussi les réponses terminées qui existent seulement dans l’historique d’équipe de cet appareil. Ouvre le résultat pour retrouver l’intervention dans la vue d’ensemble. Les réponses déjà liées à une conversation T3 restent accessibles dans leur fil.

### Préciser la recherche

- **Tout** réunit les résultats sur une seule ligne par fil. Tu peux aussi saisir le nom d’un projet ou d’une machine.
- **Titres et branches** cible le nom du fil ou sa branche Git.
- **Messages** cherche dès qu’un mot contient au moins **3 caractères**. Le résultat montre un passage par fil. Les mots trouvés sont surlignés.
- **Fichiers** cherche dès **2 caractères** dans les noms et chemins des fichiers modifiés que T3 a enregistrés. Plusieurs changements du même fil peuvent apparaître. Le contenu des fichiers et des pièces jointes reste hors de la recherche.

### Lire avant d’ouvrir

1. Utilise **↑** et **↓** pour sélectionner un résultat. Fais défiler la liste pour en afficher davantage.
2. Appuie sur **Ctrl + Entrée** ou clique sur **Aperçu**. Selon le résultat, tu peux relire la demande, la réponse et les changements associés quand T3 les fournit. **Échap** revient aux résultats.
3. Appuie sur **Entrée** pour ouvrir le fil, le passage identifié ou le premier changement correspondant. Pour une archive, **Entrée** affiche son aperçu en lecture seule. **Échap** depuis les résultats ferme la fenêtre.

Pour retrouver d’autres passages dans le fil ouvert, utilise **Ctrl + F** si T3 le permet. Quand la réserve est ouverte, ce raccourci filtre ses brouillons.

### Si un résultat manque

T3 retient les 200 premiers caractères et renvoie jusqu’à 50 résultats par machine pour les messages indexés. Atelier consulte les archives séparément. L’historique accessible et les listes de fichiers peuvent être incomplets. Précise le terme recherché et vérifie le passage dans son contexte.

Quand les boutons apparaissent, **Pause** suspend l’examen des changements et des fils non indexés. **Reprendre** le poursuit. En cas de **Résultats partiels**, vérifie les connexions et utilise **Réessayer** si le bouton est disponible.

### Avec un autre thème

Utilise le champ de la barre latérale. Dès deux caractères, ouvre **Messages et fichiers**. Modifie la recherche dans l’historique, puis appuie sur **Entrée** ou clique sur **Rechercher**. Le compteur indique le nombre de résultats affichés parmi ceux reçus.

- Dans **Messages**, saisis un mot d’au moins trois caractères. Déplie un résultat pour relire l’échange et choisis **Ouvrir dans le fil** si le passage est identifié.
- Dans **Fichiers modifiés**, saisis un nom ou un chemin relatif pour ouvrir le changement associé. La recherche examine 16 fils à la fois. Tu peux l’interrompre ou choisir **Continuer** pour parcourir le lot suivant.

![Résultat de recherche dans le fil avec la question et la réponse](images/historique.png)

## Vérifier le résultat

Dans **Détails du fil**, la rubrique **Vérifications** rapproche les commandes observées de leur résultat et permet de parcourir les tentatives. Trois échecs répétés d’une même commande peuvent faire apparaître une suggestion de second avis. Le module peut aussi signaler que deux fils actifs du même espace ont touché le même fichier pendant une période commune.

**Un code de sortie nul confirme la fin de la commande.** Relis les assertions, le diff et le parcours utilisateur avant de conclure. Un test non communiqué à T3 ne peut pas être détecté. L’alerte de chevauchement porte sur des changements déjà observés et ne verrouille aucun fichier.

- **Demander une preuve du résultat** ajoute au brouillon une demande de contrôles, de résultats et de points encore inconnus. Pour une interface, le texte demande une capture ou une démonstration si l’agent dispose des moyens nécessaires.
- **Corriger sans régression** sépare le symptôme, le comportement attendu et les points à préserver. Le brouillon demande un test qui reproduit le bug et un bilan du correctif.

![Préparer la correction d’un changement de mois qui perd la sélection](images/correction.png)

## Garder une consigne

Pour garder une consigne pour plus tard, appuie sur **Ctrl + S**. Si le champ est vide, le raccourci restaure directement l’unique entrée prête ou ouvre la réserve. Quand elle contient plusieurs éléments, **Ctrl + F** filtre les textes et les noms de fichier, même sans les accents. Utilise les flèches puis **Entrée** pour restaurer. **Échap** efface le filtre, puis ferme la réserve. La suppression d’une entrée peut être annulée pendant dix secondes.

Si deux pièces jointes de même nom, type et taille ne peuvent pas être distinguées, la restauration s’arrête. Le brouillon et la réserve restent intacts. Restaure l’entrée dans un brouillon vide pour comparer les versions. La même protection s’applique si les pièces jointes dépassent la capacité restante ou si un fichier ne peut pas être vérifié.

![Réserve de brouillons filtrée avec le mot « mobile »](images/reserve.png)

Pour une vérification mensuelle, ouvre **Procédures du projet** et prépare une consigne à partir du texte saisi ou des extraits épinglés. Le texte saisi a priorité. Pour partir des épingles, laisse le champ vide avant d’ouvrir **Procédures du projet**. Nomme les parties variables entre doubles accolades.

> Vérifie le planning de {{mois}} sur les écrans de 360 et 1280 px. Garde le jour sélectionné quand la semaine change de mois. Indique les parcours que tu n’as pas pu essayer.

Renseigne **mois**, relis l’aperçu puis clique sur **Ajouter au brouillon**. Jusqu’à 16 procédures avec six paramètres chacune sont conservées sur l’appareil pour ce projet et cet environnement. Seul l’envoi du message lance le travail.

![Relecture du planning avec aperçu de la consigne et paramètre de mois](images/procedure.png)

## Déléguer et changer de machine

Tape `/sub-chat` dans un fil, sélectionne la commande et complète la mission. Par exemple, demande à un sous-chat de vérifier la navigation au clavier et de relever trois problèmes sans modifier les fichiers. Le fournisseur doit avoir accès aux outils T3. Quand la commande native est indisponible, le champ peut proposer une consigne modifiable.

Pour une machine distante, précise aussi la destination et le modèle. Adapte les noms à ton installation.

> /sub-chat Sur la machine Studio, dans le projet Canopée, utilise le modèle Aster Pro. Vérifie le passage du 30 novembre au 1er décembre sur mobile. Donne les étapes et le résultat, sans modifier les fichiers. Si la destination ou le modèle est indisponible, signale-le.

La commande reste manuelle. Vérifie l’agent et la machine indiqués sur le fil créé.

### Ouvrir les sous-chats depuis une réponse

Quand T3 peut relier la création d’un sous-chat à une réponse, une ligne donne accès à son fil. Clique sur le nom de l’agent pour l’ouvrir. Le fournisseur et le modèle apparaissent quand ils sont connus. Si cet agent a lui-même lancé des sous-chats, clique sur le compteur pour en déplier la liste et ouvrir la conversation de ton choix.

Le compteur indique des **réponses** si le dernier message visible de chaque sous-chat direct est une réponse de l’agent. Sinon, il indique des **conversations**. Vérifie le contenu de chaque fil pour connaître le résultat.

### Parcourir une branche dans la barre de gauche

Le nombre à côté du titre indique les **enfants directs**. Si trois agents créent chacun trois sous-chats, tu verras **3** sur le fil principal et **3** sur chaque agent. Survole le compteur pour parcourir les douze descendants et leurs statuts.

Dans les fils clos, **Afficher plus** ajoute des conversations principales. Une famille apparaît en entier dès que son parent est chargé. Atelier n’impose aucune limite de nombre ou de profondeur aux sous-chats transmis par T3. Après plusieurs niveaux, les traits de liaison cessent de se décaler pour que les titres restent lisibles.

- **Maj + clic** sur un chevron ouvre ou replie toute la branche. Un clic simple conserve les choix des niveaux intérieurs.
- Ouvre le filtre près de **Rechercher** et active **Avec sous-chats** pour isoler les conversations qui en contiennent. Retire le filtre pour retrouver les autres.
- Les sous-agents créés directement par un fournisseur dépendent des informations qu’il transmet. Ceux que T3 présente en lecture seule se consultent dans leur arborescence dédiée.

![Survol d’une branche repliée avec les résultats de trois sous-chats](images/sous-chats.png)

À la réouverture, Atelier retrouve les branches repliées et déplie le chemin nécessaire pour retrouver la conversation active. Tu peux ensuite le replier. Les fils archivés restent dans les archives. Dans le thème Atelier, tu peux aussi les consulter en lecture seule depuis la [recherche globale](#retrouver-lorigine-dune-décision).

### Transférer un fil existant

Dans les réglages des environnements, associe uniquement des machines de confiance. Ton accès personnel à un environnement et l’accès de ses agents à une seconde machine se règlent séparément. La liaison des agents est directionnelle. Pour travailler dans les deux sens, vérifie chaque direction.

**Ctrl + Maj + H** change la destination d’un brouillon avant envoi. Pour transférer un fil existant, utilise une liaison autorisée en écriture. Attends que la tâche et les agents en arrière-plan soient terminés. Hors projet libre, il faut un dépôt Git avec au moins un commit. La commande de transfert demande de confirmer la machine et le dossier.

Après un transfert, l’ancien fil devient consultable en lecture seule. La suite reçoit les messages récents et les fichiers transférables, y compris les changements en cours. Les fichiers ignorés par Git restent sur la machine de départ. Relis le détail de la copie avant d’accepter. Les sous-agents restent sur la machine source. Les rapports déjà inclus dans les messages transférés restent lisibles.

## Travailler dans les onglets

Utilise le bouton du panneau droit, près du terminal, pour ouvrir **Onglets**. Le **+** du panneau regroupe les vues disponibles pour le projet. Garde une réponse d’agent à côté du fil principal, consulte les **Fichiers**, puis ouvre **Diff** pour examiner les changements. L’icône d’agrandissement donne plus de place à l’onglet actif.

![Un sous-chat ouvert à côté du fil principal, avec sa propre zone de réponse](images/onglets.webp)

**Détails du fil** reste un petit module indépendant. Il donne accès aux informations du projet et aux vérifications sans réduire la largeur des messages.

### Montrer ce que tu veux modifier

- Pour comparer deux phrases, sélectionne les passages d’une réponse et cite-les dans le brouillon. Ajoute un commentaire à chaque citation pour indiquer ce que tu gardes.
- Pour montrer un problème dans l’application, ouvre son aperçu intégré et choisis **Annoter l’aperçu**. Désigne l’élément ou la zone qui t’intéresse. Vérifie la capture et les informations jointes avant l’envoi.
- Pour joindre une référence, fais-la glisser vers la saisie quand la source le permet. Clique sur la référence pour vérifier le bon emplacement. Retire-la avant d’envoyer si elle contient des informations privées.

## Suivre les quotas

Ouvre **Utilisation** avec **Ctrl + U**. Filtre par machine et par fournisseur. Dans **Limites**, choisis **Simple** pour lire le quota restant. Clique sur la portion d’un compte pour connaître son prochain renouvellement. Avec plusieurs comptes, le total affiché et le niveau du compte en cours peuvent différer.

![Deux comptes fictifs d’un même fournisseur, avec la projection de la semaine](images/quotas.webp)

Dans **Détaillée**, choisis une période et un compte. Le trait en pointillés estime le quota restant avant la réinitialisation. Dans **Projection**, compare le rythme actuel avec un rythme doublé, réduit de moitié ou en pause. L’essai ne modifie ni ton abonnement ni la vitesse des agents.

La projection s’appuie sur les relevés disponibles. Un relevé manquant, trop ancien ou pris trop tôt peut empêcher le calcul. Les coûts affichés sont des estimations. Les fournisseurs ne communiquent pas tous leurs quotas. Si le client propose de lire l’historique de tes outils locaux, choisis les sources que tu acceptes de consulter.

## Régler l’apparence

Dans **Paramètres**, ouvre **Apparence**. Tu peux conserver le thème Atelier sombre et changer un détail à la fois.

- **Style des pages** permet de choisir **Arrondi** ou **Bord à bord**. Sur un grand écran, le premier ajoute un léger retrait.
- **Fond de la conversation** propose **Uni** ou **Planète**. L’horizon disparaît en contraste élevé. **Tramage** ajoute des points sur les barres d’utilisation et pendant le chargement des images.
- **Barre de navigation** permet de garder les raccourcis en bas ou dans une colonne à part. Tu peux aussi choisir les entrées visibles.
- Cherche **Repères d’activité** et **Regrouper les étapes** dans les paramètres si tu veux modifier la façon dont les actions de l’agent apparaissent pendant et après son travail.

![Réglages du style des pages et de la conversation](images/apparence.webp)

L’activité GitHub est facultative. Recherche **Afficher l’activité GitHub** et active l’option si tu souhaites voir tes contributions sous les conversations. Cette vue nécessite GitHub CLI connecté sur cet ordinateur. [En savoir plus sur les données consultées](confidentialite.md).

## Dicter un message

Dans les réglages de la voix, choisis **TinyASR** et la langue **français** (*French* dans l’interface anglaise). Attends la fin du téléchargement puis autorise le microphone si tu veux t’en servir. Appuie sur **Ctrl + Maj + D** pour démarrer ou terminer. Les mots provisoires restent en italique jusqu’à leur validation. Tu peux corriger le texte avant l’envoi.

Pour comparer les modèles de transcription, consulte la précision, la vitesse mesurée sur la machine de référence et la taille du téléchargement. Utilise le micro du modèle disponible pour lire une phrase de test et vérifier la transcription dans les réglages. La vitesse réelle dépend du matériel. Pendant la dictée d’un message, à partir de dix secondes d’enregistrement, une confirmation s’affiche avant d’abandonner la prise.

## Raccourcis Windows

Ces raccourcis s’utilisent dans le chat, hors terminal. Une personnalisation locale des touches peut les modifier.

| Touches | Action |
| --- | --- |
| Ctrl + N | Nouveau brouillon, avec choix du projet si nécessaire |
| Ctrl + Maj + N | Nouveau brouillon dans le projet courant, comme **Maj + clic** sur **Nouveau chat** |
| Ctrl + Alt + N | Nouveau brouillon sans projet |
| Ctrl + S | Mettre le texte en réserve ou le récupérer si le champ est vide |
| Ctrl + F | Chercher dans le fil ouvert si disponible, ou filtrer la réserve quand elle est ouverte |
| ↑ ou ↓, puis Entrée | Dans la recherche globale, sélectionner puis ouvrir un résultat |
| Ctrl + Entrée | Dans les résultats de la recherche globale, afficher un aperçu |
| Échap | Revenir aux résultats depuis l’aperçu, puis fermer la recherche globale |
| Ctrl + Entrée | Dans la saisie, action alternative pendant un tour. Dans un nouveau brouillon, envoie en arrière-plan. Dans un fil existant au repos, envoie et passe au fil suivant |
| Ctrl + Maj + Entrée | Traiter le premier message en file en priorité |
| Alt + ↑ | Modifier un message en attente |
| Ctrl + Maj + M | Ouvrir le catalogue des modèles |
| Ctrl + Maj + ↑ ou ↓ | Changer de fournisseur dans le sélecteur |
| Ctrl + Maj + H | Choisir la machine du brouillon ou la retrouver dans les détails du fil |
| Ctrl + Maj + X | Afficher l’espace de travail et ses choix disponibles |
| Ctrl + Maj + G | Ouvrir le sélecteur de branche Git |
| Ctrl + Maj + A | Ouvrir les autorisations |
| Ctrl + Maj + E | Choisir le niveau de réflexion |
| Ctrl + Maj + virgule ou point | Diminuer ou augmenter le niveau de réflexion |
| Ctrl + Maj + D | Démarrer ou arrêter la dictée |
| Ctrl + Tab ou Ctrl + Maj + Tab | Fil suivant ou précédent |
| Ctrl + Maj + S | Clore le fil ou le réactiver |
| Ctrl + Maj + Retour arrière | Archiver le fil |
| Ctrl + K | Palette de commandes |
| Ctrl + U | Usage des modèles |
| Ctrl + Alt + A | Sélecteur de thème |

Pour régler l’effort sur un clavier AZERTY français classique, utilise les deux touches physiques situées à droite de la virgule, dans l’ordre.

[Retour à l’accueil](../README.md) · [Données locales](confidentialite.md) · [Dépannage](depannage.md)
