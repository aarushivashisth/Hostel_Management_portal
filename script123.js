window.onload = function () {
  const token = localStorage.getItem('token');
  const studentID = localStorage.getItem('studentID');

  if (!token || !studentID) {
    window.location.href = "login.html";
  } else {
    fetchStudentDetails(studentID, token);
    fetchStudentComplaints(studentID, token);
    
    // Set up the notice board functionality
    setupNoticeBoard();
  }
}

function fetchStudentDetails(studentID, token) {
  console.log(`Attempting to fetch details for student ID: ${studentID}`);

  fetch(`http://localhost:5000/student-details/${studentID}`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  })
    .then(response => {
      console.log('Response status:', response.status);
      if (!response.ok) {
        throw new Error(`Failed to fetch student details: ${response.status}`);
      }
      return response.json();
    })
    .then(data => {
      console.log('Student data received:', data);
      if (data.success && data.student) {
        updateStudentInfo(data.student);
      } else {
        console.error('Student details not found in response:', data);
      }
    })
    .catch(error => {
      console.error('Error fetching student details:', error);
      const studentName = document.getElementById('student-name');
      if (studentName) {
        studentName.textContent = `Student ID: ${studentID}`;
      }
    });
}

function fetchStudentComplaints(studentID, token) {
  console.log(`Fetching complaints for student ID: ${studentID}`);

  fetch(`http://localhost:5000/student-complaints/${studentID}`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  })
    .then(response => {
      if (!response.ok) {
        throw new Error(`Failed to fetch complaints: ${response.status}`);
      }
      return response.json();
    })
    .then(data => {
      if (data.success) {
        updateComplaintStatus(data.complaints);
      } else {
        console.error('Failed to get complaints:', data.message);
      }
    })
    .catch(error => {
      console.error('Error fetching complaints:', error);
    });
}

function updateComplaintStatus(complaints) {
  const complaintStatusDiv = document.querySelector('.complaint-status');

  if (!complaintStatusDiv) {
    console.error('Complaint status div not found');
    return;
  }

  const header = complaintStatusDiv.querySelector('h3');
  complaintStatusDiv.innerHTML = '';

  if (header) {
    complaintStatusDiv.appendChild(header);
  } else {
    const newHeader = document.createElement('h3');
    newHeader.textContent = 'Complaint Status';
    complaintStatusDiv.appendChild(newHeader);
  }

  if (complaints.length === 0) {
    const noPendingText = document.createElement('p');
    noPendingText.textContent = 'No pending complaints';
    complaintStatusDiv.appendChild(noPendingText);
  } else {
    const ul = document.createElement('ul');
    ul.style.listStyle = 'none';
    ul.style.padding = '0';
    ul.style.margin = '10px 0';

    complaints.forEach(complaint => {
      let statusColor;

      switch (complaint.Status) {
        case 'Pending': statusColor = 'orange'; break;
        case 'In Process': statusColor = 'blue'; break;
        case 'Resolved': statusColor = 'green'; break;
        default: statusColor = 'gray';
      }

      const li = document.createElement('li');
      li.style.marginBottom = '10px';
      li.style.padding = '5px';
      li.style.borderLeft = `3px solid ${statusColor}`;
      li.style.textAlign = 'center';

      const typeText = document.createElement('strong');
      typeText.textContent = `${complaint.Type}: `;

      const statusText = document.createElement('span');
      statusText.style.color = statusColor;
      statusText.textContent = complaint.Status;

      li.appendChild(typeText);
      li.appendChild(statusText);
      ul.appendChild(li);
    });

    complaintStatusDiv.appendChild(ul);
  }

  const fileComplaintBtn = document.createElement('button');
  fileComplaintBtn.textContent = 'File Complaint';
  fileComplaintBtn.className = 'btn';
  fileComplaintBtn.onclick = function () {
    window.location.href = "./complaint/complaint.html";
  };

  complaintStatusDiv.appendChild(fileComplaintBtn);
}

