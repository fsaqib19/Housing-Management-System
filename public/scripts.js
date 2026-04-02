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

        document.getElementById('checkDbBtn').addEventListener('click', checkDbConnection);
        document.getElementById('loadResidencesBtn').addEventListener('click', loadResidences);
        document.getElementById('studentSelectionForm').addEventListener('submit', submitStudentSelection);
        document.getElementById('housingApplicationForm').addEventListener('submit', submitHousingApplication);
        document.getElementById('loadContractsBtn').addEventListener('click', loadContracts);
        document.getElementById('maintenanceForm').addEventListener('submit', submitMaintenanceRequest);
        



    
