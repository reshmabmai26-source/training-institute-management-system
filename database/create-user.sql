CREATE USER 'tims_user'@'localhost'
IDENTIFIED BY 'Resh@9108';

GRANT ALL PRIVILEGES ON training_institute_db.*
TO 'tims_user'@'localhost';

FLUSH PRIVILEGES;