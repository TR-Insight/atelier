# Les mises à jour de T3 Code

[Accueil](../README.md) · [Installation](installation.md) · [Dépannage](depannage.md) · [Retour à l’interface officielle](#revenir-à-linterface-officielle)

## Quand T3 propose une version

Continue à utiliser le bouton de mise à jour de T3 Code. Le kit fonctionne pendant le téléchargement et lors de l’installation. Il n’ajoute ni service Windows ni tâche planifiée.

1. **Lis les changements.** La zone de mise à jour retient jusqu’à cinq éléments des notes officielles. La sélection privilégie les fonctions du quotidien, les correctifs et les changements de compatibilité. Le texte garde la langue de la publication. Le détail reste accessible sur GitHub.
2. **Laisse la préparation se terminer.** Après le téléchargement, Atelier vérifie la version, les fichiers de l’éditeur et les sources. Il essaie tes modifications dans un dossier de travail, compile le client et lance les contrôles. Tu peux continuer à travailler.
3. **Termine tes tâches avant le redémarrage.** Si le contrôle est encore en cours, tu peux choisir **Installer plus tard**. Après ta demande d’installation et la fermeture de T3, le programme signé de l’éditeur installe la nouvelle version. Le kit vérifie les ressources, réapplique la personnalisation et tente de rouvrir l’application.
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

Pour réactiver Atelier, quitte T3 Code, choisis **P**, puis vérifie que **C** indique `custom`. Les deux commandes sont disponibles dans le dossier du ZIP et dans `%LOCALAPPDATA%\T3Code-Melvyn\maintenance`.

## Ce qui est réappliqué

Le kit connaît la version des sources publiée avec cette configuration. Il compare le fichier officiel de départ, la personnalisation et le nouveau fichier officiel. Si une fonction a déjà été adoptée telle quelle par T3, il évite de la réintroduire. Un second jeu de modifications couvre une révision plus récente du projet et sert si sa filiation est vérifiable.

La reprise concerne **les personnalisations fournies par Atelier**. Elle ne collecte pas les modifications manuelles de code que tu ajoutes ensuite dans le dossier de l’application. Garde tes propres modifications de source à part.

Une mise à jour de **T3 Code** et une nouvelle publication d’**Atelier** suivent deux circuits distincts. Le kit ne télécharge pas de nouveaux scripts de personnalisation à ton insu. Pour une autre édition d’Atelier, lis ses instructions de migration. La version 1.0 refuse de remplacer un kit différent déjà installé.

[Contrôles effectués et limites](verification.md) · [Protection du profil](confidentialite.md)
