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
		ON UPDATE CASCADE
);

CREATE TABLE RAStudent (
	sid 		INT PRIMARY KEY,
	roleTitle 	VARCHAR(20),
	FOREIGN KEY (sid)
		REFERENCES Student(sid)
		ON DELETE CASCADE
		ON UPDATE CASCADE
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
ON UPDATE CASCADE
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
ON UPDATE CASCADE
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
ON UPDATE CASCADE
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
ON DELETE CASCADE
ON UPDATE CASCADE,
FOREIGN KEY (roomID, residenceID)
REFERENCES Room(roomID, residenceID)
ON DELETE CASCADE
ON UPDATE CASCADE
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
ON DELETE CASCADE
ON UPDATE CASCADE,
FOREIGN KEY (staffID)
REFERENCES StaffMember(staffID)
ON DELETE CASCADE
ON UPDATE CASCADE
);

CREATE TABLE StaffResidenceAssignment (
	staffID 		INT NOT NULL,
	residenceID	INT NOT NULL,
	PRIMARY KEY (staffID, residenceID),
	FOREIGN KEY (staffID)
		REFERENCES StaffMember(staffID)
		ON DELETE CASCADE
		ON UPDATE CASCADE,
	FOREIGN KEY (residenceID)
		REFERENCES Residence(residenceID)
		ON DELETE CASCADE
		ON UPDATE CASCADE
);
