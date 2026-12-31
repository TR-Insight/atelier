# Dépannage

[Accueil](../README.md) · [Installation](installation.md) · [Guide pratique](usage.md) · [Mises à jour](mises-a-jour.md)

## Trouver l’étape qui bloque

Ouvre **Changer-T3.cmd**, puis **C**. La version affichée est celle de T3 Code. Si un bilan a déjà été créé, **B** ouvre le dernier. Tu peux aussi ouvrir le fichier HTML de la version concernée dans `%LOCALAPPDATA%\T3Code-Melvyn\etat`.

| Résultat | Ce que tu peux faire |
| --- | --- |
| `custom` | Le client personnalisé est actif. Si tu vois l’ancien rendu, quitte toutes les fenêtres de T3, rouvre l’application et vérifie le thème **Atelier**. |
| `original` | Les archives officielles sont actives. Quitte T3 puis choisis **P** pour demander Atelier. |
| Choix officiel conservé | Les fichiers personnalisés n’ont pas été préparés pour cette version. Ouvre T3 normalement ou, après avoir quitté T3, choisis **P** pour demander Atelier. |
| Nouvelle version à préparer | Termine les tâches, quitte T3 et lance **Atelier.cmd**. |
| Installation incomplète | Relance **Installer.cmd** depuis la même publication, avec T3 fermé. |
| Bilan non disponible | Aucun bilan local n’a encore été créé pour cette étape. Consulte la fenêtre de l’installateur. |

## Pendant l’installation

**L’état indique `custom` mais l’interface n’a pas changé.** Si tu avais choisi un autre dossier ou serveur d’interface dans T3, note son emplacement. Dans le menu **Présentation**, choisis **Rétablir l’interface intégrée**. T3 recharge le client du kit. **Ctrl + R** recharge le client compilé.

