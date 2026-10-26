INSERT INTO "categories" ("name")
VALUES ('Personal Care'), ('Household'), ('Food & Drink'), ('Office & Convenience')
ON CONFLICT ("name") DO NOTHING;
