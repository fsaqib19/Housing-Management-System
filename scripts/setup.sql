DROP TABLE StaffResidenceAssignment;
DROP TABLE MaintenanceRequest;
DROP TABLE Contract;
DROP TABLE HousingOffer;       
DROP TABLE HousingApplication;  
DROP TABLE CoopStudent;
DROP TABLE RAStudent;
DROP TABLE Room;
DROP TABLE StaffMember;
DROP TABLE Residence;
DROP TABLE Student;


CREATE TABLE Student (
	sid 	INT PRIMARY KEY,
	name 	VARCHAR(50),
	year 	INT,
	email 	VARCHAR(50)
);
	
CREATE TABLE CoopStudent (
	sid 		INT PRIMARY KEY,
	returnDate 	DATE,
	FOREIGN KEY (sid)
		REFERENCES Student(sid)
		ON DELETE CASCADE
);

CREATE TABLE RAStudent (
	sid 		INT PRIMARY KEY,
	roleTitle 	VARCHAR(20),
	FOREIGN KEY (sid)
		REFERENCES Student(sid)
		ON DELETE CASCADE
);

CREATE TABLE HousingApplication (
applicationID 	INT PRIMARY KEY,
dateApplied 	DATE NOT NULL,
status 		VARCHAR(15) NOT NULL,
term 		VARCHAR(20) NOT NULL,
sid 		INT UNIQUE NOT NULL,
FOREIGN KEY (sid)
REFERENCES Student(sid)
ON DELETE CASCADE
);

CREATE TABLE HousingOffer (
offerID 	INT PRIMARY KEY,
offerDate 	DATE,
expiryDate 	DATE,
offerStatus 	VARCHAR(20),
applicationID 	INT NOT NULL UNIQUE,
FOREIGN KEY (applicationID)
REFERENCES HousingApplication(applicationID)
ON DELETE CASCADE
);

CREATE TABLE Residence (
residenceID 	INT PRIMARY KEY,
name 		VARCHAR(20),
streetAddress VARCHAR(50),
city 		VARCHAR(50),
postalCode 	VARCHAR(8),
province 	CHAR(2),
resType 	VARCHAR(20)
);

CREATE TABLE Room (
roomID 	INT NOT NULL,
roomType 	VARCHAR(20),
rate 		INT,
gender 	VARCHAR(10),
residenceID	INT NOT NULL,
PRIMARY KEY (roomID, residenceID),
FOREIGN KEY (residenceID)
REFERENCES Residence(residenceID)
ON DELETE CASCADE
);

CREATE TABLE Contract (
contractID 	INT PRIMARY KEY,
startDate 	DATE NOT NULL,
endDate 	DATE NOT NULL,
term 		VARCHAR(20) NOT NULL,
roomID 	INT NOT NULL,
sid		INT NOT NULL UNIQUE,
residenceID 	INT NOT NULL,
FOREIGN KEY (sid)
REFERENCES Student(sid)
ON DELETE CASCADE,
FOREIGN KEY (roomID, residenceID)
REFERENCES Room(roomID, residenceID)
ON DELETE CASCADE
);

CREATE TABLE StaffMember (
	staffID		INT PRIMARY KEY,
	name 		VARCHAR(50),
	contact	VARCHAR(50),
	role		VARCHAR(50)
);

CREATE TABLE MaintenanceRequest (
requestID 	INT PRIMARY KEY,
requestDate	DATE,
priority 	VARCHAR(8),
status 		VARCHAR(8),
roomID	INT NOT NULL,
residenceID 	INT NOT NULL,
staffID 		INT NOT NULL,
FOREIGN KEY (roomID, residenceID)
REFERENCES Room(roomID, residenceID)
ON DELETE CASCADE,
FOREIGN KEY (staffID)
REFERENCES StaffMember(staffID)
ON DELETE CASCADE
);

CREATE TABLE StaffResidenceAssignment (
	staffID 		INT NOT NULL,
	residenceID	INT NOT NULL,
	PRIMARY KEY (staffID, residenceID),
	FOREIGN KEY (staffID)
		REFERENCES StaffMember(staffID)
		ON DELETE CASCADE,
	FOREIGN KEY (residenceID)
		REFERENCES Residence(residenceID)
		ON DELETE CASCADE
);


