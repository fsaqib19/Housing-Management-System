const oracledb = require('oracledb');
const loadEnvFile = require('./utils/envUtil');

const envVariables = loadEnvFile('./.env');

// Database configuration setup. Ensure your .env file has the required database credentials.
const dbConfig = {
    user: envVariables.ORACLE_USER,
    password: envVariables.ORACLE_PASS,
    connectString: `${envVariables.ORACLE_HOST}:${envVariables.ORACLE_PORT}/${envVariables.ORACLE_DBNAME}`,
    poolMin: 1,
    poolMax: 3,
    poolIncrement: 1,
    poolTimeout: 60
};

// initialize connection pool
async function initializeConnectionPool() {
    try {
        await oracledb.createPool(dbConfig);
        console.log('Connection pool started');
    } catch (err) {
        console.error('Initialization error: ' + err.message);
    }
}

async function closePoolAndExit() {
    console.log('\nTerminating');
    try {
        await oracledb.getPool().close(10); // 10 seconds grace period for connections to finish
        console.log('Pool closed');
        process.exit(0);
    } catch (err) {
        console.error(err.message);
        process.exit(1);
    }
}

initializeConnectionPool();

process
    .once('SIGTERM', closePoolAndExit)
    .once('SIGINT', closePoolAndExit);


// ----------------------------------------------------------
// Wrapper to manage OracleDB actions, simplifying connection handling.
async function withOracleDB(action) {
    let connection;
    try {
        connection = await oracledb.getConnection(); // Gets a connection from the default pool 
        return await action(connection);
    } catch (err) {
        console.error(err);
        throw err;
    } finally {
        if (connection) {
            try {
                await connection.close();
            } catch (err) {
                console.error(err);
            }
        }
    }
}


// ----------------------------------------------------------
// Core functions for database operations
// Modify these functions, especially the SQL queries, based on your project's requirements and design.
async function testOracleConnection() {
    return await withOracleDB(async (connection) => {
        return true;
    }).catch(() => {
        return false;
    });
}

async function fetchDemotableFromDb() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute('SELECT * FROM DEMOTABLE');
        return result.rows;
    }).catch(() => {
        return [];
    });
}

async function initiateDemotable() {
    return await withOracleDB(async (connection) => {
        try {
            await connection.execute(`DROP TABLE DEMOTABLE`);
        } catch(err) {
            console.log('Table might not exist, proceeding to create...');
        }

        const result = await connection.execute(`
            CREATE TABLE DEMOTABLE (
                id NUMBER PRIMARY KEY,
                name VARCHAR2(20)
            )
        `);
        return true;
    }).catch(() => {
        return false;
    });
}

async function insertDemotable(id, name) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `INSERT INTO DEMOTABLE (id, name) VALUES (:id, :name)`,
            [id, name],
            { autoCommit: true }
        );

        return result.rowsAffected && result.rowsAffected > 0;
    }).catch(() => {
        return false;
    });
}

async function fetchResidences() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            'SELECT residenceID, name, streetAddress, city, resType FROM Residence'
        );
        return result.rows;
    }).catch((error) => {
        console.error('Failed to fetch residences:', error);
        return [];
    });
}

async function fetchContracts() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            'SELECT contractID, sid, roomID, residenceID, term FROM Contract ORDER BY contractID'
        );
        return result.rows;
    }).catch((error) => {
        console.error('Failed to fetch contracts:', error);
        return [];
    });
}

async function insertHousingApplication(applicationID, dateApplied, status, term, sid) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `INSERT INTO HousingApplication (applicationID, dateApplied, status, term, sid)
             VALUES (:applicationID, TO_DATE(:dateApplied, 'YYYY-MM-DD'), :status, :term, :sid)`,
            {applicationID, dateApplied, status, term, sid},
            { autoCommit: true }
        );
        return result.rowsAffected && result.rowsAffected > 0;
    }).catch((error) => {
        console.error('Failed to insert housing application:', error);
        return false;
    });
}

async function updateHousingApplication(applicationID, dateApplied, status, term) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `UPDATE HousingApplication
             SET dateApplied = TO_DATE(:dateApplied, 'YYYY-MM-DD'), status = :status, term = :term
             WHERE applicationID = :applicationID`,
            {applicationID, dateApplied, status, term},
            { autoCommit: true }
        );
        return result.rowsAffected && result.rowsAffected > 0;
    }).catch(() => {
        return false;
    });
}

async function deleteHousingOffer(offerID) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `DELETE FROM HousingOffer WHERE offerID = :offerID`,
            {offerID},
            { autoCommit: true }
        );
        return result.rowsAffected && result.rowsAffected > 0;
    }).catch(() => {
        return false;
    });
}

async function insertMaintenanceRequest(requestID, requestDate, priority, status, roomID, residenceID, staffID) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `INSERT INTO MaintenanceRequest (requestID, requestDate, priority, status, roomID, residenceID, staffID)
             VALUES (:requestID, TO_DATE(:requestDate, 'YYYY-MM-DD'), :priority, :status, :roomID, :residenceID, :staffID)`,
            {requestID, requestDate, priority, status, roomID, residenceID, staffID},
            { autoCommit: true }
        );
        return result.rowsAffected && result.rowsAffected > 0;
    }).catch((error) => {
        console.error('Failed to insert maintenance request:', error);
        return false;
    });
}

