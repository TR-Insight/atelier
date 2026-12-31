# Vérifications de la version 1.0

[Accueil](../README.md) · [Installation](installation.md) · [Données locales](confidentialite.md)

## Ce qui a été essayé

| Cible | Contrôles |
| --- | --- |
| [T3 Code 0.1.18](https://github.com/pingdotgg/t3code/releases/tag/v0.1.18) sur Windows x64 | 208 fichiers personnalisés. Le client a été compilé et ouvert avec un profil isolé. Les 4 607 tests unitaires web ont réussi dans 372 fichiers. |
| [Révision de compatibilité](https://github.com/pingdotgg/t3code/commit/94365f1acc36a90cb04ddf3430b3b38ed7572b57) | 209 fichiers personnalisés. La compilation et les 4 700 tests unitaires web ont réussi dans 370 fichiers. |
| Outils d’installation et de maintenance | 35 tests sur la sélection des versions, les conflits, la reprise après interruption, les préférences et l’interface de mise à jour. |

Ces deux suites web ont beaucoup de cas en commun. Les chiffres sont indiqués séparément pour chaque révision. Elles couvrent notamment les conversations, les raccourcis, la barre de gauche, les détails du fil et la dictée.

Les tests du kit sont inclus dans ce dépôt. Les suites web sont dans les sources de T3 Code reconstruites avec les modifications. Les tests de navigateur et les parcours du bureau s’ajoutent aux tests unitaires.

### Parcours sur le bureau

Les essais se font avec des données de démonstration et, pour les échanges, des fournisseurs de test locaux.

- Épingler une consigne, rouvrir le fil, modifier les extraits, changer d’agent et vérifier le brouillon de destination avant envoi.
- Déplier une demande d’autorisation, annuler par **Échap**, puis confirmer le refus dans la barre latérale. Le fournisseur reçoit uniquement la réponse confirmée.
- Lancer un sous-chat, vérifier son rattachement au fil, changer la destination d’un brouillon et transférer un fil entre deux instances isolées.
- Transcrire une phrase française de synthèse avec TinyASR, vérifier les résultats progressifs, arrêter puis modifier le texte. Le test utilise un signal de référence sans microphone physique.
- Ouvrir et fermer les menus plusieurs fois, vérifier le retour du focus et la disparition des transitions quand la réduction des animations est demandée. Essais de mise en page de 320 à 1 520 pixels de large.
- Filtrer les modèles, choisir un niveau à la souris puis au clavier, revenir à la recherche et ouvrir les autorisations. Les 17 tests de navigateur consacrés à ces commandes passent sur les deux révisions. Le parcours du bureau vérifie le menu compact, le déploiement latéral et le retour sur petit écran.
- Déplier un arbre qui dépasse la première page, compter uniquement les enfants directs et rouvrir le fil sélectionné. Un arbre synthétique de 25 000 niveaux vérifie la construction de la hiérarchie. La mesure concerne la construction de l’arbre en mémoire. Le nombre de lignes affichables dépend de la machine.

### Installation et reprise

Le contrôle local utilise des profils Windows de test, des copies des ressources officielles et un dossier d’installation distinct. Il vérifie la préparation, le démarrage sans profil personnel, le passage à l’interface officielle et la réactivation. Il vérifie aussi qu’un modèle déjà sélectionné et des préférences sans rapport avec le kit restent en place.

Le retour à l’interface officielle et la réactivation préservent les fichiers de la commande `/sub-chat` quand tu les as modifiés ou installés toi-même. Les essais vérifient les deux fichiers ensemble, séparément pour chaque fournisseur.

Pour tester la reprise, une simulation remplace les deux archives par leurs originales puis vérifie la réactivation. Les tests couvrent un conflit, une préparation différée, un changement de version pendant l’attente et une interruption entre deux opérations.

**Limite importante** — La révision de compatibilité est un état du code source. Le test ne représente pas une installation réelle d’une future version Windows encore inconnue. Les changements de signature, d’installeur, de structure des fichiers ou de dépendances peuvent imposer une adaptation. [Que faire en cas de conflit](mises-a-jour.md#quand-un-changement-demande-ton-attention).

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
| [src/overlay.mts](../src/overlay.mts) et [src/prepare-update.mts](../src/prepare-update.mts) | Comparaison des sources et préparation des mises à jour. |
| [src/build-client.mts](../src/build-client.mts) et [src/pack.mts](../src/pack.mts) | Contrôles, compilation et assemblage des ressources locales. |
| [src/update-bridge.cts](../src/update-bridge.cts) et [src/update.mts](../src/update.mts) | Lien avec l’outil de mise à jour de T3 et commandes de maintenance. |
| [src/update-store.mts](../src/update-store.mts) et [src/switch.mts](../src/switch.mts) | Sauvegardes, bascule entre les interfaces et reprise. |
| [tests](../tests) | Cas de test sur données synthétiques. |
