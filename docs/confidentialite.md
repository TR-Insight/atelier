# Données et connexions

[Accueil](../README.md) · [Installation](installation.md) · [Retour à l’interface officielle](mises-a-jour.md#revenir-à-linterface-officielle)

## Ce que tu peux partager

Le dépôt et l’archive de publication contiennent des scripts, des modifications de code, des réglages génériques, des tests et des captures réalisées sur des données de démonstration. Les sources publiques sont identiques pour chaque installation. Les identifiants de machine et les états de session sont propres à chaque PC.

**Pour partager la configuration, envoie le lien de la publication.** Les répertoires créés par l’application ou l’installateur doivent rester privés.

## Ce qui reste chez toi

| Emplacement | Contenu |
| --- | --- |
| `%USERPROFILE%\.t3\userdata` | Conversations, état local de T3, préférences et thème. |
| `%APPDATA%\t3code-v2` | Données du client, dont le stockage local du navigateur embarqué. |
| `%LOCALAPPDATA%\T3Code-Melvyn` | Outils de maintenance, archives originales et personnalisées, instantanés de réglages, bilans et fichiers de compilation. Ce nom conserve la compatibilité avec les installations précédentes. |
| `%USERPROFILE%\.codex\skills\sub-chat` et `%USERPROFILE%\.claude\skills\sub-chat` | Instructions pour lancer manuellement les sous-chats. Seuls les dossiers d’agents déjà présents sont pris en compte. Un dossier `sub-chat` existant reste en place. |

Les épingles enregistrent les identifiants des messages dans le stockage local de l’appareil. Les procédures conservent leur texte localement par environnement et projet. Évite d’y inscrire des secrets. Les modèles de procédures refusent certains motifs sensibles, sans garantie de détection exhaustive.

Quand tu fermes la reprise par **Échap**, l’application garde ta saisie en mémoire tant que le fil reste ouvert, sauf si elle est trop longue ou signalée comme sensible. Utilise **Annuler** pour la retirer. Une fois le nouveau brouillon créé, il suit les règles de conservation des brouillons de T3 Code.

Un brouillon de reprise contient les passages que tu décides de garder. Vérifie-le avant l’envoi à un autre fournisseur. Un chemin de fichier, un extrait de journal ou une consigne peuvent suffire à identifier un projet.

## Réseau

- L’installation et les contrôles de mise à jour lisent les publications, les sources et les téléchargements publics sur GitHub. Les outils de compilation utilisent le registre npm et les dépendances verrouillées. Les modules WebAssembly de dictée proviennent d’une révision fixe, vérifiée par empreinte.
- Le kit ne demande aucune clé de fournisseur. Il ne publie pas ton profil, le contenu de tes projets ou tes conversations. La compilation utilise un environnement distinct du profil de conversation.
- Les fournisseurs et les machines distantes que tu configures dans T3 Code ont leurs propres règles. Un message, un transfert de projet ou l’ouverture d’un lien peut transmettre des données au destinataire choisi.
- Lors du choix de TinyASR, le téléchargement des modèles passe par `raw.githubusercontent.com` et peut se rabattre sur `huggingface.co` si le premier téléchargement échoue. La transcription de ce moteur s’effectue localement après téléchargement. Le texte dicté rejoint ensuite ton brouillon. Les autres moteurs ont leurs propres modalités.
- Les autorisations continuent de dépendre de T3 Code et du fournisseur. En accès total, certaines opérations peuvent se faire sans demande. Vérifie l’icône des permissions sous la saisie pour les projets sensibles.

## Quels réglages changent

La personnalisation active le thème sombre, le tri par statut, la file d’attente, les raccourcis et les détails de projet. Le préréglage règle aussi l’ouverture des liens dans l’application et le moteur de recherche sur DuckDuckGo. Les favoris existants sont complétés. La sélection du modèle par défaut, le moteur de dictée et les fournisseurs restent sous ton contrôle.

Les options de confirmation de fermeture et d’archivage sont conservées si tu les as définies. Les options non définies reçoivent les valeurs du préréglage. Tu peux ensuite les ajuster dans les réglages de T3 Code.

## Signaler un problème

Partage la version de T3, la version du kit, l’étape affichée et un scénario minimal fictif. Relis le texte et les captures avant de les publier. Garde privés les fichiers de paramètres, les bases SQLite, les bilans complets et les journaux de fournisseurs.