async function selectStudent(filters, useOr) {
    return await withOracleDB(async (connection) => {
        const allowedFields = ['sid', 'name', 'year', 'email'];
        const allowedOperators = ['=', '<', '>', '<=', '>=', 'LIKE'];

        const bindParams = {};
        const conditions = [];
        let bindIndex = 1;

        if (Array.isArray(filters)) {
            for (const filter of filters) {
                if (!filter) {
                    continue;
                }

                const { field, op, value } = filter;

                if (!allowedFields.includes(field)) {
                    continue;
                }

                if (!allowedOperators.includes(op)) {
                    continue;
                }

                const bindKey = `value${bindIndex}`;
                bindIndex++;

                conditions.push(`${field} ${op} :${bindKey}`);
                bindParams[bindKey] = value;
            }
        }

        const separator = useOr ? ' OR ' : ' AND ';
        let query = 'SELECT sid, name, year, email FROM Student';

        if (conditions.length > 0) {
            query += ` WHERE ${conditions.join(separator)}`;
        }

        const result = await connection.execute(query, bindParams);
        return result.rows;
    }).catch((error) => {
        console.error('Failed to select students:', error);
        return [];
    });
}

async function projectRoom(columns) {
    return await withOracleDB(async (connection) => {
        const allowedFields = ['roomID', 'residenceID', 'roomType', 'rate', 'gender'];
        const selected = [];

        if (Array.isArray(columns)) {
            for (const col of columns) {
                if (!allowedFields.includes(col)) {
                    continue;
                }
                selected.push(col);
            }
        }

        if (selected.length === 0) {
            return [];
        }

        const query = `SELECT ${selected.join(', ')} FROM Room`;
        const result = await connection.execute(query);
        return result.rows;
    }).catch((error) => {
        console.error('Failed to project rooms:', error);
        return [];
    });
}

async function joinRoomByStudent(sid) {
    return await withOracleDB(async (connection) => {
        const query = `
            SELECT c.contractID, c.sid, c.term, c.startDate, c.endDate,
                   r.roomID, r.residenceID, r.roomType, r.rate, r.gender,
                   res.name
            FROM Contract c
            JOIN Room r ON c.roomID = r.roomID AND c.residenceID = r.residenceID
            JOIN Residence res ON r.residenceID = res.residenceID
            WHERE c.sid = :sid
        `;
        const result = await connection.execute(query, {sid});
        return result.rows;
    }).catch((error) => {
        console.error('Failed to join rooms:', error);
        return [];
    });
}

async function roomStatsByRes() {
    return await withOracleDB(async (connection) => {
        const query = `
            SELECT residenceID, COUNT(*) AS roomCount, AVG(rate) AS avgRate
            FROM Room
            GROUP BY residenceID
        `;
        const result = await connection.execute(query);
        return result.rows;
    }).catch((error) => {
        console.error('Failed to aggregate rooms:', error);
        return [];
    });
}

async function roomMinByRes(minRooms) {
    return await withOracleDB(async (connection) => {
        const query = `
            SELECT residenceID, COUNT(*) AS roomCount
            FROM Room
            GROUP BY residenceID
            HAVING COUNT(*) >= :minRooms
        `;
        const result = await connection.execute(query, {minRooms});
        return result.rows;
    }).catch((error) => {
        console.error('Failed to aggregate rooms with min:', error);
        return [];
    });
}

async function roomAboveAvg() {
    return await withOracleDB(async (connection) => {
        const query = `
            SELECT residenceID, AVG(rate) AS avgRate
            FROM Room
            GROUP BY residenceID
            HAVING AVG(rate) > (SELECT AVG(rate) FROM Room)
        `;
        const result = await connection.execute(query);
        return result.rows;
    }).catch((error) => {
        console.error('Failed nested aggregation:', error);
        return [];
    });
}

async function staffAllResidences(residenceIds) {
    return await withOracleDB(async (connection) => {
        if (!Array.isArray(residenceIds) || residenceIds.length === 0) {
            return [];
        }

        const bindParams = {};
        const placeholders = [];

        for (let i = 0; i < residenceIds.length; i++) {
            const key = `r${i + 1}`;
            bindParams[key] = residenceIds[i];
            placeholders.push(`:${key}`);
        }

        bindParams.count = residenceIds.length;

        const query = `
            SELECT sm.staffID, sm.name
            FROM StaffMember sm
            JOIN StaffResidenceAssignment sra ON sra.staffID = sm.staffID
            WHERE sra.residenceID IN (${placeholders.join(', ')})
            GROUP BY sm.staffID, sm.name
            HAVING COUNT(DISTINCT sra.residenceID) = :count
        `;

        const result = await connection.execute(query, bindParams);
        return result.rows;
    }).catch((error) => {
        console.error('Failed division query:', error);
        return [];
    });
}

async function updateNameDemotable(oldName, newName) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `UPDATE DEMOTABLE SET name=:newName where name=:oldName`,
            [newName, oldName],
            { autoCommit: true }
        );

        return result.rowsAffected && result.rowsAffected > 0;
    }).catch(() => {
        return false;
    });
}

async function countDemotable() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute('SELECT Count(*) FROM DEMOTABLE');
        return result.rows[0][0];
    }).catch(() => {
        return -1;
    });
}

module.exports = {
    testOracleConnection,
    fetchDemotableFromDb,
    initiateDemotable, 
    insertDemotable, 
    fetchResidences,
    fetchContracts,
    insertHousingApplication,
    updateHousingApplication,
    deleteHousingOffer,
    insertMaintenanceRequest,
    selectStudent,
    projectRoom,
    joinRoomByStudent,
    roomStatsByRes,
    roomMinByRes,
    roomAboveAvg,
    staffAllResidences,
    updateNameDemotable, 
    countDemotable
};