-- ------------------------------------------------------------
-- Student (8 total: 5 regular, includes RA and Coop students)
-- ------------------------------------------------------------
INSERT INTO Student (sid, name, year, email) VALUES (10000001, 'Alice Chen', 2, 'alice.chen@student.ubc.ca');
INSERT INTO Student (sid, name, year, email) VALUES (10000002, 'Bob Patel', 3, 'bob.patel@student.ubc.ca');
INSERT INTO Student (sid, name, year, email) VALUES (10000003, 'Clara Nguyen', 1, 'clara.nguyen@student.ubc.ca');
INSERT INTO Student (sid, name, year, email) VALUES (10000004, 'David Kim', 4, 'david.kim@student.ubc.ca');
INSERT INTO Student (sid, name, year, email) VALUES (10000005, 'Eva Martins', 2, 'eva.martins@student.ubc.ca');
INSERT INTO Student (sid, name, year, email) VALUES (10000006, 'Frank Liu', 3, 'frank.liu@student.ubc.ca');
INSERT INTO Student (sid, name, year, email) VALUES (10000007, 'Grace Park', 1, 'grace.park@student.ubc.ca');
INSERT INTO Student (sid, name, year, email) VALUES (10000008, 'Henry Zhao', 4, 'henry.zhao@student.ubc.ca');
INSERT INTO Student (sid, name, year, email) VALUES (10000009, 'Ilia Malinin', 4, 'ilia.malinin@student.ubc.ca');
INSERT INTO Student (sid, name, year, email) VALUES (10000010, 'James Osei', 3, 'james.osei@student.ubc.ca');
INSERT INTO Student (sid, name, year, email) VALUES (10000011, 'Karen Solis', 1, 'karen.solis@student.ubc.ca');
INSERT INTO Student (sid, name, year, email) VALUES (10000012, 'Liam Burke', 4, 'liam.burke@student.ubc.ca');
INSERT INTO Student (sid, name, year, email) VALUES (10000013, 'Maya Petrov', 2, 'maya.petrov@student.ubc.ca');
INSERT INTO Student (sid, name, year, email) VALUES (10000014, 'Noah Andersen', 3, 'noah.andersen@student.ubc.ca');
INSERT INTO Student (sid, name, year, email) VALUES (10000015, 'Olivia Huang', 1, 'olivia.huang@student.ubc.ca');
INSERT INTO Student (sid, name, year, email) VALUES (10000016, 'Paulo Reyes', 2, 'paulo.reyes@student.ubc.ca');
INSERT INTO Student (sid, name, year, email) VALUES (10000017, 'Sofia Eriksson', 3, 'sofia.eriksson@student.ubc.ca');
INSERT INTO Student (sid, name, year, email) VALUES (10000018, 'Tariq Hassan', 2, 'tariq.hassan@student.ubc.ca');

INSERT INTO CoopStudent (sid, returnDate) VALUES (10000001, DATE '2025-09-01');
INSERT INTO CoopStudent (sid, returnDate) VALUES (10000002, DATE '2025-05-01');
INSERT INTO CoopStudent (sid, returnDate) VALUES (10000003, DATE '2025-12-31');
INSERT INTO CoopStudent (sid, returnDate) VALUES (10000004, DATE '2026-01-15');
INSERT INTO CoopStudent (sid, returnDate) VALUES (10000005, DATE '2025-08-30');

INSERT INTO RAStudent (sid, roleTitle) VALUES (10000004, 'President');
INSERT INTO RAStudent (sid, roleTitle) VALUES (10000005, 'VP External');
INSERT INTO RAStudent (sid, roleTitle) VALUES (10000006, 'VP Internal');
INSERT INTO RAStudent (sid, roleTitle) VALUES (10000007, 'VP Communications');
INSERT INTO RAStudent (sid, roleTitle) VALUES (10000008, 'VP Admin');

-- NOTE: Students 10000004 and 10000005 are both Coop and RA students.
-- They will each have ONE HousingApplication (sid is UNIQUE in HousingApplication).

