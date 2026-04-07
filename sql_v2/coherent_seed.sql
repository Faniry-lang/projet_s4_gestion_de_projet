-- ======================================================
-- Jeu de donnees coherent pour schema-from-entities.sql
-- Cible: PostgreSQL + uuid-ossp + postgis
-- ======================================================

BEGIN;

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS postgis;

TRUNCATE TABLE
  alertes,
  paiements_entreprises, paiements_individuels,
  factures_entreprises_details, factures_individuelles_details,
  factures_entreprises, factures_individuelles,
  livraisons_entreprises, livraisons_individuelles,
  commandes_entreprises_details, commandes_individuelles_details,
  commandes_entreprises, commandes_individuelles,
  selections_hebdomadaires,
  bons_commande,
  mouvements_stock,
  planning_production,
  recettes,
  menu_type_abonnement, accompagnement_type_abonnement,
  menus_favoris,
  clients_individuels_fideles,
  exemplaires_ingredient,
  abonnements,
  sessions,
  utilisateurs,
  clients,
  salaires,
  boissons,
  accompagnements,
  menus,
  ingredients,
  zones_livraison,
  statuts_commande,
  types_abonnement,
  roles,
  critere_fidelite,
  reduction
RESTART IDENTITY CASCADE;

-- ------------------------
-- Referentiels
-- ------------------------
INSERT INTO roles (nom, description) VALUES
('ADMIN', 'Administrateur plateforme'),
('CHEF_CUISINIER', 'Responsable cuisine'),
('CUISINIER', 'Cuisinier'),
('LIVREUR', 'Livreur'),
('GESTIONNAIRE_STOCK', 'Gestionnaire des stocks');

INSERT INTO types_abonnement (nom, prix_jour, nb_menus_disponibles, description) VALUES
('SILVER', 9.50, 3, 'Formule standard entreprise'),
('GOLD', 13.50, 5, 'Formule premium entreprise');

INSERT INTO statuts_commande (nom, ordre) VALUES
('EN_ATTENTE', 1),
('CONFIRMEE', 2),
('EN_PREPARATION', 3),
('PRETE', 4),
('EN_LIVRAISON', 5),
('LIVREE', 6),
('ANNULEE', 7);

INSERT INTO critere_fidelite (prix_a_atteindre) VALUES
(500.00);

INSERT INTO reduction (pourcentage) VALUES
(10.00);

INSERT INTO zones_livraison (nom, description, localisation) VALUES
('Antaninarenina', 'Centre-ville', ST_SetSRID(ST_MakePoint(47.5262, -18.9080), 4326)),
('Ankorondrano', 'Quartier affaires', ST_SetSRID(ST_MakePoint(47.5328, -18.8792), 4326)),
('Tsimbazaza', 'Zone residentielle sud', ST_SetSRID(ST_MakePoint(47.5210, -18.9230), 4326));

INSERT INTO salaires (role_id, salaire_mensuel) VALUES
((SELECT id FROM roles WHERE nom = 'ADMIN'), 3000000.00),
((SELECT id FROM roles WHERE nom = 'CHEF_CUISINIER'), 2200000.00),
((SELECT id FROM roles WHERE nom = 'CUISINIER'), 1200000.00),
((SELECT id FROM roles WHERE nom = 'LIVREUR'), 900000.00),
((SELECT id FROM roles WHERE nom = 'GESTIONNAIRE_STOCK'), 1100000.00);

-- ------------------------
-- Utilisateurs et clients
-- ------------------------
INSERT INTO utilisateurs (id, nom, prenom, email, telephone, mot_de_passe, role_id, zone_livraison_id, actif) VALUES
('10000000-0000-0000-0000-000000000001', 'Rakoto', 'Aina', 'admin@sotrobe.mg', '0340000001', '$2b$10$exampleHashAdmin', (SELECT id FROM roles WHERE nom = 'ADMIN'), 1, true),
('10000000-0000-0000-0000-000000000002', 'Rasoanaivo', 'Lova', 'chef@sotrobe.mg', '0340000002', '$2b$10$exampleHashChef', (SELECT id FROM roles WHERE nom = 'CHEF_CUISINIER'), 1, true),
('10000000-0000-0000-0000-000000000003', 'Randria', 'Tiana', 'cuisinier@sotrobe.mg', '0340000003', '$2b$10$exampleHashCook', (SELECT id FROM roles WHERE nom = 'CUISINIER'), 2, true),
('10000000-0000-0000-0000-000000000004', 'Rabary', 'Tojo', 'livreur@sotrobe.mg', '0340000004', '$2b$10$exampleHashRider', (SELECT id FROM roles WHERE nom = 'LIVREUR'), 3, true);