**La fenêtre indique qu’un outil manque.** Vérifie [les prérequis](installation.md#1-préparer-le-pc). Installe Node.js avec npm, Git et 7-Zip, puis rouvre l’installateur. Si Windows indique que l’éditeur ou la signature ne peut pas être vérifié, contrôle la provenance des fichiers avant de continuer.

**L’application est ouverte.** Ferme les terminaux dont le travail est terminé, sauvegarde les brouillons importants et quitte T3 depuis l’application. Vérifie le Gestionnaire des tâches si une deuxième fenêtre est ouverte.

**La récupération des sources ou des dépendances s’arrête.** Vérifie l’accès aux publications de GitHub, à Git et au registre public npm. Les téléchargements peuvent être ralentis par un proxy ou une limite temporaire. Réessaie plus tard avec le même kit.

**La compilation semble longue.** Les vérifications du code et des types s’exécutent avant le lancement de l’application de test. Laisse la fenêtre ouverte. L’installation peut encore travailler après le dernier message, le temps de libérer l’espace des fichiers temporaires.

**L’espace est insuffisant.** Prévois au moins 11 Gio libres sur le disque du profil avant l’installation ou la migration. Les caches de dépendances et les copies qui permettent de revenir à une autre version peuvent occuper plusieurs gigaoctets. Garde une marge suffisante pendant la compilation.

## Pendant la migration

**Le kit présent n’est pas reconnu.** Vérifie la version affichée par **Changer-T3.cmd → C**. Le passage direct à la 1.1 est prévu pour [Atelier 1.0 sur T3 Code 0.1.18](mises-a-jour.md#passer-datelier-10-à-atelier-11). Une autre édition, plusieurs versions locales préparées ou un kit modifié peuvent bloquer l’opération. Conserve les dossiers de version et de maintenance. Utilise les commandes de ton installation actuelle et vérifie les instructions de la publication.

**Une restauration de T3 est en attente.** Termine-la avec les outils de la version déjà installée, T3 fermé. Vérifie le résultat avec **C** avant de relancer l’installation d’Atelier.

**La migration 1.1 a été interrompue.** Ferme T3. Laisse les sauvegardes et le fichier `%LOCALAPPDATA%\T3Code-Melvyn\migration-atelier.json` en place s’il existe. Rouvre **Installer.cmd** depuis le dossier extrait de la 1.1. L’outil vérifie les copies avant de restaurer les fichiers et de reprendre la préparation. Si un fichier a changé entre-temps, la reprise peut s’arrêter pour éviter de remplacer ta modification. Conserve alors les fichiers en l’état et relève l’étape affichée.

**Le mode reste `original` après la migration.** C’est le résultat attendu si l’interface officielle était active. Pour utiliser Atelier, quitte T3, choisis **P** dans **Changer-T3.cmd**, puis vérifie que **C** affiche `custom`.

## Après un changement de version

| Indication du bilan | Marche à suivre |
| --- | --- |
| Intégrité ou sources | Télécharge à nouveau depuis le canal stable officiel. Si le contrôle échoue encore, conserve la version actuelle. |
| Conflit | Lis les noms de fichiers du bilan. Une adaptation du kit peut être nécessaire. [Voir les choix possibles](mises-a-jour.md#quand-un-changement-demande-ton-attention). |
| Format, types, compilation ou tests | Relance une fois après avoir vérifié l’espace et la connexion. Si le même contrôle échoue, garde le client actuel et relève l’étape. |
| Installation en cours | Attends la fin de la configuration Windows avant d’ouvrir T3. |
| Activation ou ouverture | Après la fin de l’installation Windows, ferme T3 et utilise **Changer-T3.cmd → C**, puis **P** ou **O**. Si le démarrage seul a échoué, utilise **Atelier.cmd**. |
| Archives inconnues | Une autre modification a pu intervenir. Sauvegarde le profil et vérifie l’installation de T3. Ne force pas une copie de fichiers venus d’une autre version. |

Si T3 ne s’ouvre plus après la personnalisation, essaie d’abord [le retour à l’interface officielle](mises-a-jour.md#revenir-à-linterface-officielle). En dernier recours, après sauvegarde du profil, réinstalle la version officielle depuis les [publications T3 Code](https://github.com/pingdotgg/t3code/releases).

## Au quotidien

**Je ne retrouve pas « Nouveau chat » ou la fenêtre de recherche.** Ces deux commandes sont propres au thème **Atelier**. Ouvre le sélecteur avec **Ctrl + Alt + A** pour vérifier le thème actif. Avec un autre thème, tu peux toujours ouvrir un brouillon avec **Ctrl + N** et utiliser le champ de recherche de la barre latérale.

**La machine et la branche ont disparu de la saisie.** Sur la page de rédaction, les choix de destination se trouvent en haut du champ. Le premier envoi les déplace dans **Détails du fil**, à gauche du terminal. Si des rubriques manquent, vérifie le menu contextuel du module. La migration respecte les rubriques personnalisées. La branche exige un dépôt Git et T3 peut verrouiller le choix de machine dans un fil existant.

**La liste des modèles semble avoir disparu.** Clique sur le nom du modèle dans le menu compact ou utilise **Ctrl + Maj + M**. Le curseur d’effort apparaît seulement pour les modèles proposant plusieurs niveaux de raisonnement.

**Un fil semble manquer.** Enlève le filtre **Avec sous-chats**, vérifie les projets et les machines sélectionnés dans le filtre près de **Rechercher**, puis déplie le parent du fil. Pour les fils clos, utilise **Afficher plus**. La recherche globale du thème Atelier inclut aussi les archives en lecture seule.

**La recherche affiche d’autres projets ou des résultats partiels.** La fenêtre couvre tous les projets accessibles, même si tu as filtré la liste de gauche. Vérifie la connexion des machines. Essaie un mot de trois caractères ou plus pour les messages, ou au moins deux caractères du chemin pour les fichiers modifiés. [Voir les limites et les options de recherche](usage.md#si-un-résultat-manque).

**Les compteurs des sous-chats diffèrent du nombre total d’agents.** Chaque compteur concerne les enfants directs du fil. Survole-le dans la barre de gauche pour parcourir les niveaux suivants. Dans une réponse, les liens d’agents dépendent des créations que T3 peut associer à ce tour.

**La demande de décision n’apparaît pas.** Ouvre le fil et vérifie le mode de permissions de l’agent. Un agent en accès total peut être autorisé à poursuivre directement. Les questions complexes restent dans la conversation.

**L’autre fournisseur est absent.** Connecte-le et active-le dans T3 Code. Le sélecteur dépend des modèles disponibles. La reprise crée un brouillon à vérifier avant l’envoi.

**La dictée reste muette.** Vérifie la langue et le microphone dans les réglages, attends la fin du téléchargement de TinyASR et autorise le microphone dans Windows. Arrête la dictée avant de la relancer. Le raccourci est **Ctrl + Maj + D**.

**Les transitions sont instantanées.** Dans les réglages, vérifie **Apparence → Animations des panneaux**. Atelier propose 200 ms par défaut. Une durée de 0 ms ou la réduction des animations dans Windows rend les transitions instantanées. Tu peux garder ce réglage sans perdre de fonctionnalité.

**Le programme indique qu’un dossier temporaire reste sur le disque.** Attends la fin des installations. Les dossiers de compilation se trouvent sous `%LOCALAPPDATA%\T3Code-Melvyn\travail`. Après avoir vérifié que T3 et l’installateur sont fermés, déplace uniquement le dossier de travail inachevé et identifié vers la Corbeille, depuis l’Explorateur. Conserve les dossiers de version, de maintenance, de révisions et de sauvegarde. En cas de doute, laisse le dossier en place.

## En équipe

**Je suis en Équipe et le lancement est bloqué sans dossier.** Regarde les accès de chacun. Pour discuter sans projet, sélectionne **Lecture seule** pour chaque participant si le client est compatible. Un participant en **Plan T3** ou en **Écriture** a besoin d’un projet. Tu peux le choisir sans quitter Équipe.

**J’ai changé de projet et la mission a disparu.** Le premier projet peut reprendre le brouillon commencé sans dossier. Chaque projet a ensuite son propre texte. Reviens au projet précédent ou utilise **Copier ici** pour en reprendre le contenu. Avant une fermeture, conserve une copie privée de toute mission encore à l’état de brouillon.

**Je vois deux personnes alors que j’ai reçu cinq réponses.** Le nombre à côté du sujet compte les participants. Clique sur la flèche du sujet puis celle d’un rôle, ou utilise **Maj + clic** pour tout déplier. Clique sur le titre pour lire la synthèse. [Voir le parcours complet](equipes.md#lire-et-retrouver-le-travail).

**Un participant ne propose pas la lecture seule.** Vérifie que le client local reconnu de Claude Code ou Codex est installé et connecté et qu’il s’agit d’une configuration compatible. Si l’isolation reste indisponible, choisis un autre client compatible ou décide explicitement d’utiliser un fil T3. Le mode **Plan T3** autorise l’accès au projet.

**Un participant attend ou a perdu sa connexion.** Ouvre le fil signalé dans la vue d’ensemble et traite la question ou la demande d’autorisation. Rétablis la connexion à la machine si nécessaire. Après un redémarrage, consulte les réponses déjà reçues avant de reprendre le travail.

**L’arrêt n’est pas confirmé.** Ouvre la conversation concernée et vérifie si le fournisseur travaille encore. Une fois la machine reconnectée, utilise **Vérifier l’arrêt**. L’arrêt ne revient pas sur les changements déjà faits.

## Contexte et consommation

**Je ne retrouve pas un serveur ou un plugin dans Contexte.** Vérifie la machine, le modèle et la disponibilité du catalogue. Les commandes de plugins s’appliquent aux skills configurables. Attends que l’agent ait fini et que sa file soit vide avant de modifier le fil.

**Le modèle connaît encore le projet après avoir tout coupé.** Désactiver les outils conserve l’historique. **Un message** utilise un autre fil dans le projet. Si tu veux transmettre un texte sans cet accès, choisis [Vierge](usage.md#poser-une-question-séparée) et vérifie les extraits ajoutés.

**Le quota ou la projection manque.** Certains fournisseurs ne publient pas leurs limites. Actualise les relevés. Si le début de la période est trop récent, attends le prochain relevé. Une ligne absente ne signifie pas que le quota est épuisé.

**L’activité GitHub ne s’affiche pas.** Vérifie que l’option est active, que GitHub CLI est disponible sur l’ordinateur et que ton compte y est connecté. Actualise la vue. Ne publie jamais la sortie d’une commande d’authentification.

## Signaler une erreur

Tu peux [ouvrir un ticket](https://github.com/TR-Insight/atelier/issues) avec la version de Windows, la version stable de T3, la version d’Atelier, l’étape et un exemple fictif pour reproduire le problème. Relis chaque pièce jointe. Les dossiers du profil, les rapports complets et les journaux de fournisseurs doivent rester privés.

[Ce qui reste sur ton PC](confidentialite.md) · [Vérifications de la version](verification.md)
