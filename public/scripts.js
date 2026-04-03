/*
 * These functions below are for various webpage functionalities. 
 * Each function serves to process data on the frontend:
 *      - Before sending requests to the backend.
 *      - After receiving responses from the backend.
 * 
 * To tailor them to your specific needs,
 * adjust or expand these functions to match both your 
 *   backend endpoints 
 * and 
 *   HTML structure.
 * 
 */

// Change for a test commit - Mohith


// This function checks the database connection and updates its status on the frontend.
async function checkDbConnection() {
    const response = await fetch('/check-db-connection');
    const text = await response.text();
    document.getElementById('dbStatus').textContent = text;
    }

async function loadResidences() {
    const response = await fetch('/residences');
    const responseData = await response.json();
    const data = responseData.data;
    let HTML = '<table><thead><tr><th>ID</th><th>Name</th><th>Street Address</th><th>City</th><th>Type</th></tr></thead><tbody>';
    data.forEach(row => {
        HTML += `<tr>
           <td>${row[0]}</td>
           <td>${row[1]}</td>
           <td>${row[2]}</td>
           <td>${row[3]}</td>
           <td>${row[4]}</td>
    </tr>`;
        
    });

    HTML += '</tbody></table>';
    document.getElementById('residenceResult').innerHTML=HTML;
}

function buildStudentFilters() {
    const filters = [];

    for (let i = 1; i <= 3; i++) {
        const field = document.getElementById(`studentField${i}`).value;
        const op = document.getElementById(`studentOp${i}`).value;
        const value = document.getElementById(`studentValue${i}`).value.trim();

        if (!field && !op && !value) {
            continue;
        }

        if (!field || !op || !value) {
            throw new Error(`Complete filter ${i} before submitting.`);
        }

        filters.push({ field, op, value });
    }

    if (filters.length === 0) {
        throw new Error('Add at least one filter before submitting.');
    }

    return filters;
}

