# Vérifications de la version 1.1

[Accueil](../README.md) · [Installation](installation.md) · [Données locales](confidentialite.md)

## Ce qui a été essayé

| Cible | Contrôles |
| --- | --- |
| [T3 Code 0.1.18](https://github.com/pingdotgg/t3code/releases/tag/v0.1.18) sur Windows x64 | 409 fichiers personnalisés. Compilation et démarrage avec un profil isolé. 6 527 tests web dans 654 fichiers. |
| [Révision de compatibilité](https://github.com/pingdotgg/t3code/commit/94365f1acc36a90cb04ddf3430b3b38ed7572b57) | 409 fichiers personnalisés. Compilation et 6 731 tests web dans 654 fichiers. |
| Outils d’installation et de maintenance | 61 tests sur la sélection des versions, les conflits, la reprise après interruption, les préférences, la migration depuis la 1.0 et l’interface de mise à jour. |

Ces deux suites web ont beaucoup de cas en commun. Les chiffres sont indiqués séparément pour chaque révision. Elles couvrent notamment les conversations, les raccourcis, la barre de gauche, les détails du fil et la dictée.

Les tests du kit sont inclus dans ce dépôt. Les suites web sont dans les sources de T3 Code reconstruites avec les modifications. Les chiffres regroupent les tests unitaires et ceux du navigateur. Les parcours dans l’application Windows sont vérifiés séparément.

### Parcours dans l’application

Les captures, les vidéos et les essais de l’interface utilisent des projets fictifs et des réponses locales prédéfinies. Les deux clients isolés ont aussi reçu, séparément, une courte demande de test sans contenu de projet. Codex et Claude Code ont renvoyé la réponse et leur relevé de consommation. Le fonctionnement des autres fournisseurs dépend de l’instance T3 et de ses modèles disponibles.

- Ouvrir un brouillon, vérifier la machine, le dossier, le mode de travail et la branche, puis retrouver ces informations dans les détails du fil.
- Passer de Solo à Équipe, préparer une discussion sans projet, choisir un dossier, le retirer puis le rétablir. Vérifier le texte, les rôles, les accès et le mode actif. Passer à un autre projet et retrouver son brouillon distinct.
- Lancer un débat à deux participants et cinq interventions, mettre en pause puis reprendre. Compter une seule entrée dans la barre latérale, puis deux rôles et respectivement trois et deux réponses. Retrouver la synthèse après redémarrage.
- Lancer le Manager à deux participants. Modifier la mission avant de l’approuver, puis vérifier les trois interventions et les liens vers les fils.
- Désactiver les outils proposés pour un message distinct et vérifier que le fil d’origine conserve ses réglages. Vérifier le retour au champ de saisie au clavier.
- Réduire la largeur de la fenêtre avec les détails ouverts. Vérifier la largeur des messages, le défilement du module, la position du fil et la fermeture par **Échap**.
- Trier les conversations par activité, par création et par nom dans les deux sens. Vérifier la mémorisation du tri, le regroupement et la place des sous-chats.
- Ouvrir les agents rattachés à une réponse, déplier leurs conversations et contrôler les nombres affichés. Changer puis retirer un avis local sur un message.
- Épingler une consigne, rouvrir le fil, modifier les extraits, changer d’agent et vérifier le brouillon de destination avant envoi.
- Déplier une demande d’autorisation, annuler par **Échap**, puis confirmer le refus dans la barre latérale. Le fournisseur reçoit uniquement la réponse confirmée.
- Lancer un sous-chat, vérifier son rattachement au fil, changer la destination d’un brouillon et transférer un fil entre deux instances isolées.
- Transcrire une phrase française de synthèse avec TinyASR, vérifier les résultats progressifs, arrêter puis modifier le texte. Le test utilise un signal de référence sans microphone physique.
- Ouvrir et fermer les menus plusieurs fois, vérifier le retour du focus et la disparition des transitions quand la réduction des animations est demandée. Les essais de mise en page couvrent des largeurs de 320 à 3 456 pixels. Le menu compact ouvert au-dessus du sélecteur conserve un écart de 7 pixels dans les configurations testées.
- Faire glisser le curseur d’effort, changer de niveau au clavier et annuler un geste. Déplier le catalogue, filtrer les modèles, choisir puis revenir aux réglages. Ouvrir les autorisations. Cinq fichiers couvrent les commandes de saisie, d’accès et de sélection avec 22 tests de navigateur par révision.
- Déplier un arbre qui dépasse la première page, compter uniquement les enfants directs et rouvrir le fil sélectionné. Un arbre synthétique de 25 000 niveaux vérifie la construction de la hiérarchie. La mesure concerne la construction de l’arbre en mémoire. Le nombre de lignes affichables dépend de la machine.

### Installation et reprise

Le contrôle local utilise des profils Windows de test, des copies des ressources officielles et un dossier d’installation distinct. Il vérifie la préparation, le démarrage sans profil personnel, le passage à l’interface officielle et la réactivation. Il vérifie aussi qu’un modèle déjà sélectionné et des préférences sans rapport avec le kit restent en place.

Un profil distinct a reçu la 1.0 depuis son archive publique, puis la 1.1 en conservant le mode choisi. Les contrôles comparent les archives, les préférences et les composants de maintenance avant et après le retour à l’interface officielle.

Le retour à l’interface officielle et la réactivation préservent les fichiers de la commande `/sub-chat` quand tu les as modifiés ou installés toi-même. Les essais vérifient les deux fichiers ensemble, séparément pour chaque fournisseur.

Pour tester la reprise, une simulation remplace les deux archives par leurs originales puis vérifie la réactivation. Les tests couvrent un conflit, une préparation différée, un changement de version pendant l’attente et une interruption entre deux opérations.

Les [tests de migration](../tests/upgrade.test.mts) utilisent des installations simulées pour vérifier les deux modes d’interface, la conservation des préférences modifiées, la mise à jour des réglages par défaut et la reprise après une interruption. Ils couvrent aussi le refus d’un kit inconnu, de fichiers ajoutés aux sources ou d’une modification pendant la préparation.

### Jusqu’où va la vérification

La révision de compatibilité est un état du code source. Le test ne représente pas une installation réelle d’une future version Windows encore inconnue. Les changements de signature, d’installeur, de structure des fichiers ou de dépendances peuvent imposer une adaptation. [Que faire en cas de conflit](mises-a-jour.md#quand-un-changement-demande-ton-attention).

## Refaire les contrôles du kit

Dans une copie de travail du dépôt, sur Windows x64 avec Node.js et npm, ouvre PowerShell à la racine.

```powershell
npm.cmd ci --ignore-scripts --no-audit --no-fund
npm.cmd run check
```

La commande vérifie le code du kit, ses types et les tests locaux. Elle n’installe pas le client personnalisé. Pour un essai du bureau, utilise un compte Windows dédié et suis le [guide d’installation](installation.md).

## Lire le code

| Emplacement | Rôle |
| --- | --- |
| [changes/base.json](../changes/base.json) et [base.patch](../changes/base.patch) | Révision source, empreintes et personnalisation de départ. |
| [changes/compatibilite.json](../changes/compatibilite.json) et [compatibilite.patch](../changes/compatibilite.patch) | Adaptation préparée pour une autre révision officielle. |
| [src/bootstrap.mts](../src/bootstrap.mts) et [src/install.mts](../src/install.mts) | Préparation des outils, installation et activation. |
| [src/upgrade.mts](../src/upgrade.mts) | Contrôles de migration de la 1.0 à la 1.1, sauvegarde et restauration en cas d’interruption. |
| [src/overlay.mts](../src/overlay.mts) et [src/prepare-update.mts](../src/prepare-update.mts) | Comparaison des sources et préparation des mises à jour. |
| [src/build-client.mts](../src/build-client.mts) et [src/pack.mts](../src/pack.mts) | Contrôles, compilation et assemblage des ressources locales. |
| [src/update-bridge.cts](../src/update-bridge.cts) et [src/update.mts](../src/update.mts) | Lien avec l’outil de mise à jour de T3 et commandes de maintenance. |
| [src/update-store.mts](../src/update-store.mts) et [src/switch.mts](../src/switch.mts) | Sauvegardes, bascule entre les interfaces et reprise. |
| [tests](../tests) | Cas de test sur données synthétiques. |
