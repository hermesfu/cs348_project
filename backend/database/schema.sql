CREATE DATABASE cs348_project;
USE cs348_project;
 
CREATE TABLE users (
    username VARCHAR(20) NOT NULL,
    password VARCHAR(255),
    PRIMARY KEY (username)
);

CREATE TABLE players (
    player_id INT NOT NULL AUTO_INCREMENT,
    name VARCHAR(50),
    professional_team VARCHAR(50),
    h INT,
    hr INT,
    sb INT,
    so INT,
    rbi INT,
    r INT,
    PRIMARY KEY (player_id)
);
 
CREATE TABLE positions (
    player_id INT NOT NULL,
    position  VARCHAR(10) NOT NULL,
    PRIMARY KEY (player_id, position),
    FOREIGN KEY (player_id) REFERENCES players(player_id)
);
 
CREATE TABLE rosters (
    player_id INT NOT NULL,
    username  VARCHAR(20) NOT NULL,
    position  VARCHAR(10),
    PRIMARY KEY (username, player_id),
    FOREIGN KEY (player_id) REFERENCES players(player_id),
    FOREIGN KEY (username) REFERENCES users(username)
);
ALTER TABLE rosters ADD UNIQUE KEY uq_one_owner (player_id);
