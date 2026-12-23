Guided local-only PHP/MySQL example (CSC329).
Install PHP 8 with PDO MySQL and a local MySQL server.
Import schema.sql using your local MySQL client, e.g. mysql -u root -p < schema.sql.
Set CSIT_DB_USER and CSIT_DB_PASSWORD in your environment to your local database credentials.
From this directory run php -S 127.0.0.1:8000 and visit http://127.0.0.1:8000.
This has no multi-user authentication; do not host it publicly. No credentials are included.
