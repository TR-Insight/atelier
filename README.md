# Atelier pour T3 Code

**Pose une question à plusieurs agents. Compare leurs avis. Confie la suite à une équipe dont tu choisis les accès.**

Atelier 1.1 personnalise ton **T3 Code sur Windows x64**. Tu gardes tes projets, tes conversations et tes fournisseurs. La barre latérale réunit les interventions sous un sujet et la vue d’ensemble montre qui a répondu, qui attend ton accord et ce que l’équipe propose.

[**Télécharger Atelier 1.1**](https://github.com/TR-Insight/atelier/releases/download/v1.1.0/Atelier-1.1.0.zip)　·　[Installer](docs/installation.md)　·　[Passer de la 1.0 à la 1.1](docs/mises-a-jour.md#passer-datelier-10-à-atelier-11)　·　[Guide des équipes](docs/equipes.md)　·　[Raccourcis](docs/usage.md#raccourcis-windows)

![Deux agents confrontent leurs avis sur un planning mobile. Les cinq interventions et la synthèse tiennent dans une seule vue.](docs/images/equipe.webp)

[Voir le débat en vidéo](https://github.com/TR-Insight/atelier/releases/download/v1.1.0/Atelier-equipe.mp4) · *Captures et vidéos prises dans l’application sur des projets fictifs avec des réponses de démonstration.*

## Une équipe, un sujet

Dans **Nouveau chat**, passe de **Solo** à **Équipe**. Choisis les participants, leur rôle, leur modèle, l’effort et les accès. Le mode reste en place si tu choisis le projet après avoir composé l’équipe.

| Pour… | Choisis… | Ce qui se passe |
| --- | --- | --- |
| Comparer des solutions | **Débat** | Les participants donnent d’abord leur avis séparément. Ils peuvent ensuite le confronter aux autres. Le premier rédige une synthèse avec les désaccords. |
| Répartir une tâche | **Manager** | Le premier participant découpe le travail. Tu peux modifier, autoriser ou passer chaque mission d’écriture. Les résultats reviennent dans la même vue. |
| Continuer seul | **Solo** | Tu gardes l’accès au fil, aux sous-chats, à la recherche et aux commandes de reprise. |

Deux participants et deux tours donnent **cinq réponses** en comptant la synthèse. Le compteur du sujet reste à **deux**. Déplie chaque rôle pour voir ses interventions ou utilise **Maj + clic** pour tout ouvrir.

![Préparation d’un débat avec les rôles, les modèles et les accès](docs/images/debat.webp)

Les participants utilisent tes propres comptes. Chaque appel peut consommer du quota. Le mode **Lecture seule** utilise les clients locaux de Claude Code et Codex lorsque l’isolation est disponible. Les fils T3 utilisent les fournisseurs configurés qui acceptent les autorisations demandées. [Comprendre les accès et le passage de contexte](docs/equipes.md#choisir-les-accès).

## Revenir au bon endroit

Dans le thème sombre Atelier, le champ de saisie flotte au-dessus des messages. Le sélecteur d’effort est ancré au bouton du modèle. La machine, le dossier et la branche restent visibles dans les **Détails du fil**. Les fichiers, les sous-chats et les comparaisons de code s’ouvrent dans des onglets à côté de la conversation.

![Conversation, sous-chats et détails du fil dans le thème Atelier](docs/images/atelier.png)

- **Rechercher** retrouve le passage où une décision a été prise, un fichier modifié ou une réponse d’équipe, y compris sans fil natif. **Ctrl + Entrée** affiche un aperçu et **Entrée** ouvre le résultat.
- **Décisions en attente** regroupe les questions et les demandes d’autorisation. Tu peux traiter les demandes simples sans quitter la liste.
- **Contexte** permet d’ajuster les outils du fil, de poser une question dans une conversation séparée ou de partir d’un texte vierge avec un client compatible.
- **Continuer avec un autre agent** prépare un brouillon modifiable à partir des passages choisis. Relis les extraits avant de les envoyer.

![Rechercher une consigne dans les conversations et ouvrir le bon passage](docs/images/recherche.webp)

[Voir le sélecteur de modèle](https://github.com/TR-Insight/atelier/releases/download/v1.1.0/Atelier-modeles.mp4) · [Voir la reprise entre agents](https://github.com/TR-Insight/atelier/releases/download/v1.1.0/Atelier-reprise.mp4) · Vidéos MP4 silencieuses

## Retrouver ses habitudes

Atelier reprend la base de Melvynx et intègre des fonctions de Better T3 directement dans ton application. Tu peux annoter un aperçu, citer plusieurs passages, glisser une référence dans la saisie ou suivre tes quotas par période. La navigation peut rester en bas de la barre latérale ou passer dans une colonne dédiée. Aucune installation de T3 Nightly n’est nécessaire.

[Découvrir les commandes, les procédures et la dictée](docs/usage.md) · [Voir les nouveautés](CHANGELOG.md) · [Résoudre un problème](docs/depannage.md)

## Installer ou mettre à niveau

Prévois **Windows x64**, T3 Code installé pour ton compte, Node.js LTS avec npm, Git, 7-Zip, une connexion Internet et **11 Gio libres** sur le disque du profil. La base vérifiée est [T3 Code 0.1.18](https://github.com/pingdotgg/t3code/releases/tag/v0.1.18).

**Tu utilises déjà Atelier 1.0 ?** Suis le [guide de migration](docs/mises-a-jour.md#passer-datelier-10-à-atelier-11). La mise à niveau directe exige T3 Code 0.1.18 et une édition 1.0 reconnue. Elle conserve ton choix entre Atelier et l’interface officielle.

Pour une première installation, suis ces trois étapes.

1. [Télécharge le ZIP de la version 1.1](https://github.com/TR-Insight/atelier/releases/download/v1.1.0/Atelier-1.1.0.zip), vérifie son empreinte et extrais-le entièrement.
2. Ouvre T3 Code au moins une fois. Termine les tâches, quitte l’application et conserve une sauvegarde privée de ton profil.
3. Lance `Installer.cmd` depuis le dossier extrait, sous ton compte habituel. Rouvre T3 Code après le message de réussite.

[Préparer le PC et vérifier les fichiers](docs/installation.md) · [Données locales et réseau](docs/confidentialite.md) · [Guide illustré hors connexion](https://github.com/TR-Insight/atelier/releases/download/v1.1.0/Guide-Atelier.html)

## Après une mise à jour de T3 Code

Quand T3 Code télécharge une mise à jour prise en charge, Atelier prépare la personnalisation en arrière-plan. Le bilan met en avant jusqu’à cinq nouveautés. Si un conflit ou un test empêche la reprise, le kit s’arrête avant l’installation. Tu peux consulter le bilan, réessayer ou choisir la version officielle.

Si tu as installé T3 Code manuellement, quitte l’application puis lance `Atelier.cmd` pour faire vérifier la nouvelle version. Pour revenir à l’interface officielle, quitte T3 Code et choisis **O** dans `Changer-T3.cmd`.

[Comprendre la compatibilité et le retour arrière](docs/mises-a-jour.md) · [Consulter les vérifications](docs/verification.md)

## Partager Atelier

Envoie [le lien de cette page](https://github.com/TR-Insight/atelier) ou le ZIP de la publication. Garde tes dossiers locaux, tes clés et tes sauvegardes sur ton PC. Chaque personne configure ses propres fournisseurs.

Projet indépendant publié sous [licence MIT](LICENSE). Construit à partir de [T3 Code](https://github.com/pingdotgg/t3code), de la [personnalisation de Melvynx](https://github.com/Melvynx/t3code-custom) et de fonctionnalités adaptées de [Better T3](https://github.com/paolo-auletta/better-t3). Aucune affiliation avec T3 Tools, Inc. [Crédits et licences tierces](NOTICE.md).
