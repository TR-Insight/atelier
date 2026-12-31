# Mettre à jour Atelier et T3 Code

[Accueil](../README.md) · [Installation](installation.md) · [Dépannage](depannage.md) · [Retour à l’interface officielle](#revenir-à-linterface-officielle)

**Pour changer de version d’Atelier**, utilise l’archive de la nouvelle publication. **Pour mettre à jour T3 Code**, continue à utiliser [le bouton de mise à jour de T3](#quand-t3-propose-une-version). Ces deux opérations sont indépendantes.

## Passer d’Atelier 1.0 à Atelier 1.1

La migration directe prend en charge une installation complète d’**Atelier 1.0** reconnue par le kit, avec **T3 Code 0.1.18** signé par l’éditeur. Elle fonctionne aussi si tu es revenu à l’interface officielle avec **O**. Termine toute restauration de T3 en attente avant de commencer.

1. Quitte T3 Code. Ouvre `Changer-T3.cmd` et appuie sur **C**. Note la version de T3 et le mode actif, `custom` pour Atelier ou `original` pour l’interface officielle. Choisis **Q** pour quitter.
2. Si la version affichée est **0.1.18** et que le mode est reconnu, [vérifie les prérequis](installation.md#1-préparer-le-pc), dont les **11 Gio libres**, puis [sauvegarde ton profil et le dossier d’Atelier](installation.md#2-garder-une-copie-privée).
3. [Vérifie et extrais le ZIP 1.1.0](installation.md#3-vérifier-le-téléchargement) dans un nouveau dossier. Garde T3 fermé et lance **Installer.cmd** depuis ce dossier. Laisse la fenêtre ouverte pendant la compilation et les tests.
4. Attends **Atelier mis à jour. Ton choix d’interface est conservé.** Ouvre le nouveau `Changer-T3.cmd` puis appuie sur **C**. La version de T3 et le mode doivent être identiques à ceux notés au départ.
5. Avec `custom`, rouvre T3 Code. Dans le thème **Atelier**, clique sur **Nouveau chat** sous **Rechercher** et vérifie la destination en haut du champ de saisie. Avec `original`, tu gardes l’interface officielle. Pour découvrir Atelier 1.1, choisis **P** pendant que T3 est fermé.

Après le message de réussite, utilise **Changer-T3.cmd → C** pour contrôler l’état. Relancer **Installer.cmd** sur une 1.1 déjà installée peut réactiver Atelier.

Si tu as une autre version de T3 ou plusieurs éditions locales préparées, la migration directe ne s’applique pas. Garde tes dossiers et ta version actuelle. [Consulte les solutions de dépannage](depannage.md#pendant-la-migration).

### Ce qui change sur le disque

Le kit construit la 1.1 dans un dossier distinct. Il vérifie les sources, les ressources d’origine et les empreintes des fichiers avant de remplacer les éléments concernés. Les copies précédentes restent dans `%LOCALAPPDATA%\T3Code-Melvyn\revisions`. Le passage à la 1.1 ne change pas la version de T3.

Avec Atelier actif, le thème fourni est actualisé si tu as gardé le fichier d’origine de la 1.0. Un thème personnel modifié reste en place. La branche et l’espace de travail rejoignent les détails du fil si la sélection de rubriques correspond encore exactement à celle de la 1.0. Si tu as ta propre sélection, ouvre le menu contextuel des détails pour ajouter ces rubriques.

Si la durée d’animation des panneaux était absente ou réglée sur 0 ms, la migration la fixe à **200 ms**. Elle conserve toute durée supérieure à zéro. Pour retrouver une ouverture instantanée, choisis **0 ms** dans **Apparence → Animations des panneaux**. La réduction des animations dans Windows reste prioritaire.

Avec l’interface officielle active, le kit prépare la nouvelle personnalisation pour une activation ultérieure. Tes réglages actifs restent en place.

En cas d’erreur pendant le remplacement, le kit tente de restaurer les fichiers précédents. Après une interruption, garde T3 fermé et relance **Installer.cmd** du ZIP 1.1.0. Une modification concurrente peut empêcher la restauration. Dans ce cas, conserve le journal et les sauvegardes. [Reprendre après une interruption](depannage.md#pendant-la-migration).

## Quand T3 propose une version

Continue à utiliser le bouton de mise à jour de T3 Code. Le kit fonctionne pendant le téléchargement et lors de l’installation. Il n’ajoute ni service Windows ni tâche planifiée.

1. **Lis les changements.** La zone de mise à jour retient jusqu’à cinq éléments des notes officielles. La sélection privilégie les fonctions du quotidien, les correctifs et les changements de compatibilité. Le texte garde la langue de la publication. Le détail reste accessible sur GitHub.
2. **Laisse la préparation se terminer.** Après le téléchargement, Atelier vérifie la version, les fichiers de l’éditeur et les sources. Il essaie les modifications fournies par Atelier dans un dossier de travail, compile le client et lance les contrôles. Tu peux continuer à travailler.
3. **Termine tes tâches avant le redémarrage.** Si le contrôle est encore en cours, tu peux choisir **Installer plus tard**. Une fois la préparation réussie, demande l’installation puis quitte T3. Le programme signé de l’éditeur installe la nouvelle version. Le kit vérifie les ressources, réapplique la personnalisation et tente de rouvrir l’application.
4. **Vérifie le résultat.** Dans **Changer-T3.cmd**, la touche **C** donne la version et l’état. La touche **B** ouvre le dernier bilan disponible.

<table>
<tr>
<td width="50%" valign="top"><img src="images/mise-a-jour.png" alt="Mise à jour vérifiée et notes courtes" width="100%"></td>
<td width="50%" valign="top"><img src="images/conflit.png" alt="Exemple avec deux fichiers à adapter" width="100%"></td>
</tr>
</table>

*Exemples dans le composant de T3 Code. Les intitulés des nouveautés et les deux conflits sont des données de démonstration.*

## Quand un changement demande ton attention

Si T3 et Atelier ont modifié la même partie d’un fichier, la préparation peut s’arrêter sur un conflit. Certaines modifications de l’installeur, des dépendances ou du mécanisme de mise à jour peuvent aussi imposer une adaptation.

| Choix | Effet |
| --- | --- |
| Conserver cette version | Garde l’application actuelle. Tu peux réessayer plus tard. |
| Voir le bilan | Ouvre une page locale avec l’étape atteinte et, en cas de conflit, les fichiers à examiner. |
| Réessayer | Relance les vérifications, par exemple après une coupure réseau. |
| Installer la version officielle | Installe les fichiers de l’éditeur pour cette version et conserve les préférences, le thème et la commande de sous-chat déjà en place. Le lanceur respecte ce choix. |

Pour un conflit persistant, garde le client actuel en attendant une adaptation, ou choisis la version officielle. Si une mise à jour de sécurité est urgente, privilégie la version officielle. Relance ensuite **P** lorsque les changements sont compatibles. Ne copie jamais les archives d’une ancienne version sur une nouvelle.

## Si tu as utilisé un installateur externe

Une installation manuelle peut remplacer les fichiers qui déclenchent la préparation. Quitte T3 Code puis ouvre **Atelier.cmd**. Le lanceur vérifie la version installée avant de la démarrer. S’il faut préparer de nouvelles ressources, laisse sa fenêtre ouverte. Si tu as choisi l’interface officielle, utilise **P** pour demander explicitement le retour d’Atelier.

## Revenir à l’interface officielle

**Si tu viens de choisir la mise à jour officielle après un conflit**, les fichiers de l’éditeur sont déjà en place. En l’absence d’édition préparée, **C** affiche « Choix officiel conservé ». Tes réglages ne sont pas réinitialisés. Tu peux choisir un autre thème dans T3 Code. Le contrôle ne certifie pas les archives tant que le kit n’a pas préparé cette version.

**Si Atelier est actif sur la version installée**, tu peux restaurer les fichiers d’origine de cette même version.

1. Enregistre le travail des terminaux, termine les tâches et quitte T3 Code.
2. Ouvre **Changer-T3.cmd**, appuie sur **O** et attends la confirmation.
3. Appuie sur **C**. L’état doit être `original`. Rouvre T3 Code.

Le retour utilise les archives officielles de la **même version** et conserve les données du profil. Les préférences du préréglage sont restaurées lorsque leur valeur correspond encore à celle appliquée par le kit. Une préférence modifiée depuis peut donc rester en place. Les sauvegardes locales restent disponibles.

Pour réactiver Atelier, quitte T3 Code, choisis **P** dans `Changer-T3.cmd`, puis vérifie que **C** indique `custom`. Tu trouveras cet outil dans le dossier extrait du ZIP et dans `%LOCALAPPDATA%\T3Code-Melvyn\maintenance`.

## Ce qui est réappliqué

Le kit connaît la version des sources publiée avec cette configuration. Il compare le fichier officiel de départ, la personnalisation et le nouveau fichier officiel. Si une fonction a déjà été adoptée telle quelle par T3, il évite de la réintroduire. Un second jeu de modifications couvre une révision plus récente du projet et sert si sa filiation est vérifiable.

La reprise concerne **les personnalisations fournies par Atelier**. Elle ne collecte pas les modifications manuelles de code que tu ajoutes ensuite dans le dossier de l’application. Garde tes propres modifications de source à part.

Une mise à jour de T3 conserve la version locale du kit. Pour changer de version d’Atelier, suis les instructions de la publication correspondante.

[Contrôles effectués et limites](verification.md) · [Protection du profil](confidentialite.md)
