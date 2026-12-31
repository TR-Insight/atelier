# Installer Atelier

[Accueil](../README.md) · [Guide pratique](usage.md) · [Dépannage](depannage.md)

Atelier 1.1 modifie une installation existante de T3 Code. Prévois quelques minutes pour télécharger, compiler et vérifier les fichiers. Utilise ton compte Windows habituel, sans élévation de privilèges.

**Tu as déjà Atelier 1.0 ?** Commence par [vérifier si ton installation peut passer en 1.1](mises-a-jour.md#passer-datelier-10-à-atelier-11). La migration directe est réservée à T3 Code 0.1.18 avec une édition 1.0 reconnue.

## 1. Préparer le PC

| Équipement | Configuration attendue |
| --- | --- |
| Windows | x64, profil utilisateur local standard sur un volume NTFS. |
| [T3 Code](https://github.com/pingdotgg/t3code/releases) | Version Windows stable x64 installée pour cet utilisateur. La base vérifiée est [0.1.18](https://github.com/pingdotgg/t3code/releases/tag/v0.1.18). Une première installation sur une version plus récente dépend du contrôle de compatibilité. |
| [Node.js](https://nodejs.org/fr/download) | Version LTS récente avec npm dans le même dossier. Le programme d’amorçage exige au minimum Node 22.18. |
| [Git pour Windows](https://git-scm.com/downloads/win) | Installation standard dans `%ProgramFiles%\Git`. |
| [7-Zip](https://www.7-zip.org/) | Version x64, installation standard dans `%ProgramFiles%\7-Zip`. |
| Stockage | Au moins 11 Gio libres sur le disque du profil, y compris pour la migration. Garde de la marge pour les versions, les caches et les sauvegardes. |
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

Si tu utilises déjà Atelier, garde aussi une copie privée de `%LOCALAPPDATA%\T3Code-Melvyn`. Les sauvegardes techniques d’Atelier permettent de changer d’interface. Une copie de ton profil protège aussi ton historique et tes réglages en cas de problème indépendant du kit.

## 3. Vérifier le téléchargement

1. Récupère [Atelier-1.1.0.zip](https://github.com/TR-Insight/atelier/releases/download/v1.1.0/Atelier-1.1.0.zip) depuis la [publication](https://github.com/TR-Insight/atelier/releases/tag/v1.1.0).
2. Dans le dossier du téléchargement, ouvre PowerShell et compare le résultat de cette commande à l’empreinte SHA‑256 de la publication. Si elle diffère, arrête-toi et récupère à nouveau le fichier depuis la publication.

   ```powershell
   Get-FileHash -LiteralPath ".\Atelier-1.1.0.zip" -Algorithm SHA256
   ```

3. Utilise **Extraire tout** vers un nouveau dossier. Garde ensemble les scripts et leurs sous-dossiers. N’exécute aucun fichier depuis le ZIP.

## 4. Installer pour la première fois

Au premier passage, Atelier règle **Entrée** sur l’envoi, rend les compétences accessibles dans le menu **/** et ajoute des favoris. Il installe la commande **/sub-chat** dans les dossiers `.codex` et `.claude` déjà présents sur la machine, si elle n’existe pas encore.

Le préréglage active le thème sombre, ouvre les liens dans T3 Code et choisit DuckDuckGo pour la recherche web. Atelier classe les conversations par dernière activité. Tu peux ensuite les regrouper par statut ou par projet. Tes fournisseurs et ton modèle par défaut restent les tiens. [Consulter les réglages et les données locales](confidentialite.md).

1. Ouvre le dossier extrait, consulte les scripts puis lance **Installer.cmd**.
2. Laisse la fenêtre ouverte. L’outil vérifie ses dépendances, récupère les sources, prépare le client, teste le démarrage avec un profil vide et prépare les réglages. La compilation et la suppression des fichiers de travail peuvent prendre plusieurs minutes. Les dossiers temporaires identifiés et vérifiés par le kit sont supprimés directement. La Corbeille et les sauvegardes existantes restent intactes.
3. Lorsque la fenêtre indique **Atelier est prêt**, rouvre T3 Code avec ton raccourci habituel.

Aucun fournisseur payant n’est nécessaire pour compiler. Pour discuter, connecte ton propre fournisseur dans T3 Code. Le kit n’ouvre pas de compte et n’installe pas Claude Code ou Codex.

## 5. Vérifier le résultat

- Le thème **Atelier** apparaît dans le sélecteur de thèmes. Tu peux conserver la langue de ton application.
- Dans le thème **Atelier**, clique sur **Nouveau chat** sous **Rechercher**. Si tu n’as encore aucun projet, ajoute un dossier de test. Vérifie la machine et le dossier en haut du champ de saisie. Dans un dépôt Git, vérifie aussi le mode et la branche si ces choix sont disponibles.
- Ouvre **Rechercher**. La fenêtre affiche les conversations récentes si tu en as déjà. **Échap** revient à la rédaction.
- Dans un fil existant, ouvre les **Détails du fil** en haut à droite et le menu de branchement près du **+**. Les actions dépendent du fil et des agents disponibles.
- Lance **Changer-T3.cmd**, puis choisis **C**. La commande affiche la version de T3 et `custom` lorsque le client personnalisé est actif.

Garde **Changer-T3.cmd** pour le contrôle et le retour à l’interface officielle. **Atelier.cmd** permet de rouvrir le client après une installation manuelle. Les deux commandes sont aussi dans `%LOCALAPPDATA%\T3Code-Melvyn\maintenance`.

## Sur un deuxième PC

Repars du ZIP public. L’installateur fabrique les réglages et les sauvegardes sur place. Tes conversations, tes procédures, tes épingles, tes avis et tes identifiants restent sur le premier PC. Connecte tes fournisseurs sur le deuxième PC. [Voir les données locales](confidentialite.md).
