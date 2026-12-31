# Données et connexions

[Accueil](../README.md) · [Installation](installation.md) · [Retour à l’interface officielle](mises-a-jour.md#revenir-à-linterface-officielle)

## Ce que tu peux partager

Le dépôt et l’archive de publication contiennent des scripts, des modifications de code, des réglages génériques, des tests et des captures réalisées sur des données de démonstration. Les sources publiques sont identiques pour chaque installation. Les identifiants de machine et les états de session sont propres à chaque PC.

**Pour partager la configuration, envoie le [lien de la publication](https://github.com/TR-Insight/atelier/releases/tag/v1.1.0).** Les répertoires créés par l’application ou l’installateur doivent rester privés.

## Ce qui reste chez toi

| Emplacement | Contenu |
| --- | --- |
| `%USERPROFILE%\.t3\userdata` | Conversations, état local de T3, préférences et thème. |
| `%APPDATA%\t3code-v2` | Données du client, dont le stockage local du navigateur embarqué. |
| `%LOCALAPPDATA%\T3Code-Melvyn` | Outils de maintenance, archives originales et personnalisées, instantanés de réglages, bilans, révisions et fichiers de compilation. Ce nom conserve la compatibilité avec les installations précédentes. |
| `%USERPROFILE%\.codex\skills\sub-chat` et `%USERPROFILE%\.claude\skills\sub-chat` | Instructions pour lancer manuellement les sous-chats. Seuls les dossiers d’agents déjà présents sont pris en compte. Un dossier `sub-chat` existant reste en place. |

### Conversations, recherches et avis

L’ordre de tri et les épingles sont mémorisés dans le stockage local de l’appareil. Les épingles contiennent les identifiants des messages. Un avis **utile** ou **peu utile** associe ton choix aux identifiants du fil et du message. Ce geste ne transmet rien au fournisseur. Pour retirer l’avis, clique à nouveau sur le pouce sélectionné. Les avis ne suivent pas un transfert de conversation vers un autre appareil.

La [recherche globale](usage.md#retrouver-lorigine-dune-décision) mémorise sur cet appareil jusqu’à dix recherches récentes quand tu ouvres un résultat. Pour les retirer, ouvre **Rechercher** avec le champ vide et choisis **Effacer** près de **Recherches récentes**. Les conversations restent intactes.

Les procédures conservent leur texte localement par environnement et projet. Évite d’y inscrire des secrets. Les modèles de procédures refusent certains motifs sensibles, sans garantie de détection exhaustive.

Quand tu fermes la reprise par **Échap**, l’application garde ta saisie en mémoire tant que le fil reste ouvert, sauf si elle est trop longue ou signalée comme sensible. Utilise **Annuler** pour la retirer. Une fois le nouveau brouillon créé, il suit les règles de conservation des brouillons de T3 Code.

Un brouillon de reprise contient les passages que tu décides de garder. Vérifie-le avant l’envoi à un autre fournisseur. Un chemin de fichier, un extrait de journal ou une consigne peuvent suffire à identifier un projet.

### Équipes et transmissions

L’[espace Équipe](equipes.md) conserve les brouillons non lancés en mémoire. Après le lancement, la base locale IndexedDB de l’application conserve le sujet, les rôles, les réglages, les étapes, les réponses et les liens vers les conversations associées. Ces éléments permettent de rouvrir le travail sur cet appareil. Si la sauvegarde locale échoue, garde une copie privée avant de quitter la fenêtre.

Retirer une entrée de l’historique d’équipe enlève cette copie locale. Les fils T3 associés, les modifications de fichiers et les données déjà reçues par les fournisseurs ont leur propre cycle de vie. Une réponse isolée peut n’exister que dans la copie locale.

L’application prépare les messages des participants en mémoire, sans créer de fichier de liaison dans le projet. Un débat peut envoyer le texte d’un participant à un autre fournisseur. Le Manager peut transmettre le contexte, la mission et des extraits de résultats. N’ajoute que des informations que chaque destinataire est autorisé à voir. Chaque requête peut consommer du quota, y compris les demandes de relecture et la synthèse.

### Contexte et outils

- **Ce fil** change les outils configurables de la conversation. Les réglages du fournisseur et le contexte déjà reçu peuvent toujours intervenir.
- **Un message** utilise un nouveau fil T3 sans reprendre le précédent. Le nouveau fil est enregistré comme les autres. Le dossier, ses instructions et les fonctions propres au fournisseur restent accessibles.
- **Vierge** et la lecture isolée d’une équipe reposent sur les clients locaux compatibles de Claude Code et Codex. L’appel utilise le compte du client. L’agent travaille sans accès au projet ni outils. Une question vierge peut contenir un extrait, le texte d’un skill ou une réponse précédente que tu ajoutes explicitement.
- Pour chaque mode, vérifie le contenu transmis. Les détections de données potentiellement sensibles sont partielles. Les protections du client local ne garantissent pas la confidentialité du service qui traite la requête.

## Réseau

- L’installation et les contrôles de mise à jour lisent les publications, les sources et les téléchargements publics sur GitHub. Les outils de compilation utilisent le registre npm et les dépendances verrouillées. Les modules WebAssembly de dictée proviennent d’une révision fixe, vérifiée par empreinte.
- Le kit ne demande aucune clé de fournisseur. Il ne publie pas ton profil, le contenu de tes projets ou tes conversations. La compilation utilise un environnement distinct du profil de conversation.
- Les fournisseurs et les machines distantes que tu configures dans T3 Code ont leurs propres règles. Un message, un transfert de projet ou l’ouverture d’un lien peut transmettre des données au destinataire choisi.
- La recherche globale peut transmettre les termes saisis aux serveurs T3 des machines connectées auxquelles tu as accès. Les filtres de la barre latérale ne limitent pas cette recherche. Évite d’y saisir des secrets.
- Lors du choix de TinyASR, le téléchargement des modèles passe par `raw.githubusercontent.com` et peut se rabattre sur `huggingface.co` si le premier téléchargement échoue. La transcription de ce moteur s’effectue localement après téléchargement. Le texte dicté rejoint ensuite ton brouillon. Les autres moteurs ont leurs propres modalités.
- L’activité GitHub facultative interroge GitHub au moyen de la session existante de GitHub CLI. Atelier garde en mémoire les jours et les nombres de contributions pour les afficher pendant la session. Cette vue est désactivée par défaut.
- Les limites disponibles proviennent des informations remontées par les fournisseurs. Les statistiques d’utilisation peuvent s’appuyer sur l’historique local des outils si tu l’autorises. Le coût affiché et les projections ne constituent pas une facture.
- Une capture annotée, une sélection de code ou un extrait de réponse peut inclure des informations privées. Vérifie les références du brouillon avant de le transmettre.
- Les autorisations continuent de dépendre de T3 Code et du fournisseur. En accès total, certaines opérations peuvent se faire sans demande. Vérifie l’icône des autorisations dans la barre de saisie pour les projets sensibles.

## Quels réglages changent

À la première installation, le kit active le thème sombre, la file d’attente et les détails du projet. Les panneaux s’ouvrent et se ferment en 200 ms par défaut. Une durée déjà réglée au-dessus de zéro est conservée. Tu peux modifier ce choix dans **Apparence**. La réduction des animations de Windows reste prioritaire.

Atelier classe les conversations par dernière activité. Tu peux choisir un autre tri ou regrouper tes fils par projet ou statut. Le préréglage ouvre aussi les liens dans l’application et choisit DuckDuckGo pour la recherche web. Les favoris existants sont complétés. La sélection du modèle par défaut, le moteur de dictée et les fournisseurs restent sous ton contrôle.

Les options de confirmation de fermeture et d’archivage sont conservées si tu les as définies. Les options non définies reçoivent les valeurs du préréglage. Tu peux ensuite les ajuster dans les réglages de T3 Code.

La [migration depuis Atelier 1.0](mises-a-jour.md#passer-datelier-10-à-atelier-11) conserve ton choix d’interface. Les anciennes copies des fichiers remplacés restent dans `%LOCALAPPDATA%\T3Code-Melvyn\revisions`. Garde-les privées au même titre que tes préférences et tes sauvegardes.

## Signaler un problème

Partage la version de T3, la version du kit, l’étape affichée et un scénario minimal fictif. Relis le texte et les captures avant de les publier. Garde privés les fichiers de paramètres, les bases SQLite, les bilans complets et les journaux de fournisseurs.
