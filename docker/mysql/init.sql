-- Create databases for individual microservices
CREATE DATABASE IF NOT EXISTS user_db;
CREATE DATABASE IF NOT EXISTS order_db;
CREATE DATABASE IF NOT EXISTS payment_db;

-- Grant privileges to the user (if any custom users are configured, otherwise root has default full privileges)
-- In our docker-compose we'll use root for ease of setup, but this SQL ensures the databases are active.
