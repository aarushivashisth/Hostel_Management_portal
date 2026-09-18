document.addEventListener("DOMContentLoaded", function() {
    // Attach event listener to the submit button
    const submitButton = document.getElementById("submit-complaint");
    if (submitButton) {
        submitButton.addEventListener("click", submitComplaint);
    }
});

function submitComplaint() {
    // Get form values
    let roomNumber = document.getElementById("room-number").value.trim();
    let complaintType = document.getElementById("complaint-type").value;
    let description = document.getElementById("complaint-description").value.trim();

    // Validate inputs
    if (roomNumber === "" || description === "") {
        alert("Please fill all fields before submitting.");
        return;
    }

    // Get student ID from localStorage
    const studentId = localStorage.getItem('studentID');
    const token = localStorage.getItem('token');
    
    if (!studentId || !token) {
        alert("You must be logged in to submit a complaint.");
        window.location.href = "login.html";
        return;
    }

    // Send data to server
    fetch('http://localhost:5000/submit-complaint', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
            studentId,
            roomNumber,
            complaintType,
            description
        })
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        return response.json();
    })
    .then(data => {
        if (data.success) {
            // Display confirmation message
            document.getElementById("confirmation-message").classList.remove("hidden");
            
            // Clear the form after submission
            setTimeout(() => {
                document.getElementById("room-number").value = "";
                document.getElementById("complaint-type").selectedIndex = 0;
                document.getElementById("complaint-description").value = "";
                document.getElementById("confirmation-message").classList.add("hidden");
            }, 3000);
        } else {
            alert(`Error: ${data.message}`);
        }
    })
    .catch(error => {
        console.error('Error submitting complaint:', error);
        alert('Failed to submit complaint. Please try again later.');
    });
}