function updateStudentInfo(student) {
  const studentName = document.getElementById('student-name');
  const studentCourse = document.querySelector('.student-info p');

  if (studentName) {
    studentName.textContent = student.Name || 'Unknown Name';
  }

  if (studentCourse) {
    let courseDetails = '';
    if (student.Course_Name) {
      courseDetails += student.Course_Name;
      if (student.Year_Of_Study) {
        const suffix = getSuffix(student.Year_Of_Study);
        courseDetails += `, ${student.Year_Of_Study}${suffix} Year`;
      }
    } else {
      courseDetails = 'Course details not available';
    }
    studentCourse.textContent = courseDetails;
  }
}

function getSuffix(year) {
  if (year % 10 === 1 && year % 100 !== 11) return 'st';
  if (year % 10 === 2 && year % 100 !== 12) return 'nd';
  if (year % 10 === 3 && year % 100 !== 13) return 'rd';
  return 'th';
}

function setupNoticeBoard() {
  // Set up view notice button
  const viewNoticeBtn = document.getElementById('view-notices-btn');
  const noticeContainer = document.querySelector('.latest-notices-container');
  
  if (viewNoticeBtn && noticeContainer) {
    viewNoticeBtn.addEventListener('click', function() {
      noticeContainer.style.display = 'block';
      loadNotices(); // Load notices when button is clicked
    });
  }
  
  // Set up close button for notices
  const closeNoticeBtn = document.querySelector('.latest-notices-container .close-btn');
  if (closeNoticeBtn && noticeContainer) {
    closeNoticeBtn.addEventListener('click', function() {
      noticeContainer.style.display = 'none';
    });
  }
}

function loadNotices() {
  // Get the container for notices
  const noticesList = document.querySelector('.latest-notices ul');
  if (!noticesList) return;
  
  // Show loading state
  noticesList.innerHTML = '<li>Loading notices...</li>';
  
  // Fetch notices from server
  fetch('http://localhost:5000/notices')
    .then(response => {
      if (!response.ok) {
        throw new Error(`Failed to fetch notices: ${response.status}`);
      }
      return response.json();
    })
    .then(data => {
      console.log('Notices data received:', data);
      
      if (data.success && data.notices && data.notices.length > 0) {
        // Clear loading message
        noticesList.innerHTML = '';
        
        // Add notices to the list
        data.notices.forEach(notice => {
          const li = document.createElement('li');
          
          const title = document.createElement('strong');
          title.textContent = notice.Title;
          li.appendChild(title);
          
          const description = document.createElement('p');
          description.style.margin = '8px 0';
          description.textContent = notice.Description;
          li.appendChild(description);
          
          const date = document.createElement('small');
          date.textContent = `Posted on: ${new Date(notice.Date_Posted).toLocaleDateString()}`;
          date.style.color = '#666';
          date.style.display = 'block';
          date.style.marginTop = '5px';
          li.appendChild(date);
          
          noticesList.appendChild(li);
        });
      } else {
        noticesList.innerHTML = '<li>No notices available at this time.</li>';
      }
    })
    .catch(err => {
      console.error("Error fetching notices:", err);
      noticesList.innerHTML = '<li>Error loading notices. Please try again later.</li>';
    });
}

function fileComplaint() {
  window.location.href = "./complaint/complaint.html";
}

document.addEventListener("DOMContentLoaded", function () {
  // Add sidebar animation
  setTimeout(() => {
    const sidebar = document.querySelector(".sidebar");
    if (sidebar) {
      sidebar.style.left = "0";
    }
  }, 500);

  // Set up logout functionality
  const logoutLink = document.querySelector('.dropdown a');
  if (logoutLink) {
    logoutLink.addEventListener('click', function (e) {
      e.preventDefault();
      localStorage.clear();
      window.location.href = "login.html";
    });
  }

  // Set up menu item clicks
  const menuItems = document.querySelectorAll('.sidebar ul li a');
  if (menuItems.length > 0) {
    menuItems.forEach(item => {
      item.addEventListener('click', function (e) {
        // Navigation is handled by href attribute
        console.log(`Navigating to: ${e.currentTarget.getAttribute('href')}`);
      });
    });
  }

  // Initialize notice board functionality
  setupNoticeBoard();
});