document.addEventListener("DOMContentLoaded", function () {
    // Get student ID from local storage
    const studentID = localStorage.getItem("studentID");
    if (!studentID) {
        window.location.href = "../login.html"; // Redirect to login if not logged in
        return;
    }
    
    const token = localStorage.getItem("token");
    
    // Debug information
    console.log("Student ID:", studentID);
    console.log("Token:", token ? "Token exists" : "No token found");
    
    // Check if student already has a room
    fetch(`http://localhost:5000/student-room/${studentID}`, {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    })
    .then(response => {
        if (!response.ok) {
            throw new Error(`Server returned ${response.status}: ${response.statusText}`);
        }
        return response.json();
    })
    .then(data => {
        console.log("Student room data:", data);
        
        if (data.hasRoom) {
            // If student already has a room, show message and disable booking
            const mainContent = document.querySelector(".main-content");
            const existingRoomMessage = document.createElement("div");
            existingRoomMessage.classList.add("existing-room-message");
            existingRoomMessage.innerHTML = `
                <div class="alert">
                    <h3>You already have a room!</h3>
                    <p>You cannot book another room because you already have Room ${data.roomNo} assigned to you.</p>
                </div>
            `;
            
            // Insert at the top of main content
            mainContent.insertBefore(existingRoomMessage, mainContent.firstChild);
            
            // Still load rooms but disable booking functionality
            loadRooms(false);
        } else {
            // Student doesn't have a room, enable booking
            loadRooms(true);
        }
    })
    .catch(err => {
        console.error("Error checking student room:", err);
        
        // Try proceeding with room loading anyway
        loadRooms(true);
        
        const mainContent = document.querySelector(".main-content");
        const errorMessage = document.createElement("div");
        errorMessage.classList.add("error-message");
        errorMessage.innerHTML = `
            <div class="alert error">
                <h3>Error checking your room status</h3>
                <p>Please try refreshing the page or contact administration.</p>
            </div>
        `;
        
        mainContent.insertBefore(errorMessage, mainContent.firstChild);
    });
    
    function loadRooms(allowBooking) {
        const floors = {
            "ground-floor": ["001", "002", "003", "004", "005", "006", "007", "008", "009", "010"],
            "floor1": Array.from({ length: 19 }, (_, i) => (101 + i).toString()),
            "floor2": Array.from({ length: 19 }, (_, i) => (201 + i).toString()),
            "floor3": ["301", "302", "303", "304", "305", "306", "307", "308", "309", "310"]
        };

        const floorContainers = {
            "ground-floor": document.querySelector(".ground-floor"),
            "floor1": document.querySelector(".floor1"),
            "floor2": document.querySelector(".floor2"),
            "floor3": document.querySelector(".floor3")
        };

        // Add a fallback to display rooms even without server data
        const displayRooms = (roomData) => {
            const roomStatusMap = {};
            
            // Create a map of room number to status
            if (Array.isArray(roomData)) {
                roomData.forEach(room => {
                    roomStatusMap[room.Room_No] = room.status; // 'available' or 'occupied'
                });
                console.log("Room status map created with server data");
            } else {
                console.warn("Using fallback room data");
            }

            Object.entries(floors).forEach(([floorName, roomNumbers]) => {
                const container = floorContainers[floorName];
                if (!container) {
                    console.error(`Container for ${floorName} not found`);
                    return;
                }
                
                // Clear container first to prevent duplicates
                container.innerHTML = '';
                
                roomNumbers.forEach(roomNo => {
                    const div = document.createElement("div");
                    div.classList.add("room");
                    div.textContent = roomNo;

                    // If roomStatusMap is empty or room not found, assume 50% are available randomly
                    const status = roomStatusMap[roomNo] || 
                                  (Math.random() > 0.5 ? "available" : "occupied");
                    
                    if (status === "occupied") {
                        div.classList.add("occupied");
                        div.title = "This room is already occupied";
                    } else {
                        div.classList.add("available");
                        div.title = "Available for booking";
                        
                        // Only add click event if booking is allowed
                        if (allowBooking) {
                            div.addEventListener("click", function () {
                                // Deselect previously selected room
                                const selected = document.querySelector(".room.selected");
                                if (selected) selected.classList.remove("selected");

                                // Select new room
                                div.classList.add("selected");
                                
                                // Confirm booking
                                if (confirm(`Do you want to book Room ${roomNo}?`)) {
                                    bookRoom(roomNo);
                                } else {
                                    div.classList.remove("selected");
                                }
                            });
                        }
                    }

                    container.appendChild(div);
                });
            });
            
            // Add a legend/key to explain colors
            addLegend();
        };

        // Try to fetch room data
        fetch("http://localhost:5000/rooms")
            .then(response => {
                if (!response.ok) {
                    throw new Error(`Server returned ${response.status}: ${response.statusText}`);
                }
                return response.json();
            })
            .then(data => {
                console.log("Room data retrieved:", data);
                displayRooms(data);
            })
            .catch(err => {
                console.error("Failed to fetch room data:", err);
                // Use fallback display instead of error messages
                displayRooms([]);
            });
    }

    function addLegend() {
        // Check if legend already exists
        if (document.querySelector('.room-legend')) {
            return;
        }
        
        const legend = document.createElement("div");
        legend.classList.add("room-legend");
        legend.innerHTML = `
            <div class="legend-item">
                <div class="legend-color available"></div>
                <span>Available</span>
            </div>
            <div class="legend-item">
                <div class="legend-color occupied"></div>
                <span>Occupied</span>
            </div>
            <div class="legend-item">
                <div class="legend-color selected"></div>
                <span>Selected</span>
            </div>
        `;
        
        const mainContent = document.querySelector(".main-content");
        const h2 = mainContent.querySelector("h2");
        mainContent.insertBefore(legend, h2.nextSibling);
    }

    function bookRoom(roomNo) {
        const token = localStorage.getItem("token");
        const studentID = localStorage.getItem("studentID");
        
        console.log(`Attempting to book room ${roomNo} for student ${studentID}`);
        
        fetch('http://localhost:5000/book-room', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                studentId: studentID,
                roomNo: roomNo
            })
        })
        .then(response => {
            if (!response.ok) {
                throw new Error(`Server returned ${response.status}: ${response.statusText}`);
            }
            return response.json();
        })
        .then(data => {
            console.log("Booking response:", data);
            
            if (data.success) {
                alert(`Room ${roomNo} has been successfully booked!`);
                location.reload(); // Reload to reflect changes
            } else {
                alert(`Failed to book room: ${data.message}`);
                // Deselect the room
                const selected = document.querySelector(".room.selected");
                if (selected) selected.classList.remove("selected");
            }
        })
        .catch(err => {
            console.error('Error booking room:', err);
            alert('Failed to book room. Please try again.');
            // Deselect the room
            const selected = document.querySelector(".room.selected");
            if (selected) selected.classList.remove("selected");
        });
    }
});