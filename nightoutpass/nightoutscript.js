document.addEventListener("DOMContentLoaded", function () {
    const form = document.getElementById("nightOutForm");
    const notification = document.getElementById("notification");
    
    // Get student ID from localStorage - Use "studentID" with capital ID to match login script
    const studentId = localStorage.getItem("studentID");
    
    // If no student ID, redirect to login
    if (!studentId) {
        console.log("No studentID found in localStorage, redirecting to login");
        notification.textContent = "Please log in to request a night out pass";
        notification.style.backgroundColor = "#dc3545";
        notification.classList.remove("hidden");
        
        // Optional: Redirect to login after a delay
        setTimeout(() => {
            // Make sure this path matches your actual login page
            window.location.href = "../login/index.html"; // Update this path to match your login page
        }, 3000);
        
        return; // Stop further execution
    }
    
    console.log("Loading night out form for student ID:", studentId);
    
    form.addEventListener("submit", function (event) {
        event.preventDefault();
        
        // Get form values - allow user-edited values to override the prefilled ones
        const formData = {
            studentId: studentId,
            name: document.getElementById("name").value,
            roll: document.getElementById("roll").value,
            room: document.getElementById("room").value,
            parentContact: document.getElementById("parentContact").value,
            address: document.getElementById("address").value,
            goingDate: document.getElementById("goingDate").value,
            goingTime: document.getElementById("goingTime").value,
            returnDate: document.getElementById("returnDate").value,
            returnTime: document.getElementById("returnTime").value,
            vehicle: document.getElementById("vehicle").value
        };
        
        // Debug logging
        console.log("Submitting form data:", formData);
        
        // Validate required fields on client side
        if (!formData.studentId || !formData.name || !formData.goingDate) {
            notification.textContent = "Please fill all required fields (name, student ID, and going date)";
            notification.style.backgroundColor = "#dc3545";
            notification.classList.remove("hidden");
            console.log("Missing required fields:", {
                studentId: !!formData.studentId,
                name: !!formData.name,
                goingDate: !!formData.goingDate
            });
            return;
        }
        
        // Get the authorization token from localStorage
        const token = localStorage.getItem("token");
        
        if (!token) {
            notification.textContent = "Your session has expired. Please log in again.";
            notification.style.backgroundColor = "#dc3545";
            notification.classList.remove("hidden");
            
            // Redirect to login after a delay
            setTimeout(() => {
                window.location.href = "../login/index.html"; // Update this path to match your login page
            }, 3000);
            
            return;
        }
        
        // Submit the form data to the server
        fetch("http://localhost:5000/night-out-pass", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify(formData)
        })
        .then(response => {
            console.log("Server response status:", response.status);
            return response.json();
        })
        .then(data => {
            console.log("Server response data:", data);
            if (data.success) {
                notification.textContent = "Your request has been sent to the warden for approval.";
                notification.style.backgroundColor = "#28a745"; // Green for success
                notification.classList.remove("hidden");
                form.reset();
                
                // Hide notification after 5 seconds
                setTimeout(() => {
                    notification.classList.add("hidden");
                }, 5000);
            } else {
                notification.textContent = data.message || "Error submitting request. Please try again.";
                notification.style.backgroundColor = "#dc3545"; // Red color for error
                notification.classList.remove("hidden");
            }
        })
        .catch(error => {
            console.error("Error:", error);
            notification.textContent = "Network error. Please check your connection and try again.";
            notification.style.backgroundColor = "#dc3545"; // Red color for error
            notification.classList.remove("hidden");
        });
    });
    
    // If student ID exists, prefill the form with student details
    if (studentId) {
        console.log("Fetching student details for ID:", studentId);
        fetch(`http://localhost:5000/student-details/${studentId}`, {
            headers: {
                "Authorization": `Bearer ${localStorage.getItem("token")}`
            }
        })
        .then(response => response.json())
        .then(data => {
            console.log("Student details response:", data);
            if (data.success && data.student) {
                document.getElementById("name").value = data.student.Name || "";
                document.getElementById("roll").value = data.student.Student_ID || "";
                
                // Get room details if available
                fetch(`http://localhost:5000/student-room/${studentId}`, {
                    headers: {
                        "Authorization": `Bearer ${localStorage.getItem("token")}`
                    }
                })
                .then(response => response.json())
                .then(roomData => {
                    console.log("Room details response:", roomData);
                    if (roomData.success && roomData.roomNo) {
                        document.getElementById("room").value = roomData.roomNo;
                    }
                })
                .catch(error => console.error("Error fetching room details:", error));
            }
        })
        .catch(error => console.error("Error fetching student details:", error));
    }
});