INSERT INTO sessions (id, token, expire_at, utilisateur_id) VALUES
('20000000-0000-0000-0000-000000000001', 'demo-token-admin', NOW() + INTERVAL '7 days', '10000000-0000-0000-0000-000000000001');

INSERT INTO clients (id, nom, prenom, email, mot_de_passe, telephone, adresse, type_client, actif, zone_livraison_id) VALUES
('30000000-0000-0000-0000-000000000001', 'Ramanantsoa', 'Miora', 'miora.client@sotrobe.mg', '$2b$10$exampleHashClient1', '0321000001', 'Lot II M 45 Antaninarenina', 'PARTICULIER', true, 1),
('30000000-0000-0000-0000-000000000002', 'Razafindrakoto', 'Hery', 'hery.client@sotrobe.mg', '$2b$10$exampleHashClient2', '0321000002', 'Lot III F 12 Tsimbazaza', 'PARTICULIER', true, 3),
('30000000-0000-0000-0000-000000000003', 'Telma SA', NULL, 'cantine@telma.mg', '$2b$10$exampleHashEnterprise', '0202200000', 'Ankorondrano Business Park', 'ENTREPRISE', true, 2);

INSERT INTO clients_individuels_fideles (client_id) VALUES
('30000000-0000-0000-0000-000000000001');

-- ------------------------
-- Catalogue et stock
-- ------------------------
INSERT INTO ingredients (nom, unite_mesure, prix_unitaire, stock_minimum, actif) VALUES
('Riz blanc', 'kg', 2.50, 40.00, true),
('Poulet', 'kg', 10.00, 20.00, true),
('Boeuf', 'kg', 14.00, 15.00, true),
('Bredes', 'kg', 3.50, 8.00, true),
('Lait de coco', 'L', 4.00, 10.00, true),
('Tomate', 'kg', 2.00, 15.00, true);

INSERT INTO exemplaires_ingredient (ingredient_id, quantite, date_peremption) VALUES
((SELECT id FROM ingredients WHERE nom = 'Riz blanc'), 120.00, '2026-12-31'),
((SELECT id FROM ingredients WHERE nom = 'Poulet'), 40.00, '2026-05-20'),
((SELECT id FROM ingredients WHERE nom = 'Boeuf'), 25.00, '2026-05-18'),
((SELECT id FROM ingredients WHERE nom = 'Bredes'), 18.00, '2026-05-12'),
((SELECT id FROM ingredients WHERE nom = 'Lait de coco'), 22.00, '2026-08-01'),
((SELECT id FROM ingredients WHERE nom = 'Tomate'), 35.00, '2026-05-14');

INSERT INTO menus (nom, description, prix_carte, temps_preparation, disponible, valide, photo_url) VALUES
('Romazava', 'Plat traditionnel au boeuf et bredes', 15000.00, 60, true, true, '/images/romazava.jpg'),
('Akoho sy voanio', 'Poulet au lait de coco', 14000.00, 45, true, true, '/images/akoho-voanio.jpg'),
('Ravitoto', 'Ravitoto au porc, style maison', 13000.00, 55, true, true, '/images/ravitoto.jpg');

