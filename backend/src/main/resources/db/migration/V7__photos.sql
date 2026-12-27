-- Photos d'une recette realisee (prises au telephone ou a la tablette), gardees en base avec
-- les autres donnees : une sauvegarde de la base les emporte. L'ecran les reduit avant l'envoi.
CREATE TABLE recipe_photo (
    id BIGSERIAL PRIMARY KEY,
    recipe_key VARCHAR(40) NOT NULL,
    content_type VARCHAR(40) NOT NULL,
    data BYTEA NOT NULL,
    created_at TIMESTAMPTZ NOT NULL
);
CREATE INDEX recipe_photo_recipe_key ON recipe_photo (recipe_key);
