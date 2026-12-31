# Atelier

**Retrouve une décision, passe la main à un autre agent et reprends le travail là où tu l’avais laissé.**

Configuration non officielle pour **T3 Code sur Windows x64**. Thème sombre, conversations classées par priorité et détails du fil dans un module flottant. Le kit s’applique à ton installation existante et conserve une copie des ressources d’origine.

[**Télécharger Atelier 1.0**](https://github.com/TR-Insight/atelier/releases/download/v1.0.0/Atelier-1.0.0.zip)　·　[Installation](docs/installation.md)　·　[Guide et raccourcis](docs/usage.md)　·　[Mises à jour](docs/mises-a-jour.md)　·　[Dépannage](docs/depannage.md)

![Une semaine de planning dans Atelier. À gauche, les fils à traiter et leurs sous-chats. Au centre, la réponse et ses exemples. À droite, les tâches et vérifications.](docs/images/atelier.png)

*Captures de l’application avec des conversations, machines et agents de démonstration. Les réponses et résultats affichés sont fictifs.*

## Du premier message à la relecture

| Quand… | Ouvre… | Ce que tu peux faire |
| --- | --- | --- |
| Trois agents attendent une réponse | **Décisions en attente** | Regrouper par projet ou agent, vérifier la commande et répondre dans la barre latérale. |
| Tes sous-agents ont lancé leurs propres conversations | **Avec sous-chats** | Voir le nombre d’enfants directs, survoler le compteur pour découvrir tous les descendants et déplier toute la branche avec **Maj + clic**. |
| Tu veux ajuster le raisonnement | **Ctrl + Maj + E** | Choisir le niveau d’effort et vérifier les options du modèle actif. |
| Tu veux passer la main en choisissant le contexte | **Continuer avec un autre agent** | Relire les extraits, écarter un détail et préparer un brouillon. |
| Tu as oublié pourquoi un fichier a changé | **Rechercher → Messages et fichiers** | Affiner la recherche, relire la demande et ouvrir le passage surligné dans son fil. |
| Un bug revient | **Corriger sans régression** | Distinguer le problème, le résultat attendu et les comportements à préserver. |
| Tu refais la même vérification chaque mois | **Procédures du projet** | Paramétrer une consigne, vérifier son aperçu et l’insérer dans le champ de saisie. |

### Changer de modèle sans perdre le fil

**Ctrl + Maj + M** ouvre la recherche. Choisis un modèle et ses réglages se déplient sur le côté. Sur un écran étroit, le bouton de retour te ramène à ta liste filtrée. Les niveaux et la taille de contexte dépendent du fournisseur.

![Modèles et niveaux d’effort, avec le choix actif dans chaque colonne](docs/images/modeles.png)

### Choisir ce que le prochain agent reçoit

Épingle une décision sur un message. Depuis le bouton de branchement du champ de saisie, ouvre la reprise. Choisis ce que le prochain agent doit savoir. **Relire et modifier** te permet de corriger les extraits avant de créer le nouveau brouillon. La taille indiquée est une estimation. **Rien ne part tant que tu n’envoies pas.**

[Voir la démonstration de 18 s](https://github.com/TR-Insight/atelier/releases/download/v1.0.0/Atelier-reprise.mp4) · MP4 silencieux · moins de 1 Mo

![Aperçu de la reprise, avec les extraits modifiables et le choix de l’agent](docs/images/reprise.png)

### Rester dans la conversation

Les autorisations apparaissent à gauche. Un clic prépare la réponse et une seconde action la confirme dans la ligne. Les demandes complexes gardent leur contexte dans le fil. Les vérifications affichent les commandes observées et leur code de sortie quand le fournisseur les transmet.

<table>
<tr>
<td width="34%" valign="top"><img src="docs/images/decision.png" alt="Une demande de test en attente, dans la barre latérale" width="100%"></td>
<td width="66%" valign="top"><img src="docs/images/historique.png" alt="Recherche dans les consignes et réponses avec un lien vers le passage d’origine" width="100%"></td>
</tr>
</table>

### Enregistrer ce qui marche

Saisis une consigne une fois, remplace le mois ou la branche par un paramètre et réutilise-la dans ce projet. Les procédures restent sur l’appareil.

![Aperçu d’une procédure de relecture pour un mois donné](docs/images/procedure.png)

## L’installer

Prévois **Windows x64**, T3 Code installé pour ton compte, Node.js LTS avec npm, Git, 7-Zip, une connexion Internet et **11 Gio libres** sur le disque du profil. La première reconstruction prend plusieurs minutes.

1. [Télécharge le ZIP de la version 1.0](https://github.com/TR-Insight/atelier/releases/download/v1.0.0/Atelier-1.0.0.zip) et extrais-le entièrement.
2. Ouvre T3 Code au moins une fois. Termine les tâches, quitte l’application et conserve une sauvegarde privée de ton profil.
3. Lance `Installer.cmd` depuis le dossier extrait, sous ton compte habituel. Rouvre T3 Code après le message de réussite.

[Préparer le PC et vérifier les fichiers](docs/installation.md) · [Données locales et réseau](docs/confidentialite.md) · [Guide illustré hors connexion](https://github.com/TR-Insight/atelier/releases/download/v1.0.0/Guide-Atelier.html)

## Après une mise à jour

Quand T3 Code télécharge une mise à jour prise en charge, Atelier prépare la personnalisation en arrière-plan. Le bilan met en avant jusqu’à cinq nouveautés utiles. Si un conflit ou un test empêche la reprise, le kit s’arrête avant d’appliquer la nouvelle version. Tu peux consulter le bilan, réessayer ou choisir la version officielle.

**Installation manuelle de T3 Code** — quitte l’application puis lance `Atelier.cmd` pour retrouver la personnalisation. Pour revenir à l’interface officielle, quitte T3 Code et choisis **O** dans `Changer-T3.cmd`.

[Comprendre la compatibilité et le retour arrière](docs/mises-a-jour.md) · [Consulter les vérifications](docs/verification.md) · [Historique des versions](CHANGELOG.md)

## Partager Atelier

Envoie [le lien de cette page](https://github.com/TR-Insight/atelier) ou le ZIP de la publication. Garde tes dossiers locaux, tes clés et tes sauvegardes sur ton PC. Chaque personne configure ses propres fournisseurs.

Projet indépendant publié sous [licence MIT](LICENSE). Basé sur le code de [T3 Tools](https://github.com/pingdotgg/t3code) et le travail de [Melvynx](https://github.com/Melvynx/t3code-custom). Aucune affiliation avec T3 Tools, Inc. [Crédits et licences tierces](NOTICE.md).
