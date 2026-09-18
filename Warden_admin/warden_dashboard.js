document.addEventListener('DOMContentLoaded', function() {
    // Verify warden is logged in
    const token = localStorage.getItem('token');
    const wardenID = localStorage.getItem('wardenID');
    const role = localStorage.getItem('role');
    
    console.log("Auth check:", { token, wardenID, role });
    
    // Redirect if not logged in as warden
    if (!token || !wardenID || role !== 'warden') {
        console.log("Authentication failed, redirecting to login");
        window.location.href = "login.html";
        return;
    }
    
    // Add logout functionality
    const profileLink = document.querySelector('nav a[href="#"]') || 
                        document.querySelector('nav a[href="#profile"]') || 
                        document.querySelector('nav a:last-child');
                        
    if (profileLink) {
        profileLink.textContent = "Logout";
        profileLink.href = "#";
        profileLink.addEventListener('click', function(e) {
            e.preventDefault();
            localStorage.removeItem('token');
            localStorage.removeItem('wardenID');
            localStorage.removeItem('role');
            console.log("Logged out");
            window.location.href = "login.html";
        });
    }
    
    // Load warden details
    loadWardenDetails(wardenID, token);
    
    // Load pending notices
    loadPendingNotices();
    
   // Initialize notice board functionality
   initNoticeBoard();
});

function initNoticeBoard() {
    const postBtn = document.getElementById("postBtn");
    const noticeInput = document.getElementById("noticeInput");
    const titleInput = document.getElementById("noticeTitle");
    const noticeList = document.getElementById("noticeList");
    
    if (!postBtn || !noticeInput || !noticeList) return;
    
    // Load existing notices on page load
    fetchNotices();
    
    postBtn.addEventListener("click", () => {
        const title = titleInput ? titleInput.value.trim() : "Notice";
        const description = noticeInput.value.trim();
        
        if (description) {
            // Save to the server first
            saveNoticeToServer(title, description)
                .then(response => {
                    if (response.success) {
                        // Add the notice to the UI
                        addNoticeToUI(title, description, new Date().toLocaleString());
                        noticeInput.value = "";
                        if (titleInput) titleInput.value = "";
                    } else {
                        alert("Failed to post notice: " + (response.message || "Unknown error"));
                    }
                })
                .catch(err => {
                    console.error("Error posting notice:", err);
                    alert("Error posting notice. Please try again.");
                });
        }
    });
}

function addNoticeToUI(title, description, timestamp) {
    const noticeList = document.getElementById("noticeList");
    if (!noticeList) return;
    
    const div = document.createElement("div");
    div.className = "notice";
    
    const titleElement = document.createElement("strong");
    titleElement.textContent = title;
    div.appendChild(titleElement);
    
    const descElement = document.createElement("p");
    descElement.style.marginTop = "5px";
    descElement.textContent = description;
    div.appendChild(descElement);
    
    // Add timestamp
    const timestampElement = document.createElement("small");
    timestampElement.style.display = "block";
    timestampElement.style.marginTop = "5px";
    timestampElement.style.color = "#888";
    timestampElement.textContent = timestamp;
    div.appendChild(timestampElement);
    
    noticeList.prepend(div);
}

function fetchNotices() {
    fetch('http://localhost:5000/notices')
        .then(response => response.json())
        .then(data => {
            if (data.success && data.notices) {
                const noticeList = document.getElementById("noticeList");
                noticeList.innerHTML = ""; // Clear existing notices
                
                data.notices.forEach(notice => {
                    addNoticeToUI(
                        notice.Title, 
                        notice.Description, 
                        new Date(notice.Date_Posted).toLocaleDateString()
                    );
                });
            }
        })
        .catch(err => console.error("Error fetching notices:", err));
}

function saveNoticeToServer(title, description) {
    const wardenID = localStorage.getItem('wardenID');
    const token = localStorage.getItem('token');
    
    console.log("Saving notice to server:", { title, description, wardenID });
    
    return fetch('http://localhost:5000/warden/add-notice', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
            wardenId: wardenID,
            title: title,
            description: description
        })
    })
    .then(response => {
        if (!response.ok) {
            throw new Error(`Server error: ${response.status}`);
        }
        return response.json();
    })
    .catch(err => {
        console.error('Error saving notice:', err);
        throw err;
    });
}


// This function would be implemented to save notices to the server
// function saveNoticeToServer(noticeText) {
//     fetch('http://localhost:5000/warden/add-notice', {
//         method: 'POST',
//         headers: {
//             'Content-Type': 'application/json',
//             'Authorization': `Bearer ${localStorage.getItem('token')}`
//         },
//         body: JSON.stringify({
//             wardenId: localStorage.getItem('wardenID'),
//             noticeText: noticeText
//         })
//     })
//     .then(response => response.json())
//     .then(data => console.log('Notice saved:', data))
//     .catch(err => console.error('Error saving notice:', err));
// }
