# Campus Issue Tracker — PHP / MySQL
Local CRUD app with prepared SQL statements, server-side validation, CSRF protection, status/priority filters and summary counts. No authentication; do not make it public or enter private data.
Install PHP 8 + PDO MySQL and local MySQL. Import schema.sql (e.g. mysql -u root -p < schema.sql). Set CSIT_DB_USER and CSIT_DB_PASSWORD to local credentials; no credentials in the project. Then run php -S 127.0.0.1:8000 from the project directory and visit http://127.0.0.1:8000.
Test manually: create a sample issue, update status to Resolved, filter it, search by title, delete it. PHP runtime and MySQL were unavailable in the creation environment; run these checks locally.
Static Next.js hosting cannot execute the PHP sample.