-- ------------------------------------------------------------
-- HousingApplication
-- Rules:
--   - All Coop/RA students (sids 1-8) must have 'Approved' status
--   - Additional non-Coop/non-RA students can have other statuses
-- ------------------------------------------------------------
-- HousingApplication
INSERT INTO HousingApplication VALUES (1001, DATE '2024-11-01', 'Approved', 'Winter 2025', 10000001);
INSERT INTO HousingApplication (applicationID, dateApplied, status, term, sid) VALUES (1002, DATE '2024-11-03', 'Approved', 'Winter 2025', 10000002);
INSERT INTO HousingApplication (applicationID, dateApplied, status, term, sid) VALUES (1003, DATE '2024-11-05', 'Approved', 'Winter 2025', 10000003);
INSERT INTO HousingApplication (applicationID, dateApplied, status, term, sid) VALUES (1004, DATE '2024-11-07', 'Approved', 'Winter 2025', 10000004);
INSERT INTO HousingApplication (applicationID, dateApplied, status, term, sid) VALUES (1005, DATE '2024-11-09', 'Approved', 'Winter 2025', 10000005);
INSERT INTO HousingApplication (applicationID, dateApplied, status, term, sid) VALUES (1006, DATE '2024-11-11', 'Approved', 'Winter 2025', 10000006);
INSERT INTO HousingApplication (applicationID, dateApplied, status, term, sid) VALUES (1007, DATE '2024-11-13', 'Approved', 'Winter 2025', 10000007);
INSERT INTO HousingApplication (applicationID, dateApplied, status, term, sid) VALUES (1008, DATE '2024-11-15', 'Approved', 'Winter 2025', 10000008);
INSERT INTO HousingApplication (applicationID, dateApplied, status, term, sid) VALUES (1009, DATE '2024-10-01', 'Pending',  'Summer 2025', 10000009);
INSERT INTO HousingApplication (applicationID, dateApplied, status, term, sid) VALUES (1010, DATE '2024-10-03', 'Approved', 'Summer 2025', 10000010);
INSERT INTO HousingApplication (applicationID, dateApplied, status, term, sid) VALUES (1011, DATE '2024-10-05', 'Rejected', 'Winter 2025', 10000012);
INSERT INTO HousingApplication (applicationID, dateApplied, status, term, sid) VALUES (1012, DATE '2024-10-07', 'Cancelled','Winter 2025', 10000013);
INSERT INTO HousingApplication (applicationID, dateApplied, status, term, sid) VALUES (1013, DATE '2024-10-09', 'Approved', 'Winter 2025', 10000014);
INSERT INTO HousingApplication (applicationID, dateApplied, status, term, sid) VALUES (1014, DATE '2024-10-11', 'Pending',  'Summer 2025', 10000015);
INSERT INTO HousingApplication (applicationID, dateApplied, status, term, sid) VALUES (1015, DATE '2024-10-15', 'Approved', 'Winter 2025', 10000016);
INSERT INTO HousingApplication (applicationID, dateApplied, status, term, sid) VALUES (1016, DATE '2025-01-10', 'Approved', 'Summer 2025', 10000017);
INSERT INTO HousingApplication (applicationID, dateApplied, status, term, sid) VALUES (1017, DATE '2025-01-12', 'Approved', 'Summer 2025', 10000018);

-- HousingOffer
INSERT INTO HousingOffer (offerID, offerDate, expiryDate, offerStatus, applicationID) VALUES (2001, DATE '2024-12-01', DATE '2024-12-15', 'Accepted', 1001);
INSERT INTO HousingOffer (offerID, offerDate, expiryDate, offerStatus, applicationID) VALUES (2002, DATE '2024-12-01', DATE '2024-12-15', 'Accepted', 1002);
INSERT INTO HousingOffer (offerID, offerDate, expiryDate, offerStatus, applicationID) VALUES (2003, DATE '2024-12-02', DATE '2024-12-16', 'Accepted', 1003);
INSERT INTO HousingOffer (offerID, offerDate, expiryDate, offerStatus, applicationID) VALUES (2004, DATE '2024-12-02', DATE '2024-12-16', 'Accepted', 1004);
INSERT INTO HousingOffer (offerID, offerDate, expiryDate, offerStatus, applicationID) VALUES (2005, DATE '2024-12-03', DATE '2024-12-17', 'Accepted', 1005);
INSERT INTO HousingOffer (offerID, offerDate, expiryDate, offerStatus, applicationID) VALUES (2006, DATE '2024-12-03', DATE '2024-12-17', 'Accepted', 1006);
INSERT INTO HousingOffer (offerID, offerDate, expiryDate, offerStatus, applicationID) VALUES (2007, DATE '2024-12-04', DATE '2024-12-18', 'Accepted', 1007);
INSERT INTO HousingOffer (offerID, offerDate, expiryDate, offerStatus, applicationID) VALUES (2008, DATE '2024-12-04', DATE '2024-12-18', 'Accepted', 1008);
INSERT INTO HousingOffer (offerID, offerDate, expiryDate, offerStatus, applicationID) VALUES (2009, DATE '2024-11-01', DATE '2024-11-15', 'Expired',  1010);
INSERT INTO HousingOffer (offerID, offerDate, expiryDate, offerStatus, applicationID) VALUES (2010, DATE '2024-11-05', DATE '2024-11-20', 'Accepted', 1013);
INSERT INTO HousingOffer (offerID, offerDate, expiryDate, offerStatus, applicationID) VALUES (2011, DATE '2024-11-08', DATE '2024-11-22', 'Pending',  1014);
INSERT INTO HousingOffer (offerID, offerDate, expiryDate, offerStatus, applicationID) VALUES (2012, DATE '2024-11-10', DATE '2024-11-25', 'Accepted', 1015);
INSERT INTO HousingOffer (offerID, offerDate, expiryDate, offerStatus, applicationID) VALUES (2013, DATE '2025-02-01', DATE '2025-02-15', 'Accepted', 1016);
INSERT INTO HousingOffer (offerID, offerDate, expiryDate, offerStatus, applicationID) VALUES (2014, DATE '2025-02-03', DATE '2025-02-17', 'Accepted', 1017);

