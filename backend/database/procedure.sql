DROP PROCEDURE IF EXISTS player_list;
DROP PROCEDURE IF EXISTS roster_list;
DROP PROCEDURE IF EXISTS roster_summary;
DROP PROCEDURE IF EXISTS get_leaders;

DELIMITER //
CREATE PROCEDURE player_list (IN filter_position VARCHAR(10), IN filter_team VARCHAR(50), IN sort_column VARCHAR(5), IN sort_order VARCHAR(5))
    BEGIN

    SELECT name, position, professional_team, h, hr, sb, rbi, r, player_id FROM
    (SELECT * FROM
     (SELECT player_id FROM players EXCEPT SELECT player_id FROM rosters) free_agents
     NATURAL JOIN positions
     WHERE position = filter_position) qualified_players
    NATURAL JOIN players
    WHERE (filter_team = 'all' OR professional_team = filter_team)
    ORDER BY
    CASE WHEN UPPER(sort_order) = 'ASC' THEN
        CASE sort_column
            WHEN 'h' THEN h
            WHEN 'hr' THEN hr
            WHEN 'sb' THEN sb
            WHEN 'rbi' THEN rbi
            WHEN 'r' THEN r
            END
        END ASC,
        CASE WHEN UPPER(sort_order) = 'DESC' THEN
            CASE sort_column
                WHEN 'h' THEN h
                WHEN 'hr' THEN hr
                WHEN 'sb' THEN sb
                WHEN 'rbi' THEN rbi
                WHEN 'r' THEN r
            END
        END DESC;

    END //
DELIMITER ;

DELIMITER //
CREATE PROCEDURE roster_list (IN q_username VARCHAR(50), IN filter_team VARCHAR(50), IN sort_column VARCHAR(5), IN sort_order VARCHAR(5))
    BEGIN

    SELECT name, position, professional_team, h, hr, sb, rbi, r, player_id FROM
    (SELECT * FROM rosters WHERE username = q_username) r
    NATURAL JOIN
    (SELECT * FROM players WHERE (filter_team = 'all' OR professional_team = filter_team)) p
    ORDER BY
    CASE WHEN UPPER(sort_order) = 'ASC' THEN
        CASE sort_column
            WHEN 'h' THEN h
            WHEN 'hr' THEN hr
            WHEN 'sb' THEN sb
            WHEN 'rbi' THEN rbi
            WHEN 'r' THEN r
            END
        END ASC,
        CASE WHEN UPPER(sort_order) = 'DESC' THEN
            CASE sort_column
                WHEN 'h' THEN h
                WHEN 'hr' THEN hr
                WHEN 'sb' THEN sb
                WHEN 'rbi' THEN rbi
                WHEN 'r' THEN r
            END
        END DESC;

    END //
DELIMITER ;

DELIMITER //
CREATE PROCEDURE roster_summary (IN q_username VARCHAR(50), IN filter_team VARCHAR(50))
    BEGIN

    SELECT SUM(h) AS h, SUM(hr) AS hr, SUM(sb) AS sb, SUM(rbi) AS rbi, SUM(r) AS r FROM
    (SELECT * FROM rosters WHERE username = q_username) r
    NATURAL JOIN
    (SELECT * FROM players WHERE (filter_team = 'all' OR professional_team = filter_team)) p;

    END //
DELIMITER ;

DELIMITER //
CREATE PROCEDURE get_leaders (IN q_username VARCHAR(50), IN filter_team VARCHAR(50))
BEGIN
    SELECT 'h', name, h FROM (SELECT * FROM rosters WHERE username = q_username) r
    NATURAL JOIN (SELECT * FROM players WHERE filter_team = 'all' OR professional_team = filter_team) p
    WHERE h = (SELECT MAX(h) FROM (SELECT * FROM rosters WHERE username = q_username) r
               NATURAL JOIN (SELECT * FROM players WHERE filter_team = 'all' OR professional_team = filter_team) p)
    UNION
    SELECT 'hr', name, hr FROM (SELECT * FROM rosters WHERE username = q_username) r
    NATURAL JOIN (SELECT * FROM players WHERE filter_team = 'all' OR professional_team = filter_team) p
    WHERE hr = (SELECT MAX(hr) FROM (SELECT * FROM rosters WHERE username = q_username) r
               NATURAL JOIN (SELECT * FROM players WHERE filter_team = 'all' OR professional_team = filter_team) p)
    UNION
    SELECT 'sb', name, sb FROM (SELECT * FROM rosters WHERE username = q_username) r
    NATURAL JOIN (SELECT * FROM players WHERE filter_team = 'all' OR professional_team = filter_team) p
    WHERE sb = (SELECT MAX(sb) FROM (SELECT * FROM rosters WHERE username = q_username) r
               NATURAL JOIN (SELECT * FROM players WHERE filter_team = 'all' OR professional_team = filter_team) p)
    UNION
    SELECT 'rbi', name, rbi FROM (SELECT * FROM rosters WHERE username = q_username) r
    NATURAL JOIN (SELECT * FROM players WHERE filter_team = 'all' OR professional_team = filter_team) p
    WHERE rbi = (SELECT MAX(rbi) FROM (SELECT * FROM rosters WHERE username = q_username) r
               NATURAL JOIN (SELECT * FROM players WHERE filter_team = 'all' OR professional_team = filter_team) p)
    UNION
    SELECT 'r', name, r FROM (SELECT * FROM rosters WHERE username = q_username) r
    NATURAL JOIN (SELECT * FROM players WHERE filter_team = 'all' OR professional_team = filter_team) p
    WHERE r = (SELECT MAX(r) FROM (SELECT * FROM rosters WHERE username = q_username) r
               NATURAL JOIN (SELECT * FROM players WHERE filter_team = 'all' OR professional_team = filter_team) p);
END //
DELIMITER ;