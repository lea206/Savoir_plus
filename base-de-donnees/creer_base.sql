-- À exécuter une fois : sudo -u postgres psql -f base-de-donnees/creer_base.sql
CREATE USER savoirplus WITH PASSWORD 'savoirplus';
CREATE DATABASE savoirplus OWNER savoirplus;