-- Residence
INSERT INTO Residence (residenceID, name, streetAddress, city, postalCode, province, resType) VALUES (301, 'Totem Park',      '2525 West Mall',            'Vancouver', 'V6T 1Z1', 'BC', 'Traditional');
INSERT INTO Residence (residenceID, name, streetAddress, city, postalCode, province, resType) VALUES (302, 'Place Vanier',    '1935 Lower Mall',           'Vancouver', 'V6T 1X8', 'BC', 'Traditional');
INSERT INTO Residence (residenceID, name, streetAddress, city, postalCode, province, resType) VALUES (303, 'Orchard Commons', '6363 Agronomy Road',        'Vancouver', 'V6T 1Z4', 'BC', 'Suite');
INSERT INTO Residence (residenceID, name, streetAddress, city, postalCode, province, resType) VALUES (304, 'Marine Drive',    '2205 Lower Mall',           'Vancouver', 'V6T 1Z4', 'BC', 'Suite');
INSERT INTO Residence (residenceID, name, streetAddress, city, postalCode, province, resType) VALUES (305, 'Thunderbird',     '6335 Thunderbird Crescent', 'Vancouver', 'V6T 1Z2', 'BC', 'Townhouse');

-- Room
INSERT INTO Room (roomID, roomType, rate, gender, residenceID) VALUES (401, 'Single',    950,  'Any',    301);
INSERT INTO Room (roomID, roomType, rate, gender, residenceID) VALUES (402, 'Double',    750,  'Female', 301);
INSERT INTO Room (roomID, roomType, rate, gender, residenceID) VALUES (403, 'Single',    980,  'Any',    302);
INSERT INTO Room (roomID, roomType, rate, gender, residenceID) VALUES (404, 'Suite',     1200, 'Any',    303);
INSERT INTO Room (roomID, roomType, rate, gender, residenceID) VALUES (405, 'Suite',     1250, 'Any',    303);
INSERT INTO Room (roomID, roomType, rate, gender, residenceID) VALUES (406, 'Single',    900,  'Male',   304);
INSERT INTO Room (roomID, roomType, rate, gender, residenceID) VALUES (407, 'Townhouse', 1400, 'Any',    305);
INSERT INTO Room (roomID, roomType, rate, gender, residenceID) VALUES (408, 'Double',    780,  'Any',    302);
INSERT INTO Room (roomID, roomType, rate, gender, residenceID) VALUES (409, 'Double',    810,  'Any',    304);
INSERT INTO Room (roomID, roomType, rate, gender, residenceID) VALUES (410, 'Single',    920,  'Any',    305);

