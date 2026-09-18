document.addEventListener("DOMContentLoaded", function() {
    // Get reference to the table body
    const requestTable = document.getElementById("requestTable");
    
    // Get the token from localStorage
    const token = localStorage.getItem("token");
    
    // Fetch pending night out pass requests
    fetch("http://localhost:5000/warden/night-out-passes", {
        headers: {
            "Authorization": `Bearer ${token}`
        }
    })
    .then(response => response.json())
    .then(data => {
        if (data.success && data.passes) {
            // Clear any existing rows
            requestTable.innerHTML = "";
            
            // Add each night out pass request to the table
            data.passes.forEach(pass => {
                const row = document.createElement("tr");
                
                // Format date and time
                const fromDate = new Date(pass.Date).toISOString().split('T')[0];
                const toDate = new Date(pass.Date).toISOString().split('T')[0]; // Using same date, adjust if needed
                
                row.innerHTML = `
                    <td>${pass.Student_Name}</td>
                    <td>${pass.Room_No}</td>
                    <td>${pass.Place}</td>
                    <td>${fromDate}</td>
                    <td>${toDate}</td>
                    <td>
                        <button class="btn approve" onclick="handleAction(this, 'Approved', ${pass.Pass_ID})">Approve</button>
                        <button class="btn reject" onclick="handleAction(this, 'Rejected', ${pass.Pass_ID})">Reject</button>
                    </td>
                `;
                
                requestTable.appendChild(row);
            });
            
            // If no pending requests
            if (data.passes.length === 0) {
                const row = document.createElement("tr");
                row.innerHTML = `<td colspan="6">No pending night out pass requests.</td>`;
                requestTable.appendChild(row);
            }
        } else {
            console.error("Failed to fetch night out pass requests:", data.message);
        }
    })
    .catch(error => {
        console.error("Error:", error);
    });
});

// Handle approve/reject action
function handleAction(button, status, passId) {
    const row = button.closest("tr");
    const actionCell = row.querySelector("td:last-child");
    
    // Get the token from localStorage
    const token = localStorage.getItem("token");
    
    // Send request to update night out pass status
    fetch(`http://localhost:5000/warden/night-out-pass/${passId}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ status })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            // Update UI to show the new status
            actionCell.innerHTML = `<span style="color: ${status === 'Approved' ? 'green' : 'red'}; font-weight: bold;">${status}</span>`;
        } else {
            console.error("Failed to update status:", data.message);
            alert("Failed to update status. Please try again.");
        }
    })
    .catch(error => {
        console.error("Error:", error);
        alert("Network error. Please check your connection and try again.");
    });
}