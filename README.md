# Savoir+

Plateforme de streaming éducatif : les élèves suivent des leçons vidéo classées par système, cycle, classe, matière et chapitre ; les administrateurs gèrent les contenus, les comptes, les abonnements et les commentaires.

| Dossier | Contenu |
| :--- | :--- |
| `backend/` | API Spring Boot 4 (Java 17) |
| `frontend/` | Interface React 19, TypeScript, Vite ([guide du socle](frontend/README.md)) |
| `base-de-donnees/` | Scripts SQL et données de démonstration ([détails](base-de-donnees/README.md)) |
| `docs/` | Cahier des charges, conception, maquettes, répartition, rapport |

## 1. Installer les outils

| Outil | Version | Vérifier |
| :--- | :--- | :--- |
| Java (JDK) | 17 ou plus | `java -version` |
| Node.js | 20.19 ou plus, ou 22.12 ou plus | `node -v` |
| PostgreSQL | **15 ou plus** | `psql --version` |
| Git | — | `git --version` |

Maven n'est pas à installer : `backend/mvnw` le télécharge. PostgreSQL 14 ne convient pas, le schéma utilise `UNIQUE NULLS NOT DISTINCT`.

## 2. Récupérer le projet

```bash
git clone https://github.com/lea206/Savoir_plus.git
cd Savoir_plus
```

## 3. Créer la base

Une seule fois, avec le compte `postgres` :

```bash
# Linux
sudo -u postgres psql < base-de-donnees/creer_base.sql
# Windows et macOS
psql -U postgres -f base-de-donnees/creer_base.sql
```

Puis les tables et les données, dans l'ordre des numéros (mot de passe : `savoirplus`) :

```bash
# Linux, macOS ou Git Bash sous Windows
export PGPASSWORD=savoirplus
for f in base-de-donnees/schema/*.sql base-de-donnees/donnees/*.sql; do
  psql -h localhost -U savoirplus -d savoirplus -v ON_ERROR_STOP=1 -f "$f" || break
done
```

Pour repartir de zéro, exécuter `DROP DATABASE savoirplus;` puis `CREATE DATABASE savoirplus OWNER savoirplus;` avec le compte `postgres`, et relancer la boucle.

## 4. Démarrer l'API

```bash
cd backend
./mvnw spring-boot:run        # Windows : mvnw.cmd spring-boot:run
```

L'API répond sur <http://localhost:8080/api>. Laisser ce terminal ouvert.

## 5. Démarrer l'interface

Dans un deuxième terminal :

```bash
cd frontend
cp .env.example .env          # Windows : copy .env.example .env
npm install
npm run dev
```

Ouvrir <http://localhost:5173>.

## 6. Se connecter

| Courriel | Mot de passe | Compte |
| :--- | :--- | :--- |
| `admin@savoirplus.cm` | `Admin2026!` | Administrateur |
| `eleve.gratuit@savoirplus.cm` | `Eleve2026!` | Élève sans abonnement |
| `eleve.abonne@savoirplus.cm` | `Eleve2026!` | Élève abonné |

Ces comptes sont publics : ne jamais les garder sur un site en ligne.

Les fichiers vidéo de démonstration ne sont pas dans le dépôt. Pour lire une leçon, se connecter en administrateur et envoyer une vidéo MP4 ou WebM depuis **Leçons et vidéos**.

Pour un mot de passe oublié, aucun courriel n'est envoyé : le lien s'affiche dans le terminal de l'API.

## 7. Vérifier avant une pull request

```bash
cd backend && ./mvnw test                      # la base doit contenir les données d'origine
cd frontend && npm run lint && npm run build
```

## 8. Réglages

L'API lit ces variables d'environnement ; sans elles, elle utilise les valeurs locales.

| Variable | Rôle |
| :--- | :--- |
| `PORT` | Port de l'API (8080) |
| `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD` | Connexion à PostgreSQL |
| `JWT_SECRET` | Clé de signature des sessions, 32 caractères au moins. **À changer hors du poste local** |
| `SAVOIRPLUS_CORS_ORIGINES` | Adresses de l'interface autorisées, séparées par des virgules |
| `SAVOIRPLUS_MEDIAS_DOSSIER` | Dossier des vidéos, miniatures et fichiers joints |

L'interface lit `VITE_API_URL` au moment de la compilation.

## 9. En cas de problème

| Message | Solution |
| :--- | :--- |
| `syntax error at or near "NULLS"` | PostgreSQL est trop ancien : installer la version 15 ou plus |
| `Schema-validation: missing table` | Des scripts SQL n'ont pas été exécutés (étape 3) |
| `password authentication failed` | `creer_base.sql` n'a pas été exécuté, ou le mot de passe diffère |
| `Port 8080 was already in use` | Arrêter l'autre programme, ou lancer avec `PORT=8081` et adapter `VITE_API_URL` |
| L'interface affiche « hors connexion » | L'API est arrêtée, ou `VITE_API_URL` est fausse |