-- Contract
INSERT INTO Contract (contractID, startDate, endDate, term, roomID, sid, residenceID) VALUES (501, DATE '2025-01-06', DATE '2025-04-30', 'Winter 2025', 401, 10000001, 301);
INSERT INTO Contract (contractID, startDate, endDate, term, roomID, sid, residenceID) VALUES (502, DATE '2025-01-06', DATE '2025-04-30', 'Winter 2025', 402, 10000002, 301);
INSERT INTO Contract (contractID, startDate, endDate, term, roomID, sid, residenceID) VALUES (503, DATE '2025-01-06', DATE '2025-04-30', 'Winter 2025', 403, 10000003, 302);
INSERT INTO Contract (contractID, startDate, endDate, term, roomID, sid, residenceID) VALUES (504, DATE '2025-01-06', DATE '2025-04-30', 'Winter 2025', 404, 10000004, 303);
INSERT INTO Contract (contractID, startDate, endDate, term, roomID, sid, residenceID) VALUES (505, DATE '2025-01-06', DATE '2025-04-30', 'Winter 2025', 405, 10000005, 303);
INSERT INTO Contract (contractID, startDate, endDate, term, roomID, sid, residenceID) VALUES (506, DATE '2025-01-06', DATE '2025-04-30', 'Winter 2025', 406, 10000006, 304);
INSERT INTO Contract (contractID, startDate, endDate, term, roomID, sid, residenceID) VALUES (507, DATE '2025-01-06', DATE '2025-04-30', 'Winter 2025', 407, 10000007, 305);
INSERT INTO Contract (contractID, startDate, endDate, term, roomID, sid, residenceID) VALUES (508, DATE '2025-01-06', DATE '2025-04-30', 'Winter 2025', 408, 10000008, 302);
INSERT INTO Contract (contractID, startDate, endDate, term, roomID, sid, residenceID) VALUES (509, DATE '2025-01-13', DATE '2025-04-28', 'Winter 2025', 409, 10000014, 304);
INSERT INTO Contract (contractID, startDate, endDate, term, roomID, sid, residenceID) VALUES (510, DATE '2025-02-01', DATE '2025-04-28', 'Winter 2025', 409, 10000016, 304);
INSERT INTO Contract (contractID, startDate, endDate, term, roomID, sid, residenceID) VALUES (511, DATE '2025-05-05', DATE '2026-04-28', 'Summer 2025', 404, 10000017, 303);
INSERT INTO Contract (contractID, startDate, endDate, term, roomID, sid, residenceID) VALUES (512, DATE '2025-06-02', DATE '2026-04-28', 'Summer 2025', 405, 10000018, 303);

-- StaffMember
INSERT INTO StaffMember (staffID, name, contact, role) VALUES (601, 'Joan Rivera',   'joan.rivera@ubc.ca',   'Front Desk');
INSERT INTO StaffMember (staffID, name, contact, role) VALUES (602, 'Mark Thompson', 'mark.thompson@ubc.ca', 'Maintenance Tech');
INSERT INTO StaffMember (staffID, name, contact, role) VALUES (603, 'Sara Okafor',   'sara.okafor@ubc.ca',   'Building Manager');
INSERT INTO StaffMember (staffID, name, contact, role) VALUES (604, 'Leo Tran',      'leo.tran@ubc.ca',      'Security Officer');
INSERT INTO StaffMember (staffID, name, contact, role) VALUES (605, 'Mia Santos',    'mia.santos@ubc.ca',    'Maintenance Tech');

-- MaintenanceRequest
INSERT INTO MaintenanceRequest (requestID, requestDate, priority, status, roomID, residenceID, staffID) VALUES (701, DATE '2025-01-10', 'High',   'Open',   401, 301, 602);
INSERT INTO MaintenanceRequest (requestID, requestDate, priority, status, roomID, residenceID, staffID) VALUES (702, DATE '2025-01-12', 'Low',    'Closed', 402, 301, 605);
INSERT INTO MaintenanceRequest (requestID, requestDate, priority, status, roomID, residenceID, staffID) VALUES (703, DATE '2025-01-14', 'Medium', 'Open',   403, 302, 602);
INSERT INTO MaintenanceRequest (requestID, requestDate, priority, status, roomID, residenceID, staffID) VALUES (704, DATE '2025-01-15', 'High',   'Open',   404, 303, 605);
INSERT INTO MaintenanceRequest (requestID, requestDate, priority, status, roomID, residenceID, staffID) VALUES (705, DATE '2025-01-17', 'Low',    'Closed', 407, 305, 602);

-- StaffResidenceAssignment
INSERT INTO StaffResidenceAssignment (staffID, residenceID) VALUES (601, 301);
INSERT INTO StaffResidenceAssignment (staffID, residenceID) VALUES (602, 301);
INSERT INTO StaffResidenceAssignment (staffID, residenceID) VALUES (603, 302);
INSERT INTO StaffResidenceAssignment (staffID, residenceID) VALUES (604, 303);
INSERT INTO StaffResidenceAssignment (staffID, residenceID) VALUES (605, 304);
INSERT INTO StaffResidenceAssignment (staffID, residenceID) VALUES (601, 305);