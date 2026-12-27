# Recettes Frigo

Appli qui suggère des recettes à partir de ce que tu as réellement dans ton
frigo/placard : tu tiens à jour un inventaire (ajouté/retiré au fil des
courses), l'appli interroge l'API gratuite **TheMealDB** et classe les
recettes par nombre d'ingrédients de ton frigo qu'elles utilisent. Backend
Java / Spring Boot, frontend Vue 3, base PostgreSQL.

Sixième projet **indépendant** de `lol-results`, `foot-results`,
`tennis-results`, `budget-foyer` et `calendrier-foyer` : repo séparé, base
séparée, ports différents (backend 8085, frontend 5178).

## 1. Prérequis

Identiques aux cinq autres projets : Java 21 (JDK), Maven, Node.js 20+/npm,
PostgreSQL 14+, Git. Il faut en plus un **accès internet** pour le serveur
qui fait tourner le backend (pour interroger TheMealDB) - contrairement aux
5 autres projets qui fonctionnent entièrement en local.

## 2. Principe du projet

- **"Mon frigo"** : un inventaire simple et persistant (nom, quantité libre,
  catégorie libre, date de péremption optionnelle) que tu modifies au fil de
  l'eau - comme demandé, rien à ressaisir à chaque recherche. Boutons − / +
  sur les quantités chiffrées (arrivé à zéro, l'ingrédient est retiré) et
  encart "À consommer vite" pour ce qui périme dans les 3 jours.
- **"Recettes"** : l'écran principal interroge TheMealDB pour chaque
  ingrédient de ton frigo, compte combien de fois chaque recette ressort
  (= combien d'ingrédients de ton frigo elle utilise), et affiche les
  recettes triées par ce score - en indiquant pour chacune les ingrédients
  qui te manquent réellement (calculés à partir de la vraie liste
  d'ingrédients de la recette, jamais devinés).
- TheMealDB est **entièrement gratuite et sans limite de requêtes** à
  surveiller (contrairement à Spoonacular), ce qui correspond à ton choix.

### Recettes en français (MyMemory)

TheMealDB est une base **en anglais**. Les recettes sont traduites en
français par **MyMemory**, un service gratuit **sans compte, sans clé et
sans carte bancaire**, puis gardées en base (`recipe_translation`) : une
recette n'est jamais traduite deux fois. Pour ménager le quota gratuit, la
liste des suggestions ne traduit que les titres et les noms d'ingrédients ;
instructions et quantités sont traduites à l'ouverture d'une recette.

Quota : 5 000 caractères par jour en anonyme (la liste + une ou deux
recettes nouvelles par jour). Pour le passer à 50 000, il suffit de
fournir une adresse email (sans inscription) dans la variable
d'environnement `MYMEMORY_EMAIL` (`setx MYMEMORY_EMAIL "toi@exemple.fr"`,
puis redémarrer IntelliJ). Quota atteint : la recette s'affiche en anglais
et sera traduite au prochain essai.

Pour la recherche, un dictionnaire d'environ 100 ingrédients courants
(`IngredientTranslations.java`, insensible aux accents) traduit le frigo
en anglais avant d'appeler TheMealDB (ex : "poulet" → "chicken"). Le
formulaire "Mon frigo" ne propose que des ingrédients de ce dictionnaire ;
un ingrédient saisi à la main hors dictionnaire a peu de chances de
remonter des recettes TheMealDB.

### Mes recettes (dont Thermomix) et notes

- **Mes recettes** : tes recettes en français, saisies à la main ou
  **importées depuis un lien** (blog Thermomix, Marmiton, 750g… : la
  recette structurée schema.org publiée par la page pré-remplit le
  formulaire). Une recette peut être **Thermomix** : chaque étape porte
  alors son réglage temps / température / vitesse / sens inverse. Elles
  sont proposées dans "Recettes" comme celles de TheMealDB. Les recettes
  officielles Cookidoo ne sont pas importables (pas d'API publique,
  réservées aux abonnés).
- **Notes** : sur n'importe quelle recette, des notes datées ("cuisson
  200°C, 25 min au lieu de 35"…), affichées dans le détail.

### Favoris, filtres, courses et "J'ai cuisiné ça"

- **Favoris** : un cœur sur chaque recette (TheMealDB ou perso), retrouvées
  en tête de "Mes recettes", avec un filtre "♥ Favoris seulement".
- **Mes réalisations** : dans le détail d'une recette, une ou plusieurs
  photos prises au téléphone ou à la tablette ("📷 Prendre une photo" ouvre
  l'appareil, "🖼️ Choisir des photos" la galerie). L'écran les réduit
  (1600 px, JPEG) avant l'envoi ; elles sont gardées en base
  (`recipe_photo`), supprimées avec la recette perso.
- **Filtres** sur les suggestions : "J'ai tout", Favoris, Mes recettes,
  Thermomix, "Écoule ce qui périme". Les recettes qui utilisent un
  ingrédient qui périme bientôt passent en tête.
- **Liste de courses** ("Courses") : le bouton 🛒 d'une recette y ajoute les
  ingrédients manquants ; on coche au magasin puis "Ranger dans le frigo"
  ajoute les achats (ou additionne la quantité si l'unité est la même).
- **"J'ai cuisiné ça"** : depuis une recette, baisse la quantité ou retire
  du frigo chaque ingrédient utilisé (au choix, ingrédient par ingrédient).

### Autre simplification (v1)

- TheMealDB ne sait filtrer que **par un seul ingrédient à la fois** (pas de
  "donne-moi les recettes avec poulet ET tomate ET riz" en une requête). Le
  classement par "nombre d'ingrédients du frigo utilisés" est donc calculé
  côté serveur en interrogeant l'API une fois par ingrédient du frigo, puis
  en comptant les recettes qui reviennent plusieurs fois - une bonne
  approximation, pas un vrai filtre combiné natif.

## 3. Base de données

```bash
psql -U postgres
```

```sql
CREATE USER recettes_user WITH PASSWORD 'recettes_password';
CREATE DATABASE recettes_frigo OWNER recettes_user;
\q
```

## 4. Git

```bash
cd recettes-frigo
git init
git add .
git commit -m "Scaffold initial : backend Spring Boot, frontend Vue 3, suggestions de recettes via TheMealDB"
```

## 5. Backend (Spring Boot)

```bash
cd backend
mvn spring-boot:run
```

Flyway applique automatiquement `V1__init.sql` (schéma + 5 ingrédients de
départ à titre d'exemple). L'API démarre sur `http://localhost:8085`.

| Méthode | URL | Description |
|---|---|---|
| GET | `/api/fridge-items` | Inventaire du frigo |
| POST | `/api/fridge-items` | Ajouter un ingrédient |
| PUT | `/api/fridge-items/{id}` | Modifier un ingrédient |
| DELETE | `/api/fridge-items/{id}` | Retirer un ingrédient |
| GET | `/api/recipes/suggestions?limit=12` | Recettes suggérées, triées par nombre d'ingrédients du frigo utilisés |
| GET | `/api/recipes/{mealId}` | Détail complet d'une recette TheMealDB, traduite (ingrédients, instructions, vidéo) |
| GET/POST | `/api/my-recipes` | Mes recettes : liste / création |
| GET/PUT/DELETE | `/api/my-recipes/{id}` | Mes recettes : détail / modification / suppression |
| POST | `/api/my-recipes/import` | Lit la recette d'un lien (`{"url": "..."}`), sans l'enregistrer |
| GET | `/api/recipe-notes?recipe=mealdb:52772` | Notes d'une recette (`mealdb:<id>` ou `perso:<id>`) |
| POST | `/api/recipe-notes` | Ajouter une note |
| DELETE | `/api/recipe-notes/{id}` | Supprimer une note |
| GET | `/api/recipe-photos?recipe=perso:3` | Photos d'une recette (sans les images) |
| POST | `/api/recipe-photos` | Ajouter des photos (multipart : `recipe`, un ou plusieurs `files`, 10 au plus, 8 Mo chacune) |
| GET | `/api/recipe-photos/{id}/image` | L'image d'une photo |
| DELETE | `/api/recipe-photos/{id}` | Supprimer une photo |

Compilation, tests (`mvn verify`) et appels réels à TheMealDB vérifiés :
le format des réponses `filter.php`/`lookup.php` correspond bien au code.

## 6. Frontend (Vue 3)

```bash
cd frontend
npm install
npm run dev
```

Démarre sur `http://localhost:5178`, appelle l'API sur `http://localhost:8085`
(CORS déjà configuré). Deux écrans, pensés pour le tactile :

- **Recettes** (écran d'accueil) : grille de cartes recettes (photo, nombre
  d'ingrédients du frigo utilisés, ingrédients manquants en aperçu). Tape
  sur une carte pour voir le détail complet (tous les ingrédients avec
  quantités, instructions, lien vidéo/source).
- **Mon frigo** : liste de l'inventaire avec formulaire d'ajout rapide
  (ingrédient, quantité et catégorie optionnelles) et suppression au doigt.

## 7. Lancer depuis IntelliJ

Trois configurations partagées (`.idea/runConfigurations/`) apparaissent
dans la liste déroulante en haut à droite : **Backend (Spring Boot)**,
**Frontend (Vite)** et **Tout démarrer** (les deux à la fois). Lance
`npm install` une fois dans `frontend/` avant le premier démarrage.

## 8. Qualité et intégration continue

- **Spotless** (formatage Java, palantir-java-format) : `mvn spotless:apply`
  reformate ; `mvn verify` échoue si un fichier n'est pas formaté.
- **JaCoCo** : `mvn verify` produit `backend/target/site/jacoco/jacoco.xml`.
- **ESLint** : `npm run lint` vérifie, `npm run lint:fix` corrige.
- **GitHub Actions** (`.github/workflows/ci.yml`, branche `main`) : build +
  tests backend, lint + build frontend, puis analyse **SonarQube Cloud**
  (`sonar-project.properties`). Il faut créer le projet
  `charles-tech-CPU_recettes-frigo` sur sonarcloud.io et ajouter le secret
  `SONAR_TOKEN` dans le repo GitHub.

## 9. Pistes d'évolution (hors v1)

- Étendre le dictionnaire français → anglais au fur et à mesure des
  ingrédients qui ne matchent pas.
- Historique des recettes déjà cuisinées.
- Basculer vers une API multi-ingrédients native (ex: Spoonacular) si le
  dictionnaire de traduction ou le système "un ingrédient à la fois" montre
  ses limites à l'usage.

## Structure du repo

```
recettes-frigo/
├── backend/    Spring Boot (Java 21, Maven, PostgreSQL, Flyway, appel TheMealDB)
└── frontend/   Vue 3 + Vite (interface tactile, grille de recettes)
```
