# Dépannage

[Accueil](../README.md) · [Installation](installation.md) · [Guide pratique](usage.md) · [Mises à jour](mises-a-jour.md)

## Trouver l’étape qui bloque

Ouvre **Changer-T3.cmd**, puis **C**. Si un bilan a déjà été créé, **B** ouvre le dernier. Tu peux aussi ouvrir le fichier HTML de la version concernée dans `%LOCALAPPDATA%\T3Code-Melvyn\etat`.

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

**L’espace est insuffisant.** Prévois au moins 11 Gio avant la première installation. Les caches de dépendances et les copies qui permettent de revenir à une autre version peuvent occuper plusieurs gigaoctets. Garde une marge suffisante pendant la compilation.

**Un autre kit est déjà présent.** Utilise les commandes de maintenance de la version installée. Une édition avec des fichiers différents nécessite des instructions de migration spécifiques. Évite de mélanger les scripts ou de remplacer à la main des fichiers dans le dossier de maintenance.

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

**La demande de décision n’apparaît pas.** Ouvre le fil et vérifie le mode de permissions de l’agent. Un agent en accès total peut être autorisé à poursuivre directement. Les questions complexes restent dans la conversation.

**L’autre fournisseur est absent.** Connecte-le et active-le dans T3 Code. Le sélecteur dépend des modèles disponibles. La reprise crée un brouillon à vérifier avant l’envoi.

**La dictée reste muette.** Vérifie la langue et le microphone dans les réglages, attends la fin du téléchargement de TinyASR et autorise le microphone dans Windows. Arrête la dictée avant de la relancer. Le raccourci est **Ctrl + Maj + D**.

**Les transitions sont instantanées.** Atelier tient compte de la réduction des animations dans Windows. Tu peux conserver ce réglage sans perdre de fonctionnalité.

**Le programme indique qu’un dossier temporaire reste sur le disque.** Attends la fin des installations. Les dossiers de compilation se trouvent sous `%LOCALAPPDATA%\T3Code-Melvyn\travail`. Après avoir vérifié que T3 et l’installateur sont fermés, déplace uniquement le dossier de travail inachevé et identifié vers la Corbeille, depuis l’Explorateur. Conserve les dossiers de version, de maintenance et de sauvegarde. En cas de doute, laisse le dossier en place.

## Signaler une erreur

Tu peux [ouvrir un ticket](https://github.com/TR-Insight/atelier/issues) avec la version de Windows, la version stable de T3, la version d’Atelier, l’étape et un exemple fictif pour reproduire le problème. Relis chaque pièce jointe. Les dossiers du profil, les rapports complets et les journaux de fournisseurs doivent rester privés.

[Ce qui reste sur ton PC](confidentialite.md) · [Vérifications de la version](verification.md)
