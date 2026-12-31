# Travailler avec Atelier

[Accueil](../README.md) · [Installation](installation.md) · [Raccourcis](#raccourcis-windows) · [Mises à jour](mises-a-jour.md)

## Essai de trois minutes

Ouvre un projet de test et demande à ton agent de lister les étapes pour vérifier une interface, sans modifier de fichier. Quand il répond, choisis **Épingler pour la suite** sur le message à garder. Clique sur **Suite du travail**, l’icône de branchement près du **+** du champ de saisie.

<img src="images/actions.png" alt="Menu d’actions de la conversation" width="364">

1. Ouvre **Contexte épinglé**, choisis **Relire les extraits**, puis **Ajouter au brouillon**.
2. Appuie sur **Ctrl + S**. Le texte rejoint la réserve, accessible au-dessus du champ.
3. Sélectionne **Demander un second avis**. Choisis l’agent et le modèle, vérifie le contexte puis crée un brouillon. Tu peux encore le modifier ou l’abandonner.
4. Retourne au premier fil. Tu retrouveras le message d’origine et la réserve.

Les options disponibles dépendent des fournisseurs configurés, de l’état du fil et des droits d’accès. Si l’icône est absente, reviens au fil principal, termine la dictée et traite les demandes en attente. Les noms ci-dessous correspondent à l’interface en français.

## Lire les fils par priorité

La barre de gauche regroupe les fils par état. Le filtre près de **Rechercher** permet de revenir au classement par projet.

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

Une question simple à choix unique peut être traitée sur place. Si la demande est complexe, sensible, indisponible ou déjà traitée, ouvre le fil pour retrouver son état. Les demandes de sécurité de Windows et les confirmations sensibles de l’application conservent leurs propres contrôles. L’icône de permissions sous le champ indique le mode actif.

## Choisir comment intervenir

En thème sombre, le champ de saisie flotte au-dessus du fil. Quand tu remontes la conversation, le verre déforme les bords du contenu qui défile derrière et adoucit le centre. La dernière réponse reste entièrement lisible au-dessus du champ. En couleurs forcées ou si le navigateur signale une préférence pour moins de transparence, la surface redevient opaque.

| Ton intention | Action |
| --- | --- |
| Demander une explication sans rediriger le travail | **Ouvrir un aparté** prépare une question séparée. |
| Ajouter la tâche suivante | Quand l’agent travaille, appuie sur **Entrée** pour mettre le texte en file. |
| Rectifier maintenant | Pendant un tour, **Ctrl + Entrée** choisit l’action alternative à **Entrée**. Vérifie le libellé de l’action, qui dépend du fournisseur et de tes préférences. |
| Explorer une autre piste | **Fork depuis la dernière réponse** utilise la branche de conversation de T3. Les commandes de message permettent aussi de repartir d’un passage disponible. |
| Faire vérifier une proposition | **Demander un second avis** prépare un brouillon de relecture indépendant avec les extraits choisis. |

Une branche de conversation peut partager le même dossier de travail. Utilise des répertoires Git distincts si tu veux isoler le code. Avant une restauration, lis les options de T3 pour choisir si le code doit aussi revenir en arrière.

### Changer de modèle ou d’agent

**Dans le même fil**, clique sur le modèle près de la saisie ou utilise **Ctrl + Maj + M**. Tape une partie de son nom pour filtrer la liste. La coche indique le modèle actif.

Le niveau d’effort apparaît à droite de la recherche quand le modèle le propose. Clique dessus pour le modifier sans changer de modèle. Quand tu choisis un autre modèle avec des niveaux de raisonnement, ses réglages se déplient à droite. Sur un écran étroit, ils prennent la place de la liste. La flèche de retour te ramène à ta recherche.

![Choix du modèle et réglage de l’effort dans T3 Code](images/modeles.png)

Au clavier, **→** en fin de saisie sélectionne le modèle surligné et ouvre ses niveaux. Utilise **↑** et **↓** pour te déplacer, **Entrée** pour choisir, **←** pour revenir et **Échap** pour fermer. **Ctrl + Maj + E** donne accès directement à l’effort. Les autres réglages, comme la taille du contexte, dépendent du fournisseur.

Avant d’envoyer ton message, ouvre **Autorisations** pour vérifier le mode actif et son périmètre.

**Pour contrôler le passage de contexte**, ouvre **Continuer avec un autre agent**. Choisis le destinataire et précise la prochaine demande. Les coches indiquent les rubriques incluses. Désactive celles qui ne servent plus, puis clique sur **Relire et modifier** pour corriger les extraits. En cas d’oubli, **Rétablir les extraits d’origine** puis **Récupérer mes modifications** permettent de revenir sur le dernier changement.

**Échap** met la reprise de côté. Rouvre la même action dans ce fil pour retrouver ta saisie tant que la demande et les épingles restent identiques. **Annuler** l’efface. Cette pause est temporaire. Elle ne survit pas à un rechargement et ne conserve pas les reprises trop longues ou signalées comme sensibles.

L’estimation indique la taille du texte préparé. **Créer le brouillon** ouvre un nouveau fil dans le même espace de travail. Rien n’est envoyé automatiquement.

[Voir la démonstration de 18 s](https://github.com/TR-Insight/atelier/releases/download/v1.0.0/Atelier-reprise.mp4)

![Extraits de contexte et modèle de destination](images/reprise.png)

Ce brouillon reprend le texte affiché. Il peut inclure les messages épinglés, la première demande visible, les dernières consignes et réponses, les difficultés mentionnées et les fichiers associés aux changements connus. Les extraits peuvent être raccourcis. Les pièces jointes, le terminal complet, les instructions internes et l’état privé du fournisseur restent hors de ce texte.

Épingle jusqu’à **20 messages par fil**. Les références restent sur ton appareil et sont résolues à partir des messages accessibles. Réinsère-les volontairement dans un brouillon. Si un message a disparu ou n’est plus disponible, sa référence seule ne permet pas de le recréer.

## Retrouver l’origine d’une décision

Utilise **Rechercher** dans la barre de gauche, saisis un terme, puis ouvre **Messages et fichiers**. Pour les messages, utilise un mot d’au moins trois lettres. Pour les fichiers, choisis un nom ou un chemin relatif. Tu peux modifier la requête en haut de l’historique puis appuyer sur **Entrée** ou cliquer sur **Rechercher**. La recherche de la barre latérale reste disponible. Le compteur indique le nombre de résultats affichés parmi ceux reçus.

- **Messages** retrouve les passages des conversations accessibles. Le terme recherché est surligné. Déplie un résultat pour relire la demande et la réponse, puis choisis **Ouvrir dans le fil** si le message est identifié.
- **Fichiers modifiés** parcourt les changements enregistrés par T3. Recherche un chemin ou un nom et ouvre le changement associé. La recherche examine 16 fils à la fois. Clique sur **Continuer** pour parcourir le lot suivant. Tu peux interrompre la recherche.

Un fil peut n’afficher que sa meilleure correspondance. Les résultats dépendent de l’historique chargé, des environnements connectés et des changements enregistrés. Pour retrouver une décision, vérifie le passage dans son contexte.

![Résultat de recherche dans le fil avec la question et la réponse](images/historique.png)

## Vérifier le résultat

En haut à droite du fil, clique sur l’icône de liste **Détails du fil** (*Toggle thread details*), juste à gauche du terminal. Dans ce petit module, **Vérifications** rapproche les commandes observées de leur résultat et permet de parcourir les tentatives. Trois échecs répétés d’une même commande peuvent faire apparaître une suggestion de second avis. Le module peut aussi signaler que deux fils actifs du même espace ont touché le même fichier pendant une période commune.

**Un code de sortie nul confirme la fin de la commande.** Relis les assertions, le diff et le parcours utilisateur avant de conclure. Un test non communiqué à T3 ne peut pas être détecté. L’alerte de chevauchement porte sur des changements déjà observés et ne verrouille aucun fichier.

- **Demander une preuve du résultat** ajoute au brouillon une demande de contrôles, de résultats et de points encore inconnus. Pour une interface, le texte demande une capture ou une démonstration si l’agent dispose des moyens nécessaires.
- **Corriger sans régression** sépare le symptôme, le comportement attendu et les points à préserver. Le brouillon demande un test qui reproduit le bug et un bilan du correctif.

![Préparer la correction d’un changement de mois qui perd la sélection](images/correction.png)

## Garder une consigne

**Pour plus tard**, appuie sur **Ctrl + S**. Si le champ est vide, le raccourci restaure directement l’unique entrée prête ou ouvre la réserve. Quand elle contient plusieurs éléments, **Ctrl + F** filtre les textes et les noms de fichier, même sans les accents. Utilise les flèches puis **Entrée** pour restaurer. **Échap** efface le filtre, puis ferme la réserve. La suppression d’une entrée peut être annulée pendant dix secondes.

Si deux pièces jointes de même nom, type et taille ne peuvent pas être distinguées, la restauration s’arrête. Le brouillon et la réserve restent intacts. Restaure l’entrée dans un brouillon vide pour comparer les versions. La même protection s’applique si les pièces jointes dépassent la capacité restante ou si un fichier ne peut pas être vérifié.

![Réserve de brouillons filtrée avec le mot « mobile »](images/reserve.png)

**Pour chaque mois**, ouvre **Procédures du projet** et prépare une consigne à partir du texte saisi ou des extraits épinglés. Le texte saisi a priorité. Pour partir des épingles, laisse le champ vide avant d’ouvrir **Procédures du projet**. Nomme les parties variables entre doubles accolades.

> Vérifie le planning de {{mois}} sur les écrans de 360 et 1280 px. Garde le jour sélectionné quand la semaine change de mois. Indique les parcours que tu n’as pas pu essayer.

Renseigne **mois**, relis l’aperçu puis clique sur **Ajouter au brouillon**. Jusqu’à 16 procédures avec six paramètres chacune sont conservées sur l’appareil pour ce projet et cet environnement. Seul l’envoi du message lance le travail.

![Relecture du planning avec aperçu de la consigne et paramètre de mois](images/procedure.png)

## Déléguer et changer de machine

Tape `/sub-chat` dans un fil, sélectionne la commande et complète la mission. Par exemple, demande à un sous-chat de vérifier la navigation au clavier et de relever trois problèmes sans modifier les fichiers. Le fournisseur doit avoir accès aux outils T3. Quand la commande native est indisponible, le champ peut proposer une consigne modifiable.

Pour une machine distante, précise aussi la destination et le modèle. Adapte les noms à ton installation.

> /sub-chat Sur la machine Studio, dans le projet Canopée, utilise le modèle Aster Pro. Vérifie le passage du 30 novembre au 1er décembre sur mobile. Donne les étapes et le résultat, sans modifier les fichiers. Si la destination ou le modèle est indisponible, signale-le.

La commande reste manuelle. Vérifie l’agent et la machine indiqués sur le fil créé.

Le nombre à côté du titre indique les **enfants directs**. Si trois agents créent chacun trois sous-chats, tu verras **3** sur le fil principal et **3** sur chaque agent. Survole le compteur pour parcourir les douze descendants et leurs statuts.

Dans les fils clos, **Afficher plus** ajoute des conversations principales. Une famille apparaît en entier dès que son parent est chargé. Atelier n’impose aucune limite de nombre ou de profondeur aux sous-chats transmis par T3. Après plusieurs niveaux, les traits de liaison cessent de se décaler pour que les titres restent lisibles.

- **Maj + clic** sur un chevron ouvre ou replie toute la branche. Un clic simple conserve les choix des niveaux intérieurs.
- Ouvre le filtre près de **Rechercher** et active **Avec sous-chats** pour isoler les conversations qui en contiennent. Retire le filtre pour retrouver les autres.
- Les sous-agents créés directement par un fournisseur dépendent des informations qu’il transmet. Ceux que T3 présente en lecture seule se consultent dans leur arborescence dédiée.

![Survol d’une branche repliée avec les résultats de trois sous-chats](images/sous-chats.png)

À la réouverture, Atelier retrouve les branches repliées et déplie le chemin nécessaire pour retrouver la conversation active. Tu peux ensuite le replier. Les fils archivés restent dans les archives.

Dans les réglages des environnements, associe uniquement des machines de confiance. Ton accès personnel à un environnement et l’accès de ses agents à une seconde machine se règlent séparément. La liaison des agents est directionnelle. Pour travailler dans les deux sens, vérifie chaque direction.

**Ctrl + Maj + H** change la destination d’un brouillon avant envoi. Pour transférer un fil existant, utilise une liaison autorisée en écriture. Attends que la tâche et les agents en arrière-plan soient terminés. Hors projet libre, il faut un dépôt Git avec au moins un commit. La commande de transfert demande de confirmer la machine et le dossier.

Après un transfert, l’ancien fil devient consultable en lecture seule. La suite reçoit les messages récents et les fichiers transférables, y compris les changements en cours. Les fichiers ignorés par Git restent sur la machine de départ. Relis le détail de la copie avant d’accepter. Les sous-agents restent sur la machine source. Les rapports déjà inclus dans les messages transférés restent lisibles.

## Dicter et suivre l’usage

Dans les réglages de la voix, choisis **TinyASR** et la langue **français** (*French* dans l’interface anglaise). Attends la fin du téléchargement puis autorise le microphone si tu veux t’en servir. Appuie sur **Ctrl + Maj + D** pour démarrer ou terminer. Les mots provisoires restent en italique jusqu’à leur validation. Tu peux corriger le texte avant l’envoi.

Le module **Détails du fil** affiche les tâches, la charge de la machine, le contexte et les quotas que le fournisseur partage. Sur une fenêtre étroite, il s’ouvre sous le bouton et **Échap** le referme. Le bouton de droite conserve le grand panneau de travail. Le menu contextuel permet de choisir les rubriques visibles. Les chiffres disponibles dépendent de l’agent et de l’abonnement.

## Raccourcis Windows

Ces raccourcis s’utilisent dans le chat, hors terminal. Une personnalisation locale des touches peut les modifier.

| Touches | Action |
| --- | --- |
| Ctrl + N | Nouveau brouillon |
| Ctrl + Alt + N | Nouveau brouillon sans projet |
| Ctrl + S | Mettre le texte en réserve ou le récupérer si le champ est vide |
| Ctrl + F | Filtrer une réserve ouverte |
| Ctrl + Entrée | Action alternative pendant un tour. Dans un nouveau brouillon, envoie en arrière-plan. Dans un fil existant au repos, envoie et passe au fil suivant |
| Ctrl + Maj + Entrée | Traiter le premier message en file en priorité |
| Alt + ↑ | Modifier un message en attente |
| Ctrl + Maj + M | Choisir le modèle |
| Ctrl + Maj + ↑ ou ↓ | Changer de fournisseur dans le sélecteur |
| Ctrl + Maj + H | Choisir la machine avant le premier envoi |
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