INSERT INTO recettes (menu_id, ingredient_id, quantite) VALUES
((SELECT id FROM menus WHERE nom = 'Romazava'), (SELECT id FROM ingredients WHERE nom = 'Riz blanc'), 0.20),
((SELECT id FROM menus WHERE nom = 'Romazava'), (SELECT id FROM ingredients WHERE nom = 'Boeuf'), 0.18),
((SELECT id FROM menus WHERE nom = 'Romazava'), (SELECT id FROM ingredients WHERE nom = 'Bredes'), 0.12),
((SELECT id FROM menus WHERE nom = 'Akoho sy voanio'), (SELECT id FROM ingredients WHERE nom = 'Riz blanc'), 0.20),
((SELECT id FROM menus WHERE nom = 'Akoho sy voanio'), (SELECT id FROM ingredients WHERE nom = 'Poulet'), 0.20),
((SELECT id FROM menus WHERE nom = 'Akoho sy voanio'), (SELECT id FROM ingredients WHERE nom = 'Lait de coco'), 0.10),
((SELECT id FROM menus WHERE nom = 'Ravitoto'), (SELECT id FROM ingredients WHERE nom = 'Riz blanc'), 0.20),
((SELECT id FROM menus WHERE nom = 'Ravitoto'), (SELECT id FROM ingredients WHERE nom = 'Tomate'), 0.08);

INSERT INTO accompagnements (nom, type, description, prix_unitaire, photo_url) VALUES
('Sambos', 'ENTREE', 'Beignets farcis', 3500.00, '/images/sambos.jpg'),
('Fruits de saison', 'DESSERT', 'Assortiment frais', 4000.00, '/images/fruits.jpg');

INSERT INTO boissons (nom, prix, disponible, photo_url) VALUES
('Ranonapango', 2500.00, true, '/images/ranonapango.jpg'),
('Jus de tamarin', 3000.00, true, '/images/jus-tamarin.jpg');

INSERT INTO menu_type_abonnement (type_abonnement_id, menu_id, disponible) VALUES
((SELECT id FROM types_abonnement WHERE nom = 'SILVER'), (SELECT id FROM menus WHERE nom = 'Romazava'), true),
((SELECT id FROM types_abonnement WHERE nom = 'SILVER'), (SELECT id FROM menus WHERE nom = 'Akoho sy voanio'), true),
((SELECT id FROM types_abonnement WHERE nom = 'GOLD'), (SELECT id FROM menus WHERE nom = 'Romazava'), true),
((SELECT id FROM types_abonnement WHERE nom = 'GOLD'), (SELECT id FROM menus WHERE nom = 'Akoho sy voanio'), true),
((SELECT id FROM types_abonnement WHERE nom = 'GOLD'), (SELECT id FROM menus WHERE nom = 'Ravitoto'), true);

INSERT INTO accompagnement_type_abonnement (accompagnement_id, type_abonnement_id, disponible) VALUES
((SELECT id FROM accompagnements WHERE nom = 'Sambos'), (SELECT id FROM types_abonnement WHERE nom = 'SILVER'), true),
((SELECT id FROM accompagnements WHERE nom = 'Sambos'), (SELECT id FROM types_abonnement WHERE nom = 'GOLD'), true),
((SELECT id FROM accompagnements WHERE nom = 'Fruits de saison'), (SELECT id FROM types_abonnement WHERE nom = 'GOLD'), true);

INSERT INTO menus_favoris (client_id, menu_id) VALUES
('30000000-0000-0000-0000-000000000001', (SELECT id FROM menus WHERE nom = 'Romazava')),
('30000000-0000-0000-0000-000000000002', (SELECT id FROM menus WHERE nom = 'Akoho sy voanio'));

-- ------------------------
-- Abonnements et selections
-- ------------------------
INSERT INTO abonnements (id, client_id, type_abonnement_id, nb_employes, date_debut, date_fin, actif) VALUES
('40000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000003', (SELECT id FROM types_abonnement WHERE nom = 'GOLD'), 30, CURRENT_DATE - INTERVAL '30 days', NULL, true);

INSERT INTO bons_commande (id, abonnement_id, semaine_debut, semaine_fin, statut) VALUES
('50000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000001', CURRENT_DATE, CURRENT_DATE + INTERVAL '6 days', 'EN_ATTENTE');

