# Historique des versions

## [1.1.0](https://github.com/TR-Insight/atelier/releases/tag/v1.1.0)

### Travailler à plusieurs

- Un sélecteur **Solo / Équipe** conserve le mode quand on ajoute, retire ou change le projet. Chaque projet peut garder son propre brouillon de mission.
- [Débat et Manager](docs/equipes.md) permettent de répartir les rôles, les modèles, les niveaux d’effort et les accès. Les agents communiquent par des extraits de leurs réponses. Les missions d’écriture passent par une relecture.
- Une seule entrée réunit l’équipe dans la barre latérale. Son compteur porte sur les participants. La vue d’ensemble regroupe leurs interventions, les décisions en attente et la synthèse. On peut mettre en pause, reprendre et consulter les équipes précédentes.
- La recherche inclut les sujets et les réponses d’équipe disponibles sur cet appareil, même en l’absence de fil T3 lié.

### Du brouillon à la réponse

- Dans le thème Atelier, **Nouveau chat** sous **Rechercher** ouvre directement la page de rédaction en conservant les brouillons. **Maj + clic** reprend le projet courant.
- La machine, le dossier et, quand ils sont disponibles, le mode de travail et la branche Git se choisissent en haut du même champ de saisie.
- Après le premier envoi, la saisie passe en bas du fil. **Détails du fil** regroupe la destination, les actions du projet et l’usage. Sur une fenêtre étroite, il se superpose aux messages sans les comprimer.
- Le sélecteur de modèle propose un curseur pour les niveaux de réflexion compatibles. Le catalogue se déplie à partir du nom du modèle. La recherche et les raccourcis restent disponibles.
- La réponse distingue la durée, les titres et les citations. Les commandes de copie et d’avis figurent sous le message. Les avis sont locaux et réversibles.

### Suivre plusieurs conversations

- Le thème Atelier présente les conversations par jour dans une barre flottante avec des touches d’orange. En haut à gauche, le bouton du panneau précède les flèches de navigation.
- Le menu de tri propose l’activité, la date de création ou le nom dans les deux sens. Les regroupements par projet ou statut et les filtres de la barre latérale restent accessibles.
- Dans le thème Atelier, une seule fenêtre de recherche rassemble progressivement les titres, les branches, les messages et les fichiers modifiés. Elle couvre tous les projets accessibles des machines connectées, même si la barre de gauche est filtrée.
- **Ctrl + Entrée** affiche un aperçu. Les archives se consultent en lecture seule. **Ctrl + F** garde son rôle de recherche dans le fil ouvert quand T3 le permet.
- Les agents rattachés à une réponse donnent accès à leurs fils. Les compteurs dépliables distinguent conversations et réponses selon les informations disponibles. Chaque niveau compte ses propres enfants.

### Gérer ce que l’agent reçoit

- [Contexte](docs/usage.md#choisir-le-contexte) donne accès aux skills, serveurs MCP et skills de plugins configurables. **Ce fil** règle la conversation, **Un message** utilise un fil séparé et **Vierge** permet un échange isolé avec les clients locaux compatibles.
- L’aperçu annoté, les citations commentées et les références par glisser-déposer permettent de montrer les changements attendus avant l’envoi.

### Personnaliser l’espace de travail

- Les [onglets du panneau droit](docs/usage.md#travailler-dans-les-onglets) accueillent les fichiers, les différences de code et les sous-chats. Les boutons de fenêtre suivent les commandes de navigation sur Windows.
- Les limites par compte, la projection de quota et les graphiques par période sont réunis dans [Utilisation](docs/usage.md#suivre-les-quotas).
- Les réglages proposent une navigation en colonne, un fond de conversation facultatif, des repères d’activité et la comparaison des modèles de dictée. La confirmation d’abandon d’une dictée démarre à dix secondes.
- Plusieurs fonctions de [Better T3](https://github.com/paolo-auletta/better-t3) sont adaptées à Atelier sur T3 Code 0.1.18 sans ajouter une autre application. L’activité GitHub est facultative.

### Installation

- [Migration depuis Atelier 1.0](docs/mises-a-jour.md#passer-datelier-10-à-atelier-11) sur T3 Code 0.1.18 avec vérification de l’édition installée et préparation séparée. Le choix entre Atelier et l’interface officielle est conservé.
- Les rubriques de branche et d’espace de travail sont activées quand la sélection d’origine est intacte. Les sélections personnalisées restent en place.
- Les panneaux s’ouvrent et se ferment en **200 ms** par défaut. La migration conserve les durées supérieures à zéro. La réduction des animations de Windows reste prioritaire.
- Les éléments remplacés sont sauvegardés. Après une interruption, le nouvel installateur vérifie les copies avant de reprendre.

## 1.0.0

Première publication pour Windows x64, sur la base de [T3 Code 0.1.18](https://github.com/pingdotgg/t3code/releases/tag/v0.1.18).

- Thème sombre Atelier avec champ de saisie en verre réfractant, détails du fil dans un module flottant et prise en compte de la réduction des animations.
- Choix du modèle dans un menu compact. Niveaux d’effort à droite sur grand écran, retour à la liste filtrée sur petit écran.
- Décisions regroupées dans la barre latérale. Confirmation des autorisations sur place et annulation par Échap.
- Contexte épinglé, reprise modifiable avec estimation de taille, restauration réversible des extraits et brouillons de second avis.
- Conservation de la réserve si des fichiers se confondent ou si une pièce jointe ne peut pas être vérifiée.
- Recherche modifiable dans l’historique, surlignage des occurrences, liens vers les messages et fichiers modifiés.
- Consignes de preuve et de correction sans régression.
- Procédures de projet avec paramètres, vérifications observées, signalement d’échecs répétés et de fichiers communs à deux travaux en cours.
- Arborescence des sous-chats, compteur d’enfants directs, aperçu au survol, repli mémorisé et filtre **Avec sous-chats**.
- Transfert de fil, dictée en français, file d’attente et réserve de brouillons.
- Sauvegarde des ressources, bilan des nouveautés, préparation à la mise à jour et retour à l’interface officielle.

[Installer](docs/installation.md) · [Découvrir les commandes](docs/usage.md) · [Comprendre les limites](docs/verification.md) · [Crédits](NOTICE.md)
