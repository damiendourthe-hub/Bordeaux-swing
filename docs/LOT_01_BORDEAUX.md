# Bordeaux Swing — Lot 1 : première version jouable de Bordeaux

Départ sur dev à 113ee5f. Lot 0 terminé, fonctionnel et déployé en préproduction Vercel. Ne rien reprendre du lot 0. Environnement Codex et lecture WFS d’un bâtiment validés. Arrêt immédiat sur erreur 403.

## Objectif
Remplacer par défaut la ville originale par le centre historique de Bordeaux jouable, fidèle aux bâtiments et rues réels. Périmètre de la place de la Bourse, miroir d’eau, quais, Grand Théâtre, porte Cailhau, partie de la rue Sainte-Catherine et îlots intermédiaires. Architecture simplifiée, sans reproduction détaillée des monuments.

## Données
BD TOPO® © IGN, [Licence Ouverte 2.0](https://www.etalab.gouv.fr/licence-ouverte-open-licence/). Service gratuit https://data.geopf.fr/wfs/ows
- BDTOPO_V3:batiment, BDTOPO_V3:troncon_de_route, BDTOPO_V3:surface_hydrographique
- SERVICE=WFS, VERSION=2.0.0, REQUEST=GetFeature, SRSNAME=CRS:84, OUTPUTFORMAT=application/json
- BBOX=-0.581,44.837,-0.566,44.846,CRS:84

Paginer, contrôler la complétude, conserver les emprises et hauteurs réelles, identifier les estimations. Aucune donnée géographique inventée. Prétraitement hors ligne, fichier compact versionné, attribution IGN et aucun appel géographique en jeu.

## Intégration et contraintes
Générateur Bordeaux indépendant en coordonnées métriques locales dans src/world.js. Garder la ville d’origine accessible par URL. Réutiliser src/world/batch.js, matériaux, shaders, éclairages, ombres et batching existants. Façades en pierre calcaire bordelaise, toits simplifiés cohérents, rues, sol et Garonne. Utiliser ctx.solid() comme dans src/world/blocks/relief.js pour collisions et accroches sans empiéter largement sur les rues. Neutraliser les éléments new-yorkais incompatibles. Départ sur un toit réel.

Préserver physique, caméra, personnage temporaire et direction artistique. Ne pas rehausser les bâtiments. Priorité à la fidélité et à la jouabilité. Vercel Hobby, aucun service payant ni agent secondaire, quota Codex minimal, tests ciblés uniquement, pas de refactoring superflu ni documentation volumineuse.

## Livraison
Vérifier déplacements, collisions, accroche et compilation statique Vercel. Deux captures de Bordeaux, nombre de bâtiments, proportions des hauteurs réelles et estimées, taille des données, bilan concis et limites. Commit et push sur dev uniquement, aucune production. Arrêt au premier prototype jouable sans anticiper les lots suivants.

## Repères de reprise
Bordeaux par défaut, repli avec `?city=original`. Extraction du 14 décembre 2026 via `python scripts/bordeaux.py` (Shapely 2.1+). Le jeu lit uniquement `src/world/bordeaux.json`. Coordonnées en décimètres, origine (-0.5735, 44.8415), X est, Z sud. Depuis le lot 1.1, départ sur batiment.29895906 (20,2 m), au bord de la place de la Bourse.

3 344 bâtiments. Chaque entrée contient hauteur en décimètres, méthode et anneaux. D indique 1 714 valeurs IGN hors interpolation, I les 1 628 interpolations IGN, E les 2 valeurs manquantes remplacées par la médiane locale (15,6 m). Les valeurs IGN ne constituent pas toutes des mesures directes. Sur 613 axes reçus, 612 intersectent le cadre après découpe. Pour 75 largeurs absentes ou nulles, le tracé graphique mesure 2 m. Quatre surfaces d’eau. Sol plat, toitures plates et collisions par bandes de 1 m maximum complétées par les façades.