async function submitStudentSelection(event) {
    event.preventDefault();

    const resultContainer = document.getElementById('studentSelectionResult');

    try {
        const filters = buildStudentFilters();
        const useOr = document.getElementById('studentSelectionMode').value === 'or';

        const response = await fetch('/select-students', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ filters, useOr })
        });

        const responseData = await response.json();
        const data = responseData.data;

        if (!data || data.length === 0) {
            resultContainer.innerHTML = '<p>No matching students found.</p>';
            return;
        }

        let HTML = '<table><thead><tr><th>SID</th><th>Name</th><th>Year</th><th>Email</th></tr></thead><tbody>';
        data.forEach(row => {
            HTML += `<tr>
                <td>${row[0]}</td>
                <td>${row[1]}</td>
                <td>${row[2]}</td>
                <td>${row[3]}</td>
            </tr>`;
        });
        HTML += '</tbody></table>';
        resultContainer.innerHTML = HTML;
    } catch (error) {
        resultContainer.innerHTML = `<p>${error.message}</p>`;
    }
}

    async function submitHousingApplication(event) {
        event.preventDefault();
        const payload = {
            applicationID: document.getElementById('applicationID').value,
            sid: document.getElementById('studentSID').value,
            dateApplied: document.getElementById('dateApplied').value,
            status: document.getElementById('applicationStatus').value,
            term: document.getElementById('applicationTerm').value

        };
        const response = await fetch('/insert-housing-application', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body:JSON.stringify(payload)
        });

        const result = await response.json();
        document.getElementById('applicationMsg').textContent =
        result.success ? 'Application submitted successfully.' : 'Error submitting application.';
    }

    async function submitUpdateHousingApplication(event) {
        event.preventDefault();

        const payload = {
            applicationID: document.getElementById('updateApplicationID').value,
            dateApplied: document.getElementById('updateDateApplied').value,
            status: document.getElementById('updateApplicationStatus').value,
            term: document.getElementById('updateApplicationTerm').value
        };

        const response = await fetch('/update-housing-application', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const result = await response.json();
        document.getElementById('updateHousingApplicationMsg').textContent =
            result.success
                ? 'Housing application updated successfully.'
                : 'No housing application was updated. Check that the application ID exists.';
    }

    async function loadContracts() {
        const response = await fetch('/contracts');
        const responseData = await response.json();
        const data = responseData.data;
        let HTML = '<table><thead><tr><th>Contract ID</th><th>Student SID</th><th>Room ID</th><th>Residence ID</th><th>Term</th></tr></thead><tbody>';
        data.forEach(row => {
            HTML += `<tr>
                <td>${row[0]}</td>
                <td>${row[1]}</td>
                <td>${row[2]}</td>
                <td>${row[3]}</td>
                <td>${row[4]}</td>
            </tr>`;

        });
            HTML += '</tbody></table>';
            document.getElementById('contractResult').innerHTML=HTML;
        }

        async function submitMaintenanceRequest(event) {
            event.preventDefault();

            const payload = {
                requestID: document.getElementById('requestID').value,
                requestDate: document.getElementById('requestDate').value,
                priority: document.getElementById('priority').value,
                status: document.getElementById('requestStatus').value,
                roomID: document.getElementById('roomID').value,
                residenceID: document.getElementById('residenceID').value,
                staffID: document.getElementById('staffID').value
    
            };
            const response = await fetch('/insert-maintenance-request', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body:JSON.stringify(payload)
            });
    
            const result = await response.json();
            document.getElementById('maintenanceMsg').textContent =
            result.success ? 'Maintenance request submitted successfully.' : 'Error submitting maintenance request.';
        }

        async function submitProjectRooms(event) {
            event.preventDefault();

            const checked = Array.from(document.querySelectorAll('input[name="roomColumns"]:checked'))
            .map(box => box.value);

            const resultContainer = document.getElementById('projectRoomsResult');
            if (checked.length === 0) {
                resultContainer.innerHTML ='<p>Select at least one column.</p>';
                return;
            }

            const response = await fetch('/project-rooms', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body:JSON.stringify({ columns: checked})
            });

            const responseData = await response.json();
            const data = responseData.data;

            if (!data || data.length === 0) {
                resultContainer.innerHTML = '<p>No room data found.</p>';
                return;
            }

            let HTML = '<table><thead><tr>';
            checked.forEach(col => {
                HTML += `<th>${col}</th>`;
            });
            HTML += '</tr></thead><tbody>';

            data.forEach(row => {
                HTML += '<tr>';
                row.forEach(value => {
                    HTML += `<td>${value}</td>`;
                });
                HTML += '</tr>';
            });

            HTML += '</tbody></table>';
            resultContainer.innerHTML = HTML;
        }

        async function submitJoinRoomByStudent(event) {
            event.preventDefault();

            const sid = document.getElementById('joinStudentSID').value;
            const resultContainer = document.getElementById('joinRoomByStudentResult');

            const response = await fetch('/join-room-by-student', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body:JSON.stringify({ sid })
            });

            const responseData = await response.json();
            const data = responseData.data;

            if (!data || data.length === 0) {
                resultContainer.innerHTML = '<p>No room information found for this student.</p>';
                return;
            }

            let HTML = '<table><thead><tr><th>Contract ID</th><th>SID</th><th>Term</th><th>Start Date</th><th>End Date</th><th>Room ID</th><th>Residence ID</th><th>Room Type</th><th>Rate</th><th>Gender</th><th>Residence Name</th></tr></thead><tbody>';

            data.forEach(row => {
                HTML += `<tr>
                    <td>${row[0]}</td>
                    <td>${row[1]}</td>
                    <td>${row[2]}</td>
                    <td>${row[3]}</td>
                    <td>${row[4]}</td>
                    <td>${row[5]}</td>
                    <td>${row[6]}</td>
                    <td>${row[7]}</td>
                    <td>${row[8]}</td>
                    <td>${row[9]}</td>
                    <td>${row[10]}</td>
                </tr>`;
    
            });
                HTML += '</tbody></table>';
                resultContainer.innerHTML = HTML;


        }

        async function submitRoomMin(event) {
            event.preventDefault();

            const minRooms = document.getElementById('minRooms').value;
            const resultContainer = document.getElementById('roomMinByResResult');

            const response = await fetch('/room-min-by-res', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ minRooms })
            });

            const responseData = await response.json();
            const data = responseData.data;

            if (!data || data.length === 0) {
                resultContainer.innerHTML = '<p>No residences meet that minimum room count.</p>';
                return;
            }

            let HTML = '<table><thead><tr><th>Residence ID</th><th>Room Count</th></tr></thead><tbody>';
            data.forEach(row => {
                HTML += `<tr>
                    <td>${row[0]}</td>
                    <td>${row[1]}</td>
                </tr>`;
            });
            HTML += '</tbody></table>';
            resultContainer.innerHTML = HTML;
        }

        async function loadAboveAvg() {
            const resultContainer = document.getElementById('roomAboveAverageResult');
            const response = await fetch('/room-above-average');
            const responseData = await response.json();
            const data = responseData.data;

            if (!data || data.length === 0) {
                resultContainer.innerHTML = '<p>No residences are above the overall average room rate.</p>';
                return;
            }

            let HTML = '<table><thead><tr><th>Residence ID</th><th>Average Rate</th></tr></thead><tbody>';
            data.forEach(row => {
                HTML += `<tr>
                    <td>${row[0]}</td>
                    <td>${row[1]}</td>
                </tr>`;
            });
            HTML += '</tbody></table>';
            resultContainer.innerHTML = HTML;
        }

        async function submitAllTerms(event) {
            event.preventDefault();

            const residence1 = document.getElementById('residence1').value.trim();
            const residence2 = document.getElementById('residence2').value.trim();
            const resultContainer = document.getElementById('staffAllResidencesResult');

            const response = await fetch('/staff-all-residences', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ residenceIds: [residence1, residence2] })
            });

            const responseData = await response.json();
            const data = responseData.data;

            if (!data || data.length === 0) {
                resultContainer.innerHTML = '<p>No staff members were found for all selected residences.</p>';
                return;
            }

            let HTML = '<table><thead><tr><th>Staff ID</th><th>Name</th></tr></thead><tbody>';
            data.forEach(row => {
                HTML += `<tr>
                    <td>${row[0]}</td>
                    <td>${row[1]}</td>
                </tr>`;
            });
            HTML += '</tbody></table>';
            resultContainer.innerHTML = HTML;
        }

        async function submitDeleteHousingOffer(event) {
            event.preventDefault();

            const offerID = document.getElementById('deleteOfferID').value.trim();
            const resultContainer = document.getElementById('deleteHousingOfferMsg');

            const response = await fetch('/delete-housing-offer', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ offerID })
            });

            const result = await response.json();
            resultContainer.textContent = result.success
                ? 'Housing offer deleted successfully.'
                : 'No housing offer was deleted. Check that the offer ID exists.';
        }

        async function loadRoomStatsByResidence() {
            const response = await fetch('/room-stats-by-res');
            const responseData = await response.json();
            const data = responseData.data;
            const resultContainer = document.getElementById('roomStatsResult');

            if (!data || data.length === 0) {
                resultContainer.innerHTML = '<p>No statistics found.</p>';
                return;
            }

            let HTML = '<table><thead><tr><th>Residence ID</th><th>Room Count</th><th>Average Rate</th></tr></thead><tbody>';

            data.forEach(row => {
                HTML += `<tr>
                    <td>${row[0]}</td>
                    <td>${row[1]}</td>
                    <td>${row[2]}</td>
                </tr>`;
    
            });
                HTML += '</tbody></table>';
                resultContainer.innerHTML = HTML;
        }

        async function submitUpdateHousingApplication(event) {
            event.preventDefault();

            const payload = {
                applicationID:document.getElementById('updateApplicationID').value,
                dateApplied: document.getElementById('updateDateApplied').value,
                status: document.getElementById('updateApplicationStatus').value,
                term: document.getElementById('updateApplicationTerm').value

            };

            const response = await fetch('/update-housing-application', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ payload })
            });

            const result = await response.json();
            document.getElementById('updateHousingApplicationMsg').textContent =
            result.success ? 'Housing application updated successfully.' : 'Error updating housing application.';
        }

        async function submitDeleteHousingOffer(event) {
            event.preventDefault();

            const offerID = document.getElementById('deleteOfferID').value;

            const response = await fetch('/delete-housing-offer', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ offerID })
            });

            const result = await response.json();
            document.getElementById('deleteHousingOfferMsg').textContent =
            result.success ? 'Housing offer deleted successfully.' : 'Error deleting housing offer.';
        }

        document.getElementById('checkDbBtn').addEventListener('click', checkDbConnection);
        document.getElementById('loadResidencesBtn').addEventListener('click', loadResidences);
        document.getElementById('studentSelectionForm').addEventListener('submit', submitStudentSelection);
        document.getElementById('housingApplicationForm').addEventListener('submit', submitHousingApplication);
        document.getElementById('updateHousingApplicationForm').addEventListener('submit', submitUpdateHousingApplication);
        document.getElementById('loadContractsBtn').addEventListener('click', loadContracts);
        document.getElementById('maintenanceForm').addEventListener('submit', submitMaintenanceRequest);
        document.getElementById('projectRoomsForm').addEventListener('submit', submitProjectRooms);
        document.getElementById('joinRoomByStudentForm').addEventListener('submit', submitJoinRoomByStudent);
        document.getElementById('roomStatsBtn').addEventListener('click', loadRoomStatsByResidence);
        document.getElementById('roomMinByResForm').addEventListener('submit', submitRoomMin);
        document.getElementById('roomAboveAverageBtn').addEventListener('click', loadAboveAvg);
        document.getElementById('staffAllResidencesForm').addEventListener('submit', submitAllTerms);
        document.getElementById('deleteHousingOfferForm').addEventListener('submit', submitDeleteHousingOffer);
        



    