INSERT INTO selections_hebdomadaires (bon_commande_id, jour_semaine, quantite, menu_id, accompagnement_id) VALUES
('50000000-0000-0000-0000-000000000001', 1, 20, (SELECT id FROM menus WHERE nom = 'Romazava'), (SELECT id FROM accompagnements WHERE nom = 'Sambos')),
('50000000-0000-0000-0000-000000000001', 2, 20, (SELECT id FROM menus WHERE nom = 'Akoho sy voanio'), (SELECT id FROM accompagnements WHERE nom = 'Fruits de saison'));

-- ------------------------
-- Commandes, livraisons, factures, paiements
-- ------------------------
INSERT INTO commandes_individuelles (id, numero_commande, client_id, statut_id, date_livraison, adresse_livraison, montant_total, livreur_id, zone_de_livraison) VALUES
('60000000-0000-0000-0000-000000000001', 'CMD-IND-0001', '30000000-0000-0000-0000-000000000001', (SELECT id FROM statuts_commande WHERE nom = 'LIVREE'), CURRENT_DATE - INTERVAL '1 day', 'Lot II M 45 Antaninarenina', 18500.00, '10000000-0000-0000-0000-000000000004', ST_SetSRID(ST_MakePoint(47.5260, -18.9085), 4326)),
('60000000-0000-0000-0000-000000000002', 'CMD-IND-0002', '30000000-0000-0000-0000-000000000002', (SELECT id FROM statuts_commande WHERE nom = 'EN_PREPARATION'), CURRENT_DATE + INTERVAL '1 day', 'Lot III F 12 Tsimbazaza', 17000.00, NULL, ST_SetSRID(ST_MakePoint(47.5212, -18.9232), 4326));

INSERT INTO commandes_individuelles_details (commande_id, menu_id, accompagnement_id, boisson_id, quantite, prix_unitaire, notes) VALUES
('60000000-0000-0000-0000-000000000001', (SELECT id FROM menus WHERE nom = 'Romazava'), (SELECT id FROM accompagnements WHERE nom = 'Sambos'), (SELECT id FROM boissons WHERE nom = 'Ranonapango'), 1, 18500.00, 'Sans piment'),
('60000000-0000-0000-0000-000000000002', (SELECT id FROM menus WHERE nom = 'Akoho sy voanio'), NULL, NULL, 1, 17000.00, NULL);

INSERT INTO commandes_entreprises (id, numero_commande, client_id, abonnement_id, statut_id, date_livraison, adresse_livraison, montant_total, livreur_id) VALUES
('70000000-0000-0000-0000-000000000001', 'CMD-ENT-0001', '30000000-0000-0000-0000-000000000003', '40000000-0000-0000-0000-000000000001', (SELECT id FROM statuts_commande WHERE nom = 'EN_LIVRAISON'), CURRENT_DATE, 'Ankorondrano Business Park', 420000.00, '10000000-0000-0000-0000-000000000004');

INSERT INTO commandes_entreprises_details (commande_id, menu_id, boisson_id, quantite, prix_unitaire, notes) VALUES
('70000000-0000-0000-0000-000000000001', (SELECT id FROM menus WHERE nom = 'Romazava'), (SELECT id FROM boissons WHERE nom = 'Jus de tamarin'), 15, 14000.00, 'Service etage 3'),
('70000000-0000-0000-0000-000000000001', (SELECT id FROM menus WHERE nom = 'Akoho sy voanio'), (SELECT id FROM boissons WHERE nom = 'Ranonapango'), 15, 14000.00, 'Service etage 4');

INSERT INTO livraisons_individuelles (id, commande_id, livreur_id, adresse, localisation, heure_depart, heure_livraison, statut, commentaire) VALUES
('80000000-0000-0000-0000-000000000001', '60000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000004', 'Lot II M 45 Antaninarenina', ST_SetSRID(ST_MakePoint(47.5260, -18.9085), 4326), '12:05:00', '12:40:00', 'LIVREE', 'Livraison effectuee');

INSERT INTO livraisons_entreprises (id, commande_id, livreur_id, adresse, localisation, heure_depart, statut, commentaire) VALUES
('80000000-0000-0000-0000-000000000002', '70000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000004', 'Ankorondrano Business Park', ST_SetSRID(ST_MakePoint(47.5329, -18.8790), 4326), '11:30:00', 'EN_ROUTE', 'Tournee entreprise');

