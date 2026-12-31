# Installer Atelier

[Accueil](../README.md) · [Guide pratique](usage.md) · [Dépannage](depannage.md)

Atelier modifie une installation existante de T3 Code. Prévois quelques minutes pour télécharger, compiler et vérifier les fichiers. Utilise ton compte Windows habituel, sans élévation de privilèges.

## 1. Préparer le PC

| Équipement | Configuration attendue |
| --- | --- |
| Windows | x64, profil utilisateur local standard. La version 1.0 a été essayée sur un volume NTFS. |
| [T3 Code](https://github.com/pingdotgg/t3code/releases) | Version Windows stable x64 installée pour cet utilisateur. Base vérifiée [0.1.18](https://github.com/pingdotgg/t3code/releases/tag/v0.1.18), versions suivantes sous réserve du contrôle de compatibilité. |
| [Node.js](https://nodejs.org/fr/download) | Version LTS récente avec npm dans le même dossier. Le programme d’amorçage exige au minimum Node 22.18. |
| [Git pour Windows](https://git-scm.com/downloads/win) | Installation standard dans `%ProgramFiles%\Git`. |
| [7-Zip](https://www.7-zip.org/) | Version x64, installation standard dans `%ProgramFiles%\7-Zip`. |
| Stockage | 11 Gio libres au démarrage de l’installation. Garde de la marge pour les versions, les caches et les sauvegardes. |
| Connexion | GitHub, téléchargements GitHub et registre public npm. Aucun jeton GitHub requis. |

La version publiée vise `%LOCALAPPDATA%\Programs\t3code\T3 Code (Beta).exe`. Les éditions portables, les profils redirigés, les installations pour tous les comptes, Windows ARM, macOS et Linux ne sont pas pris en charge.

Tu peux contrôler les outils dans PowerShell.

```powershell
node.exe --version
npm.cmd --version
Test-Path -LiteralPath "$env:ProgramFiles\Git\cmd\git.exe"
Test-Path -LiteralPath "$env:ProgramFiles\7-Zip\7z.exe"
Test-Path -LiteralPath "$env:LOCALAPPDATA\Programs\t3code\T3 Code (Beta).exe"
```

Les trois dernières lignes doivent répondre `True`. Pour un premier démarrage, ouvre T3 Code et laisse l’application initialiser l’environnement local.

## 2. Garder une copie privée

Termine les tâches, enregistre ton travail dans les terminaux et quitte complètement T3 Code. Avec l’application fermée, copie `%USERPROFILE%\.t3` et, s’il existe, `%APPDATA%\t3code-v2` dans un emplacement privé que tu contrôles. Ces dossiers peuvent contenir des informations sensibles. Ne les ajoute jamais au dépôt.

Les sauvegardes techniques d’Atelier permettent de changer d’interface. Une copie de ton profil protège aussi ton historique et tes réglages en cas de problème indépendant du kit.

## 3. Installer

Au premier passage, Atelier règle **Entrée** sur l’envoi, rend les compétences accessibles dans le menu **/** et ajoute des favoris. Il installe la commande **/sub-chat** dans les dossiers `.codex` et `.claude` déjà présents sur la machine, si elle n’existe pas encore.

Le préréglage active le thème sombre et le tri par statut. Il ouvre les liens dans T3 Code et choisit DuckDuckGo pour la recherche web. Tes fournisseurs et ton modèle par défaut restent les tiens. [Consulter les réglages et les données locales](confidentialite.md).

1. Récupère [Atelier-1.0.0.zip](https://github.com/TR-Insight/atelier/releases/download/v1.0.0/Atelier-1.0.0.zip) depuis la [publication](https://github.com/TR-Insight/atelier/releases/tag/v1.0.0).
2. Si tu veux vérifier le téléchargement, compare le résultat de la commande suivante avec l’empreinte SHA‑256 de la publication.

   ```powershell
   Get-FileHash -LiteralPath ".\Atelier-1.0.0.zip" -Algorithm SHA256
   ```

3. Utilise **Extraire tout**. Ouvre le dossier extrait, lis les scripts si tu le souhaites, puis double-clique sur **Installer.cmd**. Ne lance pas un fichier isolé depuis l’archive.
4. Laisse la fenêtre ouverte. L’outil vérifie ses dépendances, récupère les sources, prépare le client, teste le démarrage avec un profil vide et prépare les réglages. La compilation et la suppression des fichiers de travail peuvent prendre plusieurs minutes. Les dossiers temporaires identifiés et vérifiés par le kit sont supprimés directement. La Corbeille et les sauvegardes existantes restent intactes.
5. Lorsque la fenêtre indique **Atelier est prêt**, rouvre T3 Code avec ton raccourci habituel.

Aucun fournisseur payant n’est nécessaire pour compiler. Pour discuter, connecte ton propre fournisseur dans T3 Code. Le kit n’ouvre pas de compte et n’installe pas Claude Code ou Codex.


## 4. Vérifier

- Le thème **Atelier** apparaît dans le sélecteur de thèmes. Tu peux conserver la langue de ton application.
- Ouvre un fil, puis le bouton de branchement près de la saisie. Les actions dépendent du fil, des agents disponibles et de l’état du travail.
- Lance **Changer-T3.cmd**, puis choisis **C**. La commande affiche la version et `custom` lorsque le client personnalisé est actif.

Garde **Changer-T3.cmd** pour le contrôle et le retour à l’interface officielle. **Atelier.cmd** permet de rouvrir le client après une installation manuelle. Les deux commandes sont aussi dans `%LOCALAPPDATA%\T3Code-Melvyn\maintenance`.

## Sur un deuxième PC

Repars du ZIP public. L’installateur fabrique les réglages et les sauvegardes sur place. Les conversations, les procédures, les épingles et les identifiants de ton premier PC restent sur celui-ci. [Voir les données locales](confidentialite.md).
