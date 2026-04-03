const express = require('express');
const appService = require('./appService');

const router = express.Router();

// ----------------------------------------------------------
// API endpoints
// Modify or extend these routes based on your project's needs.
router.get('/check-db-connection', async (req, res) => {
    const isConnect = await appService.testOracleConnection();
    if (isConnect) {
        res.send('connected');
    } else {
        res.send('unable to connect');
    }
});

router.get('/demotable', async (req, res) => {
    const tableContent = await appService.fetchDemotableFromDb();
    res.json({data: tableContent});
});

router.post("/initiate-demotable", async (req, res) => {
    const initiateResult = await appService.initiateDemotable();
    if (initiateResult) {
        res.json({ success: true });
    } else {
        res.status(500).json({ success: false });
    }
});

router.post("/insert-demotable", async (req, res) => {
    const { id, name } = req.body;
    const insertResult = await appService.insertDemotable(id, name);
    if (insertResult) {
        res.json({ success: true });
    } else {
        res.status(500).json({ success: false });
    }
});

router.get('/residences', async (req, res) => {
    const tableContent = await appService.fetchResidences();
    res.json({ data: tableContent });
});

router.get('/contracts', async (req, res) => {
    const tableContent = await appService.fetchContracts();
    res.json({ data: tableContent });
});

router.post("/select-students", async (req, res) => {
    const { filters, useOr } = req.body;
    const tableContent = await appService.selectStudent(filters, useOr);
    res.json({ data: tableContent });
});

router.post("/project-rooms", async (req, res) => {
    const { columns } = req.body;
    const tableContent = await appService.projectRoom(columns);
    res.json({ data: tableContent });
});

router.post("/join-room-by-student", async (req, res) => {
    const { sid } = req.body;
    const tableContent = await appService.joinRoomByStudent(sid);
    res.json({ data: tableContent });
});

router.get('/room-stats-by-res', async (req, res) => {
    const tableContent = await appService.roomStatsByRes();
    res.json({ data: tableContent });
});

router.post('/room-min-by-res', async (req, res) => {
    const { minRooms } = req.body;
    const tableContent = await appService.roomMinByRes(minRooms);
    res.json({ data: tableContent });
});

router.get('/room-above-average', async (req, res) => {
    const tableContent = await appService.roomAboveAvg();
    res.json({ data: tableContent });
});

router.post('/staff-all-residences', async (req, res) => {
    const { residenceIds } = req.body;
    const tableContent = await appService.staffAllResidences(residenceIds);
    res.json({ data: tableContent });
});

router.post("/insert-housing-application", async (req, res) => {
    console.log("Housing application body:", req.body);
    const { applicationID, dateApplied, status, term, sid } = req.body;
    const insertResult = await appService.insertHousingApplication(
        applicationID,
        dateApplied,
        status,
        term,
        sid
    );
    if (insertResult) {
        res.json({ success: true });
    } else {
        res.status(500).json({ success: false });
    }
});

router.post("/insert-maintenance-request", async (req, res) => {
    console.log("Maintenance request body:", req.body);
    const { requestID, requestDate, priority, status, roomID, residenceID, staffID } = req.body;
    const insertResult = await appService.insertMaintenanceRequest(
        requestID,
        requestDate,
        priority,
        status,
        roomID,
        residenceID,
        staffID
    );
    if (insertResult) {
        res.json({ success: true });
    } else {
        res.status(500).json({ success: false });
    }
});

router.post("/update-housing-application", async (req, res) => {
    const { applicationID, dateApplied, status, term } = req.body;
    const updateResult = await appService.updateHousingApplication(
        applicationID,
        dateApplied,
        status,
        term
    );
    if (updateResult) {
        res.json({ success: true });
    } else {
        res.status(500).json({ success: false });
    }
});

router.post("/delete-housing-offer", async (req, res) => {
    const { offerID } = req.body;
    const deleteResult = await appService.deleteHousingOffer(offerID);
    if (deleteResult) {
        res.json({ success: true });
    } else {
        res.status(500).json({ success: false });
    }
});

router.post("/update-name-demotable", async (req, res) => {
    const { oldName, newName } = req.body;
    const updateResult = await appService.updateNameDemotable(oldName, newName);
    if (updateResult) {
        res.json({ success: true });
    } else {
        res.status(500).json({ success: false });
    }
});

router.get('/count-demotable', async (req, res) => {
    const tableCount = await appService.countDemotable();
    if (tableCount >= 0) {
        res.json({ 
            success: true,  
            count: tableCount
        });
    } else {
        res.status(500).json({ 
            success: false, 
            count: tableCount
        });
    }
});


module.exports = router;