INSERT INTO factures_individuelles (id, numero_facture, client_id, commande_id, date_echeance, montant_ht, montant_tva, montant_ttc, statut) VALUES
('90000000-0000-0000-0000-000000000001', 'FAC-IND-0001', '30000000-0000-0000-0000-000000000001', '60000000-0000-0000-0000-000000000001', CURRENT_DATE + INTERVAL '15 days', 18500.00, 0.00, 18500.00, 'EMISE');

INSERT INTO factures_individuelles_details (facture_id, description, quantite, prix_unitaire, total_ligne) VALUES
('90000000-0000-0000-0000-000000000001', 'Romazava + Sambos + boisson', 1, 18500.00, 18500.00);

INSERT INTO paiements_individuels (id, facture_id, numero_transaction, montant, mode_paiement, statut, reference_externe, commentaire) VALUES
('91000000-0000-0000-0000-000000000001', '90000000-0000-0000-0000-000000000001', 'TXN-IND-0001', 18500.00, 'MOBILE_MONEY', 'CONFIRME', 'MVOLA-0001', 'Paiement recu');

INSERT INTO factures_entreprises (id, numero_facture, client_id, abonnement_id, mois_facture, date_echeance, montant_ht, montant_tva, montant_ttc, nb_repas_factures, statut) VALUES
('92000000-0000-0000-0000-000000000001', 'FAC-ENT-2026-04', '30000000-0000-0000-0000-000000000003', '40000000-0000-0000-0000-000000000001', DATE_TRUNC('month', CURRENT_DATE)::date, CURRENT_DATE + INTERVAL '10 days', 420000.00, 0.00, 420000.00, 30, 'EMISE');

INSERT INTO factures_entreprises_details (facture_id, description, quantite, prix_unitaire, total_ligne) VALUES
('92000000-0000-0000-0000-000000000001', '15 Romazava', 15, 14000.00, 210000.00),
('92000000-0000-0000-0000-000000000001', '15 Akoho sy voanio', 15, 14000.00, 210000.00);

INSERT INTO paiements_entreprises (id, facture_id, numero_transaction, montant, mode_paiement, statut, reference_externe, commentaire) VALUES
('93000000-0000-0000-0000-000000000001', '92000000-0000-0000-0000-000000000001', 'TXN-ENT-0001', 200000.00, 'VIREMENT', 'EN_ATTENTE', 'BANK-0001', 'Acompte recu');

-- ------------------------
-- Production, mouvements et alertes
-- ------------------------
INSERT INTO planning_production (date_production, quantite_prevue, quantite_produite, cuisinier_id, temps_prevu, temps_reel, statut, menu_id) VALUES
(CURRENT_DATE, 30, 20, '10000000-0000-0000-0000-000000000003', 180, 140, 'EN_COURS', (SELECT id FROM menus WHERE nom = 'Romazava'));

INSERT INTO mouvements_stock (type_mouvement, quantite, stock_avant, stock_apres, commentaire, exemplaire_ingredient_id, utilisateur_id) VALUES
('SORTIE', 5.00, 40.00, 35.00, 'Preparation menu Romazava', (SELECT id FROM exemplaires_ingredient WHERE ingredient_id = (SELECT id FROM ingredients WHERE nom = 'Poulet') ORDER BY id LIMIT 1), '10000000-0000-0000-0000-000000000003'),
('ENTREE', 10.00, 25.00, 35.00, 'Reception fournisseur boeuf', (SELECT id FROM exemplaires_ingredient WHERE ingredient_id = (SELECT id FROM ingredients WHERE nom = 'Boeuf') ORDER BY id LIMIT 1), '10000000-0000-0000-0000-000000000002');

INSERT INTO alertes (type_alerte, message, niveau, lue) VALUES
('STOCK_FAIBLE', 'Le stock de Bredes approche le seuil minimum', 'WARNING', false),
('LIVRAISON', 'Commande entreprise CMD-ENT-0001 en cours de livraison', 'INFO', false);

COMMIT;
